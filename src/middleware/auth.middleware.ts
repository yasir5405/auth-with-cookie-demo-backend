import bcrypt from "bcrypt";
import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { UserModel } from "../models/user.model";

export const preventDuplicateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { username } = req.body;
  try {
    const doesUserExists = await UserModel.findOne({
      username,
    });
    if (doesUserExists) {
      return res
        .status(403)
        .json({ status: false, message: "Username already taken." });
    }
    next();
  } catch (error) {
    return res
      .status(400)
      .json({ status: false, message: "Internal Server Error." });
  }
};

export const hashPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const requiredBody = z.object({
    password: z
      .string({ error: "Password is required." })
      .min(8, { error: "Password should be at least 8 characters long" })
      .max(100, { error: "Password should be less than 100 characters long." }),
  });
  const parsedBody = requiredBody.safeParse(req.body);

  if (!parsedBody.success) {
    return res.status(401).json({
      status: false,
      message: "Invalid data format",
      errors: parsedBody.error.issues[0].message,
    });
  }

  const { password } = parsedBody.data;

  if (!password) {
    return res
      .status(401)
      .json({ status: false, message: "Password is required." });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    req.body.password = hashedPassword;
    next();
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Error in hashing password.",
    });
  }
};
