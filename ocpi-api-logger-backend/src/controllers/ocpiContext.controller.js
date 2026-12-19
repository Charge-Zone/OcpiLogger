const ocpiContextService = require("../services/ocpiContext.service");

class OcpiContextController {
  async getContext(req, res, next) {
    try {
      const { credentialId } = req.query;

      if (!credentialId) {
        return res.status(400).json({
          success: false,
          error: {
            code: "CREDENTIAL_ID_REQUIRED",
            message: "credentialId is required"
          }
        });
      }

      const data =
        await ocpiContextService.getContext(credentialId);

      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OcpiContextController();