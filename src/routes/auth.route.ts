import { Router } from "express";
import {
  hashPassword,
  preventDuplicateUser,
} from "../middleware/auth.middleware";
import {
  getMyDetails,
  login,
  logout,
  signup,
} from "../controllers/auth.controllers";

const userRouter = Router();

userRouter.post("/signup", preventDuplicateUser, hashPassword, signup);
userRouter.post("/login", login);
userRouter.get("/me", getMyDetails);
userRouter.get("/logout", logout);

export { userRouter };
