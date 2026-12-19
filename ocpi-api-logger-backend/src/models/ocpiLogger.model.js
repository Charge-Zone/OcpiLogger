"use strict";

const mongoose = require("mongoose");

const ocpiLoggerSchema = new mongoose.Schema(
  {},
  {
    strict: false,
    collection: "ocpiapiloggers",
    autoIndex: false,
    autoCreate: false
  }
);

module.exports = mongoose.model(
  "OcpiApiLogger",
  ocpiLoggerSchema
);