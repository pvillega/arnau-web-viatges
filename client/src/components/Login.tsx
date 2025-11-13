import { useState } from 'react';
import './Login.css';

interface LoginProps {
  onLogin: (password: string) => void;
}

function Login({ onLogin }: LoginProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!password) {
      setError('Si us plau, introdueix la contrasenya');
      return;
    }

    onLogin(password);
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>🌍 Els Meus Viatges</h1>
        <p className="login-subtitle">Aplicació privada</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="password">Contrasenya</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Introdueix la contrasenya"
              autoFocus
            />
          </div>

          {error && <div className="error-text">{error}</div>}

          <button type="submit" className="btn-primary btn-login">
            Entrar
          </button>
        </form>

        <div className="login-info">
          <small>
            Primera vegada? Introdueix qualsevol contrasenya per crear-ne una.
          </small>
        </div>
      </div>
    </div>
  );
}

export default Login;
