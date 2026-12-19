class LocationController {
  constructor(service) {
    this.service = service;

    this.search = this.search.bind(this);
    this.getById = this.getById.bind(this);
  }

  // GET /api/locations
  async search(req, res, next) {
    try {
      const result = await this.service.search({
        ...req.query
      });

      return res.json({
        success: true,
        data: result.data,
        meta: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/locations/:id
  async getById(req, res, next) {
    try {
      const result = await this.service.getById(
        req.params.id
      );

      return res.json({
        success: true,
        data: result,
        meta: {}
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = LocationController;