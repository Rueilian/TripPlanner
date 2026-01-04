const API_URL = 'http://172.21.195.171:3001';

interface Accommodation {
  id: number;
  userId: number;
  title: string;
  description?: string;
  address: string;
  country: string;
  latitude: number;
  longitude: number;
  roomType: string;
  pricePerNight?: number;
  rating?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateAccommodationData {
  title: string;
  description?: string;
  address: string;
  country: string;
  latitude: number;
  longitude: number;
  roomType?: string;
  pricePerNight?: number;
  rating?: number;
  notes?: string;
}

interface UpdateAccommodationData extends Partial<CreateAccommodationData> {}

interface AccommodationResponse {
  data: Accommodation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const accommodationService = {
  // Create accommodation
  async createAccommodation(data: CreateAccommodationData): Promise<Accommodation> {
    const response = await fetch(`${API_URL}/api/accommodations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create accommodation');
    }

    return response.json();
  },

  // Get all accommodations with pagination
  async fetchAccommodations(page: number = 1, filters: any = {}): Promise<AccommodationResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: '10',
      ...filters,
    });

    const response = await fetch(`${API_URL}/api/accommodations?${params}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch accommodations');
    }

    return response.json();
  },

  // Get single accommodation
  async fetchAccommodationById(id: number): Promise<Accommodation> {
    const response = await fetch(`${API_URL}/api/accommodations/${id}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch accommodation');
    }

    return response.json();
  },

  // Update accommodation
  async updateAccommodation(id: number, data: UpdateAccommodationData): Promise<Accommodation> {
    const response = await fetch(`${API_URL}/api/accommodations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update accommodation');
    }

    return response.json();
  },

  // Delete accommodation
  async deleteAccommodation(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/api/accommodations/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete accommodation');
    }
  },

  // Search accommodations
  async searchAccommodations(query: string): Promise<Accommodation[]> {
    if (!query.trim()) {
      return [];
    }

    const response = await fetch(`${API_URL}/api/accommodations/search?q=${encodeURIComponent(query)}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to search accommodations');
    }

    return response.json();
  },
};

export default accommodationService;
