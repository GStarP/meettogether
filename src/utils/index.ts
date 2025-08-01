import { Location, UserLocation } from '../types';

export function calculateMidpoint(locations: UserLocation[]): Location {
  if (locations.length === 0) {
    throw new Error('No locations provided');
  }

  if (locations.length === 1) {
    return locations[0].coordinates;
  }

  const total = locations.reduce((acc, location) => {
    return {
      lng: acc.lng + location.coordinates.lng,
      lat: acc.lat + location.coordinates.lat
    };
  }, { lng: 0, lat: 0 });

  return {
    lng: total.lng / locations.length,
    lat: total.lat / locations.length
  };
}

export function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371;
  const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
  const dLon = (loc2.lng - loc1.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c * 1000;
}

export function formatDistance(distance: number): string {
  if (distance < 1000) {
    return `${Math.round(distance)}m`;
  }
  return `${(distance / 1000).toFixed(1)}km`;
}

export function formatDuration(duration: number): string {
  const minutes = Math.round(duration / 60);
  if (minutes < 60) {
    return `${minutes}分钟`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}小时${remainingMinutes}分钟`;
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}