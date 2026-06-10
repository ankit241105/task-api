import { verifyAccessToken } from './jwt.js';
import { ACCESS_TOKEN_COOKIE } from './cookies.js';

function auth(req, res, next) {
  const token = req.cookies?.[ACCESS_TOKEN_COOKIE];

  if (!token) {
    return res.status(401).json({
      error: {
        message: 'Authentication required',
        code: 'UNAUTHORIZED',
      },
    });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: {
          message: 'Access token has expired',
          code: 'TOKEN_EXPIRED',
        },
      });
    }

    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: {
          message: 'Invalid access token',
          code: 'INVALID_TOKEN',
        },
      });
    }

    return next(err);
  }
}

export default auth;
