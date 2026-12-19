"use strict";

const mongoose = require("mongoose");
const OcpiLogger = require("../models/ocpiLogger.model");
const { encodeCursor, decodeCursor } = require("../utils/pagination");

function redactSensitiveData(doc) {
  if (!doc) return doc;
  const cloned = JSON.parse(JSON.stringify(doc));

  const redactObj = (obj) => {
    if (!obj || typeof obj !== "object") return;
    for (const key of Object.keys(obj)) {
      if (/auth|token|secret|password|bearer|apikey|api-key/i.test(key)) {
        if (typeof obj[key] === "string" && obj[key].length > 0) {
          obj[key] = "[REDACTED]";
        }
      } else if (typeof obj[key] === "object") {
        redactObj(obj[key]);
      }
    }
  };

  if (cloned.request?.headers) redactObj(cloned.request.headers);
  if (cloned.response?.headers) redactObj(cloned.response.headers);
  if (cloned.request?.config?.headers) redactObj(cloned.request.config.headers);

  return cloned;
}

class OcpiLoggerRepository {
  findMany(filter, { projection, sort, limit, skip } = {}) {
    let query = OcpiLogger.find(filter);

    if (projection) {
      query = query.select(projection);
    }

    if (sort) {
      query = query.sort(sort);
    }

    if (skip) {
      query = query.skip(skip);
    }

    if (limit) {
      query = query.limit(limit);
    }

    // Force MongoDB to use the correct compound index directly,
    // skips the slow "multiplanner" trial phase.
    if (filter.module && filter.ocpiCredential) {
      query = query.hint({ module: 1, ocpiCredential: 1, createdAt: -1 });
    }

    return query.lean().maxTimeMS(15000).exec();
  }

  async findOneById(id, projection) {
    let query = OcpiLogger.findById(id);

    if (projection) {
      query = query.select(projection);
    }

    const doc = await query.lean().exec();
    return redactSensitiveData(doc);
  }

  countDocuments(filter) {
    return OcpiLogger.countDocuments(filter).exec();
  }

  /**
   * Ultra-fast module discovery for credential (< 15ms).
   * Does not perform slow full-collection document counting.
   */
  async findModulesByCredential(credentialId) {
    const standardModules = [
      { key: "locations", label: "Locations", icon: "MapPin" },
      { key: "sessions", label: "Sessions", icon: "Zap" },
      { key: "commands", label: "Commands", icon: "Terminal" },
      { key: "cdrs", label: "CDRs", icon: "Receipt" },
      { key: "tariffs", label: "Tariffs", icon: "Tag" },
      { key: "tokens", label: "Tokens", icon: "KeyRound" },
      { key: "credentials", label: "Credentials", icon: "ShieldCheck" },
      { key: "versions", label: "Versions", icon: "GitBranch" },
      { key: "commands-emsp", label: "Commands (eMSP)", icon: "Terminal", isEmsp: true },
      { key: "sessions-emsp", label: "Sessions (eMSP)", icon: "Zap", isEmsp: true },
      { key: "cdrs-emsp", label: "CDRs (eMSP)", icon: "Receipt", isEmsp: true }
    ];

    try {
      const results = await Promise.all(
        standardModules.map(async (m) => {
          if (!m.isEmsp) {
            return { key: m.key, label: m.label, icon: m.icon, exists: true };
          }
          try {
            const doc = await OcpiLogger.findOne({
              module: m.key,
              ocpiCredential: credentialId
            })
              .select({ _id: 1 })
              .hint({ module: 1, ocpiCredential: 1, createdAt: -1 })
              .lean()
              .maxTimeMS(1000);

            return {
              key: m.key,
              label: m.label,
              icon: m.icon,
              isEmsp: true,
              exists: Boolean(doc)
            };
          } catch {
            return { key: m.key, label: m.label, icon: m.icon, isEmsp: true, exists: false };
          }
        })
      );
      return results
        .filter((m) => !m.isEmsp || m.exists)
        .map(({ key, label, icon }) => ({ key, label, icon }));
    } catch {
      return standardModules
        .filter((m) => !m.isEmsp)
        .map(({ key, label, icon }) => ({ key, label, icon }));
    }
  }

  /**
   * Highly optimized module logs query using compound index { module: 1, ocpiCredential: 1, createdAt: -1 }
   * Supports specific calendar date, presets (today, 7d, 15d, 30d), method, status, and cursor pagination.
   */
  async findByCredentialAndModule(credentialId, module, options = {}) {
    const limit = Math.min(Math.max(Number(options.limit) || 25, 1), 100);
    const filter = {
      ocpiCredential: credentialId,
      module: module
    };

    if (options.method && options.method !== "all") {
      filter["request.method"] = new RegExp(`^${options.method}$`, "i");
    }

    if (options.status && options.status !== "all") {
      if (options.status === "success") {
        filter.$or = [
          { "response.status": { $gte: 200, $lt: 400 } },
          { "response.body.status_code": 1000 }
        ];
      } else if (options.status === "error") {
        filter.$or = [
          { "response.status": { $gte: 400 } },
          { "response.body.status_code": { $gt: 1000 } }
        ];
      } else {
        const statusNum = Number(options.status);
        if (!Number.isNaN(statusNum)) {
          filter.$or = [
            { "response.status": statusNum },
            { "response.body.status_code": statusNum }
          ];
        }
      }
    }

    // 1. Custom Date Range (e.g. From 1 Oct to 8 Oct in user's local timezone)
    if (options.startDate || options.endDate) {
      let startStr = options.startDate ? options.startDate.trim() : null;
      let endStr = options.endDate ? options.endDate.trim() : null;

      // Timezone offset for local day boundaries (defaults to +05:30 IST for Indian network)
      const tz = options.tz && /^[+-]\d{2}:\d{2}$/.test(options.tz.trim())
        ? options.tz.trim()
        : "+05:30";

      const parseDateWithTz = (str, isEnd = false) => {
        if (!str) return null;
        if (str.includes("T")) {
          const d = new Date(str);
          return Number.isNaN(d.getTime()) ? null : d;
        }
        const timePart = isEnd ? "T23:59:59.999" : "T00:00:00.000";
        const d = new Date(`${str}${timePart}${tz}`);
        return Number.isNaN(d.getTime()) ? null : d;
      };

      let startObj = parseDateWithTz(startStr, false);
      let endObj = parseDateWithTz(endStr, true);

      if (startObj && endObj) {
        if (startObj > endObj) {
          const tempStart = parseDateWithTz(endStr, false);
          const tempEnd = parseDateWithTz(startStr, true);
          startObj = tempStart;
          endObj = tempEnd;
        }
        filter.createdAt = {
          $gte: startObj,
          $lte: endObj
        };
      } else if (startObj) {
        filter.createdAt = {
          $gte: startObj
        };
      } else if (endObj) {
        filter.createdAt = {
          $lte: endObj
        };
      }
    } else if (options.specificDate && options.specificDate.trim()) {
      // 2. Specific Single Calendar Date
      const tz = options.tz && /^[+-]\d{2}:\d{2}$/.test(options.tz.trim())
        ? options.tz.trim()
        : "+05:30";
      const dateStr = options.specificDate.trim();
      const startOfDay = new Date(`${dateStr}T00:00:00.000${tz}`);
      const endOfDay = new Date(`${dateStr}T23:59:59.999${tz}`);
      if (!Number.isNaN(startOfDay.getTime())) {
        filter.createdAt = {
          $gte: startOfDay,
          $lte: endOfDay
        };
      }
    } else if (options.date && options.date !== "all") {
      // 3. Relative Date Presets
      const now = Date.now();
      let ms = 0;
      if (options.date === "today") ms = 24 * 60 * 60 * 1000;
      else if (options.date === "7d") ms = 7 * 24 * 60 * 60 * 1000;
      else if (options.date === "15d") ms = 15 * 24 * 60 * 60 * 1000;
      else if (options.date === "30d") ms = 30 * 24 * 60 * 60 * 1000;
      else if (options.date === "90d") ms = 90 * 24 * 60 * 60 * 1000;

      if (ms > 0) {
        filter.createdAt = {
          $gte: new Date(now - ms)
        };
      }
    } else if (options.method && String(options.method).toLowerCase() === "patch") {
      // Default rule: for PATCH requests with no explicit date chosen, bound to last 15 days
      // to keep query blazing fast while preventing millions of continuous telemetry scans.
      const ms = 15 * 24 * 60 * 60 * 1000;
      filter.createdAt = {
        $gte: new Date(Date.now() - ms)
      };
    }

    // Keyword Search (Station ID, Charger ID, Booking ID, or generic term)
    if (options.search && options.search.trim()) {
      let rawTerm = options.search.trim();

      if (module === "locations") {
        // If user pasted a full URL, extract the path identifier
        let term = rawTerm;
        if (/^https?:\/\//i.test(rawTerm)) {
          try {
            const parsedUrl = new URL(rawTerm);
            const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
            if (pathParts.length > 0) {
              term = pathParts[pathParts.length - 1];
            }
          } catch {
            term = rawTerm;
          }
        }

        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        // Precise OCPI Locations URL path matching:
        // 1. Station ID: matches URLs ending at that exact station ID (.../locations/{country}/{party}/{stationId})
        //    Does NOT match child charger/connector endpoints (.../{stationId}/{chargerId})
        // 2. Charger ID: matches URLs ending at that exact charger ID (.../locations/{country}/{party}/{stationId}/{chargerId})
        const locationUrlRegex = new RegExp(
          `/locations/[^/]+/[^/]+/(?:${escaped}|[^/]+/${escaped})/?(?:[?#].*)?$`,
          "i"
        );

        filter.$or = [
          { url: { $regex: locationUrlRegex } },
          { "request.url": { $regex: locationUrlRegex } }
        ];

        // If user pasted exact full URL, also support direct equality match
        if (/^https?:\/\//i.test(rawTerm)) {
          filter.$or.push({ url: rawTerm }, { "request.url": rawTerm });
        }
      } else {
        let term = rawTerm;
        if (/^https?:\/\//i.test(rawTerm)) {
          try {
            const parsedUrl = new URL(rawTerm);
            const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
            if (pathParts.length > 0) {
              term = pathParts[pathParts.length - 1];
            }
          } catch {
            term = rawTerm;
          }
        }

        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(escaped, "i");
        const isObjectId = mongoose.Types.ObjectId.isValid(term);
        const objId = isObjectId ? new mongoose.Types.ObjectId(term) : null;

        filter.$or = [
          { booking: term },
          { "request.booking": term },
          { "request.data.authorization_reference": term },
          { "request.data.id": term },
          { charger: term },
          { "request.charger": term },
          { url: { $regex: regex } },
          { "request.url": { $regex: regex } }
        ];

        if (objId) {
          filter.$or.push(
            { booking: objId },
            { "request.booking": objId },
            { "request.data.authorization_reference": objId },
            { charger: objId },
            { "request.charger": objId },
            { _id: objId }
          );
        }

        if (/^https?:\/\//i.test(rawTerm)) {
          filter.$or.push({ url: rawTerm }, { "request.url": rawTerm });
        }
      }
    }

    // Cursor Pagination (Stable seek by createdAt + _id)
    if (options.cursor) {
      const decoded = decodeCursor(options.cursor);
      if (decoded) {
        const cursorDate = new Date(decoded.createdAt);
        const cursorId = new mongoose.Types.ObjectId(decoded.id);

        if (filter.createdAt && typeof filter.createdAt === "object") {
          delete filter.createdAt.$lte;
          filter.createdAt.$lt = cursorDate;
        } else {
          filter.$or = [
            { createdAt: { $lt: cursorDate } },
            {
              createdAt: cursorDate,
              _id: { $lt: cursorId }
            }
          ];
        }
      }
    }

    const projection = {
      _id: 1,
      id: 1,
      module: 1,
      ocpiCredential: 1,
      charger: 1,
      booking: 1,
      "request.booking": 1,
      "request.charger": 1,
      url: 1,
      "request.method": 1,
      "request.url": 1,
      "request.data": 1,
      "response.status": 1,
      "response.message": 1,
      "response.body": 1,
      "response.data": 1,
      "response.headers": 1,
      createdAt: 1,
      updatedAt: 1
    };

    // Page-based pagination (1-based page, 25 per page by default)
    const page = Math.max(Number(options.page) || 1, 1);
    const skip = (page - 1) * limit;

    const countCacheKey = `${String(credentialId)}_${module}_${JSON.stringify({
      search: options.search || "",
      method: options.method || "all",
      status: options.status || "all",
      startDate: options.startDate || "",
      endDate: options.endDate || "",
      specificDate: options.specificDate || "",
      date: options.date || "all"
    })}`;

    let cachedTotal = null;
    if (this._totalCountCache && this._totalCountCache.has(countCacheKey)) {
      const cached = this._totalCountCache.get(countCacheKey);
      if (Date.now() - cached.timestamp < 180000) {
        cachedTotal = cached.total;
      }
    }

    const countPromise =
      cachedTotal !== null
        ? Promise.resolve(cachedTotal)
        : OcpiLogger.countDocuments(filter)
            .hint({ module: 1, ocpiCredential: 1, createdAt: -1 })
            .maxTimeMS(5000)
            .then((cnt) => {
              if (!this._totalCountCache) this._totalCountCache = new Map();
              this._totalCountCache.set(countCacheKey, { timestamp: Date.now(), total: cnt });
              return cnt;
            })
            .catch(() => null);

    let query = OcpiLogger.find(filter)
      .select(projection)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .hint({ module: 1, ocpiCredential: 1, createdAt: -1 })
      .lean()
      .maxTimeMS(8000);

    const [rows, resolvedCount] = await Promise.all([
      query.exec(),
      countPromise
    ]);

    const totalCount =
      resolvedCount !== null
        ? resolvedCount
        : (rows.length < limit && page === 1 ? rows.length : page * limit + (rows.length === limit ? limit : 0));

    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    return {
      data: rows,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  }
}

module.exports = OcpiLoggerRepository;