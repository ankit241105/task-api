import Redis from 'ioredis';

let redisErrorLogged = false;

const redis = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  retryStrategy(times) {
    if (times > 5) {
      return null;
    }
    return Math.min(times * 500, 3000);
  },
});

redis.on('error', (err) => {
  if (!redisErrorLogged) {
    console.error('Redis connection error:', err.message);
    redisErrorLogged = true;
  }
});

redis.on('ready', () => {
  redisErrorLogged = false;
});

redis.on('connect', () => {
  console.log('Redis connected');
});

async function getCached(key) {
  try {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error('Redis get error:', err.message);
    return null;
  }
}

async function setCached(key, value, ttlSeconds) {
  try {
    await redis.setex(key, ttlSeconds, JSON.stringify(value));
  } catch (err) {
    console.error('Redis set error:', err.message);
  }
}

async function invalidateUserTaskCache(userId) {
  try {
    const pattern = `tasks:${userId}:*`;
    let cursor = '0';

    do {
      const [nextCursor, keys] = await redis.scan(
        cursor,
        'MATCH',
        pattern,
        'COUNT',
        100
      );
      cursor = nextCursor;

      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } while (cursor !== '0');
  } catch (err) {
    console.error('Redis cache invalidation error:', err.message);
  }
}

async function pingRedis() {
  try {
    const result = await redis.ping();
    return result === 'PONG';
  } catch (err) {
    console.error('Redis ping error:', err.message);
    return false;
  }
}

export { redis, getCached, setCached, invalidateUserTaskCache, pingRedis };
