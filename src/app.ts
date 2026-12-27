import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter } from "./auth/routes/router.js";
import { usersRouter } from "./users/routes/router.js";
import { publicationsRouter } from "./publications/routes/router.js";
import { verifyUser } from "../middleware/verify_user.js";

export const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use("/auth", authRouter);
app.use("/uploads", express.static("uploads"));

app.use(verifyUser)
app.use("/users", usersRouter);
app.use("/publications", publicationsRouter);

