import { useState } from 'react';
import { UserLocation, MeetupLocation, Location, PlaceType, TravelMode } from '../types';
import { AMapService } from '../services/amap';
import { calculateMidpoint, formatDistance, formatDuration } from '../utils';

export function useMeetupCalculation() {
  const [loading, setLoading] = useState(false);
  const [midpoint, setMidpoint] = useState<Location | null>(null);
  const [meetupLocations, setMeetupLocations] = useState<MeetupLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<MeetupLocation | null>(null);

  const calculateMidpointAndSearch = async (
    users: UserLocation[], 
    placeType: PlaceType,
    searchRadius: number = 2000
  ) => {
    if (users.length < 2) {
      throw new Error('至少需要两个用户');
    }

    setLoading(true);
    try {
      // 计算中点
      const calculatedMidpoint = calculateMidpoint(users);
      setMidpoint(calculatedMidpoint);

      // 搜索周边地点
      const aMapService = AMapService.getInstance();
      const keywords = getPlaceKeywords(placeType);
      const places = await aMapService.searchNearbyPlaces(
        calculatedMidpoint, 
        keywords, 
        searchRadius
      );

      // 为每个地点计算距离信息
      const locationsWithInfo = await Promise.all(
        places.map(async (place) => {
          const distances = await Promise.all(
            users.map(user => 
              aMapService.getRoute(user.coordinates, place.coordinates, 'driving')
            )
          );

          const avgDistance = distances.reduce((sum, d) => sum + d.distance, 0) / distances.length;
          const avgDuration = distances.reduce((sum, d) => sum + d.duration, 0) / distances.length;

          return {
            ...place,
            distance: avgDistance,
            duration: avgDuration
          };
        })
      );

      // 按距离排序
      const sortedLocations = locationsWithInfo.sort((a, b) => 
        (a.distance || 0) - (b.distance || 0)
      );

      setMeetupLocations(sortedLocations.slice(0, 10)); // 只显示前10个
      return { midpoint: calculatedMidpoint, locations: sortedLocations };
    } catch (error) {
      console.error('Calculation error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getTravelInfo = async (
    from: Location, 
    to: Location, 
    mode: TravelMode = 'driving'
  ) => {
    try {
      const aMapService = AMapService.getInstance();
      return await aMapService.getRoute(from, to, mode);
    } catch (error) {
      console.error('Travel info error:', error);
      throw error;
    }
  };

  const getPlaceKeywords = (placeType: PlaceType): string => {
    const keywordMap: Record<PlaceType, string> = {
      restaurant: '餐厅',
      shopping: '商场',
      entertainment: 'KTV',
      cafe: '咖啡馆',
      hotel: '酒店',
      scenic: '景点'
    };
    return keywordMap[placeType] || '餐厅';
  };

  return {
    loading,
    midpoint,
    meetupLocations,
    selectedLocation,
    setSelectedLocation,
    calculateMidpointAndSearch,
    getTravelInfo,
    formatDistance,
    formatDuration
  };
}