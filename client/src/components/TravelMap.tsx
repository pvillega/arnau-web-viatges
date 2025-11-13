import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Travel } from '../types';
import './TravelMap.css';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React-Leaflet
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface TravelMapProps {
  travels: Travel[];
}

function MapUpdater({ travels }: { travels: Travel[] }) {
  const map = useMap();

  useEffect(() => {
    if (travels.length > 0) {
      const validTravels = travels.filter(t => t.latitude && t.longitude);

      if (validTravels.length > 0) {
        const bounds = L.latLngBounds(
          validTravels.map(t => [t.latitude!, t.longitude!])
        );
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [travels, map]);

  return null;
}

function TravelMap({ travels }: TravelMapProps) {
  const mapRef = useRef<L.Map | null>(null);

  const getCategoryColor = (category: string) => {
    const colorMap: Record<string, string> = {
      'Vacances': '#ff6b6b',
      'Congrés': '#4ecdc4',
      'Treball': '#45b7d1',
      'Visita familiar': '#f9ca24',
      'Aventura': '#6c5ce7',
      'Cultural': '#a29bfe',
      'Altres': '#95afc0'
    };
    return colorMap[category] || '#95afc0';
  };

  const createCustomIcon = (category: string) => {
    const color = getCategoryColor(category);
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 30],
      popupAnchor: [0, -30]
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ca-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const validTravels = travels.filter(t => t.latitude && t.longitude);

  return (
    <div className="map-wrapper">
      <MapContainer
        center={[41.3851, 2.1734]} // Barcelona as default center
        zoom={6}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater travels={validTravels} />

        {validTravels.map((travel) => (
          <Marker
            key={travel.id}
            position={[travel.latitude!, travel.longitude!]}
            icon={createCustomIcon(travel.category)}
          >
            <Popup>
              <div className="travel-popup">
                <h3>{travel.location_name}</h3>
                <p className="popup-category">{travel.category}</p>
                <p className="popup-dates">
                  {formatDate(travel.start_date)} - {formatDate(travel.end_date)}
                </p>
                {travel.notes && (
                  <p className="popup-notes">{travel.notes}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {validTravels.length === 0 && (
        <div className="map-empty-state">
          <p>Afegeix viatges per veure'ls al mapa</p>
        </div>
      )}
    </div>
  );
}

export default TravelMap;
