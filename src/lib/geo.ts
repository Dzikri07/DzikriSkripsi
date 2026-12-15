import type { RegionRecord } from '../types';

/**
 * Menghitung jarak Haversine (km) antara dua koordinat bumi.
 */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestRegion(
  lat: number,
  lng: number,
  regions: RegionRecord[]
): { region: RegionRecord; distanceKm: number } | null {
  if (regions.length === 0) return null;
  let best = regions[0];
  let minDist = haversineKm(lat, lng, best.center.lat, best.center.lng);
  for (let i = 1; i < regions.length; i++) {
    const d = haversineKm(lat, lng, regions[i].center.lat, regions[i].center.lng);
    if (d < minDist) {
      minDist = d;
      best = regions[i];
    }
  }
  return { region: best, distanceKm: minDist };
}
