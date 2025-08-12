import { Request, Response } from "express";
import { UserModel } from "../models/user.model";
import z from "zod";
import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";

export const signup = async (req: Request, res: Response) => {
  const requiredBody = z.object({
    fullName: z
      .string({ error: "Full name should be a string." })
      .min(4, { error: "Full name should be at least 4 characters long." })
      .max(100, {
        error: "Full name should be less than 100 characters long.",
      }),
    username: z
      .string({ error: "Username should be a string." })
      .min(4, { error: "Username should be at least 4 characters long." })
      .max(100, {
        error: "Username should be less than 100 characters long.",
      }),
    password: z.string({ error: "Password is required" }),
  });

  const parsedBody = requiredBody.safeParse(req.body);

  if (!parsedBody.success) {
    return res.status(401).json({
      status: false,
      message: "Invalid data format",
      errors: parsedBody.error.issues[0].message,
    });
  }

  const { fullName, username, password }: z.infer<typeof requiredBody> =
    parsedBody.data;

  try {
    const newUser = await UserModel.create({
      fullName,
      username,
      password,
    });

    const { password: _, ...safeUser } = newUser.toObject();

    res.status(201).json({
      status: true,
      message: "User registered successfully.",
      user: safeUser,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Error in registering user. Please try again.",
    });
  }
};

export const login = async (req: Request, res: Response) => {
  const requiredBody = z.object({
    username: z
      .string({ error: "Username is required." })
      .min(4, { error: "Username should be at least 4 characters long." })
      .max(100, {
        error: "Username should be less than 100 characters long.",
      }),
    password: z
      .string({ error: "Password is required" })
      .min(8, { error: "Password should be at least 8 characters long." })
      .max(100, { error: "Password should be less than 100 characters long." }),
  });

  const parsedBody = requiredBody.safeParse(req.body);

  if (!parsedBody.success) {
    return res.status(401).json({
      status: false,
      message: "Invalid data format.",
      error: parsedBody.error.issues[0].message,
    });
  }

  const { username, password }: z.infer<typeof requiredBody> = parsedBody.data;

  try {
    const user = await UserModel.findOne({
      username,
    });

    if (!user) {
      return res
        .status(404)
        .json({ status: false, message: "No user found with this username." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res
        .status(403)
        .json({ status: false, message: "Invalid credentials." });
    }

    const token = jwt.sign(
      {
        username: user.username,
      },
      `${process.env.JWT_SECRET}`
    );

    res.cookie("token", token);
    res.status(200).json({ status: true, message: "Sign in successful." });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Error in signing in. Please try again.",
      error: error,
    });
  }
};

export const getMyDetails = async (req: Request, res: Response) => {
  const { token } = req.cookies;

  if (!token) {
    return res
      .status(401)
      .json({ status: false, message: "Invalid or missing token." });
  }

  try {
    const decoded = jwt.verify(
      token,
      `${process.env.JWT_SECRET}`
    ) as JwtPayload;

    const { username } = decoded;

    const user = await UserModel.findOne({
      username,
    });

    if (!user) {
      return res
        .status(401)
        .json({ status: false, message: "Invalid or malformed token" });
    }

    const { password: _, ...safeUser } = user.toObject();

    res.status(200).json({
      status: true,
      message: "User details fetched successfully.",
      user: safeUser,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Error in fetching user data. Please try again.",
    });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    res.clearCookie("token");
    res.status(200).json({ status: true, message: "Logged out successfully." });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Error while logging out. Please try again.",
    });
  }
};
