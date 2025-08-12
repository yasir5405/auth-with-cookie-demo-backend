import express from "express";
import dotenv from "dotenv";
import path from "path";
import { connectDB } from "./config/db";
import { userRouter } from "./routes/auth.route";
import cookieParser from "cookie-parser";
import cors from "cors";
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    credentials: true,
    origin: "http://localhost:5173",
  })
);

// connect DB
connectDB();

app.get("/", (req, res) => {
  res
    .status(200)
    .json({ status: true, message: "Welcome to auth with cookies demo." });
});

app.use("/api/v1", userRouter);

app.listen(PORT, () => {
  console.log(`The server is running on: http://localhost:${PORT}`);
});
