import 'dotenv/config';

import app from './app.js';
import * as mongodb from './config/mongodb.js';
import { redis } from './utils/redis.js';

const port = parseInt(process.env.PORT, 10);

const server = app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

mongodb
  .connect()
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });

function gracefulShutdown(signal) {
  console.log(`${signal} received. Starting graceful shutdown...`);

  const forceExitTimeout = setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);

  forceExitTimeout.unref();

  server.close(async () => {
    try {
      await mongodb.disconnect();
      await redis.quit();
      console.log('Redis disconnected');

      process.exit(0);
    } catch (err) {
      console.error('Error during shutdown:', err.message);
      process.exit(1);
    }
  });
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

export default server;
