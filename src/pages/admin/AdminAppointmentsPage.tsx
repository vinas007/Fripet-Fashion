import React, { useState, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Calendar,
  Mail,
  Phone,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronDown,
  Filter,
  Search,
  CalendarDays,
  Sparkles,
  Shirt,
  Hash,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminAppointments } from '../../hooks/useAdminCommunications';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading, AdminEmptyState } from '../../components/admin';
import { cn } from '../../lib/utils';

const statusConfig: Record<string, { label: string; className: string; icon: React.ElementType; dot: string }> = {
  pending: { label: 'Pending', className: 'text-amber-400 bg-amber-500/10', icon: Clock, dot: 'bg-amber-400' },
  confirmed: { label: 'Confirmed', className: 'text-emerald-400 bg-emerald-500/10', icon: CheckCircle2, dot: 'bg-emerald-400' },
  completed: { label: 'Completed', className: 'text-blue-400 bg-blue-500/10', icon: CheckCircle2, dot: 'bg-blue-400' },
  cancelled: { label: 'Cancelled', className: 'text-neutral-400 bg-neutral-500/10', icon: XCircle, dot: 'bg-neutral-500' },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(timeStr: string) {
  const [hours, minutes] = timeStr.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

export function AdminAppointmentsPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { appointments, isLoading, error, updateStatus, deleteAppointment } = useAdminAppointments();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
      const matchesSearch = !searchQuery ||
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.email || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [appointments, statusFilter, searchQuery]);

  const handleStatusChange = async (id: string, status: string) => {
    setActionError(null);
    try { await updateStatus(id, status); }
    catch (err) { setActionError(err instanceof Error ? err.message : 'Failed to update status'); }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    try { await deleteAppointment(id); }
    catch (err) { setActionError(err instanceof Error ? err.message : 'Failed to delete appointment'); }
    finally { setDeleteId(null); }
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    confirmed: appointments.filter((a) => a.status === 'confirmed').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-6xl mx-auto">
        <AdminPageHeader
          title="Appointments"
          subtitle={`${appointments.length} total appointments`}
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Appointments' }]}
        />

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, icon: CalendarDays, accent: 'text-neutral-400 bg-neutral-500/10' },
            { label: 'Pending', value: stats.pending, icon: Clock, accent: 'text-amber-400 bg-amber-500/10' },
            { label: 'Confirmed', value: stats.confirmed, icon: CheckCircle2, accent: 'text-emerald-400 bg-emerald-500/10' },
            { label: 'Completed', value: stats.completed, icon: CheckCircle2, accent: 'text-blue-400 bg-blue-500/10' },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="bg-neutral-900 rounded-2xl border border-neutral-800/60 p-5">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', s.accent)}>
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <p className="text-2xl font-display font-semibold text-white">{s.value}</p>
                <p className="text-[10px] text-neutral-500 mt-0.5 tracking-wide uppercase">{s.label}</p>
              </div>
            );
          })}
        </div>

        {actionError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">{actionError}</div>
        )}

        {/* Toolbar */}
        <AdminCard className="p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input type="text" placeholder="Search by name or email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 appearance-none cursor-pointer transition-colors">
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
            </div>
          </div>
        </AdminCard>

        {/* Appointments */}
        {isLoading ? (
          <AdminLoading />
        ) : error ? (
          <AdminEmptyState icon={Calendar} title="Failed to load" description={error} />
        ) : filtered.length === 0 ? (
          <AdminEmptyState icon={Calendar} title="No appointments found" description="Appointments booked through the website will appear here." />
        ) : (
          <div className="grid gap-4">
            {filtered.map((apt) => {
              const config = statusConfig[apt.status] || statusConfig.pending;
              const StatusIcon = config.icon;
              return (
                <AdminCard key={apt.id} hover className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-neutral-800 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-semibold text-gold-500">{apt.name.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                          <h3 className="font-display text-base font-semibold text-white">{apt.name}</h3>
                          <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium mt-0.5', config.className)}>
                            <StatusIcon className="w-3 h-3" /> {config.label}
                          </span>
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3 text-sm text-neutral-400 ml-13 sm:ml-0">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gold-500/60" />
                          <span>{formatDate(apt.scheduled_date)} at {formatTime(apt.scheduled_time)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-neutral-500">{apt.appointment_type}</span>
                        </div>
                        {apt.email && (
                          <a href={`mailto:${apt.email}`} className="flex items-center gap-2 hover:text-gold-500 transition-colors">
                            <Mail className="w-4 h-4 text-neutral-600" /> {apt.email}
                          </a>
                        )}
                        {apt.phone && (
                          <a href={`tel:${apt.phone}`} className="flex items-center gap-2 hover:text-gold-500 transition-colors">
                            <Phone className="w-4 h-4 text-neutral-600" /> {apt.phone}
                          </a>
                        )}
                        {apt.occasion && (
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-neutral-600" /> {apt.occasion}
                          </div>
                        )}
                        {apt.preferred_style && (
                          <div className="flex items-center gap-2">
                            <Shirt className="w-4 h-4 text-neutral-600" /> {apt.preferred_style}
                          </div>
                        )}
                        {apt.confirmation_code && (
                          <div className="flex items-center gap-2">
                            <Hash className="w-4 h-4 text-gold-500/60" /> <span className="font-mono text-gold-500">{apt.confirmation_code}</span>
                          </div>
                        )}
                      </div>
                      {apt.notes && (
                        <p className="mt-3 text-sm text-neutral-500 bg-neutral-800/30 rounded-xl p-3 border border-neutral-800/50">{apt.notes}</p>
                      )}
                    </div>
                    <div className="flex sm:flex-col items-end gap-2 flex-shrink-0">
                      <select value={apt.status} onChange={(e) => handleStatusChange(apt.id, e.target.value)}
                        className="px-3 py-2 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 cursor-pointer transition-colors">
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirm</option>
                        <option value="completed">Complete</option>
                        <option value="cancelled">Cancel</option>
                      </select>
                      <button onClick={() => setDeleteId(apt.id)} className="p-2 text-neutral-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </AdminCard>
              );
            })}
          </div>
        )}
      </div>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setDeleteId(null)}>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-lg font-semibold text-white mb-2">Delete appointment?</h3>
            <p className="text-sm text-neutral-400 mb-6">This action cannot be undone. The appointment will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-800 text-neutral-300 hover:bg-neutral-700 text-sm font-medium transition-all">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 text-sm font-medium transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
