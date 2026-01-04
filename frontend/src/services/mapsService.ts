const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

interface GeocodeResult {
  lat: number;
  lng: number;
  address?: string;
}

interface DirectionsResult {
  distance: string;
  duration: string;
  polyline?: string;
}

interface PlaceResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

const mapsService = {
  /**
   * 地址轉座標
   */
  async geocodeAddress(address: string): Promise<GeocodeResult> {
    const response = await fetch(`${API_URL}/api/maps/geocode`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ address })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '地址轉座標失敗');
    }

    return response.json();
  },

  /**
   * 座標轉地址
   */
  async reverseGeocode(lat: number, lng: number): Promise<string> {
    const response = await fetch(`${API_URL}/api/maps/geocode`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ lat, lng })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '座標轉地址失敗');
    }

    const result = await response.json();
    return result.address;
  },

  /**
   * 計算路線
   */
  async getDirections(
    origin: string | { lat: number; lng: number },
    destination: string | { lat: number; lng: number },
    mode: string = 'driving'
  ): Promise<DirectionsResult> {
    const response = await fetch(`${API_URL}/api/maps/directions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ origin, destination, mode })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '路線計算失敗');
    }

    return response.json();
  },

  /**
   * 搜尋地點
   */
  async searchPlaces(
    query: string,
    lat?: number,
    lng?: number,
    radius: number = 5000
  ): Promise<PlaceResult[]> {
    const params = new URLSearchParams({
      query,
      ...(lat !== undefined && { lat: lat.toString() }),
      ...(lng !== undefined && { lng: lng.toString() }),
      radius: radius.toString()
    });

    const response = await fetch(`${API_URL}/api/maps/places/search?${params}`, {
      method: 'GET',
      credentials: 'include'
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '地點搜尋失敗');
    }

    return response.json();
  }
};

export default mapsService;
