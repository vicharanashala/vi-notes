import jwt from "jsonwebtoken";

export function signAuthToken(payload, secret, expiresIn) {
  return jwt.sign(payload, secret, { expiresIn });
}
