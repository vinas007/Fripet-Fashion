import React, { useState, useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Package,
  Star,
  Award,
  Filter,
  ChevronDown,
  Copy,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminDesigns } from '../../hooks/useAdminDesigns';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading, AdminEmptyState } from '../../components/admin';
import { Button } from '../../components/ui';
import { formatCurrency, cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import type { DesignWithCollection } from '../../hooks/useAdminDesigns';

const statusConfig: Record<string, { label: string; className: string; dot: string }> = {
  published: { label: 'Published', className: 'text-emerald-400 bg-emerald-500/10', dot: 'bg-emerald-400' },
  draft: { label: 'Draft', className: 'text-amber-400 bg-amber-500/10', dot: 'bg-amber-400' },
  hidden: { label: 'Hidden', className: 'text-neutral-400 bg-neutral-500/10', dot: 'bg-neutral-500' },
};

const statusOrder = ['published', 'draft', 'hidden'] as const;
type StatusFilter = 'all' | (typeof statusOrder)[number];

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function DesignManagerPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { designs, collections, isLoading, error, deleteDesign, toggleStatus, fetchDesigns } = useAdminDesigns();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [collectionFilter, setCollectionFilter] = useState<string>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const filteredDesigns = useMemo(() => {
    return designs.filter((d) => {
      const matchesSearch = !searchQuery || d.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
      const matchesCollection = collectionFilter === 'all' || d.collection_id === collectionFilter;
      return matchesSearch && matchesStatus && matchesCollection;
    });
  }, [designs, searchQuery, statusFilter, collectionFilter]);

  const stats = useMemo(() => ({
    total: designs.length,
    published: designs.filter((d) => d.status === 'published').length,
    drafts: designs.filter((d) => d.status === 'draft').length,
    hidden: designs.filter((d) => d.status === 'hidden').length,
    featured: designs.filter((d) => d.featured).length,
    masterpieces: designs.filter((d) => d.hall_of_masterpieces).length,
  }), [designs]);

  const handleDelete = async (id: string) => {
    setActionError(null);
    try {
      await deleteDesign(id);
      setDeleteConfirmId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete design');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    setActionError(null);
    const nextStatus = currentStatus === 'published' ? 'hidden' : 'published';
    try {
      await toggleStatus(id, nextStatus as 'draft' | 'published' | 'hidden');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleDuplicate = async (design: DesignWithCollection) => {
    try {
      const { id, created_at, updated_at, ...rest } = design;
      const { error } = await supabase.from('products').insert({
        ...rest,
        name: `${design.name} (Copy)`,
        slug: `${design.slug}-copy-${Date.now().toString(36)}`,
        status: 'draft',
      });
      if (error) throw error;
      fetchDesigns();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to duplicate design');
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-7xl mx-auto">
        <AdminPageHeader
          title="Designs"
          subtitle={`${stats.total} designs in your catalog`}
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Designs' }]}
          actions={
            <Link to="/admin/designs/new">
              <Button variant="gold" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                Upload New Design
              </Button>
            </Link>
          }
        />

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, icon: Package, accent: 'neutral' },
            { label: 'Published', value: stats.published, icon: Eye, accent: 'green' },
            { label: 'Drafts', value: stats.drafts, icon: Edit2, accent: 'gold' },
            { label: 'Hidden', value: stats.hidden, icon: Eye, accent: 'neutral' },
            { label: 'Featured', value: stats.featured, icon: Star, accent: 'gold' },
            { label: 'Masterpieces', value: stats.masterpieces, icon: Award, accent: 'gold' },
          ].map((s, i) => {
            const accentMap: Record<string, string> = {
              gold: 'text-gold-500 bg-gold-500/10',
              green: 'text-emerald-400 bg-emerald-500/10',
              neutral: 'text-neutral-400 bg-neutral-500/10',
            };
            const Icon = s.icon;
            return (
              <div key={i} className="bg-neutral-900 rounded-2xl border border-neutral-800/60 p-4">
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-2', accentMap[s.accent])}>
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <p className="text-2xl font-display font-semibold text-white">{s.value}</p>
                <p className="text-[10px] text-neutral-500 mt-0.5 tracking-wide uppercase">{s.label}</p>
              </div>
            );
          })}
        </div>

        {actionError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">
            {actionError}
          </div>
        )}

        {/* Toolbar */}
        <AdminCard className="p-5 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Search designs by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className="pl-10 pr-8 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 appearance-none cursor-pointer transition-colors"
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="hidden">Hidden</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              </div>
              <div className="relative">
                <select
                  value={collectionFilter}
                  onChange={(e) => setCollectionFilter(e.target.value)}
                  className="pl-4 pr-8 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 appearance-none cursor-pointer transition-colors"
                >
                  <option value="all">All Collections</option>
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setSearchQuery(''); setStatusFilter('all'); setCollectionFilter('all'); }}
                className="text-neutral-400 hover:text-white"
              >
                Clear
              </Button>
            </div>
          </div>
        </AdminCard>

        {/* Designs Grid */}
        {isLoading ? (
          <AdminLoading />
        ) : error ? (
          <AdminEmptyState icon={Package} title="Failed to load" description={error} action={
            <Button variant="secondary" size="sm" onClick={() => fetchDesigns()}>Retry</Button>
          } />
        ) : filteredDesigns.length === 0 ? (
          <AdminEmptyState
            icon={Package}
            title={designs.length === 0 ? 'No designs yet' : 'No designs match your filters'}
            description={designs.length === 0 ? 'Start building your catalog by uploading your first design.' : 'Try adjusting your search or filters.'}
            action={
              designs.length === 0 ? (
                <Link to="/admin/designs/new">
                  <Button variant="gold" leftIcon={<Plus className="w-4 h-4" />}>Upload Your First Design</Button>
                </Link>
              ) : (
                <Button variant="secondary" size="sm" onClick={() => { setSearchQuery(''); setStatusFilter('all'); setCollectionFilter('all'); }}>
                  Clear Filters
                </Button>
              )
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredDesigns.map((design) => {
              const sc = statusConfig[design.status] || statusConfig.draft;
              return (
                <AdminCard key={design.id} hover className="overflow-hidden group">
                  {/* Image */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-neutral-800">
                    {design.primary_image || (design.images && design.images.length > 0) ? (
                      <img
                        src={design.primary_image || design.images[0]}
                        alt={design.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-10 h-10 text-neutral-700" strokeWidth={1} />
                      </div>
                    )}
                    {/* Status badge */}
                    <button
                      onClick={() => handleToggleStatus(design.id, design.status)}
                      className="absolute top-3 right-3"
                      title="Click to toggle published/hidden"
                    >
                      <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-sm', sc.className)}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', sc.dot)} />
                        {sc.label}
                      </span>
                    </button>
                    {/* Flag badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      {design.featured && (
                        <span className="p-1.5 rounded-lg bg-gold-500/20 text-gold-400 backdrop-blur-sm" title="Featured on Homepage">
                          <Star className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {design.hall_of_masterpieces && (
                        <span className="p-1.5 rounded-lg bg-gold-500/20 text-gold-400 backdrop-blur-sm" title="Hall of Masterpieces">
                          <Award className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-display text-base font-semibold text-white truncate mb-1">{design.name}</h3>
                    <p className="text-xs text-neutral-500 mb-2">{design.collection_name || 'Uncategorized'}</p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-gold-500">{formatCurrency(design.price)}</span>
                      <span className="text-xs text-neutral-600">{formatDate(design.created_at)}</span>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex items-center gap-2">
                      <Link to={`/product/${design.slug}`} className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all text-xs font-medium">
                        <Eye className="w-3.5 h-3.5" /> Preview
                      </Link>
                      <Link to={`/admin/designs/${design.id}/edit`} className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-gold-500 hover:bg-neutral-800 transition-all text-xs font-medium">
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button onClick={() => handleDuplicate(design)} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-blue-400 hover:bg-neutral-800 transition-all" title="Duplicate">
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {deleteConfirmId === design.id ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleDelete(design.id)} className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all" title="Confirm delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setDeleteConfirmId(null)} className="text-xs text-neutral-500 hover:text-neutral-300 px-1">Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => setDeleteConfirmId(design.id)} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 transition-all" title="Delete">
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
    </AdminLayout>
  );
}
