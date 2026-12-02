import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface SeoSettings {
  id: number;
  site_title: string | null;
  site_description: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  twitter_card: string | null;
  twitter_title: string | null;
  twitter_description: string | null;
  twitter_image: string | null;
  structured_data: Record<string, unknown> | null;
  sitemap_enabled: boolean;
  robots_txt: string | null;
  updated_at: string;
}

const DEFAULT_SEO: SeoSettings = {
  id: 1,
  site_title: 'FRIPET Fashion — Bespoke Tailoring & Modern African Luxury',
  site_description: 'Experience bespoke tailoring and modern African luxury crafted with precision, passion, and timeless elegance.',
  og_title: 'FRIPET Fashion — Bespoke Tailoring & Modern African Luxury',
  og_description: 'Experience bespoke tailoring and modern African luxury crafted with precision, passion, and timeless elegance.',
  og_image: null,
  twitter_card: 'summary_large_image',
  twitter_title: 'FRIPET Fashion',
  twitter_description: 'Bespoke tailoring and modern African luxury.',
  twitter_image: null,
  structured_data: null,
  sitemap_enabled: true,
  robots_txt: 'User-agent: *\nAllow: /',
  updated_at: new Date().toISOString(),
};

export function useSeoSettings() {
  const [settings, setSettings] = useState<SeoSettings>(DEFAULT_SEO);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase.from('seo_settings').select('*').eq('id', 1).maybeSingle();
      if (data) setSettings(data as SeoSettings);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  return { settings, isLoading, refetch: fetchSettings };
}

export function useUpdateSeoSettings() {
  const [isSaving, setIsSaving] = useState(false);

  const updateSettings = useCallback(async (updates: Partial<SeoSettings>) => {
    setIsSaving(true);
    try {
      const { data, error } = await supabase
        .from('seo_settings')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', 1)
        .select('*')
        .single();
      if (error) throw error;
      return data as SeoSettings;
    } finally {
      setIsSaving(false);
    }
  }, []);

  return { updateSettings, isSaving };
}
