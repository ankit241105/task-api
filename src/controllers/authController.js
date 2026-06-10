import * as authService from '../services/authService.js';
import {
  setAuthCookies,
  setAccessTokenCookie,
  REFRESH_TOKEN_COOKIE,
} from '../middleware/cookies.js';

export async function register(req, res) {
  const { user, accessToken, refreshToken } = await authService.register(req.body);

  setAuthCookies(res, accessToken, refreshToken);

  res.status(201).json({
    message: 'User registered successfully',
    data: { user },
  });
}

export async function login(req, res) {
  const { user, accessToken, refreshToken } = await authService.login(req.body);

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json({
    message: 'Login successful',
    data: { user },
  });
}

export async function refresh(req, res) {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];

  if (!refreshToken) {
    return res.status(401).json({
      error: {
        message: 'Refresh token required',
        code: 'REFRESH_TOKEN_REQUIRED',
      },
    });
  }

  const { accessToken } = await authService.refresh(refreshToken);

  setAccessTokenCookie(res, accessToken);

  res.status(200).json({
    message: 'Access token refreshed',
  });
}
