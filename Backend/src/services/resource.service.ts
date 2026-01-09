import { Resource, IResource } from "../models/resource.model";

export class ResourceService {
  static async createResource(
    ngoId: string,
    data: { resourceType: string; quantity: number }
  ): Promise<IResource> {
    const resource = await Resource.create({
      ...data,
      resourceType: data.resourceType.toLowerCase(),
      ngoId,
      isActive: true
    });
    return resource;
  }

  static async getResourcesByNGO(ngoId: string): Promise<IResource[]> {
    return Resource.find({ ngoId, isActive: true }).lean().exec();
  }

  static async getAllActiveResources(): Promise<IResource[]> {
    return Resource.find({ isActive: true }).lean().exec();
  }

  static async updateResource(
    resourceId: string,
    ngoId: string,
    data: { resourceType?: string; quantity?: number }
  ): Promise<IResource | null> {
    const resource = await Resource.findById(resourceId);
    if (!resource) return null;
    if (resource.ngoId.toString() !== ngoId) {
      throw new Error("Unauthorized to update this resource");
    }
    if (data.resourceType) {
      resource.resourceType = data.resourceType.toLowerCase();
    }
    if (typeof data.quantity === "number") {
      resource.quantity = data.quantity;
    }
    await resource.save();
    return resource;
  }

  static async deactivateResource(
    resourceId: string,
    ngoId: string
  ): Promise<IResource | null> {
    const resource = await Resource.findById(resourceId);
    if (!resource) return null;
    if (resource.ngoId.toString() !== ngoId) {
      throw new Error("Unauthorized to deactivate this resource");
    }
    resource.isActive = false;
    await resource.save();
    return resource;
  }
}
