const mongoose = require("mongoose");

const ttl = require("../cache/cache.ttl");
const CacheKeys = require("../cache/cache.keys");

const {
  decodeCursor,
  encodeCursor
} = require("../utils/pagination");

const AppError = require("../common/errors/AppError");

class LocationService {
  constructor(repo, cache) {
    this.repo = repo;
    this.cache = cache;
  }

  async search(f) {
    console.time("TOTAL");

    if (!f.credential) {
      console.timeEnd("TOTAL");
      throw new AppError("credential is required", 400, "CREDENTIAL_REQUIRED");
    }

    const module = "locations";
    const limit = Number(f.limit) || 25;

    if (!mongoose.Types.ObjectId.isValid(f.credential)) {
      console.timeEnd("TOTAL");
      throw new AppError("Invalid credential id", 400, "INVALID_CREDENTIAL_ID");
    }

    const credentialId = new mongoose.Types.ObjectId(f.credential);

    const cursor = f.cursor ? decodeCursor(f.cursor) : null;

    const key = CacheKeys.locationList({
      credential: f.credential,
      module,
      cursor: f.cursor || null,
      page: f.page || 1,
      limit
    });

    console.log("\n========================================");
    console.log("       LOCATION MODULE SEARCH");
    console.log("========================================");
    console.log("Credential:", f.credential);
    console.log("Module:", module);
    console.log("Limit:", limit);
    console.log("Cursor:", f.cursor || "none");
    console.log("Redis Key:", key);

    console.time("REDIS_GET");
    if (this.cache) {
      const hit = await this.cache.get(key);
      console.timeEnd("REDIS_GET");

      if (hit) {
        console.log("Redis: HIT ✅");
        console.log("========================================\n");
        console.timeEnd("TOTAL");
        return hit;
      }

      console.log("Redis: MISS ❌");
    } else {
      console.timeEnd("REDIS_GET");
    }

    const filter = {
      ocpiCredential: credentialId,
      module: module
    };

    if (cursor) {
      filter.$or = [
        {
          createdAt: {
            $lt: cursor.createdAt
          }
        },
        {
          createdAt: cursor.createdAt,
          _id: {
            $lt: new mongoose.Types.ObjectId(cursor.id)
          }
        }
      ];
    }

    console.log("MongoDB filter:", filter);

    const projection = {
      _id: 1,
      id: 1,
      module: 1,
      ocpiCredential: 1,
      charger: 1,
      booking: 1,
      url: 1,

      "request.method": 1,
      "request.url": 1,

      "response.status": 1,
      "response.message": 1,

      createdAt: 1,
      updatedAt: 1
    };

       console.time("MONGO_QUERY");
    const rows = await this.repo.findMany(filter, {
      projection,
      sort: {
        createdAt: -1
      },
      limit: limit + 1
    });
    console.timeEnd("MONGO_QUERY");

    console.log("MongoDB documents received:", rows.length);

    const hasNext = rows.length > limit;
    const data = hasNext ? rows.slice(0, limit) : rows;

    const last = data[data.length - 1];

    const nextCursor =
      hasNext && last
        ? encodeCursor({
            createdAt: last.createdAt,
            id: String(last._id)
          })
        : null;

    const result = {
      data,
      pagination: {
        limit,
        hasNextPage: hasNext,
        nextCursor
      }
    };

    if (this.cache) {
      await this.cache.set(key, result, ttl.list);
      console.log("Redis: page cached ✅");
    }

    console.log("========================================\n");
    console.timeEnd("TOTAL");

    return result;
  }

  async getById(id) {
    if (!id) {
      throw new AppError("Log id is required", 400, "INVALID_ID");
    }

    const key = CacheKeys.logDetail(id);

    if (this.cache) {
      const hit = await this.cache.get(key);

      if (hit) {
        return hit;
      }
    }

    const doc = await this.repo.findOneById(id);

    if (!doc) {
      throw new AppError("Log not found", 404, "LOG_NOT_FOUND");
    }

    if (this.cache) {
      await this.cache.set(key, doc, ttl.detail);
    }

    return doc;
  }
}

module.exports = LocationService;