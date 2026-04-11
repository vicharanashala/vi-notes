import type { Session } from "../auth";

declare global {
  namespace Express {
    interface Request {
      session: Session["session"] | null;
      user: Session["user"] | null;
    }
  }
}
