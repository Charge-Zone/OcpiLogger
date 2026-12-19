const express = require("express");
const router = express.Router();

const credentialController =
  require("../controllers/credential.controller");

const ocpiContextController =
  require("../controllers/ocpiContext.controller");

const OcpiLoggerRepository =
  require("../repositories/ocpiLogger.repository");

const OcpiModuleService =
  require("../services/ocpiModule.service");

const OcpiModuleController =
  require("../controllers/ocpiModule.controller");


/*
 * Existing controllers
 */
router.get(
  "/credentials",
  credentialController.getCredentials
);

router.get(
  "/context",
  ocpiContextController.getContext
);


/*
 * OCPI module controllers
 */
const repository =
  new OcpiLoggerRepository();

const service =
  new OcpiModuleService(repository);

const moduleController =
  new OcpiModuleController(service);


/*
 * Credential → available modules
 *
 * GET
 * /api/ocpi/credentials/:credentialId/modules
 */
router.get(
  "/credentials/:credentialId/modules",
  moduleController.getModules
);


/*
 * Credential + module → documents
 *
 * GET
 * /api/ocpi/credentials/:credentialId/modules/:module
 */
router.get(
  "/credentials/:credentialId/modules/:module",
  moduleController.getDocuments
);


module.exports = router;