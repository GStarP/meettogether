import React, { useEffect, useRef, useState } from "react";
import { Card, Spin, Alert } from "antd";
import { AMapService } from "../services/amap";
import { MapManager } from "../services/mapManager";
import { UserLocation, MeetupLocation, Location } from "../types";

interface MapContainerProps {
  apiKey: string;
  securityCode: string;
  users: UserLocation[];
  midpoint?: Location | null;
  meetingCandidates?: MeetupLocation[];
  selectedCandidateId?: string | null;
  onMapReady?: (mapManager: MapManager) => void;
}

export const MapContainer: React.FC<MapContainerProps> = ({
  apiKey,
  securityCode,
  users,
  midpoint,
  meetingCandidates,
  selectedCandidateId,
  onMapReady,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapManagerRef = useRef<MapManager | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initMap = async () => {
      if (!mapRef.current) return;

      try {
        setLoading(true);
        setError(null);

        // 等待AMap初始化完成
        await AMapService.getInstance().init(apiKey, securityCode);

        // 创建地图管理器
        mapManagerRef.current = new MapManager({
          container: mapRef.current,
          apiKey,
          securityCode,
          center: { lng: 116.397428, lat: 39.90923 },
          zoom: 13,
        });

        // 初始化地图 - 不等待，避免阻塞
        mapManagerRef.current.init().catch((error) => {
          console.error("Map initialization error:", error);
        });

        setLoading(false);

        // 通知父组件地图管理器已准备好
        if (onMapReady && mapManagerRef.current) {
          onMapReady(mapManagerRef.current);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to initialize map"
        );
        setLoading(false);
      }
    };

    initMap();

    return () => {
      if (mapManagerRef.current) {
        mapManagerRef.current.destroy();
        mapManagerRef.current = null;
      }
    };
  }, [apiKey, securityCode, onMapReady]);

  // 监听users变化并更新地图标记
  useEffect(() => {
    if (mapManagerRef.current) {
      mapManagerRef.current.updateUserMarkers(users);
    }
  }, [users]);

  // 监听midpoint变化并更新中点标记
  useEffect(() => {
    if (mapManagerRef.current) {
      mapManagerRef.current.updateMidpointMarker(midpoint || null);
    }
  }, [midpoint]);

  // 监听meetingCandidates和selectedCandidateId变化并更新候选地点标记
  useEffect(() => {
    if (mapManagerRef.current && meetingCandidates) {
      mapManagerRef.current.updateCandidateMarkers(meetingCandidates, selectedCandidateId);
    }
  }, [meetingCandidates, selectedCandidateId]);

  if (error) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Alert
          message="地图加载失败"
          description={error}
          type="error"
          showIcon
        />
      </div>
    );
  }

  return (
    <div style={{ height: "100%", position: "relative" }}>
      {loading && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 1000,
          }}
        >
          <Card>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Spin size="large" />
              <span>地图加载中...</span>
            </div>
          </Card>
        </div>
      )}

      <div
        ref={mapRef}
        style={{
          width: "100%",
          height: "100%",
          minHeight: "400px",
        }}
      />
    </div>
  );
};
