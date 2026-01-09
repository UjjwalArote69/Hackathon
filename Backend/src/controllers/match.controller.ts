import { Request, Response } from "express";
import { Need } from "../models/need.model";
import { Resource } from "../models/resource.model";
import { NGO } from "../models/ngo.model";
import { Match } from "../models/match.model";
import { matchResourcesToNeed } from "../services/matching.engine";
import { env } from "../config/env";

export class MatchController {
  static async run(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const needs = await Need.find({ isActive: true }).lean().exec();
    const resources = await Resource.find({ isActive: true }).lean().exec();
    if (!needs.length) {
      res.json({
        success: true,
        message: "No active needs",
        data: { needsProcessed: 0, matchesCreated: 0 }
      });
      return;
    }

    const ngoIds = new Set<string>();
    needs.forEach((n) => ngoIds.add(n.ngoId.toString()));
    resources.forEach((r) => ngoIds.add(r.ngoId.toString()));

    const ngos = await NGO.find({ _id: { $in: [...ngoIds] } }).lean().exec();
    const locationMap = new Map<string, { type: "Point"; coordinates: [number, number] }>();
    ngos.forEach((n) => {
      locationMap.set(n._id.toString(), n.location as any);
    });

    let matchesCreated = 0;

    for (const need of needs) {
      const results = matchResourcesToNeed({
        need: need as any,
        resources: resources as any,
        ngoLocations: locationMap,
        maxDistanceKm: env.GEOSPATIAL_RADIUS_KM
      }).slice(0, 10);

      for (const m of results) {
        const exists = await Match.findOne({
          needId: need._id,
          resourceId: m.resourceId
        });
        if (!exists) {
          await Match.create({
            needId: need._id,
            resourceId: m.resourceId,
            score: m.score,
            status: "pending"
          });
          matchesCreated++;
        }
      }
    }

    res.json({
      success: true,
      message: "Matching run completed",
      data: { needsProcessed: needs.length, matchesCreated }
    });
  }

  static async getMyMatches(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const myNeeds = await Need.find({
      ngoId: req.user.ngoId,
      isActive: true
    })
      .select("_id")
      .lean()
      .exec();

    if (!myNeeds.length) {
      res.json({ success: true, data: [] });
      return;
    }

    const needIds = myNeeds.map((n) => n._id);
    const matches = await Match.find({ needId: { $in: needIds } })
      .populate("needId", "resourceType quantity urgency deadline")
      .populate("resourceId", "resourceType quantity ngoId")
      .lean()
      .exec();

    const supplierIds = new Set<string>();
    matches.forEach((m: any) => {
      if (m.resourceId?.ngoId) {
        supplierIds.add(m.resourceId.ngoId.toString());
      }
    });

    const suppliers = await NGO.find({ _id: { $in: [...supplierIds] } })
      .select("_id name")
      .lean()
      .exec();

    const supplierMap = new Map<string, string>();
    suppliers.forEach((s) => supplierMap.set(s._id.toString(), s.name));

    const formatted = matches.map((m: any) => {
      const supplierId = m.resourceId?.ngoId?.toString();
      return {
        matchId: m._id,
        status: m.status,
        score: m.score,
        need: {
          needId: m.needId?._id,
          resourceType: m.needId?.resourceType,
          quantityNeeded: m.needId?.quantity,
          urgency: m.needId?.urgency,
          deadline: m.needId?.deadline
        },
        resource: {
          resourceId: m.resourceId?._id,
          resourceType: m.resourceId?.resourceType,
          quantityAvailable: m.resourceId?.quantity
        },
        supplier: supplierId
          ? { ngoId: supplierId, name: supplierMap.get(supplierId) }
          : null,
        createdAt: m.createdAt
      };
    });

    res.json({ success: true, data: formatted });
  }
}
