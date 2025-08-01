import React, { useEffect, useRef } from 'react';
import { UserLocation, MeetupLocation, Location } from '../types';

interface MapMarkersProps {
  map: any;
  users: UserLocation[];
  meetupLocations: MeetupLocation[];
  midpoint: Location | null;
  previewLocation?: Location | null;
  onLocationClick?: (location: MeetupLocation) => void;
}

export const MapMarkers: React.FC<MapMarkersProps> = ({
  map,
  users,
  meetupLocations,
  midpoint,
  previewLocation,
  onLocationClick
}) => {
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!map) return;

    // 清除现有标记
    markersRef.current.forEach(marker => {
      marker.setMap(null);
    });
    markersRef.current = [];

    // 添加用户标记
    users.forEach((user) => {
      try {
        const marker = new (window as any).AMap.Marker({
          position: [user.coordinates.lng, user.coordinates.lat],
          title: user.name,
          label: {
            content: user.name,
            direction: 'top'
          }
        });
        
        marker.setMap(map);
        markersRef.current.push(marker);

        // 简单的点击事件
        marker.on('click', () => {
          console.log('User marker clicked:', user.name);
        });
      } catch (e) {
        console.warn('Failed to create user marker:', e);
      }
    });

    // 添加中点标记
    if (midpoint) {
      try {
        const centerMarker = new (window as any).AMap.Marker({
          position: [midpoint.lng, midpoint.lat],
          title: '会面中点',
          label: {
            content: '中点',
            direction: 'top'
          }
        });
        
        centerMarker.setMap(map);
        markersRef.current.push(centerMarker);

        centerMarker.on('click', () => {
          console.log('Center marker clicked');
        });
      } catch (e) {
        console.warn('Failed to create center marker:', e);
      }
    }

    // 添加预览位置标记
    if (previewLocation) {
      try {
        const previewMarker = new (window as any).AMap.Marker({
          position: [previewLocation.lng, previewLocation.lat],
          title: '预览位置',
          label: {
            content: '预览',
            direction: 'top'
          },
          icon: new (window as any).AMap.Icon({
            size: new (window as any).AMap.Size(25, 34),
            image: 'https://webapi.amap.com/theme/v1.3/markers/b/mark_bs.png',
            imageSize: new (window as any).AMap.Size(25, 34)
          })
        });
        
        previewMarker.setMap(map);
        markersRef.current.push(previewMarker);

        previewMarker.on('click', () => {
          console.log('Preview marker clicked');
        });
      } catch (e) {
        console.warn('Failed to create preview marker:', e);
      }
    }

    // 添加推荐地点标记
    meetupLocations.forEach((location, index) => {
      try {
        const marker = new (window as any).AMap.Marker({
          position: [location.coordinates.lng, location.coordinates.lat],
          title: location.name,
          label: {
            content: `${index + 1}`,
            direction: 'top'
          }
        });
        
        marker.setMap(map);
        markersRef.current.push(marker);

        marker.on('click', () => {
          if (onLocationClick) {
            onLocationClick(location);
          }
        });
      } catch (e) {
        console.warn('Failed to create location marker:', e);
      }
    });

    // 调整地图视野
    if (users.length > 0 || meetupLocations.length > 0 || previewLocation) {
      try {
        const bounds = new (window as any).AMap.Bounds();
        
        users.forEach(user => {
          bounds.extend([user.coordinates.lng, user.coordinates.lat]);
        });
        
        meetupLocations.forEach(location => {
          bounds.extend([location.coordinates.lng, location.coordinates.lat]);
        });

        if (midpoint) {
          bounds.extend([midpoint.lng, midpoint.lat]);
        }

        if (previewLocation) {
          bounds.extend([previewLocation.lng, previewLocation.lat]);
        }

        map.setBounds(bounds, {
          padding: [50, 50, 50, 50]
        });
      } catch (e) {
        console.warn('Failed to adjust map bounds:', e);
      }
    }

    return () => {
      markersRef.current.forEach(marker => {
        marker.setMap(null);
      });
    };
  }, [map, users, meetupLocations, midpoint, previewLocation, onLocationClick]);

  return null;
};