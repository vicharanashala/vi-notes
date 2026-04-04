import { Request, Response } from "express";
import { User } from "../models/User";
import { signToken } from "../utils/jwt";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function signup(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ message: "Email and password are required" });
    return;
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ message: "Invalid email format" });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ message: "Password must be at least 8 characters" });
    return;
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    res.status(409).json({ message: "Email already registered" });
    return;
  }

  const user = await User.create({ email, password });
  const token = signToken(user.id);

  res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email
    }
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ message: "Email and password are required" });
    return;
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const token = signToken(user.id);

  res.status(200).json({
    token,
    user: {
      id: user.id,
      email: user.email
    }
  });
}
