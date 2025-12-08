import { useSidebar } from './DashboardLayout';

interface User {
  id: string;
  email: string;
  roles?: string[];
}

interface HeaderProps {
  user: User;
  onLogout: () => Promise<void>;
  title?: string;
}

function Header({ user, onLogout, title = 'Inicio' }: HeaderProps) {
  const { toggleSidebar } = useSidebar();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-4 lg:px-6 py-4 flex items-center justify-between gap-4">
        {/* Left side: Hamburger + Title */}
        <div className="flex items-center gap-4">
          {/* Hamburger Menu - Solo visible en mobile */}
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Page Title */}
          <h2 className="text-xl lg:text-2xl font-semibold text-gray-800">{title}</h2>
        </div>

        {/* Right side: User Actions */}
        <div className="flex items-center gap-2 lg:gap-4">
          {/* Notifications */}
          <button className="relative p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors">
            <span className="text-xl">🔔</span>
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Menu - Desktop */}
          <div className="hidden md:flex items-center gap-3 border-l border-gray-200 pl-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-700">{user.email}</p>
              {user.roles && user.roles.length > 0 && (
                <p className="text-xs text-gray-500">{user.roles.join(', ')}</p>
              )}
            </div>
            <div className="w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center text-white font-semibold">
              {user.email.charAt(0).toUpperCase()}
            </div>
          </div>

          {/* User Avatar - Mobile */}
          <div className="md:hidden w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center text-white font-semibold">
            {user.email.charAt(0).toUpperCase()}
          </div>

          {/* Logout - Desktop */}
          <button
            onClick={onLogout}
            className="hidden md:block px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          >
            Cerrar Sesión
          </button>

          {/* Logout Icon - Mobile */}
          <button
            onClick={onLogout}
            className="md:hidden p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            aria-label="Cerrar sesión"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
