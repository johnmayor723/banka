import { redis } from "./config/redis.js";

async function testRedis() {
  await redis.set("test", "hello");

  const result = await redis.get("test");

  console.log(result);

  process.exit(0);
}

testRedis();