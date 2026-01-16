import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { useCarrera } from '../../hooks/useCarrera';
import { useAuth } from '../../hooks/useAuth';

interface MenuItem {
  id: string;
  path: string;
  label: string;
  icon: string;
  allowedRoles?: string[]; // Si es undefined, todos los roles pueden ver
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { carreras, carreraActual, loading, cambiarCarrera } = useCarrera();
  const { user } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const isGuest = user?.is_guest || user?.roles?.includes('GUEST');

  const menuItems: MenuItem[] = [
    { id: 'inicio', path: '/', label: 'Inicio', icon: '🏠' }, // Todos
    { id: 'mis-cursos', path: '/mis-cursos', label: 'Mis Cursos', icon: '📚' }, // Todos (invitados ven oferta académica)
    { id: 'pagos', path: '/pagos', label: 'Pagos', icon: '💰', allowedRoles: ['EST'] },
    { id: 'calificaciones', path: '/calificaciones', label: 'Calificaciones', icon: '📊', allowedRoles: ['EST'] },
    { id: 'horario', path: '/horario', label: 'Horario', icon: '📅', allowedRoles: ['EST'] },
    { id: 'tareas', path: '/tareas', label: 'Tareas', icon: '✍️', allowedRoles: ['EST'] },
    { id: 'biblioteca', path: '/biblioteca', label: 'Biblioteca', icon: '📖', allowedRoles: ['EST'] },
    { id: 'documentos', path: '/documentos', label: 'Documentos', icon: '📄', allowedRoles: ['EST'] },
    { id: 'perfil', path: '/perfil', label: 'Mi Perfil', icon: '👤', allowedRoles: ['EST'] },
  ];

  // Filtrar menú según el rol del usuario
  const filteredMenuItems = menuItems.filter((item) => {
    // Si no tiene restricción de roles, mostrar a todos
    if (!item.allowedRoles) return true;
    // Si el usuario tiene alguno de los roles permitidos
    return user?.roles?.some((role) => item.allowedRoles?.includes(role));
  });

  return (
    <>
      {/* Backdrop/Overlay - Solo visible en mobile cuando el sidebar está abierto */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden transition-opacity ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white shadow-lg flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo/Brand */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-brand-500">Portal Estudiantil</h1>
            <p className="text-sm text-gray-500 mt-1">UMET</p>
          </div>
          {/* Close button - Solo visible en mobile */}
          <button
            onClick={onClose}
            className="lg:hidden text-gray-500 hover:text-gray-700 p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Selector de Carrera - Solo para estudiantes activos */}
        {!isGuest && !loading && carreras.length > 0 && (
          <div className="px-4 py-3 border-b border-gray-200">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Carrera activa</p>
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-left"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {carreraActual?.nombre}
                  </p>
                  <p className="text-xs text-brand-600">
                    {carreraActual?.programa.nombre}
                  </p>
                </div>
                <svg
                  className={`w-4 h-4 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown de carreras */}
              {isDropdownOpen && carreras.length > 1 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                  {carreras.map((carrera) => (
                    <button
                      key={carrera.id}
                      onClick={() => {
                        cambiarCarrera(carrera.id);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left hover:bg-gray-50 transition-colors ${
                        carreraActual?.id === carrera.id ? 'bg-brand-50' : ''
                      }`}
                    >
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {carrera.nombre}
                      </p>
                      <p className="text-xs text-gray-500">
                        {carrera.programa.nombre} - {carrera.sede.nombre}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Indicador de Invitado */}
        {isGuest && (
          <div className="px-4 py-3 border-b border-gray-200 bg-amber-50">
            <p className="text-xs text-amber-700 font-medium">Modo Invitado</p>
            <p className="text-xs text-amber-600">Solo puedes ver la oferta académica</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {filteredMenuItems.map((item) => (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-brand-700 text-white font-medium'
                        : 'text-gray-700 hover:bg-gray-200'
                    }`
                  }
                  end={item.path === '/'}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer - Solo para estudiantes activos */}
        {!isGuest && (
          <div className="p-4 border-t border-gray-200">
            <NavLink
              to="/configuracion"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-brand-700 text-white font-medium'
                    : 'text-gray-700 hover:bg-gray-200'
                }`
              }
            >
              <span className="text-xl">⚙️</span>
              <span>Configuración</span>
            </NavLink>
          </div>
        )}
      </aside>
    </>
  );
}

export default Sidebar;
