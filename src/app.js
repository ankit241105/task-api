import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/auth.js';
import taskRoutes from './routes/tasks.js';
import errorHandler from './middleware/errorHandler.js';
import { isHealthy as isMongoHealthy } from './config/mongodb.js';
import { pingRedis } from './utils/redis.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Too many authentication attempts, please try again later',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
});

app.use('/api/v1/auth', authLimiter);

app.get('/health', async (req, res) => {
  const mongoHealthy = isMongoHealthy();
  const redisHealthy = await pingRedis();

  if (mongoHealthy && redisHealthy) {
    return res.status(200).json({
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  }

  const errors = [];
  if (!mongoHealthy) errors.push('MongoDB is not connected');
  if (!redisHealthy) errors.push('Redis is not reachable');

  return res.status(503).json({
    status: 'unhealthy',
    error: errors.join('; '),
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Route not found',
      code: 'NOT_FOUND',
    },
  });
});

app.use(errorHandler);

export default app;
