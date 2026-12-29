import type { CookieOptions, Request, Response } from "express";

const ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1000;
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const isLocalHttpRequest = (req?: Request): boolean => {
  if (!req) return false;

  const host = (req.hostname || "").replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
    return true;
  }

  const origin = req.get("origin") ?? "";
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
};

export const getBaseCookieOptions = (req?: Request): CookieOptions => {
  const isLocalHttp = isLocalHttpRequest(req);
  const isSecure = process.env.NODE_ENV === "production" && !isLocalHttp;
  const domain = process.env.COOKIE_DOMAIN?.trim() || undefined;

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: isSecure ? "none" : "lax",
    path: "/",
    ...(domain && !isLocalHttp ? { domain } : {}),
  };
};

export const setAuthCookies = (
  res: Response,
  tokens: { accessToken: string; refreshToken: string },
  req?: Request,
): void => {
  const baseOptions = getBaseCookieOptions(req);

  res.cookie("access_token", tokens.accessToken, {
    ...baseOptions,
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });
  res.cookie("refresh_token", tokens.refreshToken, {
    ...baseOptions,
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
};

export const clearAuthCookies = (res: Response, req?: Request): void => {
  const baseOptions = getBaseCookieOptions(req);
  res.clearCookie("access_token", baseOptions);
  res.clearCookie("refresh_token", baseOptions);
};
