export const calculateDistance = (
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number
): number => {
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (deg: number): number => (deg * Math.PI) / 180;

export const normalizeDistanceScore = (
  distance: number,
  maxDistance: number
): number => {
  if (distance <= 0) return 1;
  const score = maxDistance / distance;
  return Math.min(score, 1);
};

export const normalizeQuantityScore = (
  available: number,
  needed: number
): number => {
  if (needed <= 0) return 0;
  const min = Math.min(available, needed);
  const max = Math.max(available, needed);
  return min / max;
};

export const getUrgencyWeight = (
  urgency: "low" | "medium" | "high"
): number => {
  switch (urgency) {
    case "high":
      return 2.0;
    case "medium":
      return 1.5;
    default:
      return 1.0;
  }
};
