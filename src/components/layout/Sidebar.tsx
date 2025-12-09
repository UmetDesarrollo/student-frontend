import { NavLink } from 'react-router-dom';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function Sidebar({ isOpen, onClose }: SidebarProps) {
  const menuItems = [
    { id: 'inicio', path: '/', label: 'Inicio', icon: '🏠' },
    { id: 'mis-cursos', path: '/mis-cursos', label: 'Mis Cursos', icon: '📚' },
    { id: 'pagos', path: '/pagos', label: 'Pagos', icon: '💰' },
    { id: 'calificaciones', path: '/calificaciones', label: 'Calificaciones', icon: '📊' },
    { id: 'horario', path: '/horario', label: 'Horario', icon: '📅' },
    { id: 'tareas', path: '/tareas', label: 'Tareas', icon: '✍️' },
    { id: 'biblioteca', path: '/biblioteca', label: 'Biblioteca', icon: '📖' },
    { id: 'documentos', path: '/documentos', label: 'Documentos', icon: '📄' },
    { id: 'perfil', path: '/perfil', label: 'Mi Perfil', icon: '👤' },
  ];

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

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {menuItems.map((item) => (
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

        {/* Footer */}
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
      </aside>
    </>
  );
}

export default Sidebar;
