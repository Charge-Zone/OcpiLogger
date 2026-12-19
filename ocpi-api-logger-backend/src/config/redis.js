const Redis=require("ioredis");const env=require("./env");const logger=require("./logger");let client=null;
function getRedisClient(){if(!env.redisEnabled)return null;if(!client){client=new Redis(env.redisUrl,{lazyConnect:true,maxRetriesPerRequest:1,enableOfflineQueue:false});client.on("error",e=>logger.warn({err:e.message},"Redis error"));}return client;}
async function connectRedis(){const r=getRedisClient();if(!r)return false;if(r.status==="wait")await r.connect();return r.status==="ready";}
async function pingRedis(){const r=getRedisClient();if(!r||r.status!=="ready")return false;return(await r.ping())==="PONG";}
async function disconnectRedis(){if(client)await client.quit();client=null;}
module.exports={getRedisClient,connectRedis,pingRedis,disconnectRedis};