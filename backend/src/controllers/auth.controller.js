import { User } from "../models/User.js";
import { signAuthToken } from "../utils/jwt.js";
import { env } from "../config/env.js";

function buildUserResponse(user) {
  return {
    id: user._id,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function validateEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  return typeof password === "string" && password.length >= 8;
}

export async function register(req, res) {
  try {
    const { email, password } = req.body;

    if (!validateEmail(email) || !validatePassword(password)) {
      return res.status(400).json({
        message: "Please provide a valid email and a password with at least 8 characters.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    const passwordHash = await User.hashPassword(password);
    const username = normalizedEmail;
    const user = await User.create({ username, email: normalizedEmail, passwordHash });

    const token = signAuthToken({ sub: user._id.toString() }, env.jwtSecret, env.jwtExpiresIn);

    return res.status(201).json({
      message: "Registration successful.",
      token,
      user: buildUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Registration failed.", error: error.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!validateEmail(email) || !validatePassword(password)) {
      return res.status(400).json({
        message: "Please provide a valid email and password.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isValidPassword = await user.comparePassword(password);

    if (!isValidPassword) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signAuthToken({ sub: user._id.toString() }, env.jwtSecret, env.jwtExpiresIn);

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: buildUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed.", error: error.message });
  }
}

export async function me(req, res) {
  return res.status(200).json({ user: req.user });
}
