import { KNH_COORDS } from './constants';

/**
 * Calculate the Haversine distance between two geographic points.
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {number} Distance in kilometres
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculate distance from KNH to a given point.
 * @param {number} lat
 * @param {number} lng
 * @returns {number} Distance in km
 */
export function distanceFromKNH(lat, lng) {
  return haversineDistance(KNH_COORDS.lat, KNH_COORDS.lng, lat, lng);
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}
