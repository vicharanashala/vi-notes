import type { Request, Response, NextFunction } from "express";
import { ENV } from "../env";

export const errorMiddleware = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    error: ENV.NODE_ENV === "production" ? "Internal server error" : err.message,
  });
};
