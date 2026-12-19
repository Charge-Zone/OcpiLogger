const credentialRepository = require("../repositories/ocpiCredential.repository");
const companyRepository = require("../repositories/company.repository");

class CredentialController {
  async getCredentials(req, res, next) {
    try {
      const credentials =
        await credentialRepository.findAll();

      const data = await Promise.all(
        credentials.map(async (credential) => {
          let company = null;

          if (credential.tenant) {
            company =
              await companyRepository.findById(
                credential.tenant
              );
          }

          return {
            id: credential._id.toString(),

            partnerName: credential.partner_name,

            tenantId: credential.tenant
              ? credential.tenant.toString()
              : null,

            role: credential.role,

            countryCode: credential.countryCode,

            partyId: credential.partyId,

            ocpiStandard: credential.ocpi_standard,

            company: company
              ? {
                  id: company._id.toString(),
                  name: company.name,
                  operatorName: company.operator_name
                }
              : null
          };
        })
      );

      return res.status(200).json({
        success: true,
        data
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CredentialController();