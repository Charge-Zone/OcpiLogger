const mongoose = require("mongoose");
const { encodeCursor, decodeCursor, cursorFilter } = require("../../src/utils/pagination");

describe("Pagination Utility", () => {
  it("encodes and decodes valid cursor data", () => {
    const raw = {
      createdAt: new Date().toISOString(),
      id: new mongoose.Types.ObjectId().toString(),
    };

    const encoded = encodeCursor(raw);
    expect(typeof encoded).toBe("string");

    const decoded = decodeCursor(encoded);
    expect(decoded.id).toBe(raw.id);
    expect(decoded.createdAt).toBe(raw.createdAt);
  });

  it("returns null when decoding empty cursor", () => {
    expect(decodeCursor(null)).toBeNull();
    expect(decodeCursor("")).toBeNull();
  });

  it("throws INVALID_CURSOR error when decoding malformed base64", () => {
    expect(() => decodeCursor("invalid!!!")).toThrow("Invalid cursor");
  });

  it("builds correct cursor filter for MongoDB", () => {
    const validId = new mongoose.Types.ObjectId().toString();
    const validDate = new Date().toISOString();

    const filter = cursorFilter({ createdAt: validDate, id: validId }, "desc");
    expect(filter.$or).toBeDefined();
    expect(filter.$or[0].createdAt.$lt).toBeInstanceOf(Date);
  });

  it("throws on invalid cursor date or id in cursorFilter", () => {
    expect(() => cursorFilter({ createdAt: "invalid-date", id: "123" })).toThrow("Invalid cursor");
  });
});
