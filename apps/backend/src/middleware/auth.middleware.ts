import type { Request, Response, NextFunction } from "express";
import { auth } from "../auth";
import { fromNodeHeaders } from "better-auth/node";

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const sessionData = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    req.session = sessionData?.session ?? null;
    req.user = sessionData?.user ?? null;
  } catch (error) {
    console.error("Auth middleware error:", error);

    req.session = null;
    req.user = null;
  }

  next();
}
