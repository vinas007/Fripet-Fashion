import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, ArrowLeft, Scissors } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  showBackToDashboard?: boolean;
}

export function AdminHeader({ title, subtitle, showBackToDashboard = false }: AdminHeaderProps) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <header className="bg-white border-b border-neutral-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            {showBackToDashboard ? (
              <button
                onClick={() => navigate('/admin')}
                className="p-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                title="Back to dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <Link to="/admin" className="p-2 text-gold-600 hover:bg-neutral-100 rounded-lg transition-colors">
                <LayoutDashboard className="w-6 h-6" />
              </Link>
            )}
            <div>
              <h1 className="font-display text-lg font-semibold text-neutral-900 flex items-center gap-2">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-neutral-500">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/admin/designs"
              className={cn(
                'hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                location.pathname.startsWith('/admin/designs')
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
              )}
            >
              <Scissors className="w-4 h-4" />
              Designs
            </Link>
            {user && <span className="hidden md:block text-sm text-neutral-500">{user.email}</span>}
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
