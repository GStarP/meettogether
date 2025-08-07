import AMapLoader from "@amap/amap-jsapi-loader";
import { Location, MeetupLocation, TravelInfo, TravelMode } from "../types";

interface InputTip {
  id: string;
  name: string;
  address: string;
  district: string;
  location: Location;
}

export class AMapService {
  private static instance: AMapService;
  private AMap: any;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): AMapService {
    if (!AMapService.instance) {
      AMapService.instance = new AMapService();
    }
    return AMapService.instance;
  }

  async init(apiKey: string, securityCode: string): Promise<void> {
    if (this.isInitialized) return;

    try {
      (window as any)._AMapSecurityConfig = {
        securityJsCode: securityCode,
      };
      this.AMap = await AMapLoader.load({
        key: apiKey,
        version: "2.0",
        plugins: [
          "AMap.Geocoder",
          "AMap.PlaceSearch",
          "AMap.Driving",
          "AMap.Walking",
          "AMap.Transit",
          "AMap.Riding",
          "AMap.Geolocation",
          "AMap.Scale",
          "AMap.ToolBar",
        ],
      });

      this.isInitialized = true;
    } catch (error) {
      console.error("Failed to initialize AMap:", error);
      throw new Error("Failed to initialize AMap");
    }
  }

  async geocode(address: string): Promise<Location> {
    if (!this.isInitialized) {
      throw new Error("AMap not initialized");
    }

    return new Promise((resolve, reject) => {
      const geocoder = new this.AMap.Geocoder();

      geocoder.getLocation(address, (status: string, result: any) => {
        if (status === "complete" && result.info === "OK") {
          const location = result.geocodes[0].location;
          resolve({
            lng: location.lng,
            lat: location.lat,
          });
        } else {
          reject(new Error("Geocoding failed"));
        }
      });
    });
  }

  async reverseGeocode(location: Location): Promise<string> {
    if (!this.isInitialized) {
      throw new Error("AMap not initialized");
    }

    return new Promise((resolve, reject) => {
      const geocoder = new this.AMap.Geocoder();

      geocoder.getAddress(
        [location.lng, location.lat],
        (status: string, result: any) => {
          if (status === "complete" && result.info === "OK") {
            resolve(result.regeocode.formattedAddress);
          } else {
            reject(new Error("Reverse geocoding failed"));
          }
        }
      );
    });
  }

  async searchNearbyPlaces(
    location: Location,
    keywords: string,
    radius: number = 2000
  ): Promise<MeetupLocation[]> {
    if (!this.isInitialized) {
      throw new Error("AMap not initialized");
    }

    return new Promise((resolve, reject) => {
      const placeSearch = new this.AMap.PlaceSearch({
        type: "",
        pageSize: 20,
        pageIndex: 1,
        extensions: "all",
      });

      placeSearch.searchNearBy(
        keywords,
        [location.lng, location.lat],
        radius,
        (status: string, result: any) => {
          if (status === "complete" && result.info === "OK") {
            const places = result.poiList.pois.map((poi: any) => ({
              id: poi.id,
              name: poi.name,
              address: poi.address,
              coordinates: {
                lng: poi.location.lng,
                lat: poi.location.lat,
              },
              type: poi.type,
              rating: poi.rating,
              tel: poi.tel,
            }));
            resolve(places);
          } else {
            reject(new Error("Place search failed"));
          }
        }
      );
    });
  }

  async getRoute(
    origin: Location,
    destination: Location,
    mode: TravelMode = "driving"
  ): Promise<TravelInfo> {
    if (!this.isInitialized) {
      throw new Error("AMap not initialized");
    }

    return new Promise((resolve, reject) => {
      let plugin: any;

      switch (mode) {
        case "driving":
          plugin = new this.AMap.Driving();
          break;
        case "walking":
          plugin = new this.AMap.Walking();
          break;
        case "transit":
          plugin = new this.AMap.Transit();
          break;
        case "riding":
          plugin = new this.AMap.Riding();
          break;
        default:
          plugin = new this.AMap.Driving();
      }

      plugin.search(
        [origin.lng, origin.lat],
        [destination.lng, destination.lat],
        (status: string, result: any) => {
          if (status === "complete" && result.info === "OK") {
            const route = result.plans?.[0] || result.routes?.[0];
            if (route) {
              resolve({
                distance: route.distance,
                duration: route.duration,
                cost: route.cost,
                steps: route.segments || route.steps,
              });
            } else {
              reject(new Error("No route found"));
            }
          } else {
            reject(new Error("Route search failed"));
          }
        }
      );
    });
  }

  // 搜索地点
  async searchPlaces(keyword: string, city?: string): Promise<InputTip[]> {
    if (!this.isInitialized) {
      throw new Error("AMap not initialized");
    }

    return new Promise((resolve, reject) => {
      try {
        const placeSearch = new this.AMap.PlaceSearch({
          city: city || "全国",
          citylimit: true,
          pageSize: 20,
          pageIndex: 1,
          extensions: "all",
        });

        placeSearch.search(keyword, (status: string, result: any) => {
          console.debug("placeSearch.search", status, result);
          if (status === "complete" && result.info === "OK" && result.poiList) {
            const pois = result.poiList.pois.map((poi: any) => ({
              id: poi.id,
              name: poi.name,
              address: poi.address,
              district: poi.adname || poi.pname,
              location: {
                lng: poi.location.lng,
                lat: poi.location.lat,
              },
            }));
            resolve(pois);
          } else {
            reject(new Error("搜索失败，请检查关键词"));
          }
        });
      } catch (error) {
        reject(new Error("搜索服务不可用"));
      }
    });
  }

  getCurrentPosition(): Promise<Location> {
    if (!this.isInitialized) {
      throw new Error("AMap not initialized");
    }

    return this.getCurrentPositionWithFallback();
  }

  private async getCurrentPositionWithFallback(retryCount = 0): Promise<Location> {
    const maxRetries = 3;
    
    // 首先尝试 AMap Geolocation
    try {
      return await this.getCurrentPositionWithAMap();
    } catch (amapError) {
      console.warn("AMap Geolocation failed, trying HTML5 Geolocation:", amapError);
      
      // 如果 AMap 失败，尝试 HTML5 Geolocation
      try {
        return await this.getCurrentPositionWithHTML5();
      } catch (html5Error) {
        console.warn("HTML5 Geolocation failed:", html5Error);
        
        // 如果还有重试次数，则重试整个流程
        if (retryCount < maxRetries) {
          console.log(`Retrying position detection (${retryCount + 1}/${maxRetries})...`);
          // 延迟重试，避免立即重试
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return this.getCurrentPositionWithFallback(retryCount + 1);
        } else {
          throw new Error(`Failed to get current position after ${maxRetries} retries. Last error: ${html5Error instanceof Error ? html5Error.message : 'Unknown error'}`);
        }
      }
    }
  }

  private getCurrentPositionWithAMap(): Promise<Location> {
    return new Promise((resolve, reject) => {
      const geolocation = new this.AMap.Geolocation({
        enableHighAccuracy: true,
        timeout: 10000,
        showButton: false,
        showMarker: false,
        zoomToAccuracy: false,
      });

      geolocation.getCurrentPosition((status: string, result: any) => {
        if (status === "complete") {
          resolve({
            lng: result.position.lng,
            lat: result.position.lat,
          });
        } else {
          reject(new Error(`AMap Geolocation failed: ${result.message || 'Unknown error'}`));
        }
      });
    });
  }

  private getCurrentPositionWithHTML5(): Promise<Location> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("HTML5 Geolocation is not supported"));
        return;
      }

      const options: PositionOptions = {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000, // 允许使用30秒内的缓存位置
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lng: position.coords.longitude,
            lat: position.coords.latitude,
          });
        },
        (error) => {
          let errorMessage = "HTML5 Geolocation failed";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = "Location permission denied";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = "Location information unavailable";
              break;
            case error.TIMEOUT:
              errorMessage = "Location request timeout";
              break;
            default:
              errorMessage = `Unknown location error: ${error.message}`;
              break;
          }
          reject(new Error(errorMessage));
        },
        options
      );
    });
  }
}
