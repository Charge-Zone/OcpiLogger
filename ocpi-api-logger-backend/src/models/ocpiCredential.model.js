const mongoose = require("mongoose");

const ocpiCredentialSchema = new mongoose.Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
    },

    partner_name: String,

    ocpi_standard: String,

    role: String,

    countryCode: String,

    partyId: String,
  },
  {
    collection: "ocpicredentials",
    timestamps: false,
  }
);

module.exports = mongoose.model(
  "OcpiCredential",
  ocpiCredentialSchema
);