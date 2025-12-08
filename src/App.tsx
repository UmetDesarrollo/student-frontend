import { useState, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import LoginForm from './components/LoginForm';
import Dashboard from './components/Dashboard';
import { authService, alumnosService } from './services/api';
import { activityTracker } from './services/activityTracker';
import { setOnSessionExpired } from './services/authenticatedFetch';

interface User {
  id: string;
  email: string;
  roles?: string[];
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Registrar callback para manejar sesiones expiradas
  useEffect(() => {
    setOnSessionExpired(() => {
      console.log('[App] Session expired - cleaning up and redirecting to login');
      handleLogout(true); // true = mostrar mensaje de sesión expirada
    });
  }, []);

  // Verificar si hay sesión activa al montar el componente
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // Intentar obtener datos del usuario actual desde alumno-service
      const data = await alumnosService.getMe();
      if (data.alumno) {
        setUser(data.alumno);

        // Iniciar tracking de actividad cuando hay sesión activa
        activityTracker.start(() => {
          console.log('[App] Inactivity detected - logging out');
          handleLogout(true); // true = mostrar mensaje de sesión expirada
        });
      }
    } catch (err) {
      // Cualquier error de autenticación significa que no hay sesión válida
      if (err instanceof Error) {
        console.log('[App] No valid session:', err.message);
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      setError(null);
      const response = await authService.login(email, password);
      setUser(response.user);
      console.log('Usuario autenticado:', response.user);

      // Iniciar tracking de actividad después de login exitoso
      activityTracker.start(() => {
        console.log('[App] Inactivity detected - logging out');
        handleLogout(true); // true = mostrar mensaje de sesión expirada
      });
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
      throw err;
    }
  };

  const handleLogout = async (showExpiredMessage = false) => {
    try {
      // Detener tracking de actividad
      activityTracker.stop();

      await authService.logout();
      setUser(null);

      // Mostrar mensaje si la sesión expiró
      if (showExpiredMessage) {
        setError('Tu sesión ha expirado por inactividad. Por favor, inicia sesión nuevamente.');
      }

      console.log('Sesión cerrada');
    } catch (err) {
      // Incluso si el logout falla, limpiar el estado local
      setUser(null);

      if (err instanceof Error) {
        console.error('Error en logout:', err.message);
        // No mostrar error de logout al usuario si ya hay un mensaje de sesión expirada
        if (!showExpiredMessage) {
          setError(err.message);
        }
      }
    }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <h2>Cargando...</h2>
      </div>
    );
  }

  return (
    <BrowserRouter>
      {!user ? (
        <LoginForm onLogin={handleLogin} error={error} />
      ) : (
        <Dashboard user={user} onLogout={handleLogout} />
      )}
    </BrowserRouter>
  );
}

const styles = {
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
};

export default App;
