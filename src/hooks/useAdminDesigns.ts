import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Product, Collection } from '../types';

export interface DesignWithCollection extends Product {
  collection_name?: string;
}

export interface DesignFormData {
  name: string;
  description: string;
  collection_id: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  primary_image: string | null;
  fabric_options: string[];
  color_options: string[];
  available_sizes: string[];
  tailoring_duration_days: number;
  care_instructions: string;
  featured: boolean;
  active: boolean;
  occasion: string;
  designer_notes: string;
  status: 'draft' | 'published' | 'hidden';
  hall_of_masterpieces: boolean;
  video_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
}

export const emptyDesignForm: DesignFormData = {
  name: '',
  description: '',
  collection_id: null,
  price: 0,
  compare_at_price: null,
  images: [],
  primary_image: null,
  fabric_options: [],
  color_options: [],
  available_sizes: [],
  tailoring_duration_days: 14,
  care_instructions: '',
  featured: false,
  active: true,
  occasion: '',
  designer_notes: '',
  status: 'draft',
  hall_of_masterpieces: false,
  video_url: null,
  seo_title: null,
  seo_description: null,
};

export function useAdminDesigns() {
  const [designs, setDesigns] = useState<DesignWithCollection[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDesigns = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [{ data: products, error: productsError }, { data: collectionsData, error: collectionsError }] =
        await Promise.all([
          supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false }),
          supabase.from('collections').select('*').order('display_order', { ascending: true }),
        ]);

      if (productsError) throw productsError;
      if (collectionsError) throw collectionsError;

      const collectionMap = new Map((collectionsData || []).map((c: Collection) => [c.id, c.name]));
      const enriched = (products || []).map((p: Product) => ({
        ...p,
        collection_name: p.collection_id ? collectionMap.get(p.collection_id) : undefined,
      }));

      setDesigns(enriched);
      setCollections(collectionsData || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load designs';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDesigns();
  }, [fetchDesigns]);

  const createDesign = async (form: DesignFormData): Promise<Product> => {
    const slug = form.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();

    const payload = {
      name: form.name,
      slug,
      description: form.description || null,
      collection_id: form.collection_id,
      price: form.price,
      compare_at_price: form.compare_at_price,
      images: form.images,
      primary_image: form.primary_image || (form.images.length > 0 ? form.images[0] : null),
      fabric_options: form.fabric_options,
      color_options: form.color_options,
      available_sizes: form.available_sizes,
      tailoring_duration_days: form.tailoring_duration_days,
      care_instructions: form.care_instructions || null,
      featured: form.featured,
      active: form.active,
      occasion: form.occasion || null,
      designer_notes: form.designer_notes || null,
      status: form.status,
      hall_of_masterpieces: form.hall_of_masterpieces,
      video_url: form.video_url || null,
      seo_title: form.seo_title || null,
      seo_description: form.seo_description || null,
    };

    const { data, error: insertError } = await supabase
      .from('products')
      .insert(payload)
      .select('*')
      .single();

    if (insertError) throw insertError;
    await fetchDesigns();
    return data as Product;
  };

  const updateDesign = async (id: string, form: DesignFormData): Promise<Product> => {
    const slug = form.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();

    const payload = {
      name: form.name,
      slug,
      description: form.description || null,
      collection_id: form.collection_id,
      price: form.price,
      compare_at_price: form.compare_at_price,
      images: form.images,
      primary_image: form.primary_image || (form.images.length > 0 ? form.images[0] : null),
      fabric_options: form.fabric_options,
      color_options: form.color_options,
      available_sizes: form.available_sizes,
      tailoring_duration_days: form.tailoring_duration_days,
      care_instructions: form.care_instructions || null,
      featured: form.featured,
      active: form.active,
      occasion: form.occasion || null,
      designer_notes: form.designer_notes || null,
      status: form.status,
      hall_of_masterpieces: form.hall_of_masterpieces,
      video_url: form.video_url || null,
      seo_title: form.seo_title || null,
      seo_description: form.seo_description || null,
      updated_at: new Date().toISOString(),
    };

    const { data, error: updateError } = await supabase
      .from('products')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) throw updateError;
    await fetchDesigns();
    return data as Product;
  };

  const deleteDesign = async (id: string): Promise<void> => {
    const { error: deleteError } = await supabase.from('products').delete().eq('id', id);
    if (deleteError) throw deleteError;
    await fetchDesigns();
  };

  const toggleStatus = async (id: string, status: 'draft' | 'published' | 'hidden'): Promise<void> => {
    const { error: updateError } = await supabase
      .from('products')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (updateError) throw updateError;
    await fetchDesigns();
  };

  return {
    designs,
    collections,
    isLoading,
    error,
    fetchDesigns,
    createDesign,
    updateDesign,
    deleteDesign,
    toggleStatus,
  };
}

export function useAdminDesign(id: string | undefined) {
  const [design, setDesign] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDesign() {
      if (!id) {
        setIsLoading(false);
        return;
      }
      try {
        const { data, error: fetchError } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (fetchError) throw fetchError;
        setDesign(data as Product | null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load design';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchDesign();
  }, [id]);

  return { design, isLoading, error };
}
