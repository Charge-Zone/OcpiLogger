const Cache=require("../../src/cache/cache.service");
test("cache hit",async()=>{const m=new Map(),r={status:"ready",get:jest.fn(async k=>m.get(k)||null),set:jest.fn(async(k,v)=>m.set(k,v))};const c=new Cache(r);await c.set("a",{x:1},60);expect(await c.get("a")).toEqual({x:1});});
test("redis down is safe",async()=>{const c=new Cache({status:"end"});expect(await c.get("x")).toBeNull();expect(await c.set("x",{x:1})).toBe(false);});
