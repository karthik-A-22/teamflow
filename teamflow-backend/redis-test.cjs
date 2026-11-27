require('dotenv').config();

const Redis = require('ioredis');

const redis = new Redis(process.env.REDIS_URL);

async function test() {
  try {
    console.log('PING:', await redis.ping());

    await redis.set('teamflow:test', 'Connected');

    const value = await redis.get('teamflow:test');

    console.log('VALUE:', value);
  } catch (error) {
    console.error(error);
  } finally {
    await redis.quit();
  }
}

test();