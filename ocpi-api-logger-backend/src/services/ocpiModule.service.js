const mongoose = require("mongoose");
const AppError = require("../common/errors/AppError");

class OcpiModuleService {
  constructor(repository) {
    this.repository = repository;
  }

  async getModulesByCredential(credentialId) {
    if (!mongoose.Types.ObjectId.isValid(credentialId)) {
      throw new AppError(
        "Invalid credential ID",
        400,
        "INVALID_CREDENTIAL_ID"
      );
    }

    const objectId = new mongoose.Types.ObjectId(credentialId);
    return this.repository.findModulesByCredential(objectId);
  }

  async getDocumentsByModule(credentialId, module, queryParams = {}) {
    if (!mongoose.Types.ObjectId.isValid(credentialId)) {
      throw new AppError(
        "Invalid credential ID",
        400,
        "INVALID_CREDENTIAL_ID"
      );
    }

    if (!module) {
      throw new AppError(
        "Module is required",
        400,
        "MODULE_REQUIRED"
      );
    }

    const objectId = new mongoose.Types.ObjectId(credentialId);

    return this.repository.findByCredentialAndModule(
      objectId,
      module.toLowerCase(),
      queryParams
    );
  }
}

module.exports = OcpiModuleService;