const LocationSearchStrategy = require("../strategies/location.search.strategy");

module.exports = {
  getStrategy: m =>
    String(m).toLowerCase() === "locations"
      ? new LocationSearchStrategy()
      : null
};