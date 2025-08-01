import React, { useCallback, useRef, useState } from "react";
import { Layout, Typography } from "antd";
import { ControlPanel } from "./ControlPanel";
import { MapContainer } from "./MapContainer";
import { UserLocation, Location } from "../types";
import { MapManager } from "../services/mapManager";

const { Header, Content } = Layout;
const { Title } = Typography;

interface MainLayoutProps {
  apiKey: string;
  securityCode: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  apiKey,
  securityCode,
}) => {
  const [users, setUsers] = useState<UserLocation[]>([]);
  const mapManagerRef = useRef<any>(null);

  const onMapReady = useCallback((mapManager: MapManager) => {
    mapManagerRef.current = mapManager;
  }, []);

  // 聚焦到指定位置
  const handleFocusLocation = (location: Location) => {
    if (mapManagerRef.current) {
      mapManagerRef.current.setCenter(location);
    }
  };

  return (
    <Layout style={{ height: "100vh" }}>
      <Header
        style={{
          background: "#fff",
          padding: "0 24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Title level={3} style={{ margin: 0, color: "#1890ff" }}>
          MeetTogether
        </Title>
        <Title
          level={5}
          style={{ margin: "0 0 0 16px", color: "#666", fontWeight: "normal" }}
        >
          会面地点规划工具
        </Title>
      </Header>

      <Content style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", height: "100%" }}>
          <div style={{ width: 400, borderRight: "1px solid #f0f0f0" }}>
            <ControlPanel
              apiKey={apiKey}
              securityCode={securityCode}
              onUsersChange={setUsers}
              onCityChange={(_city, cityCenter) => {
                if (cityCenter && mapManagerRef.current) {
                  mapManagerRef.current.setCenter(cityCenter, true);
                }
              }}
              onFocusLocation={handleFocusLocation}
            />
          </div>

          <div style={{ flex: 1 }}>
            <MapContainer
              apiKey={apiKey}
              securityCode={securityCode}
              users={users}
              onMapReady={onMapReady}
            />
          </div>
        </div>
      </Content>
    </Layout>
  );
};
