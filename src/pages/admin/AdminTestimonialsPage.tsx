import React, { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Star,
  Check,
  X,
  Eye,
  EyeOff,
  Trash2,
  Quote,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading, AdminEmptyState } from '../../components/admin';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

interface Testimonial {
  id: string;
  client_name: string;
  client_title: string | null;
  content: string;
  rating: number | null;
  image_url: string | null;
  featured: boolean;
  status: string;
  created_at: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'text-amber-400 bg-amber-500/10' },
  approved: { label: 'Approved', className: 'text-emerald-400 bg-emerald-500/10' },
  rejected: { label: 'Rejected', className: 'text-red-400 bg-red-500/10' },
  hidden: { label: 'Hidden', className: 'text-neutral-400 bg-neutral-500/10' },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function AdminTestimonialsPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchTestimonials = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setTestimonials(data || []);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to load testimonials');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchTestimonials(); }, [fetchTestimonials]);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const updateStatus = async (id: string, status: string) => {
    setActionError(null);
    try {
      await supabase.from('testimonials').update({ status }).eq('id', id);
      fetchTestimonials();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const toggleFeatured = async (t: Testimonial) => {
    try {
      await supabase.from('testimonials').update({ featured: !t.featured }).eq('id', t.id);
      fetchTestimonials();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update testimonial');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('testimonials').delete().eq('id', id);
      fetchTestimonials();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete testimonial');
    }
  };

  const filtered = testimonials.filter((t) => {
    const matchesSearch = !searchQuery || t.client_name.toLowerCase().includes(searchQuery.toLowerCase()) || t.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-5xl mx-auto">
        <AdminPageHeader
          title="Testimonials"
          subtitle={`${testimonials.length} reviews · ${testimonials.filter(t => t.status === 'pending').length} pending`}
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Testimonials' }]}
        />

        {actionError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">{actionError}</div>
        )}

        {/* Toolbar */}
        <AdminCard className="p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input type="text" placeholder="Search reviews..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 cursor-pointer transition-colors">
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
        </AdminCard>

        {isLoading ? (
          <AdminLoading />
        ) : filtered.length === 0 ? (
          <AdminEmptyState icon={Quote} title="No testimonials found" description="Customer reviews submitted through the website will appear here for approval." />
        ) : (
          <div className="grid gap-4">
            {filtered.map((t) => {
              const sc = statusConfig[t.status] || statusConfig.pending;
              return (
                <AdminCard key={t.id} hover className="p-5">
                  <div className="flex items-start gap-4">
                    {t.image_url ? (
                      <img src={t.image_url} alt={t.client_name} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-gold flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-white">{t.client_name.charAt(0).toUpperCase()}</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-display text-base font-semibold text-white">{t.client_name}</h3>
                        {t.client_title && <span className="text-xs text-neutral-500">{t.client_title}</span>}
                        <span className={cn('inline-flex px-2 py-0.5 rounded-full text-xs font-medium', sc.className)}>{sc.label}</span>
                        {t.featured && <span className="p-1 rounded bg-gold-500/20 text-gold-400"><Star className="w-3 h-3 fill-gold-400" /></span>}
                      </div>
                      {t.rating && (
                        <div className="flex items-center gap-0.5 mb-2">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={cn('w-3.5 h-3.5', i < t.rating! ? 'fill-gold-500 text-gold-500' : 'text-neutral-700')} />
                          ))}
                        </div>
                      )}
                      <p className="text-sm text-neutral-400 line-clamp-3">{t.content}</p>
                      <p className="text-xs text-neutral-600 mt-2">{formatDate(t.created_at)}</p>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      {t.status !== 'approved' && (
                        <button onClick={() => updateStatus(t.id, 'approved')} className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all" title="Approve">
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      {t.status !== 'rejected' && (
                        <button onClick={() => updateStatus(t.id, 'rejected')} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all" title="Reject">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => toggleFeatured(t)} className={cn('p-2 rounded-lg transition-all', t.featured ? 'bg-gold-500/20 text-gold-400' : 'bg-neutral-800/50 text-neutral-400 hover:text-gold-500')} title="Toggle Featured">
                        <Star className={cn('w-4 h-4', t.featured && 'fill-current')} />
                      </button>
                      {t.status !== 'hidden' ? (
                        <button onClick={() => updateStatus(t.id, 'hidden')} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-neutral-200 transition-all" title="Hide">
                          <EyeOff className="w-4 h-4" />
                        </button>
                      ) : (
                        <button onClick={() => updateStatus(t.id, 'approved')} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-emerald-400 transition-all" title="Show">
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-red-400 transition-all" title="Delete">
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
    </AdminLayout>
  );
}
