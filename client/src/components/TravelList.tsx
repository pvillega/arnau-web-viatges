import { Travel } from '../types';
import './TravelList.css';

interface TravelListProps {
  travels: Travel[];
  onEdit: (travel: Travel) => void;
  onDelete: (id: number) => void;
}

function TravelList({ travels, onEdit, onDelete }: TravelListProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ca-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getCategoryEmoji = (category: string) => {
    const emojiMap: Record<string, string> = {
      'Vacances': '🏖️',
      'Congrés': '🎤',
      'Treball': '💼',
      'Visita familiar': '👨‍👩‍👧‍👦',
      'Aventura': '🏔️',
      'Cultural': '🏛️',
      'Altres': '✈️'
    };
    return emojiMap[category] || '✈️';
  };

  if (travels.length === 0) {
    return (
      <div className="travel-list empty">
        <p>Cap viatge encara. Comença afegint-ne un!</p>
      </div>
    );
  }

  return (
    <div className="travel-list">
      <h2>Els meus viatges ({travels.length})</h2>

      <div className="travel-items">
        {travels.map(travel => (
          <div key={travel.id} className="travel-item">
            <div className="travel-item-header">
              <span className="travel-emoji">{getCategoryEmoji(travel.category)}</span>
              <div className="travel-item-title">
                <h3>{travel.location_name}</h3>
                <span className="travel-category">{travel.category}</span>
              </div>
            </div>

            <div className="travel-item-dates">
              <span>{formatDate(travel.start_date)}</span>
              <span className="date-separator">→</span>
              <span>{formatDate(travel.end_date)}</span>
            </div>

            {travel.notes && (
              <div className="travel-item-notes">
                {travel.notes}
              </div>
            )}

            <div className="travel-item-actions">
              <button
                className="btn-icon btn-edit"
                onClick={() => onEdit(travel)}
                title="Editar"
              >
                ✏️
              </button>
              <button
                className="btn-icon btn-delete"
                onClick={() => travel.id && onDelete(travel.id)}
                title="Eliminar"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TravelList;
