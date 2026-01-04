const API_URL = 'http://172.21.195.171:3001';

interface Attraction {
  id: number;
  userId: number;
  title: string;
  description?: string;
  address: string;
  country: string;
  latitude: number;
  longitude: number;
  category: string;
  rating?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateAttractionData {
  title: string;
  description?: string;
  address: string;
  country: string;
  latitude: number;
  longitude: number;
  category?: string;
  rating?: number;
  notes?: string;
}

interface UpdateAttractionData extends Partial<CreateAttractionData> {}

interface AttractionResponse {
  data: Attraction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const attractionService = {
  // Create attraction
  async createAttraction(data: CreateAttractionData): Promise<Attraction> {
    const response = await fetch(`${API_URL}/api/attractions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create attraction');
    }

    return response.json();
  },

  // Get all attractions with pagination
  async fetchAttractions(page: number = 1, filters: any = {}): Promise<AttractionResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: '10',
      ...filters,
    });

    const response = await fetch(`${API_URL}/api/attractions?${params}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch attractions');
    }

    return response.json();
  },

  // Get single attraction
  async fetchAttractionById(id: number): Promise<Attraction> {
    const response = await fetch(`${API_URL}/api/attractions/${id}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch attraction');
    }

    return response.json();
  },

  // Update attraction
  async updateAttraction(id: number, data: UpdateAttractionData): Promise<Attraction> {
    const response = await fetch(`${API_URL}/api/attractions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update attraction');
    }

    return response.json();
  },

  // Delete attraction
  async deleteAttraction(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/api/attractions/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete attraction');
    }
  },

  // Search attractions
  async searchAttractions(query: string): Promise<Attraction[]> {
    if (!query.trim()) {
      return [];
    }

    const response = await fetch(`${API_URL}/api/attractions/search?q=${encodeURIComponent(query)}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to search attractions');
    }

    return response.json();
  },
};

export default attractionService;
