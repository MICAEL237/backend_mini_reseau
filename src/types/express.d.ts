import type { JWTPayload } from "jose";

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload & {
        id: string;
        email: string;
        role: "client" | "admin";
      };
    }
  }
}

export {};
