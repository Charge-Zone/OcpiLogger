const mongoose = require("mongoose");
const credentialRepository = require("../repositories/ocpiCredential.repository");
const companyRepository = require("../repositories/company.repository");

class OcpiContextService {
  async getContext(credentialId) {
    if (!mongoose.Types.ObjectId.isValid(credentialId)) {
      const error = new Error("Invalid credential ID");
      error.code = "INVALID_CREDENTIAL_ID";
      throw error;
    }

    const credential =
      await credentialRepository.findById(credentialId);

    if (!credential) {
      const error = new Error("OCPI credential was not found");
      error.code = "OCPI_CREDENTIAL_NOT_FOUND";
      throw error;
    }

    if (!credential.tenant) {
      const error = new Error("Tenant is missing from OCPI credential");
      error.code = "TENANT_MISSING";
      throw error;
    }

    const company =
      await companyRepository.findById(credential.tenant);

    if (!company) {
      const error = new Error("Company was not found");
      error.code = "COMPANY_NOT_FOUND";
      throw error;
    }

    return {
      company: {
        id: company._id.toString(),
        name: company.name,
        operatorName: company.operator_name,
        countryCode: company.country_code,
      },

      ocpiPartner: {
        id: credential._id.toString(),
        name: credential.partner_name,
        role: credential.role,
        countryCode: credential.countryCode,
        partyId: credential.partyId,
        ocpiStandard: credential.ocpi_standard,
      },
    };
  }
}

module.exports = new OcpiContextService();