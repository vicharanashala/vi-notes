import type { Request, Response, NextFunction } from "express";

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    return next();
  } catch (err) {
    console.error("requireAuth error:", err);

    return res.status(401).json({ message: "Unauthorized" });
  }
};
