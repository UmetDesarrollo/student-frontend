/**
 * Fetch wrapper con auto-refresh de tokens
 *
 * Maneja automáticamente la renovación de tokens cuando expiran
 * y detecta inactividad para prevenir refreshes innecesarios
 */

import { activityTracker } from './activityTracker';

const AUTH_SERVICE_URL = 'http://localhost:8000/api/v1';

// Callback global para manejar sesiones expiradas
let onSessionExpiredCallback: (() => void) | null = null;

export function setOnSessionExpired(callback: () => void) {
  onSessionExpiredCallback = callback;
}

let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

/**
 * Intenta refrescar el access token usando el refresh token
 * @returns true si el refresh fue exitoso, false si falló
 */
async function refreshAccessToken(): Promise<boolean> {
  // Si ya hay un refresh en progreso, esperar a que termine
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;

  refreshPromise = (async () => {
    try {
      console.log('[Auth] Refreshing access token...');

      // Verificar inactividad ANTES de intentar refresh
      if (activityTracker.isInactive()) {
        const inactiveMinutes = activityTracker.getInactivityMinutes();
        console.warn(`[Auth] User inactive for ${inactiveMinutes} minutes. Skipping refresh.`);
        return false;
      }

      const response = await fetch(`${AUTH_SERVICE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Envía refresh_token cookie
        body: JSON.stringify({}), // Body vacío
      });

      if (response.ok) {
        console.log('[Auth] Access token refreshed successfully');
        return true;
      } else {
        const error = await response.json().catch(() => ({}));
        console.error('[Auth] Refresh failed:', error);
        return false;
      }
    } catch (error) {
      console.error('[Auth] Error refreshing token:', error);
      return false;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Fetch autenticado con auto-refresh
 *
 * @param url URL a la que hacer fetch
 * @param options Opciones de fetch
 * @returns Response de fetch
 */
export async function authenticatedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  // Asegurar que se envíen cookies
  const fetchOptions: RequestInit = {
    ...options,
    credentials: 'include',
  };

  // Primera petición
  let response = await fetch(url, fetchOptions);

  // Si es 401, intentar refresh
  if (response.status === 401) {
    console.log('[Auth] 401 Unauthorized - Attempting token refresh...');

    // Verificar inactividad antes de intentar refresh
    if (activityTracker.isInactive()) {
      const inactiveMinutes = activityTracker.getInactivityMinutes();
      console.warn(`[Auth] Session expired due to inactivity (${inactiveMinutes} minutes)`);

      // Llamar al callback de sesión expirada para hacer logout
      if (onSessionExpiredCallback) {
        onSessionExpiredCallback();
      }

      throw new Error('SESSION_EXPIRED_INACTIVITY');
    }

    // Intentar refrescar token
    const refreshSuccess = await refreshAccessToken();

    if (refreshSuccess) {
      // Reintentar petición original con nuevo token
      console.log('[Auth] Retrying original request with new token...');
      response = await fetch(url, fetchOptions);
    } else {
      // Refresh falló, sesión expirada
      console.error('[Auth] Refresh failed - Session expired');

      // Llamar al callback de sesión expirada para hacer logout
      if (onSessionExpiredCallback) {
        onSessionExpiredCallback();
      }

      throw new Error('SESSION_EXPIRED');
    }
  }

  return response;
}

/**
 * Helper para hacer GET con auto-refresh
 */
export async function authenticatedGet(url: string): Promise<Response> {
  return authenticatedFetch(url, { method: 'GET' });
}

/**
 * Helper para hacer POST con auto-refresh
 */
export async function authenticatedPost(
  url: string,
  body?: any
): Promise<Response> {
  return authenticatedFetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}
