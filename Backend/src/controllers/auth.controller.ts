import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { NGO } from "../models/ngo.model";
import { generateToken } from "../middleware/auth.middleware";

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { name, email, password, latitude, longitude } = req.body;

      if (
        !name ||
        !email ||
        !password ||
        latitude === undefined ||
        longitude === undefined
      ) {
        res.status(400).json({
          success: false,
          message:
            "name, email, password, latitude, longitude are required"
        });
        return;
      }

      const existing = await NGO.findOne({ email: email.toLowerCase() });
      if (existing) {
        res
          .status(409)
          .json({ success: false, message: "Email already registered" });
        return;
      }

      const hash = await bcrypt.hash(password, 10);

      const ngo = await NGO.create({
        name: name.trim(),
        email: email.toLowerCase(),
        password: hash,
        location: {
          type: "Point",
          coordinates: [Number(longitude), Number(latitude)]
        }
      });

      const token = generateToken(ngo._id.toString(), ngo.email);

      res.status(201).json({
        success: true,
        message: "NGO registered",
        token,
        data: {
          ngoId: ngo._id,
          name: ngo.name,
          email: ngo.email
        }
      });
    } catch (err) {
      console.error("Register error:", err);
      res
        .status(500)
        .json({ success: false, message: "Registration failed" });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res
          .status(400)
          .json({ success: false, message: "email and password required" });
        return;
      }

      const ngo = await NGO.findOne({ email: email.toLowerCase() }).select(
        "+password"
      );
      if (!ngo) {
        res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
        return;
      }

      const valid = await bcrypt.compare(password, ngo.password);
      if (!valid) {
        res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
        return;
      }

      const token = generateToken(ngo._id.toString(), ngo.email);
      res.json({
        success: true,
        message: "Login successful",
        token,
        data: {
          ngoId: ngo._id,
          name: ngo.name,
          email: ngo.email
        }
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ success: false, message: "Login failed" });
    }
  }
}
