import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";

function unauthorized(res) {
  return res.status(401).json({ message: "Unauthorized." });
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return unauthorized(res);
    }

    const token = authHeader.slice(7);
    const payload = jwt.verify(token, env.jwtSecret);

    if (!payload?.sub) {
      return unauthorized(res);
    }

    const user = await User.findById(payload.sub).select("_id email createdAt");
    if (!user) {
      return unauthorized(res);
    }

    req.user = {
      id: user._id,
      email: user.email,
      createdAt: user.createdAt,
    };

    next();
  } catch (_error) {
    return unauthorized(res);
  }
}
