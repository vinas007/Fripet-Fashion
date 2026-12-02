import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import {
  TrendingUp,
  Users,
  ShoppingBag,
  Calendar,
  Eye,
  Clock,
  BarChart3,
  Activity,
  Mail,
  Package,
  Award,
  Star,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminStats, useRecentAppointments } from '../../hooks/useData';
import { useAdminMessages } from '../../hooks/useAdminCommunications';
import { useAdminDesigns } from '../../hooks/useAdminDesigns';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading } from '../../components/admin';
import { cn, formatCurrency } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

export function AdminAnalyticsPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { stats, isLoading: statsLoading } = useAdminStats();
  const { designs } = useAdminDesigns();
  const { messages } = useAdminMessages();
  const { appointments } = useRecentAppointments(100);
  const [topCollections, setTopCollections] = useState<{ name: string; count: number; image: string | null }[]>([]);

  useEffect(() => {
    async function fetchTopCollections() {
      try {
        const { data: products } = await supabase.from('products').select('collection_id, collections(name, image_url)');
        const counts = new Map<string, { name: string; count: number; image: string | null }>();
        (products || []).forEach((p: Record<string, unknown>) => {
          const coll = p.collections as { name: string; image_url: string | null } | null;
          if (coll) {
            const existing = counts.get(coll.name) || { name: coll.name, count: 0, image: coll.image_url };
            existing.count++;
            counts.set(coll.name, existing);
          }
        });
        setTopCollections(Array.from(counts.values()).sort((a, b) => b.count - a.count).slice(0, 5));
      } catch { /* ignore */ }
    }
    fetchTopCollections();
  }, []);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const publishedDesigns = designs.filter((d) => d.status === 'published');
  const draftDesigns = designs.filter((d) => d.status === 'draft');
  const featuredDesigns = designs.filter((d) => d.featured);
  const masterpieceDesigns = designs.filter((d) => d.hall_of_masterpieces);
  const unreadMessages = messages.filter((m) => m.status === 'new').length;

  const last30Days = new Date();
  last30Days.setDate(last30Days.getDate() - 30);
  const recentAppointments = appointments.filter((a) => new Date(a.created_at) >= last30Days).length;
  const recentMessages = messages.filter((m) => new Date(m.created_at) >= last30Days).length;

  // Top designs by featured + masterpiece status (proxy for popularity)
  const topDesigns = [...designs]
    .map((d) => ({
      ...d,
      score: (d.featured ? 2 : 0) + (d.hall_of_masterpieces ? 3 : 0) + (d.status === 'published' ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  const metrics = [
    { label: 'Published Designs', value: publishedDesigns.length, icon: ShoppingBag, accent: 'text-emerald-400 bg-emerald-500/10' },
    { label: 'Draft Designs', value: draftDesigns.length, icon: BarChart3, accent: 'text-amber-400 bg-amber-500/10' },
    { label: 'Featured Items', value: featuredDesigns.length, icon: Star, accent: 'text-gold-500 bg-gold-500/10' },
    { label: 'Masterpieces', value: masterpieceDesigns.length, icon: Award, accent: 'text-gold-500 bg-gold-500/10' },
    { label: 'Total Appointments', value: stats.appointments, icon: Calendar, accent: 'text-blue-400 bg-blue-500/10' },
    { label: 'Appointments (30d)', value: recentAppointments, icon: Activity, accent: 'text-purple-400 bg-purple-500/10' },
    { label: 'Messages (30d)', value: recentMessages, icon: Mail, accent: 'text-blue-400 bg-blue-500/10' },
    { label: 'Unread Messages', value: unreadMessages, icon: Clock, accent: 'text-amber-400 bg-amber-500/10' },
  ];

  // Conversion rate (appointments vs messages vs total engagement)
  const totalEngagement = stats.appointments + stats.messages;
  const conversionRate = totalEngagement > 0 ? Math.round((stats.appointments / totalEngagement) * 100) : 0;

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-6xl mx-auto">
        <AdminPageHeader
          title="Analytics"
          subtitle="Insights from your FRIPET Studio data"
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Analytics' }]}
        />

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {metrics.map((m, i) => {
            const Icon = m.icon;
            return (
              <div key={i} className="bg-neutral-900 rounded-2xl border border-neutral-800/60 p-5 hover:border-neutral-700 transition-all">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', m.accent)}>
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <p className="text-2xl font-display font-semibold text-white tabular-nums">{m.value}</p>
                <p className="text-[10px] text-neutral-500 mt-0.5 tracking-wide uppercase leading-tight">{m.label}</p>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Top Designs */}
          <AdminCard className="p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-5">Top Designs</h2>
            {topDesigns.length === 0 ? (
              <p className="text-sm text-neutral-500 text-center py-8">No designs available</p>
            ) : (
              <div className="space-y-3">
                {topDesigns.map((d, i) => (
                  <div key={d.id} className="flex items-center gap-3">
                    <span className="text-sm font-display font-semibold text-neutral-600 w-5">{i + 1}</span>
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-neutral-800 flex-shrink-0">
                      {d.primary_image ? (
                        <img src={d.primary_image} alt={d.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Package className="w-5 h-5 text-neutral-700" /></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-200 truncate">{d.name}</p>
                      <p className="text-xs text-neutral-500">{d.collection_name || 'Uncategorized'}</p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {d.featured && <Star className="w-3.5 h-3.5 text-gold-500 fill-gold-500" />}
                      {d.hall_of_masterpieces && <Award className="w-3.5 h-3.5 text-gold-500" />}
                      <span className="text-sm font-semibold text-gold-500 ml-2">{formatCurrency(d.price)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>

          {/* Top Collections */}
          <AdminCard className="p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-5">Top Collections</h2>
            {topCollections.length === 0 ? (
              <p className="text-sm text-neutral-500 text-center py-8">No collections available</p>
            ) : (
              <div className="space-y-3">
                {topCollections.map((c, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-sm font-display font-semibold text-neutral-600 w-5">{i + 1}</span>
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-neutral-800 flex-shrink-0">
                      {c.image ? (
                        <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Package className="w-5 h-5 text-neutral-700" /></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-200 truncate">{c.name}</p>
                      <p className="text-xs text-neutral-500">{c.count} {c.count === 1 ? 'design' : 'designs'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>

        {/* Conversions */}
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <AdminCard className="p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <p className="text-3xl font-display font-semibold text-white">{stats.appointments}</p>
            <p className="text-xs text-neutral-500 mt-1 tracking-wide uppercase">Total Appointments</p>
          </AdminCard>
          <AdminCard className="p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-3">
              <Mail className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <p className="text-3xl font-display font-semibold text-white">{stats.messages}</p>
            <p className="text-xs text-neutral-500 mt-1 tracking-wide uppercase">Total Messages</p>
          </AdminCard>
          <AdminCard className="p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-gold-500/10 text-gold-500 flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <p className="text-3xl font-display font-semibold text-white">{conversionRate}%</p>
            <p className="text-xs text-neutral-500 mt-1 tracking-wide uppercase">Appointment Conversion</p>
          </AdminCard>
        </div>

        {/* Visitor placeholder */}
        <AdminCard className="p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-neutral-800/50 flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-neutral-600" strokeWidth={1} />
          </div>
          <h3 className="font-display text-xl font-semibold text-white mb-2">Website Visitors</h3>
          <p className="text-sm text-neutral-500 max-w-md mx-auto">
            Detailed visitor tracking, page views, and traffic sources will appear here once you connect an analytics provider like Google Analytics or Plausible.
          </p>
        </AdminCard>
      </div>
    </AdminLayout>
  );
}
