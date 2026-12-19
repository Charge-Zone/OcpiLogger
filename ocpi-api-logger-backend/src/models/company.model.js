const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {},
  {
    collection: "companies",
    strict: false,
    timestamps: false
  }
);

module.exports = mongoose.model(
  "Company",
  companySchema
);