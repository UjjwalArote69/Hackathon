import { Request, Response } from "express";
import { NGO } from "../models/ngo.model";

export class NGOController {
  static async getMe(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    const ngo = await NGO.findById(req.user.ngoId);
    if (!ngo) {
      res.status(404).json({ success: false, message: "NGO not found" });
      return;
    }
    res.json({
      success: true,
      data: {
        ngoId: ngo._id,
        name: ngo.name,
        email: ngo.email
      }
    });
  }
}
