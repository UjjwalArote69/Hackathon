import { Request, Response } from "express";
import { NeedService } from "../services/need.service";
import { Urgency } from "../models/need.model";

export class NeedController {
  static async create(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    const { resourceType, quantity, urgency, deadline } = req.body;
    if (!resourceType || !quantity || !urgency) {
      res.status(400).json({
        success: false,
        message: "resourceType, quantity, urgency are required"
      });
      return;
    }
    const parsedDeadline =
      deadline !== undefined ? new Date(deadline) : undefined;
    const need = await NeedService.createNeed(req.user.ngoId, {
      resourceType,
      quantity: Number(quantity),
      urgency: urgency as Urgency,
      deadline: parsedDeadline
    });
    res.status(201).json({ success: true, data: need });
  }

  static async getMine(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    const needs = await NeedService.getNeedsByNGO(req.user.ngoId);
    res.json({ success: true, data: needs });
  }

  static async update(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    const { id } = req.params;
    const { resourceType, quantity, urgency, deadline } = req.body;
    if (
      !resourceType &&
      quantity === undefined &&
      !urgency &&
      deadline === undefined
    ) {
      res.status(400).json({
        success: false,
        message:
          "At least one of resourceType, quantity, urgency, deadline is required"
      });
      return;
    }
    try {
      const updated = await NeedService.updateNeed(
        id,
        req.user.ngoId,
        {
          resourceType,
          quantity: quantity !== undefined ? Number(quantity) : undefined,
          urgency: urgency as Urgency,
          deadline: deadline ? new Date(deadline) : undefined
        }
      );
      if (!updated) {
        res.status(404).json({ success: false, message: "Need not found" });
        return;
      }
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(403).json({ success: false, message: String(err) });
    }
  }

  static async deactivate(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    const { id } = req.params;
    try {
      const updated = await NeedService.deactivateNeed(id, req.user.ngoId);
      if (!updated) {
        res.status(404).json({ success: false, message: "Need not found" });
        return;
      }
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(403).json({ success: false, message: String(err) });
    }
  }
}
