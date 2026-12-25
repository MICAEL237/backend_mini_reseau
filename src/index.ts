import dotenv from "dotenv";
import { app } from "./app.js";
import  prisma  from "./config/prisma.js";
dotenv.config();

const PORT = process.env.PORT || 4000;

const start = () => {
  prisma.$connect();

  app.listen(PORT, () => {
    console.log(
      `votre application est bien demmaree au http://localhost:${PORT}`,
    );
  });
};

start()
prisma.$disconnect()
