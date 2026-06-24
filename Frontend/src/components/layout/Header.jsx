import PropTypes from 'prop-types';
import { Menu, LogOut } from 'lucide-react';
import useAuth from '../../hooks/useAuth';

function Header({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between h-16 px-4 sm:px-6 bg-white border-b border-border">
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-2 rounded text-foreground-muted hover:text-foreground hover:bg-gray-100 transition-colors duration-150 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <span className="text-lg font-semibold text-foreground lg:hidden">
          Avante.AI
        </span>
      </div>

      {/* Right: user info + logout */}
      <div className="flex items-center gap-4">
        {user && (
          <span className="text-sm text-foreground-muted hidden sm:inline">
            {user.name || user.email}
          </span>
        )}
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-sm text-foreground-muted hover:text-foreground hover:bg-gray-100 transition-colors duration-150"
          aria-label="Log out"
        >
          <LogOut size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

Header.propTypes = {
  onMenuClick: PropTypes.func.isRequired,
};

export default Header;
