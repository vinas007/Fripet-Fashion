import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Settings as SettingsIcon,
  Save,
  Loader2,
  Upload,
  X,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
  Facebook,
  Instagram,
  Twitter,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHomepageSettings, useUpdateHomepageSettings } from '../../hooks/useHomepageSettings';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading } from '../../components/admin';
import { Button } from '../../components/ui';
import { cn } from '../../lib/utils';
import { uploadImage, type StorageBucket } from '../../lib/storage';

type Tab = 'business' | 'contact' | 'social' | 'hours' | 'seo';

export function AdminSettingsPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { settings, isLoading: settingsLoading } = useHomepageSettings();
  const { updateSettings, isSaving } = useUpdateHomepageSettings();

  const [activeTab, setActiveTab] = useState<Tab>('business');
  const [logoUrl, setLogoUrl] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactAddress, setContactAddress] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [socialFacebook, setSocialFacebook] = useState('');
  const [socialInstagram, setSocialInstagram] = useState('');
  const [socialTwitter, setSocialTwitter] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (settings) {
      setLogoUrl((settings as Record<string, unknown>).logo_url as string || '');
      setContactPhone(settings.contact_phone || '');
      setContactEmail(settings.contact_email || '');
      setContactAddress(settings.contact_address || '');
      setBusinessHours(settings.business_hours || '');
      setSocialFacebook((settings as Record<string, unknown>).social_facebook as string || '');
      setSocialInstagram((settings as Record<string, unknown>).social_instagram as string || '');
      setSocialTwitter((settings as Record<string, unknown>).social_twitter as string || '');
      setSeoTitle((settings as Record<string, unknown>).seo_title as string || '');
      setSeoDescription((settings as Record<string, unknown>).seo_description as string || '');
      setSeoKeywords((settings as Record<string, unknown>).seo_keywords as string || '');
    }
  }, [settings]);

  if (authLoading || settingsLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setSaveError('Logo must be under 2MB'); return; }
    setIsUploading(true);
    try {
      const result = await uploadImage('hero-images' as StorageBucket, file, 'logo');
      if (result) setLogoUrl(result.url);
    } catch { setSaveError('Failed to upload logo'); }
    finally { setIsUploading(false); }
  };

  const handleSave = async () => {
    setSaveError(null);
    setSaveSuccess(false);
    try {
      await updateSettings({
        logo_url: logoUrl || null,
        contact_phone: contactPhone,
        contact_email: contactEmail,
        contact_address: contactAddress,
        business_hours: businessHours,
        social_facebook: socialFacebook || null,
        social_instagram: socialInstagram || null,
        social_twitter: socialTwitter || null,
        seo_title: seoTitle || null,
        seo_description: seoDescription || null,
        seo_keywords: seoKeywords || null,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save settings');
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'business', label: 'Business Info', icon: SettingsIcon },
    { id: 'contact', label: 'Contact Details', icon: Phone },
    { id: 'social', label: 'Social Media', icon: Globe },
    { id: 'hours', label: 'Business Hours', icon: Clock },
    { id: 'seo', label: 'SEO', icon: Globe },
  ];

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-4xl mx-auto">
        <AdminPageHeader
          title="Settings"
          subtitle="Manage your business information and website settings"
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Settings' }]}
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
            Settings saved successfully.
          </div>
        )}

        {/* Tab navigation */}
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
          {activeTab === 'business' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-white mb-1">Business Information</h2>
                <p className="text-sm text-neutral-500 mb-5">Your brand logo and business identity</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Brand Logo</label>
                {logoUrl ? (
                  <div className="relative inline-block">
                    <img src={logoUrl} alt="Logo" className="h-24 rounded-xl bg-neutral-800 p-3" />
                    <button onClick={() => setLogoUrl('')} className="absolute -top-2 -right-2 p-1.5 bg-red-500/20 rounded-lg text-red-400 hover:bg-red-500/30 transition-all">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => fileInputRef.current?.click()} disabled={isUploading}
                    className="w-32 h-24 border-2 border-dashed border-neutral-700 rounded-xl flex flex-col items-center justify-center gap-1 text-neutral-500 hover:border-neutral-600 hover:bg-neutral-800/30 transition-all">
                    {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                    <span className="text-xs">{isUploading ? 'Uploading' : 'Upload'}</span>
                  </button>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-white mb-1">Contact Details</h2>
                <p className="text-sm text-neutral-500 mb-5">How customers can reach FRIPET Fashion</p>
              </div>
              <DarkField icon={Phone} label="Phone Number" value={contactPhone} onChange={setContactPhone} placeholder="+234 706 183 3725" />
              <DarkField icon={Mail} label="Email Address" value={contactEmail} onChange={setContactEmail} placeholder="Info@FRIPETFashion.com.ng" />
              <DarkField icon={MapPin} label="Business Address" value={contactAddress} onChange={setContactAddress} placeholder="12 Adeola Odeku Street, Victoria Island, Lagos" />
            </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-white mb-1">Social Media</h2>
                <p className="text-sm text-neutral-500 mb-5">Links to your social media profiles</p>
              </div>
              <DarkField icon={Facebook} label="Facebook" value={socialFacebook} onChange={setSocialFacebook} placeholder="https://facebook.com/fripetfashion" />
              <DarkField icon={Instagram} label="Instagram" value={socialInstagram} onChange={setSocialInstagram} placeholder="https://instagram.com/fripetfashion" />
              <DarkField icon={Twitter} label="Twitter / X" value={socialTwitter} onChange={setSocialTwitter} placeholder="https://twitter.com/fripetfashion" />
            </div>
          )}

          {activeTab === 'hours' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-white mb-1">Business Hours</h2>
                <p className="text-sm text-neutral-500 mb-5">When your studio is open for appointments</p>
              </div>
              <DarkField icon={Clock} label="Business Hours" value={businessHours} onChange={setBusinessHours} placeholder="Mon - Sat: 9:00 AM - 7:00 PM" />
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-white mb-1">SEO Settings</h2>
                <p className="text-sm text-neutral-500 mb-5">Default search engine optimization for your website</p>
              </div>
              <DarkField label="Default SEO Title" value={seoTitle} onChange={setSeoTitle} placeholder="FRIPET Fashion — Bespoke Tailoring & African Luxury" helperText={`${seoTitle.length}/60 characters`} />
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Default SEO Description</label>
                <textarea value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder="Experience bespoke tailoring and modern African luxury..." rows={3}
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors resize-none" />
                <p className="text-xs text-neutral-500 mt-1">{seoDescription.length}/160 characters</p>
              </div>
              <DarkField label="SEO Keywords" value={seoKeywords} onChange={setSeoKeywords} placeholder="bespoke tailoring, African fashion, luxury agbada, Lagos tailor" helperText="Comma-separated keywords for search engines" />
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

function DarkField({ label, value, onChange, placeholder, helperText, icon: Icon }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  helperText?: string;
  icon?: React.ElementType;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-400 mb-2">{label}</label>
      <div className="relative">
        {Icon && <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500"><Icon className="w-4 h-4" /></div>}
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className={cn('w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors', Icon && 'pl-11')} />
      </div>
      {helperText && <p className="text-xs text-neutral-500 mt-1">{helperText}</p>}
    </div>
  );
}
