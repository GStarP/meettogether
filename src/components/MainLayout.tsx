import React, { useCallback, useRef, useState } from "react";
import { Layout, Typography, Button } from "antd";
import { MenuOutlined } from "@ant-design/icons";
import { ControlPanel } from "./ControlPanel";
import { MapContainer } from "./MapContainer";
import { UserLocation, Location, MeetupLocation } from "../types";
import { MapManager } from "../services/mapManager";
import "../styles/responsive.css";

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
  const [midpoint, setMidpoint] = useState<Location | null>(null);
  const [meetingCandidates, setMeetingCandidates] = useState<MeetupLocation[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [showControlPanel, setShowControlPanel] = useState(true);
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

  // 处理中点变化
  const handleMidpointChange = (newMidpoint: Location | null) => {
    setMidpoint(newMidpoint);
  };

  // 处理候选地点变化
  const handleMeetingCandidatesChange = (candidates: MeetupLocation[]) => {
    setMeetingCandidates(candidates);
  };

  // 处理选中的会面地点变化
  const handleSelectedCandidateChange = (candidateId: string | null) => {
    setSelectedCandidateId(candidateId);
    console.log('选中的会面地点ID:', candidateId);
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
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <Title level={3} style={{ margin: 0, color: "#1890ff" }}>
            MeetTogether
          </Title>
          <Title
            level={5}
            className="subtitle"
            style={{ margin: "0 0 0 16px", color: "#666", fontWeight: "normal", lineHeight: '32px' }}
          >
            会面地点规划工具
          </Title>
        </div>
        
        {/* 移动端专用切换按钮 */}
        <Button
          type={showControlPanel ? "primary": 'text'}
          onClick={() => setShowControlPanel(!showControlPanel)}
          className="mobile-menu-button"
        >
          {showControlPanel ? '隐藏侧边栏' : '显示侧边栏'}
        </Button>
      </Header>

      <Content style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", height: "100%" }}>
          {/* 桌面端：固定宽度布局 */}
          <div 
            className={`control-panel ${showControlPanel ? "" : "control-panel-hidden"}`}
          >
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
              onMidpointChange={handleMidpointChange}
              onMeetingCandidatesChange={handleMeetingCandidatesChange}
              onSelectedCandidateChange={handleSelectedCandidateChange}
            />
          </div>

          {/* 地图容器，在移动端全屏显示 */}
          <div className="map-container">
            <MapContainer
              apiKey={apiKey}
              securityCode={securityCode}
              users={users}
              midpoint={midpoint}
              meetingCandidates={meetingCandidates}
              selectedCandidateId={selectedCandidateId}
              onMapReady={onMapReady}
            />
          </div>
        </div>
      </Content>
    </Layout>
  );
};
