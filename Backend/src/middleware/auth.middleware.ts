import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface JWTPayload {
  ngoId: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: { ngoId: string; email: string };
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ success: false, message: "Unauthorized" });
    return;
  }
  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JWTPayload;
    req.user = { ngoId: decoded.ngoId, email: decoded.email };
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid token" });
  }
};

export const generateToken = (ngoId: string, email: string): string => {
  return jwt.sign({ ngoId, email }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRY
  });
};
