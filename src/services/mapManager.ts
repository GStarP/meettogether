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

export interface MapManagerOptions {
  container: HTMLElement;
  apiKey: string;
  securityCode: string;
  center: Location;
  zoom?: number;
}

export class MapManager {
  private mapInstance: any = null;
  private markers: Map<string, any> = new Map();
  private midpointMarker: any = null;
  private candidateMarkers: Map<string, any> = new Map();
  private isInitialized = false;
  private container: HTMLElement;
  private center: Location;

  constructor(options: MapManagerOptions) {
    this.container = options.container;
    this.center = options.center;
  }

  async init(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // 动态加载AMap
      const AMap = (window as any).AMap;
      if (!AMap) {
        throw new Error("AMap not loaded");
      }

      // 创建地图实例
      this.mapInstance = new AMap.Map(this.container, {
        zoom: 13,
        center: new (window as any).AMap.LngLat(
          this.center.lng,
          this.center.lat
        ),
        viewMode: "2D",
        lang: "zh_cn",
      });

      // 添加控件
      try {
        this.mapInstance.addControl(new AMap.Scale());
        this.mapInstance.addControl(new AMap.ToolBar());
      } catch (e) {
        console.warn("Map controls not available:", e);
      }

      // 简化的初始化检查 - 不等待超时
      if (this.mapInstance.getStatus() === "complete") {
        this.isInitialized = true;
      } else {
        // 监听complete事件但不等待超时
        this.mapInstance.on("complete", () => {
          this.isInitialized = true;
        });

        // 即使没有complete事件也认为初始化成功
        this.isInitialized = true;
      }
    } catch (error) {
      console.error("Failed to initialize map:", error);
      throw error;
    }
  }

  setCenter(center: Location): void {
    if (!this.mapInstance || !this.isInitialized) return;

    try {
      if (
        center &&
        !isNaN(center.lng) &&
        !isNaN(center.lat) &&
        center.lng !== 0 &&
        center.lat !== 0
      ) {
        const centerCoords = new (window as any).AMap.LngLat(
          center.lng,
          center.lat
        );

        this.mapInstance.setCenter(centerCoords, true, 1000);

        // 不自动缩放，保持当前缩放级别
      }
    } catch (error) {
      console.error("Error setting map center:", error);
    }
  }

  updateUserMarkers(users: UserLocation[]): void {
    if (!this.mapInstance || !this.isInitialized) return;

    const AMap = (window as any).AMap;

    for (const user of users) {
      // 如果标记已存在，跳过
      if (this.markers.has(user.id)) continue;
      // 如果标记不存在，创建标记
      const marker = new AMap.Marker({
        icon: "https://webapi.amap.com/theme/v1.3/markers/n/mark_b.png",
        position: [user.coordinates.lng, user.coordinates.lat],
        title: user.name,
        label: {
          content: user.name,
          direction: "right",
        },
      });
      this.markers.set(user.id, marker);
      // 将标记渲染到地图上
      this.mapInstance.add(marker);
    }

    // 清除不存在的标记
    for (const [userId, marker] of this.markers.entries()) {
      if (!users.some((user) => user.id === userId)) {
        this.mapInstance.remove(marker);
        this.markers.delete(userId);
      }
    }
  }

  updateMidpointMarker(midpoint: Location | null): void {
    if (!this.mapInstance || !this.isInitialized) return;

    const AMap = (window as any).AMap;

    // 移除现有的中点标记
    if (this.midpointMarker) {
      this.mapInstance.remove(this.midpointMarker);
      this.midpointMarker = null;
    }

    // 如果有新的中点，创建红色标记
    if (midpoint) {
      this.midpointMarker = new AMap.Marker({
        icon: "https://webapi.amap.com/theme/v1.3/markers/n/mark_r.png",
        position: [midpoint.lng, midpoint.lat],
        label: {
          content: "中点",
          direction: "right",
        },
      });
      this.mapInstance.add(this.midpointMarker);

      // 聚焦地图到中点
      this.setCenter(midpoint);
    }
  }

  updateCandidateMarkers(candidates: MeetupLocation[], selectedCandidateId?: string | null): void {
    if (!this.mapInstance || !this.isInitialized) return;

    const AMap = (window as any).AMap;

    // 清除现有的候选地点标记
    for (const [candidateId, marker] of this.candidateMarkers.entries()) {
      this.mapInstance.remove(marker);
    }
    this.candidateMarkers.clear();

    // 添加新的候选地点标记
    for (const candidate of candidates) {
      const isSelected = candidate.id === selectedCandidateId;
      const marker = new AMap.Marker({
        position: [candidate.coordinates.lng, candidate.coordinates.lat],
        title: candidate.name,
        content: `<div style="
          background-color: ${isSelected ? '#ff4d4f' : '#5366c3'}; 
          height: ${isSelected ? '20px' : '16px'}; 
          width: ${isSelected ? '20px' : '16px'}; 
          border-radius: 50%; 
          border: ${isSelected ? '2px solid white' : 'none'};
          box-shadow: ${isSelected ? '0 2px 8px rgba(0,0,0,0.3)' : 'none'};
        "></div>`,
        zIndex: isSelected ? 1000 : 100,
      });
      this.candidateMarkers.set(candidate.id, marker);
      this.mapInstance.add(marker);
    }
  }

  clearMarkers(): void {
    for (const marker of this.markers.values()) {
      this.mapInstance.remove(marker);
    }

    // 清除中点标记
    if (this.midpointMarker) {
      this.mapInstance.remove(this.midpointMarker);
      this.midpointMarker = null;
    }

    // 清除候选地点标记
    for (const marker of this.candidateMarkers.values()) {
      this.mapInstance.remove(marker);
    }
    this.candidateMarkers.clear();
  }

  destroy(): void {
    if (this.mapInstance) {
      this.clearMarkers();
      this.mapInstance.destroy();
      this.mapInstance = null;
      this.isInitialized = false;
    }
  }

  getMapInstance(): any {
    return this.mapInstance;
  }

  isMapReady(): boolean {
    return this.isInitialized;
  }
}
