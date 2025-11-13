export interface Travel {
  id?: number;
  location_name: string;
  country?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  start_date: string;
  end_date: string;
  category: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface GeocodingResult {
  latitude: number;
  longitude: number;
  displayName: string;
  country?: string;
  city?: string;
  region?: string;
}
