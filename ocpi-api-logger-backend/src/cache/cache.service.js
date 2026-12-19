const crypto=require("crypto");const env=require("../config/env");const {getRedisClient}=require("../config/redis");const logger=require("../config/logger");
class CacheService{constructor(redis=getRedisClient()){this.redis=redis;}key(k){return env.redisKeyPrefix+k;}
async get(k){if(!this.redis||this.redis.status!=="ready")return null;try{const v=await this.redis.get(this.key(k));return v?JSON.parse(v):null;}catch(e){logger.warn({err:e.message},"Redis get failed");return null;}}
async set(k,v,ttl=env.cacheDefaultTtl){if(!this.redis||this.redis.status!=="ready")return false;try{await this.redis.set(this.key(k),JSON.stringify(v),"EX",ttl);return true;}catch(e){logger.warn({err:e.message},"Redis set failed");return false;}}
async delete(k){if(!this.redis||this.redis.status!=="ready")return false;try{await this.redis.del(this.key(k));return true;}catch(e){return false;}}
static stableHash(v){return crypto.createHash("sha256").update(JSON.stringify(v,Object.keys(v).sort())).digest("hex");}}
module.exports=CacheService;