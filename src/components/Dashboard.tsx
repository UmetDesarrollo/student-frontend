import { Routes, Route, useLocation } from 'react-router-dom';
import DashboardLayout from './layout/DashboardLayout';
import Header from './layout/Header';

// Pages
import Inicio from './pages/Inicio';
import MisCursos from './pages/MisCursos';
import Calificaciones from './pages/Calificaciones';
import Horario from './pages/Horario';
import Tareas from './pages/Tareas';
import Biblioteca from './pages/Biblioteca';
import Perfil from './pages/Perfil';
import Configuracion from './pages/Configuracion';
import Documentos from './pages/Documentos';
import Pagos from './pages/Pagos';

interface User {
  id: string;
  email: string;
  roles?: string[];
}

interface DashboardProps {
  user: User;
  onLogout: () => Promise<void>;
}

// Mapeo de rutas a títulos
const routeTitles: Record<string, string> = {
  '/': 'Inicio',
  '/mis-cursos': 'Mis Cursos',
  '/mis-cursos/oferta': 'Mis Cursos',
  '/calificaciones': 'Calificaciones',
  '/horario': 'Horario',
  '/tareas': 'Tareas',
  '/biblioteca': 'Biblioteca',
  '/perfil': 'Mi Perfil',
  '/configuracion': 'Configuración',
  '/documentos': 'Documentos',
  '/pagos': 'Pagos',
};

// Función para obtener el título basado en la ruta
const getPageTitle = (pathname: string): string => {
  // Buscar coincidencia exacta primero
  if (routeTitles[pathname]) {
    return routeTitles[pathname];
  }
  // Buscar coincidencia parcial (para rutas con parámetros)
  if (pathname.startsWith('/mis-cursos')) {
    return 'Mis Cursos';
  }
  return 'Portal Estudiantil';
};

function Dashboard({ user, onLogout }: DashboardProps) {
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  const handleLogout = async () => {
    try {
      await onLogout();
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    }
  };

  return (
    <DashboardLayout>
      <Header user={user} onLogout={handleLogout} title={pageTitle} />

      <Routes>
        <Route path="/" element={<Inicio user={user} />} />
        <Route path="/mis-cursos/*" element={<MisCursos />} />
        <Route path="/calificaciones" element={<Calificaciones />} />
        <Route path="/horario" element={<Horario />} />
        <Route path="/tareas" element={<Tareas />} />
        <Route path="/biblioteca" element={<Biblioteca />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/configuracion" element={<Configuracion />} />
        <Route path="/documentos" element={<Documentos />} />
        <Route path="/pagos" element={<Pagos />} />
      </Routes>
    </DashboardLayout>
  );
}

export default Dashboard;
