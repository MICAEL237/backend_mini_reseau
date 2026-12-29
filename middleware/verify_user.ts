import type { RequestHandler } from "express";
import { jwtVerify } from "jose";

const getAccessToken = (req: Parameters<RequestHandler>[0]): string | undefined => {
  const cookieToken = req.cookies?.access_token;
  if (typeof cookieToken === "string") {
    return cookieToken;
  }

  const authorization = req.headers.authorization;
  if (authorization?.startsWith("Bearer ")) {
    return authorization.slice(7);
  }

  return undefined;
};

export const verifyUser: RequestHandler = async (req, res, next) => {
  const token = getAccessToken(req);

  if (!token) {
    res.status(401).json({ message: "Utilisateur non authentifie" });
    return;
  }

  const secret = process.env.ACESS_TOKEN ?? process.env.ACCESS_TOKEN;
  if (!secret) {
    res.status(500).json({ message: "Configuration du token invalide" });
    return;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] },
    );

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      (payload.role !== "client" && payload.role !== "admin")
    ) {
      res.status(401).json({ message: "Token invalide" });
      return;
    }

    req.user = {
      ...payload,
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };

    next();
  } catch {
    res.status(401).json({ message: "Token invalide ou expire" });
  }
};
