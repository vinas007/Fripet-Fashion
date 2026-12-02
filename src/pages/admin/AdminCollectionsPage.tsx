import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  FolderOpen,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Star,
  X,
  Save,
  Loader2,
  Package,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading, AdminEmptyState } from '../../components/admin';
import { Button } from '../../components/ui';
import { cn, slugify } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import { uploadImage, type StorageBucket } from '../../lib/storage';
import type { Collection, Product } from '../../types';

interface CollectionWithCount extends Collection {
  design_count: number;
}

export function AdminCollectionsPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const [collections, setCollections] = useState<CollectionWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image_url: '',
    display_order: 0,
    is_featured: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchCollections = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [{ data: collectionsData, error: collectionsError }, { data: productsData }] = await Promise.all([
        supabase.from('collections').select('*').order('display_order', { ascending: true }),
        supabase.from('products').select('id, collection_id'),
      ]);
      if (collectionsError) throw collectionsError;
      const countMap = new Map<string, number>();
      (productsData || []).forEach((p: Product) => {
        if (p.collection_id) countMap.set(p.collection_id, (countMap.get(p.collection_id) || 0) + 1);
      });
      const enriched = (collectionsData || []).map((c: Collection) => ({
        ...c,
        design_count: countMap.get(c.id) || 0,
      }));
      setCollections(enriched);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load collections');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchCollections(); }, [fetchCollections]);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const openCreate = () => {
    setEditingCollection(null);
    setFormData({ name: '', description: '', image_url: '', display_order: collections.length, is_featured: false });
    setShowForm(true);
  };

  const openEdit = (c: Collection) => {
    setEditingCollection(c);
    setFormData({ name: c.name, description: c.description || '', image_url: c.image_url || '', display_order: c.display_order, is_featured: c.is_featured });
    setShowForm(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setActionError('Image must be under 5MB'); return; }
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) { setActionError('Unsupported format. Use JPG, PNG, WebP, or GIF.'); return; }
    setIsUploading(true);
    try {
      const result = await uploadImage('collection-images' as StorageBucket, file);
      if (result) setFormData((prev) => ({ ...prev, image_url: result.url }));
    } catch { setActionError('Failed to upload image'); }
    finally { setIsUploading(false); }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) { setActionError('Collection name is required'); return; }
    setIsSaving(true);
    setActionError(null);
    try {
      const payload = {
        name: formData.name,
        slug: slugify(formData.name),
        description: formData.description || null,
        image_url: formData.image_url || null,
        display_order: formData.display_order,
        is_featured: formData.is_featured,
      };
      if (editingCollection) {
        const { error: updateError } = await supabase.from('collections').update(payload).eq('id', editingCollection.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from('collections').insert(payload);
        if (insertError) throw insertError;
      }
      setShowForm(false);
      fetchCollections();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save collection');
    } finally { setIsSaving(false); }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    try {
      const { error: deleteError } = await supabase.from('collections').delete().eq('id', id);
      if (deleteError) throw deleteError;
      setDeleteConfirmId(null);
      fetchCollections();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete collection');
    }
  };

  const toggleFeatured = async (c: Collection) => {
    try {
      await supabase.from('collections').update({ is_featured: !c.is_featured }).eq('id', c.id);
      fetchCollections();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update collection');
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-6xl mx-auto">
        <AdminPageHeader
          title="Collections"
          subtitle={`${collections.length} collections in your catalog`}
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Collections' }]}
          actions={
            <Button variant="gold" size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
              Create Collection
            </Button>
          }
        />

        {actionError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">{actionError}</div>
        )}

        {isLoading ? (
          <AdminLoading />
        ) : error ? (
          <AdminEmptyState icon={FolderOpen} title="Failed to load" description={error} action={<Button variant="secondary" size="sm" onClick={fetchCollections}>Retry</Button>} />
        ) : collections.length === 0 ? (
          <AdminEmptyState icon={FolderOpen} title="No collections yet" description="Create collections to organize your designs." action={<Button variant="gold" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>Create Your First Collection</Button>} />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {collections.map((c) => (
              <AdminCard key={c.id} hover className="overflow-hidden group">
                <div className="relative aspect-[16/10] overflow-hidden bg-neutral-800">
                  {c.image_url ? (
                    <img src={c.image_url} alt={c.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><FolderOpen className="w-10 h-10 text-neutral-700" strokeWidth={1} /></div>
                  )}
                  {c.is_featured && (
                    <span className="absolute top-3 left-3 p-1.5 rounded-lg bg-gold-500/20 text-gold-400 backdrop-blur-sm" title="Featured">
                      <Star className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-display text-base font-semibold text-white truncate mb-1">{c.name}</h3>
                  {c.description && <p className="text-xs text-neutral-500 line-clamp-2 mb-2">{c.description}</p>}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-neutral-400 flex items-center gap-1"><Package className="w-3.5 h-3.5" /> {c.design_count} {c.design_count === 1 ? 'design' : 'designs'}</span>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full', c.is_featured ? 'text-gold-500 bg-gold-500/10' : 'text-neutral-500 bg-neutral-500/10')}>{c.is_featured ? 'Featured' : 'Standard'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(c)} className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-gold-500 hover:bg-neutral-800 transition-all text-xs font-medium">
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => toggleFeatured(c)} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-gold-500 hover:bg-neutral-800 transition-all" title={c.is_featured ? 'Unfeature' : 'Feature'}>
                      {c.is_featured ? <Star className="w-3.5 h-3.5 fill-gold-500 text-gold-500" /> : <Star className="w-3.5 h-3.5" />}
                    </button>
                    {deleteConfirmId === c.id ? (
                      <button onClick={() => handleDelete(c.id)} className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all" title="Confirm delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button onClick={() => setDeleteConfirmId(c.id)} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 transition-all" title="Delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </AdminCard>
            ))}
          </div>
        )}

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowForm(false)} />
            <div className="relative bg-neutral-900 rounded-2xl border border-neutral-800 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-semibold text-white">{editingCollection ? 'Edit Collection' : 'Create Collection'}</h2>
                <button onClick={() => setShowForm(false)} className="p-2 text-neutral-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Collection Name</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. The Diplomat Collection"
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Description</label>
                  <textarea value={formData.description} onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))} placeholder="Describe this collection..." rows={3}
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Cover Image</label>
                  {formData.image_url ? (
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-neutral-800">
                      <img src={formData.image_url} alt="Collection cover" className="w-full h-full object-cover" />
                      <button onClick={() => setFormData((p) => ({ ...p, image_url: '' }))} className="absolute top-2 right-2 p-2 bg-black/60 rounded-lg text-white hover:bg-red-500/30 transition-all">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => fileInputRef.current?.click()} disabled={isUploading}
                      className="w-full aspect-[16/10] border-2 border-dashed border-neutral-700 rounded-xl flex flex-col items-center justify-center gap-2 text-neutral-500 hover:border-neutral-600 hover:bg-neutral-800/30 transition-all">
                      {isUploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Plus className="w-6 h-6" />}
                      <span className="text-sm">{isUploading ? 'Uploading...' : 'Upload cover image'}</span>
                    </button>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-400 mb-2">Display Order</label>
                    <input type="number" value={formData.display_order} onChange={(e) => setFormData((p) => ({ ...p, display_order: parseInt(e.target.value) || 0 }))}
                      className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 transition-colors" />
                  </div>
                  <label className="flex items-end gap-3 pb-3 cursor-pointer">
                    <button type="button" onClick={() => setFormData((p) => ({ ...p, is_featured: !p.is_featured }))} className={cn('relative w-11 h-6 rounded-full transition-colors', formData.is_featured ? 'bg-gold-500' : 'bg-neutral-700')}>
                      <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform', formData.is_featured && 'translate-x-5')} />
                    </button>
                    <span className="text-sm text-neutral-300">Featured</span>
                  </label>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button variant="gold" size="sm" onClick={handleSave} disabled={isSaving} leftIcon={isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}>
                  {isSaving ? 'Saving...' : 'Save Collection'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
