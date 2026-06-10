import express from 'express';
import * as authController from '../controllers/authController.js';
import asyncWrapper from '../utils/asyncWrapper.js';
import { validate, registerSchema, loginSchema } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/register',
  validate(registerSchema),
  asyncWrapper(authController.register)
);

router.post('/login', validate(loginSchema), asyncWrapper(authController.login));

router.post('/refresh', asyncWrapper(authController.refresh));

export default router;
