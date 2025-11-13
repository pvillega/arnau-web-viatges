export interface GeocodingResult {
  latitude: number;
  longitude: number;
  displayName: string;
  country?: string;
  city?: string;
  region?: string;
}

interface NominatimAddress {
  country?: string;
  city?: string;
  town?: string;
  village?: string;
  state?: string;
  region?: string;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  address?: NominatimAddress;
}

/**
 * Geocode a location using Nominatim (OpenStreetMap)
 * Free service, no API key required
 */
export async function geocodeLocation(query: string): Promise<GeocodingResult | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ArnauWebViatges/1.0' // Required by Nominatim
      }
    });

    if (!response.ok) {
      throw new Error(`Geocoding failed: ${response.statusText}`);
    }

    const data = await response.json() as NominatimResult[];

    if (!data || data.length === 0) {
      return null;
    }

    const result = data[0];

    return {
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      displayName: result.display_name,
      country: result.address?.country,
      city: result.address?.city || result.address?.town || result.address?.village,
      region: result.address?.state || result.address?.region
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

/**
 * Search for location suggestions (autocomplete)
 * Returns multiple results for user to choose from
 */
export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  try {
    if (query.length < 3) {
      return [];
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ArnauWebViatges/1.0'
      }
    });

    if (!response.ok) {
      throw new Error(`Search failed: ${response.statusText}`);
    }

    const data = await response.json() as NominatimResult[];

    return data.map(result => ({
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      displayName: result.display_name,
      country: result.address?.country,
      city: result.address?.city || result.address?.town || result.address?.village,
      region: result.address?.state || result.address?.region
    }));
  } catch (error) {
    console.error('Search error:', error);
    return [];
  }
}
