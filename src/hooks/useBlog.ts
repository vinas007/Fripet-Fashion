import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  category_id: string | null;
  featured_image: string | null;
  author: string;
  tags: string[];
  status: string;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  category_name?: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export function useBlogPosts() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('blog_posts')
        .select('*, blog_categories(name)')
        .order('created_at', { ascending: false });
      if (fetchError) throw fetchError;
      const enriched = (data || []).map((p: Record<string, unknown>) => ({
        ...p,
        category_name: (p.blog_categories as { name: string } | null)?.name || null,
      }));
      setPosts(enriched as unknown as BlogPost[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load blog posts');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const createPost = async (post: Partial<BlogPost>) => {
    const { error: insertError } = await supabase.from('blog_posts').insert(post);
    if (insertError) throw insertError;
    fetchPosts();
  };

  const updatePost = async (id: string, updates: Partial<BlogPost>) => {
    const { error: updateError } = await supabase.from('blog_posts').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id);
    if (updateError) throw updateError;
    fetchPosts();
  };

  const deletePost = async (id: string) => {
    const { error: deleteError } = await supabase.from('blog_posts').delete().eq('id', id);
    if (deleteError) throw deleteError;
    fetchPosts();
  };

  return { posts, isLoading, error, fetchPosts, createPost, updatePost, deletePost };
}

export function useBlogCategories() {
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.from('blog_categories').select('*').order('name');
      if (error) throw error;
      setCategories(data || []);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const createCategory = async (name: string) => {
    const slug = name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/--+/g, '-').trim();
    const { error } = await supabase.from('blog_categories').insert({ name, slug });
    if (error) throw error;
    fetchCategories();
  };

  const deleteCategory = async (id: string) => {
    const { error } = await supabase.from('blog_categories').delete().eq('id', id);
    if (error) throw error;
    fetchCategories();
  };

  return { categories, isLoading, fetchCategories, createCategory, deleteCategory };
}

export function usePublicBlogPosts(limit?: number) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      try {
        let query = supabase
          .from('blog_posts')
          .select('*, blog_categories(name)')
          .eq('status', 'published')
          .order('published_at', { ascending: false });
        if (limit) query = query.limit(limit);
        const { data } = await query;
        const enriched = (data || []).map((p: Record<string, unknown>) => ({
          ...p,
          category_name: (p.blog_categories as { name: string } | null)?.name || null,
        }));
        setPosts(enriched as unknown as BlogPost[]);
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
    }
    fetch();
  }, [limit]);

  return { posts, isLoading };
}

export function useBlogPost(slug: string) {
  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      if (!slug) { setIsLoading(false); return; }
      try {
        const { data } = await supabase
          .from('blog_posts')
          .select('*, blog_categories(name)')
          .eq('slug', slug)
          .eq('status', 'published')
          .maybeSingle();
        if (data) {
          const enriched = {
            ...data,
            category_name: (data as unknown as Record<string, unknown>).blog_categories
              ? ((data as unknown as Record<string, unknown>).blog_categories as { name: string }).name
              : null,
          };
          setPost(enriched as unknown as BlogPost);
        }
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
    }
    fetch();
  }, [slug]);

  return { post, isLoading };
}
