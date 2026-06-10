import Task from '../models/Task.js';
import {
  getCached,
  setCached,
  invalidateUserTaskCache,
} from '../utils/redis.js';

const CACHE_TTL_SECONDS = 300;

function createAppError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

function buildTaskFilter(userId, query) {
  const filter = { owner: userId };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.priority) {
    filter.priority = query.priority;
  }

  return filter;
}

function buildCacheKey(userId, query) {
  const params = new URLSearchParams();

  if (query.page) params.set('page', query.page);
  if (query.limit) params.set('limit', query.limit);
  if (query.status) params.set('status', query.status);
  if (query.priority) params.set('priority', query.priority);
  if (query.sort) params.set('sort', query.sort);

  const queryString = params.toString();
  return `tasks:${userId}:${queryString}`;
}

async function getTasks(userId, query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const sort = query.sort || '-createdAt';
  const cacheKey = buildCacheKey(userId, { ...query, page, limit, sort });

  const cached = await getCached(cacheKey);
  if (cached) {
    return cached;
  }

  const filter = buildTaskFilter(userId, query);
  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Task.countDocuments(filter),
  ]);

  const result = {
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };

  await setCached(cacheKey, result, CACHE_TTL_SECONDS);

  return result;
}

async function createTask(userId, data) {
  const task = await Task.create({
    ...data,
    owner: userId,
  });

  await invalidateUserTaskCache(userId);

  return task;
}

async function getTaskById(userId, taskId) {
  const task = await Task.findById(taskId);

  if (!task) {
    throw createAppError('Task not found', 404, 'TASK_NOT_FOUND');
  }

  if (task.owner.toString() !== userId) {
    throw createAppError('Forbidden', 403, 'FORBIDDEN');
  }

  return task;
}

async function updateTask(userId, taskId, data) {
  const task = await Task.findById(taskId);

  if (!task) {
    throw createAppError('Task not found', 404, 'TASK_NOT_FOUND');
  }

  if (task.owner.toString() !== userId) {
    throw createAppError('Forbidden', 403, 'FORBIDDEN');
  }

  Object.assign(task, data);
  await task.save();
  await invalidateUserTaskCache(userId);

  return task;
}

async function deleteTask(userId, taskId) {
  const task = await Task.findById(taskId);

  if (!task) {
    throw createAppError('Task not found', 404, 'TASK_NOT_FOUND');
  }

  if (task.owner.toString() !== userId) {
    throw createAppError('Forbidden', 403, 'FORBIDDEN');
  }

  await task.deleteOne();
  await invalidateUserTaskCache(userId);
}

export { getTasks, createTask, getTaskById, updateTask, deleteTask };
