import type { Request, RequestHandler, Response } from "express";
import { clearAuthCookies, setAuthCookies } from "../utils/cookies.js";
import { refreshTokens } from "../services/refresh.service.js";

const getRefreshToken = (req: Request): string | undefined => {
  const cookieToken = req.cookies?.refresh_token;
  if (typeof cookieToken === "string" && cookieToken) {
    return cookieToken;
  }

  if (typeof req.body?.refreshToken === "string" && req.body.refreshToken) {
    return req.body.refreshToken;
  }

  return undefined;
};

export const refreshController: RequestHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const result = await refreshTokens(getRefreshToken(req));

    if (!result.success) {
      clearAuthCookies(res, req);
      res.status(401).json({ message: result.message });
      return;
    }

    setAuthCookies(
      res,
      {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
      req,
    );

    res.status(200).json({
      message: "Token rafraichi avec succes",
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (error) {
    console.error("Erreur lors du rafraichissement du token", error);
    res.status(500).json({
      message: "Erreur lors du rafraichissement du token",
    });
  }
};
