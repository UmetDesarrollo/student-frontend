# Sistema de Timeout por Inactividad - 20 Minutos

Este documento explica cómo funciona el sistema de timeout por inactividad de 20 minutos implementado en el portal estudiantil.

## 📋 Resumen

- **Access Token**: 15 minutos (se renueva automáticamente)
- **Inactividad**: Si no hay actividad por **20 minutos**, la sesión expira
- **Auto-refresh**: El frontend renueva automáticamente los tokens cuando expiran
- **Activity Tracking**: El backend y frontend trackean la última actividad del usuario

---

## 🔄 Flujo Completo

```
┌────────────────────────────────────────────────────────────┐
│ Usuario hace login                                          │
│ ↓                                                            │
│ Backend: Inicia tracking de actividad en Redis              │
│ Frontend: Inicia monitoring de actividad del usuario        │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ Usuario interactúa con la página (clicks, scroll, etc.)    │
│ ↓                                                            │
│ Frontend: Actualiza timestamp local de actividad            │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ Usuario hace request (ej: GET /alumnos/me)                 │
│ ↓                                                            │
│ Access token expiró (15 min)                                │
│ ↓                                                            │
│ Backend: Responde 401 Unauthorized                          │
│ ↓                                                            │
│ Frontend: Detecta 401                                        │
│ ↓                                                            │
│ Frontend: Verifica inactividad local                        │
│ - Si inactivo > 20 min → Redirige a login                  │
│ - Si activo < 20 min → Intenta refresh                     │
│ ↓                                                            │
│ Frontend: POST /auth/refresh (con refresh_token cookie)    │
│ ↓                                                            │
│ Backend: Valida refresh_token                               │
│ Backend: Verifica última actividad en Redis                 │
│ - Si > 20 min → Rechaza con 401                            │
│ - Si < 20 min → Genera nuevo access_token                  │
│                 Actualiza timestamp en Redis                │
│ ↓                                                            │
│ Frontend: Reintenta request original con nuevo token        │
│ ↓                                                            │
│ Success!                                                     │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ Usuario no interactúa por 20 minutos                       │
│ ↓                                                            │
│ Frontend: Detecta inactividad                               │
│ ↓                                                            │
│ Frontend: Ejecuta logout automático                         │
│ ↓                                                            │
│ Frontend: Redirige a /login?reason=inactivity              │
└────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Arquitectura

### Backend (auth-service)

#### 1. **Tracking de Actividad en Redis**

Archivo: `core/session_activity.py`

```python
# Key en Redis: user_activity:{user_id}
# Value: "2025-12-04T15:30:00" (ISO timestamp)
# TTL: 25 minutos (20 min timeout + 5 min buffer)

session_tracker.update_activity(user_id)  # Actualiza timestamp
session_tracker.is_session_active(user_id)  # Verifica si < 20 min
session_tracker.clear_activity(user_id)  # Elimina al hacer logout
```

#### 2. **Login - Inicia Tracking**

Archivo: `api/v1/auth.py` - Endpoint `/auth/login`

```python
# Después de establecer cookies
session_tracker.update_activity(str(user_id))
```

#### 3. **Refresh - Valida Inactividad**

Archivo: `services/auth_service.py` - Método `refresh_access_token`

```python
# Antes de generar nuevo token
if not session_tracker.is_session_active(str(user.id)):
    raise HTTPException(
        status_code=401,
        detail="Session expired due to inactivity"
    )

# Si está activo, actualizar timestamp
session_tracker.update_activity(str(user.id))
```

#### 4. **Logout - Limpia Tracking**

Archivo: `api/v1/auth.py` - Endpoint `/auth/logout`

```python
session_tracker.clear_activity(user_id)
```

---

### Frontend (React)

#### 1. **Activity Tracker**

Archivo: `services/activityTracker.ts`

```typescript
// Monitorea eventos del usuario
const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

// Verifica inactividad cada minuto
setInterval(() => {
  if (inactive > 20 min) {
    onInactivityCallback(); // Logout automático
  }
}, 60000);
```

#### 2. **Auto-Refresh Interceptor**

Archivo: `services/authenticatedFetch.ts`

```typescript
async function authenticatedFetch(url, options) {
  let response = await fetch(url, { credentials: 'include' });

  if (response.status === 401) {
    // Verificar inactividad local ANTES de intentar refresh
    if (activityTracker.isInactive()) {
      window.location.href = '/login?reason=inactivity';
      return;
    }

    // Intentar refresh
    const refreshSuccess = await refreshAccessToken();

    if (refreshSuccess) {
      // Reintentar con nuevo token
      response = await fetch(url, { credentials: 'include' });
    } else {
      // Refresh falló
      window.location.href = '/login?reason=session_expired';
    }
  }

  return response;
}
```

#### 3. **Iniciar/Detener Tracking**

Archivo: `App.tsx`

```typescript
// Al hacer login exitoso
activityTracker.start(() => {
  console.log('Inactivity detected - logging out');
  handleLogout();
});

// Al hacer logout
activityTracker.stop();
```

---

## 🎯 Casos de Uso

### Caso 1: Usuario activo, access token expiró

**Situación:**
- Usuario interactuó hace 5 minutos
- Access token expiró (15 min)
- Usuario hace request

**Resultado:**
1. ✅ Backend rechaza con 401
2. ✅ Frontend verifica: "Usuario activo (5 min < 20 min)"
3. ✅ Frontend hace refresh automáticamente
4. ✅ Backend valida: "Última actividad en Redis: 5 min ✅"
5. ✅ Genera nuevo access_token
6. ✅ Actualiza timestamp en Redis
7. ✅ Request se completa exitosamente

**Experiencia del usuario:** Transparente, no nota nada

---

### Caso 2: Usuario inactivo 21 minutos, intenta hacer request

**Situación:**
- Usuario no interactuó por 21 minutos
- Access token expiró
- Usuario regresa y hace click

**Resultado:**
1. ❌ Backend rechaza con 401
2. ❌ Frontend verifica: "Usuario inactivo (21 min > 20 min)"
3. ❌ Frontend NO intenta refresh (inútil)
4. ❌ Frontend redirige a `/login?reason=inactivity`

**Experiencia del usuario:** Ve mensaje "Sesión expirada por inactividad"

---

### Caso 3: Usuario inactivo 25 minutos, intenta refresh desde otro tab

**Situación:**
- Usuario cerró laptop por 25 minutos
- Regresa y ya hay un request pendiente que intenta refresh

**Resultado:**
1. ❌ Frontend intenta refresh (no sabe que pasó tanto tiempo)
2. ❌ Backend valida actividad en Redis: "25 min > 20 min ❌"
3. ❌ Backend rechaza refresh con 401
4. ❌ Frontend detecta fallo y redirige a login

**Experiencia del usuario:** Ve mensaje "Sesión expirada"

---

### Caso 4: Monitor de inactividad detecta timeout

**Situación:**
- Usuario dejó la página abierta pero no interactuó
- Pasan 20 minutos sin clicks/scroll/teclas

**Resultado:**
1. ⏰ Activity Tracker detecta timeout (check cada minuto)
2. ⏰ Ejecuta callback de inactividad
3. ⏰ Hace logout automático
4. ⏰ Limpia cookies y tracking
5. ⏰ Redirige a `/login?reason=inactivity`

**Experiencia del usuario:** Logout automático proactivo

---

## 🔧 Configuración

### Backend (.env)

```bash
# Timeout por inactividad en minutos
SESSION_INACTIVITY_TIMEOUT_MINUTES=20

# Duración de tokens
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7
```

### Frontend (activityTracker.ts)

```typescript
const INACTIVITY_TIMEOUT = 20 * 60 * 1000; // 20 minutos en ms
```

---

## 🧪 Testing

### Test 1: Usuario activo

```bash
# 1. Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"pass"}' \
  -c cookies.txt

# 2. Esperar 16 minutos (token expire)

# 3. Hacer request (debe auto-refresh)
curl -X GET http://localhost:8001/api/v1/alumnos/me \
  -b cookies.txt

# Resultado: ✅ Success (token se refrescó automáticamente)
```

### Test 2: Usuario inactivo

```bash
# 1. Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"pass"}' \
  -c cookies.txt

# 2. Esperar 21 minutos (sin actividad)

# 3. Intentar refresh
curl -X POST http://localhost:8000/api/v1/auth/refresh \
  -b cookies.txt

# Resultado: ❌ 401 "Session expired due to inactivity"
```

---

## 📊 Logs

### Backend (auth-service)

```
[INFO] Activity updated for user 12345
[DEBUG] User authenticated: juan.perez
[INFO] Access token refreshed for user juan.perez
[WARNING] Session expired due to inactivity for user juan.perez. Inactive for 21.3 minutes
[DEBUG] Activity cleared for user 12345
```

### Frontend (Console)

```
[ActivityTracker] Started - Inactivity timeout: 20 minutes
[ActivityTracker] Active - 19 minutes until timeout
[Auth] 401 Unauthorized - Attempting token refresh...
[Auth] Refreshing access token...
[Auth] Access token refreshed successfully
[Auth] Retrying original request with new token...
[ActivityTracker] Inactivity detected! Logging out...
[App] Inactivity detected - logging out
```

---

## 🔒 Seguridad

### ¿Por qué 20 minutos?

- **Balance**: No muy corto (molesto) ni muy largo (inseguro)
- **Estándar**: Muchos portales educativos usan 15-30 minutos
- **Uso típico**: Alumno consulta calificaciones (5-10 min), luego cierra

### Protecciones

1. ✅ **Doble verificación**: Frontend Y backend validan inactividad
2. ✅ **No bypasseable**: No se puede engañar solo con cookies
3. ✅ **Logout proactivo**: Frontend detecta inactividad antes que backend
4. ✅ **Redis TTL**: Datos de actividad se eliminan automáticamente
5. ✅ **Cookies httpOnly**: No accesibles desde JavaScript

---

## 🚀 Ventajas de esta Implementación

1. **Transparente**: Usuario activo no nota nada (auto-refresh)
2. **Seguro**: Usuario inactivo es deslogueado automáticamente
3. **Eficiente**: Frontend evita refreshes innecesarios
4. **Escalable**: Redis maneja millones de usuarios
5. **Experiencia**: Usuario sabe por qué fue deslogueado

---

## 📝 Notas

- El tracking en frontend es **optimista** (previene llamadas innecesarias)
- El tracking en backend es **autoritativo** (decisión final)
- Si frontend y backend difieren, el backend siempre gana
- Los eventos de actividad NO generan requests al backend (solo localStorage)
- Solo cuando hay un request, el backend actualiza Redis

---

## 🔄 Futuras Mejoras

- [ ] Warning al usuario 2 minutos antes del timeout
- [ ] "Mantener sesión activa" checkbox (para usuarios específicos)
- [ ] Dashboard de admin para ver sesiones activas
- [ ] Logs de inactividad para analytics
- [ ] Configuración por rol (admin = 60 min, alumno = 20 min)

