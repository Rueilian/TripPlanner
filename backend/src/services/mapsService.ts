import axios from 'axios';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_SERVER_KEY;
const GOOGLE_MAPS_BASE_URL = 'https://maps.googleapis.com/maps/api';

interface GeocodeResponse {
  lat: number;
  lng: number;
  address?: string;
}

interface DirectionsResponse {
  distance: string;
  duration: string;
  polyline?: string;
}

interface PlacesResponse {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export const mapsService = {
  /**
   * 地址轉座標（Geocoding）
   */
  async geocodeAddress(address: string): Promise<GeocodeResponse> {
    try {
      const response = await axios.get(`${GOOGLE_MAPS_BASE_URL}/geocode/json`, {
        params: {
          address: address,
          key: GOOGLE_MAPS_API_KEY,
          region: 'tw'
        }
      });

      if (response.data.results && response.data.results.length > 0) {
        const location = response.data.results[0].geometry.location;
        return {
          lat: location.lat,
          lng: location.lng,
          address: response.data.results[0].formatted_address
        };
      }

      throw new Error(`找不到地址: ${address}`);
    } catch (error: any) {
      console.error('Geocoding error:', error.message);
      throw new Error('地址轉座標失敗: ' + (error.response?.data?.error_message || error.message));
    }
  },

  /**
   * 座標轉地址（Reverse Geocoding）
   */
  async reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
      const response = await axios.get(`${GOOGLE_MAPS_BASE_URL}/geocode/json`, {
        params: {
          latlng: `${lat},${lng}`,
          key: GOOGLE_MAPS_API_KEY,
          region: 'tw'
        }
      });

      if (response.data.results && response.data.results.length > 0) {
        return response.data.results[0].formatted_address;
      }

      throw new Error(`找不到座標對應的地址: ${lat}, ${lng}`);
    } catch (error: any) {
      console.error('Reverse geocoding error:', error.message);
      throw new Error('座標轉地址失敗: ' + (error.response?.data?.error_message || error.message));
    }
  },

  /**
   * 計算路線（Directions）
   */
  async getDirections(
    origin: string | { lat: number; lng: number },
    destination: string | { lat: number; lng: number },
    mode: string = 'driving'
  ): Promise<DirectionsResponse> {
    try {
      const originStr = typeof origin === 'string' ? origin : `${origin.lat},${origin.lng}`;
      const destinationStr = typeof destination === 'string' ? destination : `${destination.lat},${destination.lng}`;

      const response = await axios.get(`${GOOGLE_MAPS_BASE_URL}/directions/json`, {
        params: {
          origin: originStr,
          destination: destinationStr,
          mode: mode,
          key: GOOGLE_MAPS_API_KEY,
          region: 'tw'
        }
      });

      if (response.data.routes && response.data.routes.length > 0) {
        const route = response.data.routes[0].legs[0];
        return {
          distance: route.distance.text,
          duration: route.duration.text,
          polyline: response.data.routes[0].overview_polyline.points
        };
      }

      throw new Error(`找不到路線: ${originStr} -> ${destinationStr}`);
    } catch (error: any) {
      console.error('Directions error:', error.message);
      throw new Error('計算路線失敗: ' + (error.response?.data?.error_message || error.message));
    }
  },

  /**
   * 搜尋地點（Places）- 使用 Geocoding API 的替代方案
   */
  async searchPlaces(
    query: string,
    lat?: number,
    lng?: number,
    radius: number = 5000
  ): Promise<PlacesResponse[]> {
    try {
      // 使用 Geocoding API 搜尋
      const response = await axios.get(`${GOOGLE_MAPS_BASE_URL}/geocode/json`, {
        params: {
          address: query,
          key: GOOGLE_MAPS_API_KEY,
          region: 'tw'
        }
      });

      if (response.data.results && response.data.results.length > 0) {
        return response.data.results.slice(0, 5).map((result: any, index: number) => ({
          id: `place-${index}`,
          name: result.formatted_address.split(',')[0],
          address: result.formatted_address,
          lat: result.geometry.location.lat,
          lng: result.geometry.location.lng
        }));
      }

      return [];
    } catch (error: any) {
      console.error('Places search error:', error.message);
      throw new Error('地點搜尋失敗: ' + (error.response?.data?.error_message || error.message));
    }
  }
};

export default mapsService;
