import { jwtVerify, SignJWT } from "jose";

export type TokenPayload = {
  id: string;
  email: string;
  role: "client" | "admin";
};

const getSecret = (name: "ACESS_TOKEN" | "REFRESH_TOKEN"): Uint8Array => {
  // Compat: accepte ACCESS_TOKEN si ACESS_TOKEN (nom historique) est absent.
  const envName =
    name === "ACESS_TOKEN" && !process.env.ACESS_TOKEN && process.env.ACCESS_TOKEN
      ? "ACCESS_TOKEN"
      : name;
  const secret = process.env[envName];

  if (!secret) {
    throw new Error(`Variable d'environnement ${name} manquante`);
  }

  return new TextEncoder().encode(secret);
};

export const signAccessToken = async ({
  id,
  email,
  role,
}: TokenPayload): Promise<string> => {
  return new SignJWT({ email, role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getSecret("ACESS_TOKEN"));
};

export const signRefreshToken = async ({
  id,
  email,
  role,
}: TokenPayload): Promise<string> => {
  return new SignJWT({ email, role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret("REFRESH_TOKEN"));
};

export const verifyRefreshToken = async (token: string): Promise<TokenPayload> => {
  const { payload } = await jwtVerify(token, getSecret("REFRESH_TOKEN"), {
    algorithms: ["HS256"],
  });

  if (
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    (payload.role !== "client" && payload.role !== "admin")
  ) {
    throw new Error("Refresh token invalide");
  }

  return {
    id: payload.sub,
    email: payload.email,
    role: payload.role,
  };
};
