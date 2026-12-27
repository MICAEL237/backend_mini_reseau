import dotenv from "dotenv";
import { app } from "./app.js";
import  prisma  from "./config/prisma.js";
import crypto from "node:crypto"
dotenv.config();

// const chaine = crypto.randomBytes(256).toString("hex")

const PORT = process.env.PORT || 4000;

const start = () => {
  prisma.$connect();

  app.listen(PORT, () => {
    // console.log(chaine)
    console.log(
      `votre application est bien demmaree au http://localhost:${PORT}`,
    );
  });
};

start()
prisma.$disconnect()
