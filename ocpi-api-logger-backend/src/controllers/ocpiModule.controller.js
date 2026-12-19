class OcpiModuleController {
  constructor(service) {
    this.service = service;

    this.getModules = this.getModules.bind(this);
    this.getDocuments = this.getDocuments.bind(this);
  }

  async getModules(req, res, next) {
    try {
      const data = await this.service.getModulesByCredential(
        req.params.credentialId
      );

      return res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }

  async getDocuments(req, res, next) {
    try {
      const result = await this.service.getDocumentsByModule(
        req.params.credentialId,
        req.params.module,
        req.query
      );

      return res.status(200).json({
        success: true,
        data: result.data || result,
        meta: result.pagination || {}
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = OcpiModuleController;