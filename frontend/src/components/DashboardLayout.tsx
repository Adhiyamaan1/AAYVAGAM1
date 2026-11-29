import React, { useState } from 'react';
import { Bell, BookMarked, Compass, Dna, Home, LogOut, Menu, PlayCircle, X } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number | string;
}

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
  notificationCount?: number;
  onBellClick?: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  subtitle,
  navItems,
  activeTab,
  onSelectTab,
  children,
  notificationCount = 0,
  onBellClick,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2EAE5]">
      <div className="p-5 border-b border-[#E2EAE5] flex items-center justify-between">
        <Logo to="/" />
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#64748B] hover:bg-[#F0FAF4]"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
          Portal Navigation
        </div>
        {navItems.map((item) => {
          const active = item.id === activeTab;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
                active
                  ? 'bg-[#D9F8E8] text-[#0B8F68] font-semibold'
                  : 'text-[#64748B] hover:bg-[#F0FAF4] hover:text-[#17212B]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && Number(item.badge) > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-[#0B8F68] text-white font-semibold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-3 border-t border-[#E2EAE5] space-y-1">
          <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
            Quick Tools & Labs
          </div>
          <Link
            to="/virtual-lab"
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-[#F0FAF4] hover:text-[#0B8F68] transition-colors"
          >
            <Dna className="w-4 h-4 text-[#0B8F68]" />
            <span>Virtual Lab (3D)</span>
          </Link>
          <Link
            to="/dictionary"
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-[#F0FAF4] hover:text-[#0B8F68] transition-colors"
          >
            <BookMarked className="w-4 h-4 text-[#0B8F68]" />
            <span>Scientific Dictionary</span>
          </Link>
          <Link
            to="/techniques"
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-[#F0FAF4] hover:text-[#0B8F68] transition-colors"
          >
            <PlayCircle className="w-4 h-4 text-[#0B8F68]" />
            <span>Technique Animations</span>
          </Link>
        </div>
      </nav>

      <div className="p-4 border-t border-[#E2EAE5] bg-[#F0FAF4]/60">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-[#0B8F68] text-white flex items-center justify-center font-heading font-bold text-sm shrink-0">
            {(user?.first_name?.[0] || user?.email?.[0] || 'U').toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#17212B] truncate">
              {user?.full_name || user?.email}
            </p>
            <p className="text-xs text-[#0B8F68] capitalize font-medium">
              {user?.role} {user?.identifier ? `• ${user.identifier}` : ''}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm font-medium text-[#17212B] hover:bg-[#FEF2F2] hover:text-[#EF4444] hover:border-[#FECACA] transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#EAF8F0] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile/Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2EAE5] px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading font-bold text-lg sm:text-xl text-[#17212B] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-[#64748B] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Top quick navigation pills */}
            <div className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-[#F0FAF4] border border-[#E2EAE5] text-xs font-semibold">
              <Link
                to="/"
                className="px-2.5 py-1 rounded-lg text-[#64748B] hover:text-[#0B8F68] hover:bg-white transition-colors"
              >
                Home
              </Link>
              <Link
                to="/virtual-lab"
                className="px-2.5 py-1 rounded-lg text-[#64748B] hover:text-[#0B8F68] hover:bg-white transition-colors"
              >
                Virtual Lab
              </Link>
              <Link
                to="/dictionary"
                className="px-2.5 py-1 rounded-lg text-[#64748B] hover:text-[#0B8F68] hover:bg-white transition-colors"
              >
                Dictionary
              </Link>
              <Link
                to="/techniques"
                className="px-2.5 py-1 rounded-lg text-[#64748B] hover:text-[#0B8F68] hover:bg-white transition-colors"
              >
                Techniques
              </Link>
            </div>

            <button
              onClick={onBellClick}
              className="relative p-2 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68] hover:bg-[#D9F8E8] transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
