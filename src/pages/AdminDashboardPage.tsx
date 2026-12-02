import React, { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  Calendar,
  Mail,
  Package,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  ArrowRight,
  Star,
  Award,
  Clock,
  CheckCircle2,
  MailOpen,
  MessageSquare,
  Globe,
  TrendingUp,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAdminStats, useRecentDesigns, useRecentAppointments } from '../hooks/useData';
import { useAdminMessages } from '../hooks/useAdminCommunications';
import { AdminLayout, AdminCard, AdminLoading } from '../components/admin';
import { supabase } from '../lib/supabase';
import { cn, formatCurrency } from '../lib/utils';

const statusConfig: Record<string, { label: string; className: string; dot: string }> = {
  published: { label: 'Published', className: 'text-emerald-400 bg-emerald-500/10', dot: 'bg-emerald-400' },
  draft: { label: 'Draft', className: 'text-amber-400 bg-amber-500/10', dot: 'bg-amber-400' },
  hidden: { label: 'Hidden', className: 'text-neutral-400 bg-neutral-500/10', dot: 'bg-neutral-500' },
};

const aptStatusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'text-amber-400 bg-amber-500/10' },
  confirmed: { label: 'Confirmed', className: 'text-emerald-400 bg-emerald-500/10' },
  completed: { label: 'Completed', className: 'text-blue-400 bg-blue-500/10' },
  cancelled: { label: 'Cancelled', className: 'text-neutral-400 bg-neutral-500/10' },
};

const msgStatusConfig: Record<string, { label: string; className: string }> = {
  new: { label: 'New', className: 'text-blue-400 bg-blue-500/10' },
  read: { label: 'Read', className: 'text-neutral-400 bg-neutral-500/10' },
  replied: { label: 'Replied', className: 'text-emerald-400 bg-emerald-500/10' },
  archived: { label: 'Archived', className: 'text-neutral-500 bg-neutral-700/30' },
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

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

export function AdminDashboardPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { stats, isLoading: statsLoading } = useAdminStats();
  const { designs, isLoading: designsLoading, refetch: refetchDesigns } = useRecentDesigns(6);
  const { appointments, isLoading: appointmentsLoading } = useRecentAppointments(5);
  const { messages, isLoading: messagesLoading } = useAdminMessages();
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const firstName = user?.email?.split('@')[0]?.split('.')[0] || 'Admin';
  const displayName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

  const today = new Date().toISOString().split('T')[0];
  const todaysAppointments = appointments.filter(
    (a) => a.scheduled_date === today || a.scheduled_date >= today,
  );
  const todaysApts = todaysAppointments.slice(0, 4);
  const unreadMessages = messages.filter((m) => m.status === 'new');
  const recentMessages = messages.slice(0, 4);

  const publishedCount = designs.filter((d) => (d as Record<string, unknown>).status === 'published').length;
  const draftCount = designs.filter((d) => (d as Record<string, unknown>).status === 'draft').length;

  const handleDeleteDesign = async (id: string) => {
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      setDeleteConfirmId(null);
      refetchDesigns();
    } catch (err) {
      console.error('Failed to delete design:', err);
    }
  };

  const handleDuplicate = async (design: Record<string, unknown>) => {
    try {
      const { id, created_at, ...rest } = design;
      const { error } = await supabase
        .from('products')
        .insert({
          ...rest,
          name: `${design.name} (Copy)`,
          slug: `${design.slug}-copy-${Date.now().toString(36)}`,
          status: 'draft',
        });
      if (error) throw error;
      refetchDesigns();
    } catch (err) {
      console.error('Failed to duplicate design:', err);
    }
  };

  const quickActions = [
    { label: 'Upload New Design', path: '/admin/designs/new', icon: Plus, accent: 'gold' },
    { label: 'Create Collection', path: '/admin/collections', icon: Package, accent: 'blue' },
    { label: 'Add Homepage Feature', path: '/admin/homepage', icon: Globe, accent: 'green' },
    { label: 'Review Messages', path: '/admin/messages', icon: Mail, accent: 'purple' },
    { label: 'Book Appointment', path: '/admin/appointments', icon: Calendar, accent: 'gold' },
  ];

  const accentMap: Record<string, string> = {
    gold: 'text-gold-500 bg-gold-500/10 group-hover:bg-gold-500/20',
    blue: 'text-blue-400 bg-blue-500/10 group-hover:bg-blue-500/20',
    green: 'text-emerald-400 bg-emerald-500/10 group-hover:bg-emerald-500/20',
    purple: 'text-purple-400 bg-purple-500/10 group-hover:bg-purple-500/20',
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-7xl mx-auto">
        {/* Welcome Area */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-gold-500 animate-pulse" />
            <span className="text-xs text-gold-500/80 tracking-[0.2em] uppercase">{getGreeting()}</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-white tracking-tight">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-neutral-500 mt-2">
            Welcome back to FRIPET Studio. Today's overview
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
          <StatTile label="Published Designs" value={statsLoading ? '—' : publishedCount} icon={ShoppingBag} accent="green" />
          <StatTile label="Draft Designs" value={statsLoading ? '—' : draftCount} icon={FileText} accent="gold" />
          <StatTile label="Appointments Today" value={statsLoading ? '—' : todaysAppointments.length} icon={Calendar} accent="blue" />
          <StatTile label="Unread Messages" value={statsLoading ? '—' : unreadMessages.length} icon={Mail} accent="purple" />
          <StatTile label="Collections" value={statsLoading ? '—' : stats.collections} icon={Package} accent="gold" />
          <StatTile label="Website Visitors" value="—" icon={TrendingUp} accent="neutral" />
        </div>

        {/* Quick Actions */}
        <div className="mb-10">
          <h2 className="font-display text-lg font-semibold text-white mb-4 tracking-tight">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.path}
                  className="group bg-neutral-900 rounded-2xl border border-neutral-800/60 p-5 hover:border-neutral-700 hover:-translate-y-0.5 transition-all duration-500"
                >
                  <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center mb-3 transition-all', accentMap[action.accent])}>
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <p className="text-sm font-medium text-neutral-200 leading-snug">{action.label}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-neutral-500 group-hover:text-gold-500 transition-colors">
                    <span>Open</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Two Column: Recent Designs + Today's Appointments */}
        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          {/* Recent Designs */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-semibold text-white tracking-tight">Recent Designs</h2>
              <Link to="/admin/designs" className="text-xs text-gold-500 hover:text-gold-400 flex items-center gap-1 transition-colors">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {designsLoading ? (
              <AdminLoading />
            ) : designs.length === 0 ? (
              <AdminCard className="p-10 text-center">
                <Package className="w-10 h-10 mx-auto mb-3 text-neutral-700" strokeWidth={1} />
                <p className="text-sm text-neutral-500 mb-4">No designs yet</p>
                <Link to="/admin/designs/new" className="text-sm text-gold-500 hover:underline">
                  Upload your first design
                </Link>
              </AdminCard>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {designs.slice(0, 4).map((design) => {
                  const d = design as Record<string, unknown>;
                  const status = (d.status as string) || 'draft';
                  const sc = statusConfig[status] || statusConfig.draft;
                  return (
                    <AdminCard key={d.id as string} hover className="overflow-hidden group">
                      <div className="relative aspect-[16/10] overflow-hidden bg-neutral-800">
                        {d.primary_image ? (
                          <img src={d.primary_image as string} alt={d.name as string} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-8 h-8 text-neutral-700" strokeWidth={1} />
                          </div>
                        )}
                        <div className="absolute top-3 right-3">
                          <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', sc.className)}>
                            <span className={cn('w-1.5 h-1.5 rounded-full', sc.dot)} />
                            {sc.label}
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-display text-sm font-semibold text-white truncate mb-1">{d.name as string}</h3>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs text-neutral-500">{(d.collection_name as string) || 'Uncategorized'}</span>
                          <span className="text-xs text-neutral-400">{formatDate(d.created_at as string)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link to={`/product/${d.slug}`} className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all text-xs font-medium">
                            <Eye className="w-3.5 h-3.5" /> Preview
                          </Link>
                          <Link to={`/admin/designs/${d.id}/edit`} className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-gold-500 hover:bg-neutral-800 transition-all text-xs font-medium">
                            <Edit2 className="w-3.5 h-3.5" /> Edit
                          </Link>
                          <button onClick={() => handleDuplicate(d)} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-blue-400 hover:bg-neutral-800 transition-all" title="Duplicate">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          {deleteConfirmId === d.id ? (
                            <button onClick={() => handleDeleteDesign(d.id as string)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all" title="Confirm delete">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button onClick={() => setDeleteConfirmId(d.id as string)} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 transition-all" title="Delete">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </AdminCard>
                  );
                })}
              </div>
            )}
          </div>

          {/* Today's Appointments */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-semibold text-white tracking-tight">Today's Appointments</h2>
              <Link to="/admin/appointments" className="text-xs text-gold-500 hover:text-gold-400 flex items-center gap-1 transition-colors">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {appointmentsLoading ? (
              <AdminLoading />
            ) : todaysApts.length === 0 ? (
              <AdminCard className="p-8 text-center">
                <Calendar className="w-10 h-10 mx-auto mb-3 text-neutral-700" strokeWidth={1} />
                <p className="text-sm text-neutral-500">No appointments today</p>
              </AdminCard>
            ) : (
              <div className="space-y-3">
                {todaysApts.map((apt) => {
                  const sc = aptStatusConfig[apt.status] || aptStatusConfig.pending;
                  return (
                    <AdminCard key={apt.id} className="p-4 hover:border-neutral-700 transition-all">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <p className="text-sm font-semibold text-white">{apt.name}</p>
                          <p className="text-xs text-neutral-500 mt-0.5">{apt.phone || 'No phone'}</p>
                        </div>
                        <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0', sc.className)}>
                          {sc.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-neutral-400 mt-2">
                        <Clock className="w-3.5 h-3.5 text-gold-500/60" />
                        <span>{formatDate(apt.scheduled_date)} at {formatTime(apt.scheduled_time)}</span>
                      </div>
                    </AdminCard>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Recent Messages */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-semibold text-white tracking-tight">Recent Messages</h2>
            <Link to="/admin/messages" className="text-xs text-gold-500 hover:text-gold-400 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {messagesLoading ? (
            <AdminLoading />
          ) : recentMessages.length === 0 ? (
            <AdminCard className="p-8 text-center">
              <MessageSquare className="w-10 h-10 mx-auto mb-3 text-neutral-700" strokeWidth={1} />
              <p className="text-sm text-neutral-500">No messages yet</p>
            </AdminCard>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {recentMessages.map((msg) => {
                const sc = msgStatusConfig[msg.status] || msgStatusConfig.new;
                return (
                  <AdminCard key={msg.id} className="p-4 hover:border-neutral-700 transition-all">
                    <div className="flex items-start gap-3">
                      {msg.status === 'new' ? (
                        <Mail className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      ) : (
                        <MailOpen className="w-5 h-5 text-neutral-600 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-semibold text-white truncate">{msg.name}</p>
                          <span className={cn('inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide flex-shrink-0', sc.className)}>
                            {sc.label}
                          </span>
                        </div>
                        {msg.subject && <p className="text-xs text-neutral-400 font-medium mb-1">{msg.subject}</p>}
                        <p className="text-xs text-neutral-500 line-clamp-2">{msg.message}</p>
                        <p className="text-[10px] text-neutral-600 mt-2">{formatDate(msg.created_at)}</p>
                      </div>
                    </div>
                  </AdminCard>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

function StatTile({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  accent: 'gold' | 'blue' | 'green' | 'purple' | 'neutral';
}) {
  const accentMap = {
    gold: 'text-gold-500 bg-gold-500/10',
    blue: 'text-blue-400 bg-blue-500/10',
    green: 'text-emerald-400 bg-emerald-500/10',
    purple: 'text-purple-400 bg-purple-500/10',
    neutral: 'text-neutral-400 bg-neutral-500/10',
  };
  return (
    <div className="bg-neutral-900 rounded-2xl border border-neutral-800/60 p-5 transition-all duration-500 hover:border-neutral-700 hover:-translate-y-0.5">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', accentMap[accent])}>
        <Icon className="w-5 h-5" strokeWidth={1.5} />
      </div>
      <p className="text-2xl font-display font-semibold text-white tabular-nums">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
      <p className="text-[10px] text-neutral-500 mt-1 tracking-wide uppercase leading-tight">{label}</p>
    </div>
  );
}
