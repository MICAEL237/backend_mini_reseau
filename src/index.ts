import dotenv from "dotenv";
import http from "node:http";
import { app } from "./app.js";
import prisma from "./config/prisma.js";
import { initSocketServer } from "./realtime/socket.js";
dotenv.config();

const PORT = process.env.PORT || 4000;

const start = async () => {
  await prisma.$connect();

  const httpServer = http.createServer(app);
  const io = initSocketServer(httpServer);

  httpServer.listen(PORT, () => {
    console.log(
      `votre application est bien demmaree au http://localhost:${PORT}`,
    );
  });

  const shutdown = () => {
    io.close(() => {
      prisma.$disconnect().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

start().catch((error) => {
  console.error("Erreur lors du demarrage du serveur", error);
  process.exit(1);
});
