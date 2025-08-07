import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  Space,
  Tag,
  List,
  Spin,
  Alert,
} from "antd";
import {
  UserAddOutlined,
  DeleteOutlined,
  EnvironmentOutlined as LocationOutlined,
  CloseCircleOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  AimOutlined,
  PartitionOutlined,
} from "@ant-design/icons";

// 防抖函数
function debounce<T extends (...args: any[]) => any>(func: T, wait: number): T {
  let timeout: NodeJS.Timeout;
  return ((...args: any[]) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T;
}
import { UserLocation, Location, MeetupLocation } from "../types";
import { generateId } from "../utils";
import { AMapService } from "../services/amap";
import { searchConfig } from "../config/searchConfig";

const { Text } = Typography;

interface ControlPanelProps {
  apiKey: string;
  securityCode: string;
  onUsersChange: (users: UserLocation[]) => void;
  onCityChange: (city: string, cityCenter: Location) => void;
  onFocusLocation: (location: Location) => void;
  onMidpointChange: (midpoint: Location | null) => void;
  onMeetingCandidatesChange: (candidates: MeetupLocation[]) => void;
  onSelectedCandidateChange?: (candidateId: string | null) => void;
}

interface SearchSuggestion {
  id: string;
  name: string;
  address: string;
  district: string;
  location: Location;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  apiKey,
  securityCode,
  onUsersChange,
  onCityChange,
  onFocusLocation,
  onMidpointChange,
  onMeetingCandidatesChange,
  onSelectedCandidateChange,
}) => {
  const [form] = Form.useForm();
  const [users, setUsers] = useState<UserLocation[]>([]);
  const [_loading, setLoading] = useState(false);
  const [_midpoint, setMidpoint] = useState<Location | null>(null);
  const [meetingCandidates, setMeetingCandidates] = useState<MeetupLocation[]>(
    []
  );
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );
  const [panelState, setPanelState] = useState<"input" | "results">("input");
  const [calculating, setCalculating] = useState(false);

  // 城市选择相关状态
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [cityCenter, setCityCenter] = useState<Location | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [cityConfirmed, setCityConfirmed] = useState(false);

  // 搜索相关状态
  const [searchSuggestions, setSearchSuggestions] = useState<
    SearchSuggestion[]
  >([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // 使用ref保存最新的selectedCity值，避免闭包问题
  const selectedCityRef = useRef(selectedCity);
  useEffect(() => {
    selectedCityRef.current = selectedCity;
  }, [selectedCity]);

  // 防抖搜索
  const debouncedSearch = useRef(
    debounce(async (keyword: string) => {
      try {
        const aMapService = AMapService.getInstance();
        // 确保AMap已初始化
        if (!aMapService["isInitialized"]) {
          await aMapService.init(apiKey, securityCode);
        }
        // 使用地点搜索API搜索地点，传入当前城市
        try {
          const suggestions = await aMapService.searchPlaces(
            keyword,
            selectedCityRef.current
          );
          setSearchSuggestions(suggestions);
        } catch (searchError) {
          console.error("搜索失败:", searchError);
          setSearchSuggestions([]);
        }
      } catch (error) {
        console.error("搜索失败:", error);
        setSearchSuggestions([]);
      }
    }, 500)
  ).current;

  // 城市选择相关方法
  const handleGetCurrentCity = async () => {
    try {
      setGettingLocation(true);
      const aMapService = AMapService.getInstance();
      // 确保AMap已初始化
      if (!aMapService["isInitialized"]) {
        await aMapService.init(apiKey, securityCode);
      }

      const currentLocation = await aMapService.getCurrentPosition();
      const address = await aMapService.reverseGeocode(currentLocation);

      // 从地址中提取城市名称
      const cityMatch = address.match(/(省|市|自治区|特别行政区)/);
      let cityName = "";
      if (cityMatch) {
        const cityIndex = address.indexOf(cityMatch[0]);
        const provinceIndex = address.lastIndexOf("省", cityIndex - 1);
        if (provinceIndex !== -1) {
          cityName = address.substring(provinceIndex + 1, cityIndex + 1);
        } else {
          cityName = address.substring(0, cityIndex + 1);
        }
      } else {
        // 如果无法提取，使用完整地址
        cityName = address.split(",")[0];
      }

      setSelectedCity(cityName);
      setCityCenter(currentLocation);

      // 通知父组件
      if (onCityChange) {
        onCityChange(cityName, currentLocation);
      }
    } catch (error) {
      console.error("获取当前城市失败:", error);
      let errorMessage = "定位失败";

      if (error instanceof Error) {
        if (error.message.includes("permission denied")) {
          errorMessage = "定位权限被拒绝，请在浏览器设置中允许定位权限";
        } else if (error.message.includes("timeout")) {
          errorMessage = "定位超时，请检查网络连接后重试";
        } else if (error.message.includes("unavailable")) {
          errorMessage = "定位服务不可用，请确保已开启GPS定位";
        } else if (error.message.includes("after 3 retries")) {
          errorMessage = "定位多次失败，请稍后重试或手动选择城市";
        } else {
          errorMessage = `定位失败: ${error.message}`;
        }
      }

      alert(errorMessage);
    } finally {
      setGettingLocation(false);
    }
  };

  const handleConfirmCity = () => {
    if (selectedCity && cityCenter) {
      setCityConfirmed(true);
    }
  };

  const handleClearCity = () => {
    setSelectedCity("");
    setCityCenter(null);
    setCityConfirmed(false);
  };

  // 监听数据变化并通知父组件
  useEffect(() => {
    onUsersChange(users);
  }, [users, onUsersChange]);

  // 点击外部关闭搜索结果
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleAddLocation = async (suggestion: SearchSuggestion) => {
    try {
      setLoading(true);

      // 验证坐标数据
      if (
        !suggestion.location ||
        isNaN(suggestion.location.lng) ||
        isNaN(suggestion.location.lat) ||
        suggestion.location.lng === 0 ||
        suggestion.location.lat === 0
      ) {
        console.error("无效的坐标数据:", suggestion.location);
        return;
      }

      const newLocation: UserLocation = {
        id: generateId(),
        name: suggestion.name,
        address: suggestion.address,
        coordinates: suggestion.location,
      };

      setUsers((prev) => [...prev, newLocation]);
      form.resetFields(["address"]);
      setShowSearchResults(false);
      setSearchSuggestions([]);
    } catch (error) {
      console.error("添加出发点失败:", error);
    } finally {
      setLoading(false);
    }
  };

  // 搜索地点
  const handleSearchAddress = async (value: string) => {
    if (!value.trim()) {
      setSearchSuggestions([]);
      setShowSearchResults(false);
      return;
    }

    setSearchLoading(true);
    setShowSearchResults(true);

    try {
      // 使用防抖搜索
      await debouncedSearch(value);
    } finally {
      setSearchLoading(false);
    }
  };

  // 选择搜索结果
  const handleSelectSuggestion = (suggestion: SearchSuggestion) => {
    // 直接添加地点作为出发点
    handleAddLocation(suggestion);
  };

  const handleRemoveLocation = (locationId: string) => {
    setUsers((prev) => prev.filter((user) => user.id !== locationId));
  };

  const handleFocusLocation = (location: Location) => {
    if (onFocusLocation) {
      onFocusLocation(location);
    }
  };

  const computeMeetPoint = async () => {
    if (users.length < 2) {
      alert("需要至少两个出发点才能计算中点");
      return;
    }

    try {
      setCalculating(true);
      // 计算几何中点（所有坐标的平均值）
      const totalLng = users.reduce(
        (sum, user) => sum + user.coordinates.lng,
        0
      );
      const totalLat = users.reduce(
        (sum, user) => sum + user.coordinates.lat,
        0
      );

      const computedMidpoint: Location = {
        lng: totalLng / users.length,
        lat: totalLat / users.length,
      };

      setMidpoint(computedMidpoint);

      // 通知父组件中点变化
      if (onMidpointChange) {
        onMidpointChange(computedMidpoint);
      }

      // 搜索中点附近的地点
      const aMapService = AMapService.getInstance();
      if (!aMapService["isInitialized"]) {
        await aMapService.init(apiKey, securityCode);
      }

      console.log("=== 开始搜索中点附近地点 ===");
      console.log("中点坐标:", computedMidpoint);
      console.log("搜索配置:", searchConfig);

      const allSearchResults: MeetupLocation[] = [];

      // 对每个关键词进行搜索
      for (const keyword of searchConfig.keywords) {
        try {
          console.log(`\n--- 搜索关键词: ${keyword} ---`);

          // 使用 AMap.PlaceSearch.searchNearBy 搜索附近地点
          const searchResults = await aMapService.searchNearbyPlaces(
            computedMidpoint,
            keyword,
            searchConfig.radius
          );

          console.log(`找到 ${searchResults.length} 个结果`);

          // 对每种keyword取前5个结果
          const top5Results = searchResults.slice(0, 5);
          allSearchResults.push(...top5Results);

          console.log(`关键词 "${keyword}" 搜索完成`);
        } catch (searchError) {
          console.error(`搜索关键词 "${keyword}" 时出错:`, searchError);
        }
      }

      // 去重（基于ID）
      const uniqueResults = allSearchResults.filter(
        (place, index, self) =>
          index === self.findIndex((p) => p.id === place.id)
      );

      // 按评分降序排列，评分相同按距离升序排列
      const sortedResults = uniqueResults.sort((a, b) => {
        if (a.rating !== b.rating) {
          return (b.rating || 0) - (a.rating || 0);
        }
        return (a.distance || 0) - (b.distance || 0);
      });

      // 取前15个结果
      const topCandidates = sortedResults.slice(0, 15);

      console.log(`\n=== 最终结果（按评分排序的候选地点）===`);
      topCandidates.forEach((candidate, index) => {
        console.log(`${index + 1}. ${candidate.name}`);
        console.log(`   地址: ${candidate.address}`);
        console.log(`   评分: ${candidate.rating || "无评分"}`);
        console.log(`   类型: ${candidate.type}`);
        console.log("---");
      });

      // 更新候选地点状态
      setMeetingCandidates(topCandidates);
      // 清除选中的会面地点
      setSelectedCandidateId(null);

      // 通知父组件候选地点变化
      if (onMeetingCandidatesChange) {
        onMeetingCandidatesChange(topCandidates);
      }

      // 切换到结果状态
      setPanelState("results");
    } catch (error) {
      console.error("计算中点或搜索附近地点时出错:", error);
      alert("计算过程中出现错误，请查看控制台了解详情");
    } finally {
      setCalculating(false);
    }
  };

  // 生成高德地图导航URL
  const generateAMapNavUrl = (candidate: MeetupLocation) => {
    const { name, coordinates } = candidate;
    const lat = coordinates.lat;
    const lng = coordinates.lng;
    const encodedName = encodeURIComponent(name);
    return `androidamap://route?sourceApplication=MeetTogether&poiname=${encodedName}&dlat=${lat}&dlon=${lng}&dev=0&style=2`;
  };

  // 在高德地图中打开
  const handleOpenInAMap = (candidate: MeetupLocation) => {
    const navUrl = generateAMapNavUrl(candidate);
    window.open(navUrl, "_blank");
  };

  // 返回输入状态
  const handleBackToInput = () => {
    setPanelState("input");
    // 清除选中的会面地点
    setSelectedCandidateId(null);
    if (onSelectedCandidateChange) {
      onSelectedCandidateChange(null);
    }
  };

  return (
    <div
      style={{
        padding: 16,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {panelState === "input" ? (
        <div style={{ overflowY: "auto", flex: 1 }}>
          <>
            {/* 城市选择卡片 */}
            <Card
              title={
                <Space>
                  <LocationOutlined />
                  <span>选择当前城市</span>
                  {cityConfirmed && (
                    <CheckCircleOutlined style={{ color: "#52c41a" }} />
                  )}
                </Space>
              }
              size="small"
              style={{ marginBottom: 16 }}
            >
              <Space
                direction="vertical"
                style={{ width: "100%" }}
                size="middle"
              >
                {selectedCity ? (
                  <Space direction="vertical" style={{ width: "100%" }}>
                    <Alert
                      message={`当前城市: ${selectedCity}`}
                      type="info"
                      showIcon
                      action={
                        <CloseCircleOutlined
                          onClick={handleClearCity}
                          style={{ cursor: "pointer", color: "#999" }}
                        />
                      }
                    />
                    <Button
                      type="primary"
                      onClick={handleConfirmCity}
                      disabled={cityConfirmed}
                      block
                    >
                      确认城市
                    </Button>
                  </Space>
                ) : (
                  <Button
                    icon={<LocationOutlined />}
                    loading={gettingLocation}
                    onClick={handleGetCurrentCity}
                    disabled={cityConfirmed}
                    block
                    size="large"
                  >
                    {gettingLocation ? "定位中..." : "获取当前城市"}
                  </Button>
                )}
              </Space>
            </Card>

            <Card
              title={
                <Space>
                  <UserAddOutlined />
                  <span>添加出发点</span>
                </Space>
              }
              size="small"
              style={{ marginBottom: 16 }}
            >
              <Form form={form} layout="vertical" onFinish={() => {}}>
                <Form.Item name="address" label="搜索地点">
                  <div ref={searchRef} style={{ position: "relative" }}>
                    <Input
                      placeholder={
                        selectedCity ? `在${selectedCity}搜索地址` : "搜索地址"
                      }
                      onChange={(e) => handleSearchAddress(e.target.value)}
                      disabled={!cityConfirmed}
                    />

                    {showSearchResults && (
                      <div
                        style={{
                          position: "absolute",
                          top: "100%",
                          left: 0,
                          right: 0,
                          background: "white",
                          border: "1px solid #d9d9d9",
                          borderRadius: "6px",
                          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                          zIndex: 1000,
                          maxHeight: "300px",
                          overflowY: "auto",
                        }}
                      >
                        {searchLoading ? (
                          <div style={{ padding: "16px", textAlign: "center" }}>
                            <Spin size="small" />
                            <span style={{ marginLeft: "8px" }}>搜索中...</span>
                          </div>
                        ) : searchSuggestions.length > 0 ? (
                          <List
                            dataSource={searchSuggestions}
                            renderItem={(item) => (
                              <List.Item
                                style={{
                                  cursor: "pointer",
                                  padding: "12px 16px",
                                  borderBottom: "1px solid #f0f0f0",
                                }}
                                onClick={() => handleSelectSuggestion(item)}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    "#f5f5f5";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    "white";
                                }}
                              >
                                <div>
                                  <div
                                    style={{
                                      fontWeight: "bold",
                                      marginBottom: "4px",
                                      color: "#1890ff",
                                    }}
                                  >
                                    {item.name}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: "12px",
                                      color: "#666",
                                      marginBottom: "2px",
                                    }}
                                  >
                                    {item.address}
                                  </div>
                                  <div
                                    style={{ fontSize: "11px", color: "#999" }}
                                  >
                                    {item.district}
                                  </div>
                                </div>
                              </List.Item>
                            )}
                          />
                        ) : (
                          <div
                            style={{
                              padding: "16px",
                              textAlign: "center",
                              color: "#999",
                            }}
                          >
                            无搜索结果
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Form.Item>
              </Form>
            </Card>

            <Card title="出发点" size="small" style={{ marginBottom: 16 }}>
              {users.length === 0 ? (
                <Text type="secondary">暂无出发点</Text>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {users.map((user) => (
                    <div
                      key={user.id}
                      style={{
                        backgroundColor: "#fff",
                        borderRadius: "8px",
                        padding: "12px",
                        border: "1px solid #f0f0f0",
                        transition: "all 0.2s ease",
                      }}
                    >
                      {/* 第一行：标题 */}
                      <div
                        style={{
                          fontWeight: "bold",
                          fontSize: "14px",
                          marginBottom: "8px",
                          lineHeight: "1.4",
                        }}
                      >
                        {user.name}
                      </div>

                      {/* 第二行：详细地址 */}
                      <div
                        style={{
                          color: "#666",
                          fontSize: "12px",
                          marginBottom: "12px",
                          lineHeight: "1.4",
                        }}
                      >
                        {user.address}
                      </div>

                      {/* 第三行：按钮 */}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: "8px",
                        }}
                      >
                        <Button
                          type="primary"
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() => handleFocusLocation(user.coordinates)}
                        >
                          查看
                        </Button>
                        <Button
                          type="default"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => handleRemoveLocation(user.id)}
                        >
                          删除
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card
              title={
                <Space>
                  <AimOutlined />
                  <span>寻找会面地点</span>
                </Space>
              }
              size="small"
              style={{ marginBottom: 16 }}
            >
              {users.length < 2 && (
                <div
                  style={{
                    marginBottom: 12,
                    color: "#999",
                    fontSize: "12px",
                    textAlign: "center",
                  }}
                >
                  需要至少添加两个出发点才能开始计算
                </div>
              )}
              <Button
                type="primary"
                onClick={computeMeetPoint}
                disabled={users.length < 2}
                block
                size="large"
                loading={calculating}
                title={
                  users.length < 2 ? "请至少添加两个出发点" : "开始计算会面地点"
                }
              >
                {calculating ? "计算中..." : "开始计算"}
              </Button>
            </Card>
          </>
        </div>
      ) : (
        <>
          {/* 结果状态 - 返回按钮 */}
          <Card size="small" style={{ marginBottom: 16, flexShrink: 0 }}>
            <Button
              type="default"
              size="large"
              icon={<CloseCircleOutlined />}
              onClick={handleBackToInput}
              block
            >
              返回修改
            </Button>
          </Card>

          {/* 结果状态 - 可选会面地点 */}
          <Card
            title={
              <Space>
                <AimOutlined />
                <span>可选会面地点</span>
              </Space>
            }
            size="small"
            style={{
              marginBottom: 16,
              flex: 1,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
            bodyStyle={{
              flex: 1,
              overflow: "hidden",
              padding: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                height: "100%",
                overflowY: "auto",
                padding: "16px",
              }}
            >
              {meetingCandidates.map((candidate) => (
                <div
                  key={candidate.id}
                  style={{
                    backgroundColor:
                      selectedCandidateId === candidate.id ? "#e6f7ff" : "#fff",
                    borderRadius: "8px",
                    padding: "12px",
                    border:
                      selectedCandidateId === candidate.id
                        ? "1px solid #91d5ff"
                        : "1px solid #f0f0f0",
                    transition: "all 0.2s ease",
                  }}
                >
                  {/* 第一行：标题和评分 */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      marginBottom: "8px",
                    }}
                  >
                    <div
                      style={{
                        flex: 1,
                        fontWeight: "bold",
                        fontSize: "14px",
                        lineHeight: "1.4",
                      }}
                    >
                      {candidate.name}
                    </div>
                    {candidate.rating && (
                      <div style={{ marginLeft: "8px", flexShrink: 0 }}>
                        <Tag color="gold" style={{ margin: 0 }}>
                          {candidate.rating}分
                        </Tag>
                      </div>
                    )}
                  </div>

                  {/* 第二行：详细地址 */}
                  <div
                    style={{
                      color: "#666",
                      fontSize: "12px",
                      marginBottom: "12px",
                      lineHeight: "1.4",
                    }}
                  >
                    {candidate.address}
                  </div>

                  {/* 第三行：按钮 */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "8px",
                    }}
                  >
                    <Button
                      type="default"
                      size="small"
                      icon={<PartitionOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenInAMap(candidate);
                      }}
                    >
                      在高德中打开
                    </Button>
                    <Button
                      type="primary"
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFocusLocation(candidate.coordinates);
                        setSelectedCandidateId(candidate.id);
                        if (onSelectedCandidateChange) {
                          onSelectedCandidateChange(candidate.id);
                        }
                      }}
                    >
                      查看
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};
