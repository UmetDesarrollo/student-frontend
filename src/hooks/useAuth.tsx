import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authService, alumnosService } from '../services/api';
import { activityTracker } from '../services/activityTracker';
import { setOnSessionExpired } from '../services/authenticatedFetch';

interface User {
  id: string;
  email: string;
  roles?: string[];
  nombre?: string;
  apellidos?: string;
  codigo?: string;
  is_guest?: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: (showExpiredMessage?: boolean) => Promise<void>;
  setError: (error: string | null) => void;
  sendOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Registrar callback para manejar sesiones expiradas
  useEffect(() => {
    setOnSessionExpired(() => {
      console.log('[Auth] Session expired - cleaning up and redirecting to login');
      logout(true); // true = mostrar mensaje de sesión expirada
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
          console.log('[Auth] Inactivity detected - logging out');
          logout(true); // true = mostrar mensaje de sesión expirada
        });
      }
    } catch (err) {
      // Cualquier error de autenticación significa que no hay sesión válida
      if (err instanceof Error) {
        console.log('[Auth] No valid session:', err.message);
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setError(null);
      const response = await authService.login(email, password);
      setUser(response.user);
      console.log('Usuario autenticado:', response.user);

      // Iniciar tracking de actividad después de login exitoso
      activityTracker.start(() => {
        console.log('[Auth] Inactivity detected - logging out');
        logout(true); // true = mostrar mensaje de sesión expirada
      });
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
      throw err;
    }
  };

  const logout = async (showExpiredMessage = false) => {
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

  const sendOtp = async (email: string) => {
    try {
      setError(null);
      await authService.sendOtp(email);
      console.log('OTP enviado a:', email);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
      throw err;
    }
  };

  const verifyOtp = async (email: string, otp: string) => {
    try {
      setError(null);
      const response = await authService.verifyOtp(email, otp);

      // Establecer usuario invitado
      setUser({
        id: response.user.id,
        email: response.user.email,
        roles: response.user.role,
        is_guest: true,
      });

      console.log('Usuario invitado autenticado:', response.user);

      // Iniciar tracking de actividad para invitado
      activityTracker.start(() => {
        console.log('[Auth] Inactivity detected - logging out guest');
        logout(true);
      });
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
      throw err;
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    setError,
    sendOtp,
    verifyOtp,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
