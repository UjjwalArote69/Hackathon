import { INeed, Urgency } from "../models/need.model";
import { IResource } from "../models/resource.model";
import { calculateDistance, normalizeDistanceScore,
  normalizeQuantityScore, getUrgencyWeight } from "../utils/distance.util";

export interface IGeoLocation {
  type: "Point";
  coordinates: [number, number];
}

export interface IMatchResultPlain {
  resourceId: string;
  ngoId: string;
  distance: number;
  score: number;
  quantityMatch: number;
}

export interface MatchingEngineInput {
  need: INeed;
  resources: IResource[];
  ngoLocations: Map<string, IGeoLocation>;
  maxDistanceKm: number;
}

export const matchResourcesToNeed = (
  input: MatchingEngineInput
): IMatchResultPlain[] => {
  const { need, resources, ngoLocations, maxDistanceKm } = input;

  const needLocation = ngoLocations.get(need.ngoId.toString());
  if (!needLocation) return [];

  const [needLon, needLat] = needLocation.coordinates;

  const candidates = resources.filter(
    (r) =>
      r.isActive &&
      r.resourceType === need.resourceType &&
      r.ngoId.toString() !== need.ngoId.toString()
  );

  const matches: IMatchResultPlain[] = [];

  for (const r of candidates) {
    const loc = ngoLocations.get(r.ngoId.toString());
    if (!loc) continue;
    const [rLon, rLat] = loc.coordinates;

    const distance = calculateDistance(needLon, needLat, rLon, rLat);
    if (distance > maxDistanceKm) continue;

    const distanceScore = normalizeDistanceScore(distance, maxDistanceKm);
    const quantityScore = normalizeQuantityScore(r.quantity, need.quantity);
    const urgencyWeight = getUrgencyWeight(need.urgency as Urgency);

    const composite =
      (distanceScore * 0.4 + quantityScore * 0.4) * urgencyWeight * 0.2 +
      distanceScore * 0.4 +
      quantityScore * 0.4;

    const finalScore = Math.min(composite, 1);

    matches.push({
      resourceId: r._id.toString(),
      ngoId: r.ngoId.toString(),
      distance,
      score: finalScore,
      quantityMatch: Math.min(r.quantity, need.quantity)
    });
  }

  return matches.sort((a, b) => b.score - a.score);
};
