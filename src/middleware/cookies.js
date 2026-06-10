const ACCESS_TOKEN_MAX_AGE_MS = 15 * 60 * 1000;
const REFRESH_TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export const ACCESS_TOKEN_COOKIE = 'accessToken';
export const REFRESH_TOKEN_COOKIE = 'refreshToken';

function getCookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge,
    path: '/',
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie(
    ACCESS_TOKEN_COOKIE,
    accessToken,
    getCookieOptions(ACCESS_TOKEN_MAX_AGE_MS)
  );
  res.cookie(
    REFRESH_TOKEN_COOKIE,
    refreshToken,
    getCookieOptions(REFRESH_TOKEN_MAX_AGE_MS)
  );
}

export function setAccessTokenCookie(res, accessToken) {
  res.cookie(
    ACCESS_TOKEN_COOKIE,
    accessToken,
    getCookieOptions(ACCESS_TOKEN_MAX_AGE_MS)
  );
}

export function clearAuthCookies(res) {
  const clearOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  };

  res.clearCookie(ACCESS_TOKEN_COOKIE, clearOptions);
  res.clearCookie(REFRESH_TOKEN_COOKIE, clearOptions);
}
