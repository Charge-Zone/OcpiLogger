require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const pinoHttp = require("pino-http");

const env = require("./config/env");
const logger = require("./config/logger");

const rate = require("./middleware/rateLimit.middleware");
const rid = require("./middleware/requestId.middleware");

const {
  errorMiddleware,
  notFoundHandler
} = require("./middleware/error.middleware");

const Repo = require("./repositories/ocpiLogger.repository");
const Cache = require("./cache/cache.service");

const LocationService = require("./services/location.service");
const LocationController = require("./controllers/location.controller");

const locRoutes = require("./routes/location.routes");
const logRoutes = require("./routes/log.routes");

const ocpiRoutes = require("./routes/ocpi.routes");

const {
  pingDatabase
} = require("./config/database");

const {
  pingRedis
} = require("./config/redis");


const app = express();


// --------------------------------------------------
// Basic Express configuration
// --------------------------------------------------

app.disable("x-powered-by");


// --------------------------------------------------
// Security
// --------------------------------------------------

app.use(helmet());


// --------------------------------------------------
// CORS
// --------------------------------------------------

app.use(
  cors({
    origin:
      env.corsOrigin === "*"
        ? true
        : env.corsOrigin.split(",").map((s) => s.trim()),

    credentials: true
  })
);


// --------------------------------------------------
// Body parser
// --------------------------------------------------

app.use(
  express.json({
    limit: "1mb"
  })
);


// --------------------------------------------------
// Request ID
// --------------------------------------------------

app.use(rid);


// --------------------------------------------------
// HTTP Logger
// --------------------------------------------------

app.use(
  pinoHttp({
    logger,

    customProps: (req) => ({
      requestId: req.id
    })
  })
);


// --------------------------------------------------
// Rate limiting
// --------------------------------------------------

app.use(rate);


// --------------------------------------------------
// Existing Location dependencies
// --------------------------------------------------

const repo = new Repo();

const cache = new Cache();

const service = new LocationService(
  repo,
  cache
);

const controller = new LocationController(
  service
);


// --------------------------------------------------
// Health check
// --------------------------------------------------

app.get(
  "/health",
  (req, res) => {
    res.json({
      status: "ok"
    });
  }
);


// --------------------------------------------------
// Readiness check
// --------------------------------------------------

app.get(
  "/health/ready",
  async (req, res, next) => {
    try {

      const mongo = await pingDatabase();

      const redis = env.redisEnabled
        ? await pingRedis()
        : false;

      const ok =
        mongo &&
        (!env.redisEnabled || redis);

      res
        .status(ok ? 200 : 503)
        .json({
          status: ok
            ? "ok"
            : "degraded",

          dependencies: {

            mongodb: mongo
              ? "healthy"
              : "unhealthy",

            redis: env.redisEnabled
              ? redis
                ? "healthy"
                : "unhealthy"
              : "disabled"
          }
        });

    } catch (error) {
      next(error);
    }
  }
);


// --------------------------------------------------
// Existing Location routes
// --------------------------------------------------

app.use(
  "/api/locations",
  locRoutes(controller)
);


// --------------------------------------------------
// Existing Log routes
// --------------------------------------------------

app.use(
  "/api/logs",
  logRoutes(controller)
);


// --------------------------------------------------
// OCPI routes
// IMPORTANT: This must be BEFORE notFoundHandler
// --------------------------------------------------

app.use(
  "/api/ocpi",
  ocpiRoutes
);


// --------------------------------------------------
// 404 Handler
// IMPORTANT: This must be LAST among routes
// --------------------------------------------------

app.use(
  notFoundHandler
);


// --------------------------------------------------
// Global Error Handler
// --------------------------------------------------

app.use(
  errorMiddleware
);


// --------------------------------------------------
// Export app
// --------------------------------------------------

module.exports = app;