import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface HomepageSettings {
  id: number;
  hero_title: string;
  hero_subtitle: string;
  hero_image: string | null;
  featured_collection_id: string | null;
  featured_masterpiece_id: string | null;
  contact_phone: string;
  contact_email: string;
  contact_address: string;
  business_hours: string;
  whatsapp_number: string | null;
  logo_url: string | null;
  social_facebook: string | null;
  social_instagram: string | null;
  social_twitter: string | null;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  updated_at: string;
}

const DEFAULT_SETTINGS: HomepageSettings = {
  id: 1,
  hero_title: 'Every Stitch Tells Your Story',
  hero_subtitle:
    'Experience bespoke tailoring and modern African luxury crafted with precision, passion, and timeless elegance.',
  hero_image: null,
  featured_collection_id: null,
  featured_masterpiece_id: null,
  contact_phone: '+234 706 183 3725',
  contact_email: 'Info@FRIPETFashion.com.ng',
  contact_address: '12 Adeola Odeku Street, Victoria Island, Lagos, Nigeria',
  business_hours: 'Mon - Sat: 9:00 AM - 7:00 PM',
  whatsapp_number: '+234 706 183 3725',
  logo_url: null,
  social_facebook: 'https://facebook.com/fripetfashion',
  social_instagram: 'https://instagram.com/fripetfashion',
  social_twitter: 'https://twitter.com/fripetfashion',
  seo_title: null,
  seo_description: null,
  seo_keywords: null,
  updated_at: new Date().toISOString(),
};

export function useHomepageSettings() {
  const [settings, setSettings] = useState<HomepageSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('homepage_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (fetchError) throw fetchError;
      if (data) {
        setSettings(data as HomepageSettings);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load homepage settings';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return { settings, isLoading, error, refetch: fetchSettings };
}

export function useUpdateHomepageSettings() {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateSettings = useCallback(async (updates: Partial<HomepageSettings>) => {
    setIsSaving(true);
    setError(null);
    try {
      const { data, error: updateError } = await supabase
        .from('homepage_settings')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', 1)
        .select('*')
        .single();

      if (updateError) throw updateError;
      return data as HomepageSettings;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update homepage settings';
      setError(message);
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, []);

  return { updateSettings, isSaving, error };
}
