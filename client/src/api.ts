import { Travel, GeocodingResult } from './types';

const API_BASE = '/api';

export const api = {
  // Travels
  async getTravels(): Promise<Travel[]> {
    const response = await fetch(`${API_BASE}/travels`);
    if (!response.ok) throw new Error('Failed to fetch travels');
    return response.json();
  },

  async getTravel(id: number): Promise<Travel> {
    const response = await fetch(`${API_BASE}/travels/${id}`);
    if (!response.ok) throw new Error('Failed to fetch travel');
    return response.json();
  },

  async createTravel(travel: Omit<Travel, 'id'>): Promise<Travel> {
    const response = await fetch(`${API_BASE}/travels`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(travel),
    });
    if (!response.ok) throw new Error('Failed to create travel');
    return response.json();
  },

  async updateTravel(id: number, travel: Omit<Travel, 'id'>): Promise<Travel> {
    const response = await fetch(`${API_BASE}/travels/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(travel),
    });
    if (!response.ok) throw new Error('Failed to update travel');
    return response.json();
  },

  async deleteTravel(id: number): Promise<void> {
    const response = await fetch(`${API_BASE}/travels/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete travel');
  },

  // Geocoding
  async geocode(query: string): Promise<GeocodingResult | null> {
    const response = await fetch(`${API_BASE}/geocode?q=${encodeURIComponent(query)}`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Failed to geocode location');
    return response.json();
  },

  // Search locations (autocomplete)
  async searchLocations(query: string): Promise<GeocodingResult[]> {
    if (query.length < 3) return [];
    const response = await fetch(`${API_BASE}/search-locations?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('Failed to search locations');
    return response.json();
  },
};
