const OcpiCredential = require("../models/ocpiCredential.model");

class OcpiCredentialRepository {
  async findAll() {
    const credentials = await OcpiCredential.find(
      {},
      {
        _id: 1,
        tenant: 1,
        partner_name: 1,
        role: 1,
        countryCode: 1,
        partyId: 1,
        ocpi_standard: 1,
      }
    ).lean();

    console.log("CREDENTIALS FROM MONGODB:");
    console.log(credentials.slice(0, 3));

    return credentials;
  }

  async findById(id) {
    return OcpiCredential.findOne(
      { _id: id },
      {
        _id: 1,
        tenant: 1,
        partner_name: 1,
        role: 1,
        countryCode: 1,
        partyId: 1,
        ocpi_standard: 1,
      }
    ).lean();
  }
}

module.exports = new OcpiCredentialRepository();