const mongoose = require("mongoose");
const {
  cursorFilter
} = require("../utils/pagination");

const escapeRegex = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

class LocationSearchStrategy {
  buildFilter(filters) {
    const {
      credential,
      locationId,
      evseId,
      method,
      status
    } = filters;

    const filter = {
      module: "locations"
    };

    // Credential is the main filter
    if (credential) {
      if (!mongoose.Types.ObjectId.isValid(credential)) {
        const error = new Error("Invalid credential ID");
        error.code = "INVALID_CREDENTIAL_ID";
        throw error;
      }

      filter.ocpiCredential =
        new mongoose.Types.ObjectId(credential);
    }

    // Method filter
    if (method) {
      filter["request.method"] = method;
    }

    // Response status filter
    if (status !== undefined && status !== null && status !== "") {
      const statusNumber = Number(status);

      if (!Number.isNaN(statusNumber)) {
        filter["response.status"] = statusNumber;
      }
    }

    // Location / EVSE IDs are present inside URL
    if (locationId || evseId) {
      const value = evseId || locationId;

      const regex = new RegExp(
        escapeRegex(value)
      );

      filter.$or = [
        {
          url: {
            $regex: regex
          }
        },
        {
          "request.url": {
            $regex: regex
          }
        }
      ];
    }

    return filter;
  }

  cursor(cursor, order = "desc") {
    return cursorFilter(cursor, order);
  }
}

module.exports = LocationSearchStrategy;