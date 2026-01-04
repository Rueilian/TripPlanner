const API_URL = 'http://172.21.195.171:3001';

interface ItineraryAttraction {
  id: number;
  itineraryId: number;
  attractionId: number;
  dayIndex: number;
  orderIndex: number;
  startTime?: string;
  expectedDuration?: string;
  isReserved: boolean;
  reservationNotes?: string;
  notes?: string;
  attraction: any;
}

interface ItineraryAccommodation {
  id: number;
  itineraryId: number;
  accommodationId: number;
  dayIndex: number;
  orderIndex: number;
  startTime?: string;
  accommodationPurpose: string;
  notes?: string;
  pricePerNight?: number;
  accommodation: any;
}

interface ItineraryTransport {
  id: number;
  itineraryId: number;
  dayIndex: number;
  orderIndex: number;
  fromLatitude: number;
  fromLongitude: number;
  toLatitude: number;
  toLongitude: number;
  transportMode: string;
  estimatedDuration?: string;
  estimatedCost?: number;
  isReserved: boolean;
  reservationNotes?: string;
  googleDistance?: string;
  googleDuration?: string;
  notes?: string;
}

interface Itinerary {
  id: number;
  userId: number;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  attractions: ItineraryAttraction[];
  accommodations: ItineraryAccommodation[];
  transports: ItineraryTransport[];
  createdAt: string;
  updatedAt: string;
}

const itineraryService = {
  async createItinerary(data: {
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
  }): Promise<Itinerary> {
    const response = await fetch(`${API_URL}/api/itineraries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create itinerary');
    }

    return response.json();
  },

  async fetchItineraries(): Promise<Itinerary[]> {
    const response = await fetch(`${API_URL}/api/itineraries`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch itineraries');
    }

    return response.json();
  },

  async fetchItineraryById(id: number): Promise<Itinerary> {
    const response = await fetch(`${API_URL}/api/itineraries/${id}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch itinerary');
    }

    return response.json();
  },

  async updateItinerary(
    id: number,
    data: Partial<{
      title: string;
      description: string;
      startDate: string;
      endDate: string;
    }>
  ): Promise<Itinerary> {
    const response = await fetch(`${API_URL}/api/itineraries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update itinerary');
    }

    return response.json();
  },

  async deleteItinerary(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/api/itineraries/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete itinerary');
    }
  },

  async addAttractionToItinerary(
    itineraryId: number,
    attractionId: number,
    data: {
      dayIndex: number;
      orderIndex: number;
      startTime?: string;
      expectedDuration?: string;
      notes?: string;
    }
  ): Promise<ItineraryAttraction> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/attractions/${attractionId}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add attraction');
    }

    return response.json();
  },

  async removeAttractionFromItinerary(
    itineraryId: number,
    attractionId: number
  ): Promise<void> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/attractions/${attractionId}`,
      {
        method: 'DELETE',
        credentials: 'include',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to remove attraction');
    }
  },

  async addAccommodationToItinerary(
    itineraryId: number,
    accommodationId: number,
    data: {
      dayIndex: number;
      orderIndex: number;
      startTime?: string;
      accommodationPurpose: string;
      pricePerNight?: number;
      notes?: string;
    }
  ): Promise<ItineraryAccommodation> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/accommodations/${accommodationId}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add accommodation');
    }

    return response.json();
  },

  async removeAccommodationFromItinerary(
    itineraryId: number,
    accommodationId: number
  ): Promise<void> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/accommodations/${accommodationId}`,
      {
        method: 'DELETE',
        credentials: 'include',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to remove accommodation');
    }
  },

  async addTransportToItinerary(
    itineraryId: number,
    data: {
      dayIndex: number;
      orderIndex: number;
      fromLatitude: number;
      fromLongitude: number;
      toLatitude: number;
      toLongitude: number;
      transportMode: string;
      estimatedDuration?: string;
      estimatedCost?: number;
      notes?: string;
    }
  ): Promise<ItineraryTransport> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/transports`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add transport');
    }

    return response.json();
  },

  async removeTransportFromItinerary(
    itineraryId: number,
    transportId: number
  ): Promise<void> {
    const response = await fetch(
      `${API_URL}/api/itineraries/${itineraryId}/transports/${transportId}`,
      {
        method: 'DELETE',
        credentials: 'include',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to remove transport');
    }
  },
};

export default itineraryService;
