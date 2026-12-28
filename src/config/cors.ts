const LOCAL_ORIGINS = ["http://localhost:3000", "http://localhost:3001"];

export const getAllowedOrigins = (): string[] => {
  const fromEnv = (process.env.FRONTEND_URL ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return [...new Set([...fromEnv, ...LOCAL_ORIGINS])];
};
