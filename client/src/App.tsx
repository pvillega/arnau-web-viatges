import { useState, useEffect } from 'react';
import { Travel } from './types';
import { api } from './api';
import TravelForm from './components/TravelForm';
import TravelList from './components/TravelList';
import TravelMap from './components/TravelMap';
import Login from './components/Login';
import './App.css';

const PASSWORD_KEY = 'travel_app_password';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [travels, setTravels] = useState<Travel[]>([]);
  const [editingTravel, setEditingTravel] = useState<Travel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    // Check if password is already set
    const savedPassword = localStorage.getItem(PASSWORD_KEY);
    if (savedPassword) {
      setIsAuthenticated(true);
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadTravels();
    }
  }, [isAuthenticated]);

  const handleLogin = (password: string) => {
    const savedPassword = localStorage.getItem(PASSWORD_KEY);

    if (!savedPassword) {
      // First time - set password
      localStorage.setItem(PASSWORD_KEY, password);
      setIsAuthenticated(true);
    } else if (savedPassword === password) {
      // Correct password
      setIsAuthenticated(true);
    } else {
      // Wrong password
      alert('Contrasenya incorrecta');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const loadTravels = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getTravels();
      setTravels(data);
    } catch (err) {
      setError('Failed to load travels');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (travel: Omit<Travel, 'id'>) => {
    try {
      if (editingTravel?.id) {
        await api.updateTravel(editingTravel.id, travel);
      } else {
        await api.createTravel(travel);
      }
      await loadTravels();
      setEditingTravel(null);
      setShowForm(false);
    } catch (err) {
      setError('Failed to save travel');
      console.error(err);
    }
  };

  const handleEdit = (travel: Travel) => {
    setEditingTravel(travel);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Estàs segur que vols eliminar aquest viatge?')) return;

    try {
      await api.deleteTravel(id);
      await loadTravels();
    } catch (err) {
      setError('Failed to delete travel');
      console.error(err);
    }
  };

  const handleCancel = () => {
    setEditingTravel(null);
    setShowForm(false);
  };

  const handleAddNew = () => {
    setEditingTravel(null);
    setShowForm(true);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Carregant...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div>
            <h1>🌍 Els Meus Viatges</h1>
            <p>Segueix i visualitza els teus viatges en un mapa interactiu</p>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            🚪 Sortir
          </button>
        </div>
      </header>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <div className="app-content">
        <div className="sidebar">
          {!showForm ? (
            <>
              <button className="btn-primary btn-add" onClick={handleAddNew}>
                ➕ Afegir Viatge
              </button>
              <TravelList
                travels={travels}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </>
          ) : (
            <TravelForm
              travel={editingTravel || undefined}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          )}
        </div>

        <div className="map-container">
          <TravelMap travels={travels} />
        </div>
      </div>
    </div>
  );
}

export default App;
