import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Search, ArrowRight, Loader2, SlidersHorizontal } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  type: 'design' | 'collection' | 'fabric' | 'blog';
  title: string;
  subtitle: string;
  image: string | null;
  href: string;
}

const searchCategories = [
  { name: 'Collections', href: '/collections', description: 'Browse our signature collections' },
  { name: 'Designs', href: '/portfolio', description: 'Explore our design portfolio' },
  { name: 'Fabrics', href: '/fabrics', description: 'Premium fabric selection' },
  { name: 'Journal', href: '/journal', description: 'Fashion tips and style guides' },
  { name: 'About', href: '/about', description: 'Our story and craftsmanship' },
  { name: 'Contact', href: '/contact', description: 'Get in touch with us' },
];

const filterOptions = {
  collection: [] as { id: string; name: string }[],
  occasion: ['Wedding', 'Traditional', 'Corporate', 'Casual', 'Luxury'],
  fabric: [] as { id: string; name: string }[],
  color: ['Black', 'White', 'Gold', 'Blue', 'Red', 'Green', 'Beige', 'Navy'],
  status: ['published', 'draft'],
};

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState<{ collection: string; occasion: string; fabric: string; color: string }>({ collection: '', occasion: '', fabric: '', color: '' });
  const [collections, setCollections] = useState<{ id: string; name: string }[]>([]);
  const [fabrics, setFabrics] = useState<{ id: string; name: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 10);
      // Load filter options
      Promise.all([
        supabase.from('collections').select('id, name').order('name'),
        supabase.from('fabrics').select('id, name').order('name'),
      ]).then(([colRes, fabRes]) => {
        if (colRes.data) setCollections(colRes.data);
        if (fabRes.data) setFabrics(fabRes.data);
      });
    } else {
      setQuery('');
      setResults([]);
      setShowFilters(false);
      setActiveFilters({ collection: '', occasion: '', fabric: '', color: '' });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) { setResults([]); return; }
    setIsSearching(true);
    try {
      let designQuery = supabase.from('products').select('id, name, slug, occasion, primary_image, status').or(`name.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,occasion.ilike.%${searchQuery}%`).eq('status', 'published');
      if (activeFilters.collection) designQuery = designQuery.eq('collection_id', activeFilters.collection);
      if (activeFilters.occasion) designQuery = designQuery.eq('occasion', activeFilters.occasion);
      designQuery = designQuery.limit(8);

      const [designsRes, collectionsRes, fabricsRes, blogRes] = await Promise.all([
        designQuery,
        supabase.from('collections').select('id, name, slug, description, image_url').or(`name.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`).limit(3),
        supabase.from('fabrics').select('id, name, slug, category').or(`name.ilike.%${searchQuery}%,category.ilike.%${searchQuery}%`).limit(3),
        supabase.from('blog_posts').select('id, title, slug, excerpt').eq('status', 'published').or(`title.ilike.%${searchQuery}%,excerpt.ilike.%${searchQuery}%`).limit(3),
      ]);

      const designResults: SearchResult[] = (designsRes.data || []).map((d) => ({
        id: d.id, type: 'design' as const, title: d.name, subtitle: d.occasion || 'Design', image: d.primary_image, href: `/product/${d.slug}`,
      }));
      const collectionResults: SearchResult[] = (collectionsRes.data || []).map((c) => ({
        id: c.id, type: 'collection' as const, title: c.name, subtitle: c.description || 'Collection', image: c.image_url, href: `/collections/${c.slug}`,
      }));
      const fabricResults: SearchResult[] = (fabricsRes.data || []).map((f) => ({
        id: f.id, type: 'fabric' as const, title: f.name, subtitle: f.category || 'Fabric', image: null, href: '/fabrics',
      }));
      const blogResults: SearchResult[] = (blogRes.data || []).map((b) => ({
        id: b.id, type: 'blog' as const, title: b.title, subtitle: b.excerpt || 'Article', image: null, href: `/journal/${b.slug}`,
      }));

      setResults([...designResults, ...collectionResults, ...fabricResults, ...blogResults]);
    } catch { setResults([]); }
    finally { setIsSearching(false); }
  }, [activeFilters]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.trim().length >= 2) {
      debounceRef.current = setTimeout(() => performSearch(query), 250);
    } else { setResults([]); }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, performSearch]);

  const handleResultClick = (href: string) => { navigate(href); onClose(); };
  const handleCategoryClick = (href: string) => { navigate(href); onClose(); };

  const typeIcon: Record<SearchResult['type'], string> = {
    design: 'Design', collection: 'Collection', fabric: 'Fabric', blog: 'Article',
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fadeIn" onClick={onClose} />
      <div className="relative flex items-start justify-center pt-[10vh] px-4">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-modalSlideIn">
          <form className="relative" onSubmit={(e) => { e.preventDefault(); if (query.trim()) { navigate(`/collections?search=${encodeURIComponent(query.trim())}`); onClose(); } }}>
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input ref={inputRef} type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search designs, collections, fabrics, articles..."
              className="w-full pl-14 pr-20 py-5 text-lg bg-transparent border-b border-neutral-100 focus:outline-none focus:border-neutral-300 placeholder:text-neutral-400" />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <button type="button" onClick={() => setShowFilters(!showFilters)} className={cn("p-2 rounded-lg transition-colors", showFilters ? "text-gold-700 bg-gold-500/10" : "text-neutral-400 hover:text-neutral-600")}>
                <SlidersHorizontal className="w-5 h-5" />
              </button>
              <button type="button" onClick={onClose} className="p-2 text-neutral-400 hover:text-neutral-600 transition-colors"><X className="w-5 h-5" /></button>
            </div>
          </form>

          {/* Filters */}
          {showFilters && (
            <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-100 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select value={activeFilters.collection} onChange={(e) => setActiveFilters({ ...activeFilters, collection: e.target.value })}
                  className="px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-400">
                  <option value="">All Collections</option>
                  {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={activeFilters.occasion} onChange={(e) => setActiveFilters({ ...activeFilters, occasion: e.target.value })}
                  className="px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-400">
                  <option value="">All Occasions</option>
                  {filterOptions.occasion.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                <select value={activeFilters.fabric} onChange={(e) => setActiveFilters({ ...activeFilters, fabric: e.target.value })}
                  className="px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-400">
                  <option value="">All Fabrics</option>
                  {fabrics.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
                <select value={activeFilters.color} onChange={(e) => setActiveFilters({ ...activeFilters, color: e.target.value })}
                  className="px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-400">
                  <option value="">All Colours</option>
                  {filterOptions.color.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <button onClick={() => setActiveFilters({ collection: '', occasion: '', fabric: '', color: '' })} className="text-xs text-neutral-500 hover:text-neutral-700">Clear all filters</button>
            </div>
          )}

          {/* Live results */}
          {(isSearching || results.length > 0) && (
            <div className="max-h-[40vh] overflow-y-auto border-b border-neutral-100">
              {isSearching ? (
                <div className="flex items-center justify-center py-8"><Loader2 className="w-5 h-5 text-neutral-400 animate-spin" /></div>
              ) : (
                <div className="py-2">
                  {results.map((result) => (
                    <button key={`${result.type}-${result.id}`} onClick={() => handleResultClick(result.href)}
                      className="w-full flex items-center justify-between px-6 py-3 hover:bg-neutral-50 transition-colors text-left group">
                      <div className="flex items-center gap-3">
                        {result.image ? (
                          <img src={result.image} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-neutral-100 flex-shrink-0" />
                        )}
                        <div>
                          <p className="font-medium text-neutral-900 group-hover:text-gold-700 transition-colors">{result.title}</p>
                          <p className="text-sm text-neutral-500 truncate">{result.subtitle}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs font-medium text-neutral-400 uppercase tracking-wider">{typeIcon[result.type]}</span>
                        <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-gold-600 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Quick Links */}
          <div className="p-6 bg-neutral-50">
            <p className="text-xs text-neutral-500 uppercase tracking-wider mb-4 font-medium">
              {results.length === 0 && !isSearching ? 'Quick Links' : 'Browse'}
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {searchCategories.map((category) => (
                <button key={category.name} onClick={() => handleCategoryClick(category.href)}
                  className="group flex items-center justify-between p-4 bg-white rounded-lg border border-neutral-100 hover:border-neutral-200 hover:shadow-sm transition-all text-left">
                  <div>
                    <p className="font-medium text-neutral-900 group-hover:text-gold-700 transition-colors">{category.name}</p>
                    <p className="text-sm text-neutral-500 mt-0.5">{category.description}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-gold-600 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </div>

          <div className="px-6 py-3 bg-neutral-900 text-neutral-400 text-xs flex items-center justify-between">
            <span>Press <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded mx-1">ESC</kbd> to close</span>
            <span>Press <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded mx-1">Enter</kbd> to search</span>
          </div>
        </div>
      </div>
    </div>
  );
}
