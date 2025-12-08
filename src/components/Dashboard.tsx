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
  '/calificaciones': 'Calificaciones',
  '/horario': 'Horario',
  '/tareas': 'Tareas',
  '/biblioteca': 'Biblioteca',
  '/perfil': 'Mi Perfil',
  '/configuracion': 'Configuración',
};

function Dashboard({ user, onLogout }: DashboardProps) {
  const location = useLocation();
  const pageTitle = routeTitles[location.pathname] || 'Portal Estudiantil';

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
        <Route path="/mis-cursos" element={<MisCursos />} />
        <Route path="/calificaciones" element={<Calificaciones />} />
        <Route path="/horario" element={<Horario />} />
        <Route path="/tareas" element={<Tareas />} />
        <Route path="/biblioteca" element={<Biblioteca />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/configuracion" element={<Configuracion />} />
      </Routes>
    </DashboardLayout>
  );
}

export default Dashboard;
