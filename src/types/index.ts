export interface Location {
  lng: number;
  lat: number;
}

export interface UserLocation {
  id: string;
  name: string;
  address: string;
  coordinates: Location;
}

export interface MeetupLocation {
  id: string;
  name: string;
  address: string;
  coordinates: Location;
  type: string;
  distance?: number;
  duration?: number;
  rating?: number;
  tel?: string;
}

export interface TravelInfo {
  distance: number;
  duration: number;
  cost?: number;
  steps: string[];
}

export interface AMapPlace {
  id: string;
  name: string;
  location: Location;
  address: string;
  tel?: string;
  type: string;
  rating?: number;
}

export type TravelMode = 'driving' | 'walking' | 'transit' | 'riding';

export type PlaceType = 
  | 'restaurant'
  | 'shopping'
  | 'entertainment'
  | 'cafe'
  | 'hotel'
  | 'scenic';