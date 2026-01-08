const redis = require("redis");


const redisClient = redis.createClient({
  url: process.env.REDIS_SERVER,
});

redisClient.on("error", (err) => console.log("Redis Client Error", err));

async function connect() {
  try {
    await redisClient.connect();
    console.log(`[Redis] Connected to ${process.env.REDIS_SERVER}`);
  } catch (err) {
    console.error("[Redis] Connection error:", err);
  }
}

module.exports = { connect, redisClient };