import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Save, Loader2, AlertCircle, Globe, Twitter, Search, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSeoSettings, useUpdateSeoSettings } from '../../hooks/useSeo';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading } from '../../components/admin';
import { Button } from '../../components/ui';
import { cn } from '../../lib/utils';

type Tab = 'general' | 'open-graph' | 'twitter' | 'structured' | 'sitemap';

export function AdminSeoPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { settings, isLoading } = useSeoSettings();
  const { updateSettings, isSaving } = useUpdateSeoSettings();

  const [activeTab, setActiveTab] = useState<Tab>('general');
  const [siteTitle, setSiteTitle] = useState('');
  const [siteDescription, setSiteDescription] = useState('');
  const [ogTitle, setOgTitle] = useState('');
  const [ogDescription, setOgDescription] = useState('');
  const [ogImage, setOgImage] = useState('');
  const [twitterCard, setTwitterCard] = useState('summary_large_image');
  const [twitterTitle, setTwitterTitle] = useState('');
  const [twitterDescription, setTwitterDescription] = useState('');
  const [twitterImage, setTwitterImage] = useState('');
  const [structuredData, setStructuredData] = useState('');
  const [sitemapEnabled, setSitemapEnabled] = useState(true);
  const [robotsTxt, setRobotsTxt] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (settings) {
      setSiteTitle(settings.site_title || '');
      setSiteDescription(settings.site_description || '');
      setOgTitle(settings.og_title || '');
      setOgDescription(settings.og_description || '');
      setOgImage(settings.og_image || '');
      setTwitterCard(settings.twitter_card || 'summary_large_image');
      setTwitterTitle(settings.twitter_title || '');
      setTwitterDescription(settings.twitter_description || '');
      setTwitterImage(settings.twitter_image || '');
      setStructuredData(settings.structured_data ? JSON.stringify(settings.structured_data, null, 2) : '');
      setSitemapEnabled(settings.sitemap_enabled);
      setRobotsTxt(settings.robots_txt || 'User-agent: *\nAllow: /');
    }
  }, [settings]);

  if (authLoading || isLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const handleSave = async () => {
    setSaveError(null);
    setSaveSuccess(false);
    let parsedStructured: Record<string, unknown> | null = null;
    if (structuredData.trim()) {
      try {
        parsedStructured = JSON.parse(structuredData);
      } catch {
        setSaveError('Structured data is not valid JSON');
        return;
      }
    }
    try {
      await updateSettings({
        site_title: siteTitle,
        site_description: siteDescription,
        og_title: ogTitle,
        og_description: ogDescription,
        og_image: ogImage || null,
        twitter_card: twitterCard,
        twitter_title: twitterTitle,
        twitter_description: twitterDescription,
        twitter_image: twitterImage || null,
        structured_data: parsedStructured,
        sitemap_enabled: sitemapEnabled,
        robots_txt: robotsTxt,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save SEO settings');
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'open-graph', label: 'Open Graph', icon: Globe },
    { id: 'twitter', label: 'Twitter Card', icon: Twitter },
    { id: 'structured', label: 'Structured Data', icon: FileText },
    { id: 'sitemap', label: 'Sitemap & Robots', icon: Search },
  ];

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-4xl mx-auto">
        <AdminPageHeader
          title="SEO Manager"
          subtitle="Search engine optimization and social sharing settings"
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'SEO' }]}
          actions={
            <Button variant="gold" size="sm" onClick={handleSave} disabled={isSaving} leftIcon={isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          }
        />

        {saveError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /> {saveError}
          </div>
        )}
        {saveSuccess && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-sm text-emerald-400">
            SEO settings saved successfully.
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={cn('flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                  activeTab === tab.id ? 'bg-neutral-800 text-white' : 'bg-neutral-900 text-neutral-500 hover:text-neutral-300')}>
                <Icon className="w-4 h-4" strokeWidth={1.5} /> {tab.label}
              </button>
            );
          })}
        </div>

        <AdminCard className="p-6">
          {activeTab === 'general' && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">General SEO</h2>
              <DarkField label="Site Title" value={siteTitle} onChange={setSiteTitle} placeholder="FRIPET Fashion — Bespoke Tailoring" helperText={`${siteTitle.length}/60 characters`} />
              <DarkTextarea label="Meta Description" value={siteDescription} onChange={setSiteDescription} placeholder="Default meta description for search engines..." helperText={`${siteDescription.length}/160 characters`} />
            </div>
          )}
          {activeTab === 'open-graph' && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">Open Graph (Facebook, LinkedIn)</h2>
              <DarkField label="OG Title" value={ogTitle} onChange={setOgTitle} placeholder="Title shown when shared on social media" />
              <DarkTextarea label="OG Description" value={ogDescription} onChange={setOgDescription} placeholder="Description shown when shared..." />
              <DarkField label="OG Image URL" value={ogImage} onChange={setOgImage} placeholder="https://... (recommended 1200x630)" />
            </div>
          )}
          {activeTab === 'twitter' && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">Twitter Card</h2>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Card Type</label>
                <select value={twitterCard} onChange={(e) => setTwitterCard(e.target.value)}
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 transition-colors">
                  <option value="summary">Summary</option>
                  <option value="summary_large_image">Summary with Large Image</option>
                  <option value="app">App</option>
                  <option value="player">Player</option>
                </select>
              </div>
              <DarkField label="Twitter Title" value={twitterTitle} onChange={setTwitterTitle} placeholder="Title for Twitter cards" />
              <DarkTextarea label="Twitter Description" value={twitterDescription} onChange={setTwitterDescription} placeholder="Description for Twitter cards..." />
              <DarkField label="Twitter Image URL" value={twitterImage} onChange={setTwitterImage} placeholder="https://..." />
            </div>
          )}
          {activeTab === 'structured' && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">Structured Data (JSON-LD)</h2>
              <p className="text-sm text-neutral-500">Add schema.org structured data in JSON format. This helps search engines understand your content.</p>
              <textarea value={structuredData} onChange={(e) => setStructuredData(e.target.value)} placeholder='{\n  "@context": "https://schema.org",\n  "@type": "Store",\n  "name": "FRIPET Fashion",\n  ...}' rows={12}
                className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors resize-y font-mono text-sm" />
            </div>
          )}
          {activeTab === 'sitemap' && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-semibold text-white">Sitemap & Robots</h2>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-neutral-300">Enable Sitemap</span>
                  <p className="text-xs text-neutral-500 mt-0.5">Allow search engines to discover your pages</p>
                </div>
                <button type="button" onClick={() => setSitemapEnabled(!sitemapEnabled)} className={cn('relative w-11 h-6 rounded-full transition-colors', sitemapEnabled ? 'bg-gold-500' : 'bg-neutral-700')}>
                  <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform', sitemapEnabled && 'translate-x-5')} />
                </button>
              </label>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">robots.txt</label>
                <textarea value={robotsTxt} onChange={(e) => setRobotsTxt(e.target.value)} rows={6}
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 transition-colors resize-y font-mono text-sm" />
              </div>
            </div>
          )}
        </AdminCard>

        <div className="mt-8">
          <Button variant="gold" size="lg" onClick={handleSave} disabled={isSaving} leftIcon={isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}>
            {isSaving ? 'Saving...' : 'Save All Changes'}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}

function DarkField({ label, value, onChange, placeholder, helperText }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; helperText?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-400 mb-2">{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
      {helperText && <p className="text-xs text-neutral-500 mt-1">{helperText}</p>}
    </div>
  );
}

function DarkTextarea({ label, value, onChange, placeholder, helperText }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; helperText?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-400 mb-2">{label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3}
        className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors resize-none" />
      {helperText && <p className="text-xs text-neutral-500 mt-1">{helperText}</p>}
    </div>
  );
}
