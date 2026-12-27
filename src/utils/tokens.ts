import { SignJWT } from "jose";

export type TokenPayload = {
  id: string;
  email: string;
  role: string;
};

const getSecret = (name: "ACESS_TOKEN" | "REFRESH_TOKEN"): Uint8Array => {
  const secret = process.env[name];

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
