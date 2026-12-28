import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { jwtVerify } from "jose";
import prisma from "../config/prisma.js";
import { getAllowedOrigins } from "../config/cors.js";

export type SocketUser = {
  id: string;
  email: string;
  role: "client" | "admin";
};

let io: Server | null = null;

const parseCookies = (cookieHeader?: string): Record<string, string> => {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(";")) {
    const separatorIndex = part.indexOf("=");
    if (separatorIndex === -1) continue;
    const key = part.slice(0, separatorIndex).trim();
    const value = part.slice(separatorIndex + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  }

  return cookies;
};

const extractAccessToken = (socket: Socket): string | undefined => {
  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === "string" && authToken.trim()) {
    const trimmed = authToken.trim();
    return trimmed.startsWith("Bearer ") ? trimmed.slice(7) : trimmed;
  }

  const authorization = socket.handshake.headers.authorization;
  if (typeof authorization === "string" && authorization.startsWith("Bearer ")) {
    return authorization.slice(7);
  }

  return parseCookies(socket.handshake.headers.cookie).access_token;
};

const extractRefreshToken = (socket: Socket): string | undefined => {
  const authRefresh = socket.handshake.auth?.refreshToken;
  if (typeof authRefresh === "string" && authRefresh.trim()) {
    return authRefresh.trim();
  }
  return parseCookies(socket.handshake.headers.cookie).refresh_token;
};

const verifyTokenSub = async (
  token: string,
  secret: string,
): Promise<string | undefined> => {
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
    });
    return typeof payload.sub === "string" ? payload.sub : undefined;
  } catch {
    return undefined;
  }
};

const authenticateSocket = async (socket: Socket): Promise<SocketUser | null> => {
  let userId: string | undefined;

  const accessToken = extractAccessToken(socket);
  const accessSecret = process.env.ACESS_TOKEN;
  if (accessToken && accessSecret) {
    userId = await verifyTokenSub(accessToken, accessSecret);
  }

  // L'access_token expire au bout de 15 min : on accepte aussi le refresh_token
  // present dans les cookies pour garder une session WebSocket valide.
  if (!userId) {
    const refreshToken = extractRefreshToken(socket);
    const refreshSecret = process.env.REFRESH_TOKEN;
    if (refreshToken && refreshSecret) {
      userId = await verifyTokenSub(refreshToken, refreshSecret);
    }
  }

  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });

  if (!user) return null;

  return { id: user.id, email: user.email, role: user.role };
};

export const initSocketServer = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: getAllowedOrigins(),
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const user = await authenticateSocket(socket);
      if (!user) {
        next(new Error("Utilisateur non authentifie"));
        return;
      }
      socket.data.user = user;
      next();
    } catch {
      next(new Error("Authentification WebSocket echouee"));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.data.user as SocketUser;

    void socket.join(`user:${user.id}`);
    if (user.role === "admin") {
      void socket.join("admins");
    }

    socket.emit("notifications:ready", {
      userId: user.id,
      role: user.role,
    });
  });

  return io;
};

export const getIO = (): Server | null => io;
