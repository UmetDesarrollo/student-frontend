# Alumno Frontend - Aplicación de Prueba

Esta es una aplicación React simple para probar la comunicación con los microservicios `auth-service` y `alumno-service` usando cookies httpOnly.

## Arquitectura

```
Frontend (React)
    ↓
auth-service (Puerto 8000)
    ↓ (establece cookies httpOnly)
    ← access_token (cookie)
    ← refresh_token (cookie)
    ↓
alumno-service (Puerto 8001)
    ↓ (valida cookies con auth-service)
    ← Datos del alumno
```

## Características

- Login con email y password
- Autenticación mediante cookies httpOnly (seguridad mejorada)
- Comunicación con auth-service para login/logout
- Comunicación con alumno-service para obtener datos del alumno
- Las cookies se envían automáticamente en cada petición (credentials: 'include')

## Requisitos Previos

Asegúrate de tener los siguientes servicios corriendo:

1. **auth-service** en `http://localhost:8000`
2. **alumno-service** en `http://localhost:8001`

## Instalación

```bash
cd alumno-frontend
pnpm install
```

## Ejecutar la aplicación

```bash
pnpm dev
```

La aplicación estará disponible en `http://localhost:5173`

## Estructura del Proyecto

```
src/
├── services/
│   └── api.ts              # Servicios para auth y alumnos
├── components/
│   ├── LoginForm.tsx       # Formulario de login
│   └── Dashboard.tsx       # Panel principal después del login
├── App.tsx                 # Componente principal
└── main.tsx               # Punto de entrada
```

## Cómo Usar

### 1. Login

- Ingresa tu email y contraseña
- Al hacer login, auth-service establece automáticamente las cookies httpOnly:
  - `access_token`
  - `refresh_token`
- No necesitas manejar manualmente los tokens

### 2. Dashboard

Una vez autenticado, verás:
- Información del usuario (email, roles)
- Botón para obtener datos desde alumno-service
- Botón para cerrar sesión

### 3. Obtener Datos del Alumno

- Haz clic en "Obtener mis datos de Alumno-Service"
- La petición se envía a `alumno-service` con las cookies automáticamente
- `alumno-service` valida el token con `auth-service`
- Recibes los datos del alumno

### 4. Logout

- Haz clic en "Cerrar Sesión"
- Se llama al endpoint de logout de auth-service
- Las cookies son eliminadas automáticamente

## Endpoints Utilizados

### Auth-Service (http://localhost:8000/api/v1)

- `POST /auth/login` - Autenticar usuario
- `POST /auth/logout` - Cerrar sesión
- `POST /auth/refresh` - Refrescar token de acceso

### Alumno-Service (http://localhost:8001/api/v1)

- `GET /alumnos/me` - Obtener datos del alumno actual
- `GET /alumnos/` - Listar todos los alumnos
- `GET /alumnos/{id}` - Obtener alumno por ID

## Seguridad

### Cookies httpOnly

Las cookies httpOnly son establecidas por el backend y **no son accesibles desde JavaScript**. Esto previene ataques XSS (Cross-Site Scripting).

### credentials: 'include'

Todas las peticiones fetch incluyen `credentials: 'include'` para:
- Enviar cookies automáticamente al servidor
- Recibir cookies del servidor

### CORS

Los servicios backend deben tener configurado CORS para permitir:
- El origen del frontend (`http://localhost:5173`)
- Las credenciales (`credentials: true`)

## Problemas Comunes

### Error: No se puede conectar al servidor

- Verifica que `auth-service` esté corriendo en el puerto 8000
- Verifica que `alumno-service` esté corriendo en el puerto 8001

### Error: CORS

- Asegúrate de que los servicios backend tengan CORS configurado correctamente
- El backend debe permitir el origen `http://localhost:5173`
- El backend debe tener `credentials: true` en la configuración de CORS

### Error: 401 Unauthorized

- Las cookies pueden haber expirado
- Intenta hacer login nuevamente
- Verifica que los servicios backend estén funcionando correctamente

## Verificar las Cookies

Para ver las cookies en el navegador:

1. Abre las DevTools (F12)
2. Ve a la pestaña "Application" (Chrome) o "Storage" (Firefox)
3. En el menú lateral, selecciona "Cookies"
4. Deberías ver:
   - `access_token`
   - `refresh_token`

Nota: No podrás acceder a estas cookies desde JavaScript debido a la bandera httpOnly.

## Scripts Disponibles

```bash
pnpm dev      # Iniciar servidor de desarrollo
pnpm build    # Construir para producción
pnpm preview  # Previsualizar build de producción
pnpm lint     # Ejecutar linter
```
