import { useState, useEffect, useRef } from 'react';
import { Travel, GeocodingResult } from '../types';
import { api } from '../api';
import './TravelForm.css';

interface TravelFormProps {
  travel?: Travel;
  onSave: (travel: Omit<Travel, 'id'>) => void;
  onCancel: () => void;
}

const categories = [
  'Vacances',
  'Congrés',
  'Treball',
  'Visita familiar',
  'Aventura',
  'Cultural',
  'Altres'
];

function TravelForm({ travel, onSave, onCancel }: TravelFormProps) {
  const [formData, setFormData] = useState({
    location_name: '',
    start_date: '',
    end_date: '',
    category: 'Vacances',
    notes: ''
  });

  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (travel) {
      setFormData({
        location_name: travel.location_name,
        start_date: travel.start_date,
        end_date: travel.end_date,
        category: travel.category,
        notes: travel.notes || ''
      });
    }
  }, [travel]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.location_name || !formData.start_date || !formData.end_date) {
      alert('Si us plau, omple tots els camps obligatoris');
      return;
    }

    if (formData.start_date > formData.end_date) {
      alert('La data d\'inici no pot ser posterior a la data final');
      return;
    }

    onSave(formData);
  };

  const searchLocations = async (query: string) => {
    if (query.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsSearching(true);
    try {
      const results = await api.searchLocations(query);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    } catch (error) {
      console.error('Error searching locations:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setIsSearching(false);
    }
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, location_name: value }));

    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(() => {
      searchLocations(value);
    }, 500); // Wait 500ms after user stops typing
  };

  const handleSelectSuggestion = (suggestion: GeocodingResult) => {
    setFormData(prev => ({ ...prev, location_name: suggestion.displayName }));
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="travel-form">
      <h2>{travel ? 'Editar Viatge' : 'Nou Viatge'}</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group autocomplete-wrapper" ref={suggestionsRef}>
          <label htmlFor="location_name">
            Lloc *
          </label>
          <input
            type="text"
            id="location_name"
            name="location_name"
            value={formData.location_name}
            onChange={handleLocationChange}
            placeholder="Comença a escriure una ciutat, regió o país..."
            required
            autoComplete="off"
          />
          <small>
            {isSearching ? 'Cercant...' : 'Ex: Barcelona, París, Tokyo'}
          </small>

          {showSuggestions && suggestions.length > 0 && (
            <div className="autocomplete-suggestions">
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="suggestion-item"
                  onClick={() => handleSelectSuggestion(suggestion)}
                >
                  <div className="suggestion-name">📍 {suggestion.displayName}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="start_date">
              Data d'inici *
            </label>
            <input
              type="date"
              id="start_date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="end_date">
              Data final *
            </label>
            <input
              type="date"
              id="end_date"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="category">
            Categoria *
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="notes">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Afegeix notes sobre el viatge..."
            rows={4}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel·lar
          </button>
          <button type="submit" className="btn-primary">
            {travel ? 'Actualitzar' : 'Crear'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default TravelForm;
