import React, { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  FileText,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Search,
  X,
  Save,
  Loader2,
  Calendar,
  Tag,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBlogPosts, useBlogCategories, type BlogPost } from '../../hooks/useBlog';
import { supabase } from '../../lib/supabase';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading, AdminEmptyState } from '../../components/admin';
import { Button } from '../../components/ui';
import { cn, slugify } from '../../lib/utils';

const statusConfig: Record<string, { label: string; className: string }> = {
  published: { label: 'Published', className: 'text-emerald-400 bg-emerald-500/10' },
  draft: { label: 'Draft', className: 'text-amber-400 bg-amber-500/10' },
  archived: { label: 'Archived', className: 'text-neutral-400 bg-neutral-500/10' },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function AdminBlogPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { posts, isLoading, error, deletePost, updatePost } = useBlogPosts();
  const { categories, createCategory, deleteCategory } = useBlogCategories();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [showCategories, setShowCategories] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const filtered = posts.filter((p) => {
    const matchesSearch = !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openCreate = () => {
    setEditingPost(null);
    setShowForm(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingPost(post);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    try { await deletePost(id); }
    catch (err) { setActionError(err instanceof Error ? err.message : 'Failed to delete post'); }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try { await createCategory(newCategory.trim()); setNewCategory(''); }
    catch (err) { setActionError(err instanceof Error ? err.message : 'Failed to create category'); }
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-6xl mx-auto">
        <AdminPageHeader
          title="Blog & Journal"
          subtitle={`${posts.length} articles · ${posts.filter(p => p.status === 'published').length} published`}
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Blog' }]}
          actions={
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowCategories(true)} className="text-neutral-400 hover:text-white">
                Categories
              </Button>
              <Button variant="gold" size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
                New Article
              </Button>
            </div>
          }
        />

        {actionError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">{actionError}</div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total', value: posts.length, accent: 'text-neutral-400 bg-neutral-500/10' },
            { label: 'Published', value: posts.filter(p => p.status === 'published').length, accent: 'text-emerald-400 bg-emerald-500/10' },
            { label: 'Drafts', value: posts.filter(p => p.status === 'draft').length, accent: 'text-amber-400 bg-amber-500/10' },
          ].map((s, i) => (
            <div key={i} className="bg-neutral-900 rounded-2xl border border-neutral-800/60 p-4">
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-2', s.accent)}>
                <FileText className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <p className="text-2xl font-display font-semibold text-white">{s.value}</p>
              <p className="text-[10px] text-neutral-500 mt-0.5 tracking-wide uppercase">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <AdminCard className="p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input type="text" placeholder="Search articles..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 cursor-pointer transition-colors">
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </AdminCard>

        {isLoading ? (
          <AdminLoading />
        ) : error ? (
          <AdminEmptyState icon={FileText} title="Failed to load" description={error} />
        ) : filtered.length === 0 ? (
          <AdminEmptyState icon={FileText} title="No articles yet" description="Create your first article to share fashion tips, style guides, and news." action={<Button variant="gold" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>Write Your First Article</Button>} />
        ) : (
          <div className="grid gap-3">
            {filtered.map((post) => {
              const sc = statusConfig[post.status] || statusConfig.draft;
              return (
                <AdminCard key={post.id} hover className="p-4">
                  <div className="flex items-center gap-4">
                    {post.featured_image ? (
                      <img src={post.featured_image} alt={post.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-neutral-800 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-6 h-6 text-neutral-700" strokeWidth={1} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-display text-base font-semibold text-white truncate">{post.title}</h3>
                        <span className={cn('inline-flex px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0', sc.className)}>{sc.label}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-neutral-500">
                        {post.category_name && <span className="flex items-center gap-1"><Tag className="w-3 h-3" /> {post.category_name}</span>}
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(post.created_at)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {post.status === 'published' && (
                        <Link to={`/journal/${post.slug}`} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all" title="View">
                          <Eye className="w-4 h-4" />
                        </Link>
                      )}
                      <button onClick={() => openEdit(post)} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-gold-500 hover:bg-neutral-800 transition-all" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(post.id)} className="p-2 rounded-lg bg-neutral-800/50 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 transition-all" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </AdminCard>
              );
            })}
          </div>
        )}

        {/* Categories Modal */}
        {showCategories && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowCategories(false)} />
            <div className="relative bg-neutral-900 rounded-2xl border border-neutral-800 w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-semibold text-white">Categories</h2>
                <button onClick={() => setShowCategories(false)} className="p-2 text-neutral-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <div className="flex gap-2 mb-4">
                <input type="text" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }} placeholder="New category name..."
                  className="flex-1 px-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
                <Button variant="gold" size="sm" onClick={handleAddCategory}>Add</Button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {categories.length === 0 ? (
                  <p className="text-sm text-neutral-500 text-center py-4">No categories yet</p>
                ) : (
                  categories.map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-3 bg-neutral-800/30 rounded-xl">
                      <span className="text-sm text-neutral-200">{c.name}</span>
                      <button onClick={() => deleteCategory(c.id)} className="p-1.5 text-neutral-500 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Post Form Modal */}
        {showForm && (
          <BlogPostForm post={editingPost} categories={categories} onClose={() => setShowForm(false)} onSave={async (data) => {
            setActionError(null);
            try {
              if (editingPost) {
                await updatePost(editingPost.id, data);
              } else {
                const { error: insertError } = await supabase.from('blog_posts').insert(data);
                if (insertError) throw insertError;
              }
              setShowForm(false);
            } catch (err) {
              setActionError(err instanceof Error ? err.message : 'Failed to save post');
            }
          }} />
        )}
      </div>
    </AdminLayout>
  );
}

function BlogPostForm({ post, categories, onClose, onSave }: {
  post: BlogPost | null;
  categories: { id: string; name: string }[];
  onClose: () => void;
  onSave: (data: Partial<BlogPost>) => Promise<void>;
}) {
  const [title, setTitle] = useState(post?.title || '');
  const [excerpt, setExcerpt] = useState(post?.excerpt || '');
  const [content, setContent] = useState(post?.content || '');
  const [categoryId, setCategoryId] = useState(post?.category_id || '');
  const [featuredImage, setFeaturedImage] = useState(post?.featured_image || '');
  const [tags, setTags] = useState((post?.tags || []).join(', '));
  const [status, setStatus] = useState(post?.status || 'draft');
  const [seoTitle, setSeoTitle] = useState(post?.seo_title || '');
  const [seoDescription, setSeoDescription] = useState(post?.seo_description || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) return;
    setIsSaving(true);
    try {
      await onSave({
        title,
        slug: slugify(title),
        excerpt: excerpt || null,
        content,
        category_id: categoryId || null,
        featured_image: featuredImage || null,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        status,
        published_at: status === 'published' ? (post?.published_at || new Date().toISOString()) : null,
        seo_title: seoTitle || null,
        seo_description: seoDescription || null,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-neutral-900 rounded-2xl border border-neutral-800 w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-semibold text-white">{post ? 'Edit Article' : 'New Article'}</h2>
          <button onClick={onClose} className="p-2 text-neutral-500 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-2">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Article title..."
              className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
            <p className="text-xs text-neutral-500 mt-1">Slug: {title ? slugify(title) : 'auto-generated'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-2">Excerpt</label>
            <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Short summary..." rows={2}
              className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-2">Content</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your article..." rows={10}
              className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors resize-y font-mono text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-2">Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 transition-colors">
                <option value="">Uncategorized</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-400 mb-2">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 transition-colors">
                <option value="draft">Draft</option>
                <option value="published">Publish</option>
                <option value="archived">Archive</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-2">Featured Image URL</label>
            <input type="url" value={featuredImage} onChange={(e) => setFeaturedImage(e.target.value)} placeholder="https://..."
              className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-2">Tags (comma-separated)</label>
            <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="fashion, style, guide"
              className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-2">SEO Title</label>
            <input type="text" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="SEO title..."
              className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-400 mb-2">SEO Description</label>
            <textarea value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder="Meta description..." rows={2}
              className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors resize-none" />
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 mt-6">
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant="gold" size="sm" onClick={handleSave} disabled={isSaving || !title.trim() || !content.trim()} leftIcon={isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}>
            {isSaving ? 'Saving...' : 'Save Article'}
          </Button>
        </div>
      </div>
    </div>
  );
}
