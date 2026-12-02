import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Scissors,
  FolderOpen,
  CalendarDays,
  Users,
  MessageSquare,
  Globe,
  BarChart3,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeft,
  Menu,
  X,
  Sparkles,
  FileText,
  Quote,
  Search,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Designs', path: '/admin/designs', icon: Scissors },
  { label: 'Collections', path: '/admin/collections', icon: FolderOpen },
  { label: 'Appointments', path: '/admin/appointments', icon: CalendarDays },
  { label: 'Clients', path: '/admin/clients', icon: Users },
  { label: 'Messages', path: '/admin/messages', icon: MessageSquare },
  { label: 'Blog', path: '/admin/blog', icon: FileText },
  { label: 'Testimonials', path: '/admin/testimonials', icon: Quote },
  { label: 'Homepage', path: '/admin/homepage', icon: Globe },
  { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { label: 'SEO', path: '/admin/seo', icon: Search },
  { label: 'Security', path: '/admin/security', icon: Shield },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const firstName = user?.email?.split('@')[0]?.split('.')[0] || 'Admin';
  const displayName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

  return (
    <div className="min-h-screen bg-neutral-950 flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col bg-neutral-950 border-r border-neutral-800/50 transition-all duration-500 ease-out relative',
          collapsed ? 'w-20' : 'w-64',
        )}
      >
        {/* Logo / Brand */}
        <div className="h-20 flex items-center px-5 border-b border-neutral-800/50">
          <Link to="/admin" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-gradient-gold flex items-center justify-center flex-shrink-0 shadow-glow">
              <span className="font-display text-lg font-bold text-white">F</span>
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="font-display text-base font-semibold text-white tracking-wide whitespace-nowrap">
                  FRIPET
                </p>
                <p className="text-[10px] text-gold-500/80 tracking-[0.2em] uppercase whitespace-nowrap">
                  Studio
                </p>
              </div>
            )}
          </Link>
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-14 z-10 w-6 h-6 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-neutral-400 hover:text-gold-500 hover:bg-neutral-700 transition-all"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeft className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
        </button>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'group relative flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300',
                  active
                    ? 'bg-neutral-800/60 text-white'
                    : 'text-neutral-500 hover:text-neutral-200 hover:bg-neutral-900',
                  collapsed && 'justify-center',
                )}
                title={collapsed ? item.label : undefined}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-gold" />
                )}
                <Icon
                  className={cn(
                    'w-5 h-5 flex-shrink-0 transition-colors',
                    active ? 'text-gold-500' : 'text-neutral-500 group-hover:text-neutral-300',
                  )}
                  strokeWidth={1.5}
                />
                {!collapsed && (
                  <span className="text-sm font-medium tracking-wide whitespace-nowrap">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="border-t border-neutral-800/50 p-3">
          <div className={cn('flex items-center gap-3 px-3 py-2', collapsed && 'justify-center')}>
            <div className="w-9 h-9 rounded-full bg-gradient-gold flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-semibold text-white">{displayName.charAt(0)}</span>
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-neutral-200 truncate">{displayName}</p>
                <p className="text-xs text-neutral-500 truncate">{user?.email}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleSignOut}
            className={cn(
              'mt-2 w-full flex items-center gap-3 px-3 py-3 rounded-xl text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-all',
              collapsed && 'justify-center',
            )}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" strokeWidth={1.5} />
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-neutral-950 border-r border-neutral-800/50 flex flex-col animate-fade-in-left">
            <div className="h-20 flex items-center justify-between px-5 border-b border-neutral-800/50">
              <Link to="/admin" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-gold flex items-center justify-center">
                  <span className="font-display text-lg font-bold text-white">F</span>
                </div>
                <div>
                  <p className="font-display text-base font-semibold text-white tracking-wide">FRIPET</p>
                  <p className="text-[10px] text-gold-500/80 tracking-[0.2em] uppercase">Studio</p>
                </div>
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const active = isActive(item.path);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      'group relative flex items-center gap-3 px-3 py-3 rounded-xl transition-all',
                      active
                        ? 'bg-neutral-800/60 text-white'
                        : 'text-neutral-500 hover:text-neutral-200 hover:bg-neutral-900',
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-gold" />
                    )}
                    <Icon className={cn('w-5 h-5', active ? 'text-gold-500' : 'text-neutral-500')} strokeWidth={1.5} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-neutral-800/50 p-3">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <LogOut className="w-5 h-5" strokeWidth={1.5} />
                <span className="text-sm font-medium">Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden h-16 bg-neutral-950 border-b border-neutral-800/50 flex items-center justify-between px-4 sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 text-neutral-400 hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
          <Link to="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-gold flex items-center justify-center">
              <span className="font-display text-sm font-bold text-white">F</span>
            </div>
            <span className="font-display text-sm font-semibold text-white tracking-wide">FRIPET Studio</span>
          </Link>
          <Link to="/" className="p-2 text-neutral-400 hover:text-gold-500" title="View website">
            <Sparkles className="w-5 h-5" />
          </Link>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-neutral-950">
          {children}
        </main>
      </div>
    </div>
  );
}
