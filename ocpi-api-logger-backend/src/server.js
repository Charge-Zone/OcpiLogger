// Reload env
const app = require("./app");
const env = require("./config/env");
const logger = require("./config/logger");

const {
  connectDatabase
} = require("./config/database");

const {
  connectRedis,
  disconnectRedis
} = require("./config/redis");


(async () => {
  try {

    // Connect MongoDB
    await connectDatabase();

    // Connect Redis if enabled
    if (env.redisEnabled) {
      try {
        await connectRedis();
      } catch (e) {
        logger.warn(
          { err: e.message },
          "Redis unavailable; MongoDB remains source of truth"
        );
      }
    }

    // Start server
    const server = app.listen(env.port, () => {
      logger.info(
        { port: env.port },
        "Backend started"
      );
    });

    // Graceful shutdown
    const shutdown = async () => {
      server.close(async () => {
        await disconnectRedis();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);

  } catch (e) {

    logger.fatal(
      { err: e.message },
      "Startup failed"
    );

    process.exit(1);
  }
})();