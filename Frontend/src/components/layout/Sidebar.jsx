import { useEffect, useRef, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import {
  LayoutDashboard,
  Upload,
  FileCheck,
  AlertTriangle,
  ClipboardList,
  Download,
  Settings,
  X,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: null },
  { to: '/upload', label: 'Upload', icon: Upload, roles: ['admin', 'analyst'] },
  { to: '/evidence', label: 'Evidence', icon: FileCheck, roles: null },
  { to: '/exceptions', label: 'Exceptions', icon: AlertTriangle, roles: null },
  { to: '/audit-log', label: 'Audit Log', icon: ClipboardList, roles: ['admin', 'auditor'] },
  { to: '/export', label: 'Export', icon: Download, roles: null },
  { to: '/programs', label: 'Programs', icon: Settings, roles: ['admin'] },
];

function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const overlayRef = useRef(null);
  const sidebarRef = useRef(null);

  const visibleItems = navItems.filter(
    (item) => !item.roles || (user?.role && item.roles.includes(user.role))
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  const linkClasses = ({ isActive }) =>
    clsx(
      'flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors duration-150',
      isActive
        ? 'font-medium bg-gray-100 text-primary-600'
        : 'text-foreground-muted hover:bg-gray-50 hover:text-foreground'
    );

  const navContent = (
    <nav className="flex flex-col gap-1 px-3 py-4" aria-label="Main navigation">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={linkClasses}
            onClick={onClose}
            end={item.to === '/dashboard'}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden transition-opacity duration-150 ease-out"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <aside
        ref={sidebarRef}
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-border',
          'transform transition-transform duration-200 ease-out lg:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Sidebar navigation"
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-border">
          <span className="text-lg font-semibold text-foreground">Avante.AI</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded text-foreground-muted hover:text-foreground hover:bg-gray-100 transition-colors duration-150"
            aria-label="Close sidebar"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {navContent}
      </aside>

      {/* Desktop sidebar */}
      <aside
        className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col bg-white border-r border-border"
        aria-label="Sidebar navigation"
      >
        <div className="flex items-center h-16 px-4 border-b border-border">
          <span className="text-lg font-semibold text-foreground">Avante.AI</span>
        </div>
        {navContent}
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default Sidebar;
