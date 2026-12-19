const {extractLocationIdFromUrl,extractEvseIdFromUrl}=require("../../src/utils/urlParser");
test("location + EVSE",()=>{const u="https://x/ocpi/emsp/2.2/locations/IN/TCZ/62ad52529ec8b7b4ab0f7f9d/62ad548b9ec8b7b4ab0f80a4_1";expect(extractLocationIdFromUrl(u)).toBe("62ad52529ec8b7b4ab0f7f9d");expect(extractEvseIdFromUrl(u)).toBe("62ad548b9ec8b7b4ab0f80a4_1");});
test("location only",()=>{const u="https://x/location/IN/TCZ/abc";expect(extractLocationIdFromUrl(u)).toBe("abc");expect(extractEvseIdFromUrl(u)).toBeNull();});
test("query/trailing slash",()=>{const u="https://x/locations/IN/TCZ/loc/evse/?x=1";expect(extractLocationIdFromUrl(u)).toBe("loc");expect(extractEvseIdFromUrl(u)).toBe("evse");});
