import bcrypt from 'bcrypt';
import User from '../models/User.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../middleware/jwt.js';

function createAppError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function register({ name, email, password }) {
  const user = await User.create({ name, email, password });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  return {
    user: formatUser(user),
    accessToken,
    refreshToken,
  };
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw createAppError(
      'Invalid email or password',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw createAppError(
      'Invalid email or password',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  return {
    user: formatUser(user),
    accessToken,
    refreshToken,
  };
}

async function refresh(refreshToken) {
  let decoded;

  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw createAppError(
        'Refresh token has expired',
        401,
        'REFRESH_TOKEN_EXPIRED'
      );
    }

    throw createAppError(
      'Invalid refresh token',
      401,
      'INVALID_REFRESH_TOKEN'
    );
  }

  const user = await User.findById(decoded.userId);

  if (!user) {
    throw createAppError(
      'Invalid refresh token',
      401,
      'INVALID_REFRESH_TOKEN'
    );
  }

  const accessToken = signAccessToken(user);

  return { accessToken };
}

export { register, login, refresh };
