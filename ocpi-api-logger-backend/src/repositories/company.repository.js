const mongoose = require("mongoose");

class CompanyRepository {
  async findById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }

    return mongoose.connection
      .collection("companies")
      .findOne({
        _id: new mongoose.Types.ObjectId(id)
      });
  }
}

module.exports = new CompanyRepository();