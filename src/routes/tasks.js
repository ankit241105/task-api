import express from 'express';
import * as taskController from '../controllers/taskController.js';
import auth from '../middleware/auth.js';
import asyncWrapper from '../utils/asyncWrapper.js';
import {
  validate,
  createTaskSchema,
  updateTaskSchema,
} from '../middleware/validate.js';

const router = express.Router();

router.use(auth);

router.get('/', asyncWrapper(taskController.getTasks));

router.post(
  '/',
  validate(createTaskSchema),
  asyncWrapper(taskController.createTask)
);

router.get('/:id', asyncWrapper(taskController.getTaskById));

router.patch(
  '/:id',
  validate(updateTaskSchema),
  asyncWrapper(taskController.updateTask)
);

router.delete('/:id', asyncWrapper(taskController.deleteTask));

export default router;
