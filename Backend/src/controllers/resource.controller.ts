import { Request, Response } from "express";
import { ResourceService } from "../services/resource.service";

export class ResourceController {
  static async create(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    const { resourceType, quantity } = req.body;
    if (!resourceType || !quantity) {
      res.status(400).json({
        success: false,
        message: "resourceType and quantity are required"
      });
      return;
    }
    const resource = await ResourceService.createResource(
      req.user.ngoId,
      { resourceType, quantity: Number(quantity) }
    );
    res.status(201).json({ success: true, data: resource });
  }

  static async getMine(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    const resources = await ResourceService.getResourcesByNGO(req.user.ngoId);
    res.json({ success: true, data: resources });
  }

  static async update(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    const { id } = req.params;
    const { resourceType, quantity } = req.body;
    if (!resourceType && quantity === undefined) {
      res.status(400).json({
        success: false,
        message: "resourceType or quantity required"
      });
      return;
    }
    try {
      const updated = await ResourceService.updateResource(
        id,
        req.user.ngoId,
        {
          resourceType,
          quantity: quantity !== undefined ? Number(quantity) : undefined
        }
      );
      if (!updated) {
        res.status(404).json({ success: false, message: "Resource not found" });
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
      const updated = await ResourceService.deactivateResource(
        id,
        req.user.ngoId
      );
      if (!updated) {
        res.status(404).json({ success: false, message: "Resource not found" });
        return;
      }
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(403).json({ success: false, message: String(err) });
    }
  }
}
