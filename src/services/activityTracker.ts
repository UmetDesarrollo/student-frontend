/**
 * Activity Tracker - Monitorea inactividad del usuario
 *
 * Si el usuario no interactúa con la página por 20 minutos,
 * la sesión expirará automáticamente
 */

const INACTIVITY_TIMEOUT = 20 * 60 * 1000; // 20 minutos en milisegundos

class ActivityTracker {
  private lastActivityTime: number = Date.now();
  private checkInterval: ReturnType<typeof setInterval> | null = null;
  private onInactivityCallback: (() => void) | null = null;

  /**
   * Inicia el tracking de actividad
   * @param onInactivity Callback a ejecutar cuando hay inactividad
   */
  start(onInactivity: () => void) {
    this.lastActivityTime = Date.now();
    this.onInactivityCallback = onInactivity;

    // Eventos que indican actividad del usuario
    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click'
    ];

    // Registrar listeners para actualizar actividad
    events.forEach(event => {
      document.addEventListener(event, this.updateActivity, true);
    });

    // Verificar inactividad cada minuto
    this.checkInterval = setInterval(() => {
      this.checkInactivity();
    }, 60 * 1000); // Cada 60 segundos

    console.log('[ActivityTracker] Started - Inactivity timeout: 20 minutes');
  }

  /**
   * Detiene el tracking de actividad
   */
  stop() {
    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click'
    ];

    events.forEach(event => {
      document.removeEventListener(event, this.updateActivity, true);
    });

    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }

    console.log('[ActivityTracker] Stopped');
  }

  /**
   * Actualiza el timestamp de última actividad
   */
  private updateActivity = () => {
    this.lastActivityTime = Date.now();
  }

  /**
   * Verifica si hubo inactividad
   */
  private checkInactivity = () => {
    const now = Date.now();
    const timeSinceLastActivity = now - this.lastActivityTime;

    if (timeSinceLastActivity >= INACTIVITY_TIMEOUT) {
      console.warn('[ActivityTracker] Inactivity detected! Logging out...');
      this.stop();
      if (this.onInactivityCallback) {
        this.onInactivityCallback();
      }
    } else {
      const minutesLeft = Math.floor((INACTIVITY_TIMEOUT - timeSinceLastActivity) / 60000);
      console.log(`[ActivityTracker] Active - ${minutesLeft} minutes until timeout`);
    }
  }

  /**
   * Obtiene el tiempo de inactividad actual en minutos
   */
  getInactivityMinutes(): number {
    const now = Date.now();
    const timeSinceLastActivity = now - this.lastActivityTime;
    return Math.floor(timeSinceLastActivity / 60000);
  }

  /**
   * Verifica si hay inactividad actualmente
   */
  isInactive(): boolean {
    const now = Date.now();
    const timeSinceLastActivity = now - this.lastActivityTime;
    return timeSinceLastActivity >= INACTIVITY_TIMEOUT;
  }
}

export const activityTracker = new ActivityTracker();
