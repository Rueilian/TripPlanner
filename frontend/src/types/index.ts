// User types
export interface User {
  id: number;
  email: string;
  username: string;
  createdAt: string;
  updatedAt: string;
}

// Attraction types
export interface Attraction {
  id: number;
  userId: number;
  title: string;
  description?: string;
  address: string;
  country: string;
  latitude: number;
  longitude: number;
  category: 'restaurant' | 'museum' | 'park' | 'historic_site' | 'shopping' | 'other';
  rating?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Accommodation types
export interface Accommodation {
  id: number;
  userId: number;
  title: string;
  description?: string;
  address: string;
  country: string;
  latitude: number;
  longitude: number;
  roomType: 'hotel' | 'hostel' | 'airbnb' | 'resort' | 'other';
  pricePerNight?: number;
  rating?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ⭐ Transport types (NEW)
export interface ItineraryTransport {
  id: number;
  itineraryId: number;
  fromLatitude: number;
  fromLongitude: number;
  toLatitude: number;
  toLongitude: number;
  transportMode: string; // MRT, Bus, Taxi, Walk, etc.
  estimatedDuration: string; // HH:MM format
  estimatedCost?: number;
  isReserved: boolean;
  reservationNotes?: string;
  dayIndex: number;
  orderIndex: number;
  googleDistance?: string;
  googleDuration?: string;
  createdAt: string;
  updatedAt: string;
}

// ⭐ Updated Itinerary Attraction with time fields (UPDATED)
export interface ItineraryAttraction {
  id: number;
  itineraryId: number;
  attractionId: number;
  dayIndex: number;
  orderIndex: number;
  startTime?: string; // HH:MM format
  expectedDuration?: string; // HH:MM format
  isReserved?: boolean;
  reservationNotes?: string;
  notes?: string;
  attraction?: Attraction;
}

export interface ItineraryAccommodation {
  id: number;
  itineraryId: number;
  accommodationId: number;
  dayIndex: number;
  notes?: string;
  accommodation?: Accommodation;
}

// ⭐ Timeline item union type (NEW)
export type TimelineItem = 
  | ({ type: 'attraction' } & ItineraryAttraction)
  | ({ type: 'transport' } & ItineraryTransport)
  | ({ type: 'accommodation' } & ItineraryAccommodation);

export interface Itinerary {
  id: number;
  userId: number;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  attractions?: ItineraryAttraction[];
  accommodations?: ItineraryAccommodation[];
  transports?: ItineraryTransport[];
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  status: number;
}

// Location type for maps
export interface Location {
  lat: number;
  lng: number;
}

export interface MarkerData {
  id: number;
  title: string;
  address: string;
  location: Location;
  type: 'attraction' | 'accommodation';
  rating?: number;
  category?: string;
  roomType?: string;
}

