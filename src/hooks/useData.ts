import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Collection, Product, Fabric, PortfolioItem, Testimonial } from '../types';

export function useCollections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchCollections() {
      try {
        const { data, error: supabaseError } = await supabase
          .from('collections')
          .select('*')
          .order('display_order', { ascending: true });

        if (supabaseError) throw supabaseError;
        setCollections(data || []);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCollections();
  }, []);

  return { collections, isLoading, error };
}

export function useCollection(slug: string) {
  const [collection, setCollection] = useState<Collection | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchCollection() {
      try {
        // First get the collection
        const { data: collectionData, error: collectionError } = await supabase
          .from('collections')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();

        if (collectionError) throw collectionError;
        if (!collectionData) {
          setIsLoading(false);
          return;
        }

        setCollection(collectionData);

        // Then get its products
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .eq('collection_id', collectionData.id)
          .eq('active', true)
          .eq('status', 'published')
          .order('created_at', { ascending: false });

        if (productsError) throw productsError;
        setProducts(productsData || []);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    if (slug) fetchCollection();
  }, [slug]);

  return { collection, products, isLoading, error };
}

export function useProducts(options?: {
  collectionId?: string;
  featured?: boolean;
  limit?: number;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        let query = supabase
          .from('products')
          .select('*')
          .eq('active', true)
          .eq('status', 'published')
          .order('created_at', { ascending: false });

        if (options?.collectionId) {
          query = query.eq('collection_id', options.collectionId);
        }

        if (options?.featured) {
          query = query.eq('featured', true);
        }

        if (options?.limit) {
          query = query.limit(options.limit);
        }

        const { data, error: supabaseError } = await query;

        if (supabaseError) throw supabaseError;
        setProducts(data || []);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProducts();
  }, [options?.collectionId, options?.featured, options?.limit]);

  return { products, isLoading, error };
}

export function useProduct(slug: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const { data, error: supabaseError } = await supabase
          .from('products')
          .select('*')
          .eq('slug', slug)
          .eq('active', true)
          .eq('status', 'published')
          .maybeSingle();

        if (supabaseError) throw supabaseError;
        if (!data) {
          setIsLoading(false);
          return;
        }

        setProduct(data);

        // Get collection
        if (data.collection_id) {
          const { data: collectionData } = await supabase
            .from('collections')
            .select('*')
            .eq('id', data.collection_id)
            .maybeSingle();

          setCollection(collectionData);

          // Get similar products from same collection
          const { data: similarData } = await supabase
            .from('products')
            .select('*')
            .eq('collection_id', data.collection_id)
            .neq('id', data.id)
            .eq('active', true)
            .eq('status', 'published')
            .limit(4);

          setSimilarProducts(similarData || []);
        }
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    if (slug) fetchProduct();
  }, [slug]);

  return { product, collection, similarProducts, isLoading, error };
}

export function useFabrics(category?: string) {
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchFabrics() {
      try {
        let query = supabase.from('fabrics').select('*').order('name');

        if (category) {
          query = query.eq('category', category);
        }

        const { data, error: supabaseError } = await query;

        if (supabaseError) throw supabaseError;
        setFabrics(data || []);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchFabrics();
  }, [category]);

  return { fabrics, isLoading, error };
}

export function usePortfolio(category?: string) {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchPortfolio() {
      try {
        let query = supabase.from('portfolio_items').select('*').order('created_at', { ascending: false });

        if (category) {
          query = query.eq('category', category);
        }

        const { data, error: supabaseError } = await query;

        if (supabaseError) throw supabaseError;
        setItems(data || []);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPortfolio();
  }, [category]);

  return { items, isLoading, error };
}

export function useTestimonials(featured?: boolean) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchTestimonials() {
      try {
        let query = supabase.from('testimonials').select('*').order('created_at', { ascending: false });

        if (featured) {
          query = query.eq('featured', true);
        }

        query = query.eq('status', 'published');

        const { data, error: supabaseError } = await query;

        if (supabaseError) throw supabaseError;
        setTestimonials(data || []);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTestimonials();
  }, [featured]);

  return { testimonials, isLoading, error };
}

export function useFeaturedProducts() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const { data, error: supabaseError } = await supabase
          .from('products')
          .select('*')
          .eq('active', true)
          .eq('status', 'published')
          .eq('featured', true)
          .limit(8);

        if (supabaseError) throw supabaseError;
        setFeaturedProducts(data || []);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchFeatured();
  }, []);

  return { featuredProducts, isLoading, error };
}

export function useProductDetails(productId: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchProduct() {
      if (!productId) {
        setIsLoading(false);
        return;
      }

      try {
        const { data, error: supabaseError } = await supabase
          .from('products')
          .select('*')
          .eq('id', productId)
          .maybeSingle();

        if (supabaseError) throw supabaseError;
        setProduct(data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProduct();
  }, [productId]);

  return { product, isLoading, error };
}

// Admin hooks
export function useAdminStats() {
  const [stats, setStats] = useState({
    designs: 0,
    collections: 0,
    appointments: 0,
    messages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [productsResult, collectionsResult, appointmentsResult, messagesResult] = await Promise.all([
          supabase.from('products').select('id', { count: 'exact', head: true }),
          supabase.from('collections').select('id', { count: 'exact', head: true }),
          supabase.from('appointments').select('id', { count: 'exact', head: true }),
          supabase.from('contact_submissions').select('id', { count: 'exact', head: true }),
        ]);

        setStats({
          designs: productsResult.count || 0,
          collections: collectionsResult.count || 0,
          appointments: appointmentsResult.count || 0,
          messages: messagesResult.count || 0,
        });
      } catch (err) {
        console.error('Failed to fetch admin stats:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchStats();
  }, []);

  return { stats, isLoading };
}

export function useRecentDesigns(limit: number = 5) {
  interface DesignWithCollection {
    id: string;
    name: string;
    slug: string;
    primary_image: string | null;
    price: number;
    featured: boolean;
    active: boolean;
    collection_id: string | null;
    created_at: string;
    collection_name?: string;
  }

  const [designs, setDesigns] = useState<DesignWithCollection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDesigns() {
      try {
        const { data: products, error: productsError } = await supabase
          .from('products')
          .select('id, name, slug, primary_image, price, featured, active, collection_id, created_at')
          .order('created_at', { ascending: false })
          .limit(limit);

        if (productsError) throw productsError;

        // Get collection names
        const collectionIds = products?.filter(p => p.collection_id).map(p => p.collection_id) || [];
        let collections: { id: string; name: string }[] = [];

        if (collectionIds.length > 0) {
          const { data: collectionsData } = await supabase
            .from('collections')
            .select('id, name')
            .in('id', collectionIds);
          collections = collectionsData || [];
        }

        const designsWithCollections = products?.map(p => ({
          ...p,
          collection_name: collections.find(c => c.id === p.collection_id)?.name || 'Uncategorized',
        })) || [];

        setDesigns(designsWithCollections);
      } catch (err) {
        console.error('Failed to fetch recent designs:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDesigns();
  }, [limit]);

  return { designs, isLoading, refetch: () => setIsLoading(true) };
}

export function useRecentAppointments(limit: number = 5) {
  const [appointments, setAppointments] = useState<{
    id: string;
    name: string;
    phone: string | null;
    scheduled_date: string;
    scheduled_time: string;
    status: string;
  }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAppointments() {
      try {
        const { data, error } = await supabase
          .from('appointments')
          .select('id, name, phone, scheduled_date, scheduled_time, status')
          .order('scheduled_date', { ascending: false })
          .limit(limit);

        if (error) throw error;
        setAppointments(data || []);
      } catch (err) {
        console.error('Failed to fetch recent appointments:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAppointments();
  }, [limit]);

  return { appointments, isLoading };
}
