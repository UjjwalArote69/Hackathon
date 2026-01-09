import { Need, INeed, Urgency } from "../models/need.model";

export class NeedService {
  static async createNeed(
    ngoId: string,
    data: {
      resourceType: string;
      quantity: number;
      urgency: Urgency;
      deadline?: Date;
    }
  ): Promise<INeed> {
    const need = await Need.create({
      ...data,
      resourceType: data.resourceType.toLowerCase(),
      ngoId,
      isActive: true
    });
    return need;
  }

  static async getNeedsByNGO(ngoId: string): Promise<INeed[]> {
    return Need.find({ ngoId, isActive: true }).lean().exec();
  }

  static async getAllActiveNeeds(): Promise<INeed[]> {
    return Need.find({ isActive: true }).lean().exec();
  }

  static async updateNeed(
    needId: string,
    ngoId: string,
    data: {
      resourceType?: string;
      quantity?: number;
      urgency?: Urgency;
      deadline?: Date;
    }
  ): Promise<INeed | null> {
    const need = await Need.findById(needId);
    if (!need) return null;
    if (need.ngoId.toString() !== ngoId) {
      throw new Error("Unauthorized to update this need");
    }
    if (data.resourceType) need.resourceType = data.resourceType.toLowerCase();
    if (typeof data.quantity === "number") need.quantity = data.quantity;
    if (data.urgency) need.urgency = data.urgency;
    if (data.deadline) need.deadline = data.deadline;
    await need.save();
    return need;
  }

  static async deactivateNeed(
    needId: string,
    ngoId: string
  ): Promise<INeed | null> {
    const need = await Need.findById(needId);
    if (!need) return null;
    if (need.ngoId.toString() !== ngoId) {
      throw new Error("Unauthorized to deactivate this need");
    }
    need.isActive = false;
    await need.save();
    return need;
  }
}
