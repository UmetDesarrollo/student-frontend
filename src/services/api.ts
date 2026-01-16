// ============================================
// Configuración de URLs de servicios
// ============================================

import { authenticatedFetch } from './authenticatedFetch';

const AUTH_SERVICE_URL = 'http://localhost:8000/api/v1';
const ALUMNO_SERVICE_URL = 'http://localhost:8001/api/v1';

// ============================================
// Tipos de TypeScript
// ============================================

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    roles?: string[];
    is_guest?: boolean;
  };
  roles?: string[];
}

export interface OtpSendResponse {
  message: string;
  email: string;
  expires_in: number;
}

export interface OtpVerifyResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: string;
    email: string;
    username: string;
    role: string[];
    is_guest: boolean;
    modules: Array<{
      code: string;
      name: string;
      permissions: string[];
      restrictions: string[];
    }>;
    permissions: string[];
  };
}

export interface Alumno {
  id: string;
  nombre: string;
  apellidos: string;
  email: string;
  codigo: string;
  [key: string]: any;
}

// Re-exportar tipos de carrera
export type { Programa, Sede, Carrera } from '../types/carrera';
import type { Carrera } from '../types/carrera';

// ============================================
// Servicio de Autenticación (auth-service)
// ============================================

export const authService = {
  /**
   * Login - Llama DIRECTAMENTE a auth-service
   * auth-service establece cookies httpOnly automáticamente
   * Nota: El campo 'username' en el backend acepta tanto username como email
   */
  login: async (email: string, password: string): Promise<LoginResponse> => {
    try {
      const response = await fetch(`${AUTH_SERVICE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // CRÍTICO: permite recibir/enviar cookies httpOnly
        body: JSON.stringify({ username: email, password }), // 'username' acepta email o username
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Error en el login');
      }

      const data = await response.json();
      // Response: { access_token, refresh_token, user, roles }
      // Las cookies ya fueron establecidas por auth-service automáticamente

      console.log('Login exitoso. Cookies establecidas por auth-service');
      return data;
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  },

  /**
   * Logout - Llama a auth-service para invalidar tokens
   * auth-service elimina las cookies
   */
  logout: async (): Promise<void> => {
    try {
      const response = await fetch(`${AUTH_SERVICE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Envía cookies para identificar la sesión
        body: JSON.stringify({}), // Body vacío (refresh_token es opcional)
      });

      if (!response.ok) {
        throw new Error('Error en el logout');
      }

      console.log('Logout exitoso');
    } catch (error) {
      console.error('Error en logout:', error);
      throw error;
    }
  },

  /**
   * Refresh Token - Obtener un nuevo access_token
   */
  refreshToken: async (): Promise<LoginResponse> => {
    try {
      const response = await fetch(`${AUTH_SERVICE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include', // Envía el refresh_token cookie
      });

      if (!response.ok) {
        throw new Error('No se pudo refrescar el token');
      }

      const data = await response.json();
      console.log('Token refrescado exitosamente');
      return data;
    } catch (error) {
      console.error('Error al refrescar token:', error);
      throw error;
    }
  },

  /**
   * Enviar OTP - Genera y envía código de verificación al email
   */
  sendOtp: async (email: string): Promise<OtpSendResponse> => {
    try {
      const response = await fetch(`${AUTH_SERVICE_URL}/auth/otp/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Error al enviar código OTP');
      }

      const data = await response.json();
      console.log('OTP enviado exitosamente a:', email);
      return data;
    } catch (error) {
      console.error('Error al enviar OTP:', error);
      throw error;
    }
  },

  /**
   * Verificar OTP - Valida el código y crea sesión de invitado
   */
  verifyOtp: async (email: string, otp: string): Promise<OtpVerifyResponse> => {
    try {
      const response = await fetch(`${AUTH_SERVICE_URL}/auth/otp/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, otp }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Código OTP inválido');
      }

      const data = await response.json();
      console.log('OTP verificado. Sesión de invitado creada.');
      return data;
    } catch (error) {
      console.error('Error al verificar OTP:', error);
      throw error;
    }
  },
};

// ============================================
// Servicio de Alumnos (alumno-service)
// ============================================

export const alumnosService = {
  /**
   * Obtener información del alumno actual
   * Las cookies se envían automáticamente
   * Usa authenticatedFetch para auto-refresh
   */
  getMe: async () => {
    try {
      const response = await authenticatedFetch(`${ALUMNO_SERVICE_URL}/alumnos/me`);

      if (!response.ok) {
        // Si authenticatedFetch retorna y no es ok, lanzar error genérico
        throw new Error('Error al obtener datos del alumno');
      }

      return await response.json();
    } catch (error) {
      // Re-lanzar el error para que App.tsx lo maneje
      console.error('Error en getMe:', error);
      throw error;
    }
  },

  /**
   * Listar todos los alumnos
   */
  getAll: async () => {
    try {
      const response = await authenticatedFetch(`${ALUMNO_SERVICE_URL}/alumnos/`);

      if (!response.ok) {
        throw new Error('Error al obtener lista de alumnos');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en getAll:', error);
      throw error;
    }
  },

  /**
   * Obtener un alumno por ID
   */
  getById: async (id: string) => {
    try {
      const response = await authenticatedFetch(`${ALUMNO_SERVICE_URL}/alumnos/${id}`);

      if (!response.ok) {
        throw new Error('Error al obtener alumno');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en getById:', error);
      throw error;
    }
  },

  /**
   * Obtener carreras del alumno actual
   */
  getCarreras: async (): Promise<{ carreras: Carrera[] }> => {
    try {
      const response = await authenticatedFetch(`${ALUMNO_SERVICE_URL}/alumnos/me/carreras`);

      if (!response.ok) {
        throw new Error('Error al obtener carreras del alumno');
      }

      return await response.json();
    } catch (error) {
      console.error('Error en getCarreras:', error);
      throw error;
    }
  },
};
