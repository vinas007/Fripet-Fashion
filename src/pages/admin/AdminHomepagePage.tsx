import React, { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Globe,
  Save,
  Loader2,
  Upload,
  X,
  Star,
  Award,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Facebook,
  Instagram,
  Twitter,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHomepageSettings, useUpdateHomepageSettings } from '../../hooks/useHomepageSettings';
import { useAdminDesigns } from '../../hooks/useAdminDesigns';
import { useCollections } from '../../hooks/useData';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading } from '../../components/admin';
import { Button } from '../../components/ui';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import { uploadImage, type StorageBucket } from '../../lib/storage';

export function AdminHomepagePage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { settings, isLoading: settingsLoading } = useHomepageSettings();
  const { updateSettings, isSaving } = useUpdateHomepageSettings();
  const { designs } = useAdminDesigns();
  const { collections } = useCollections();

  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroImage, setHeroImage] = useState('');
  const [featuredCollectionId, setFeaturedCollectionId] = useState<string | null>(null);
  const [featuredMasterpieceId, setFeaturedMasterpieceId] = useState<string | null>(null);
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactAddress, setContactAddress] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [socialFacebook, setSocialFacebook] = useState('');
  const [socialInstagram, setSocialInstagram] = useState('');
  const [socialTwitter, setSocialTwitter] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (settings) {
      setHeroTitle(settings.hero_title || '');
      setHeroSubtitle(settings.hero_subtitle || '');
      setHeroImage(settings.hero_image || '');
      setFeaturedCollectionId(settings.featured_collection_id);
      setFeaturedMasterpieceId(settings.featured_masterpiece_id);
      setContactPhone(settings.contact_phone || '');
      setContactEmail(settings.contact_email || '');
      setContactAddress(settings.contact_address || '');
      setBusinessHours(settings.business_hours || '');
      setWhatsappNumber(settings.whatsapp_number || '');
      setSocialFacebook(settings.social_facebook || '');
      setSocialInstagram(settings.social_instagram || '');
      setSocialTwitter(settings.social_twitter || '');
    }
  }, [settings]);

  if (authLoading || settingsLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setSaveError('Image must be under 5MB'); return; }
    setIsUploading(true);
    try {
      const result = await uploadImage('hero-images' as StorageBucket, file);
      if (result) setHeroImage(result.url);
    } catch { setSaveError('Failed to upload image'); }
    finally { setIsUploading(false); }
  };

  const handleSave = async () => {
    setSaveError(null);
    setSaveSuccess(false);
    try {
      await updateSettings({
        hero_title: heroTitle,
        hero_subtitle: heroSubtitle,
        hero_image: heroImage || null,
        featured_collection_id: featuredCollectionId,
        featured_masterpiece_id: featuredMasterpieceId,
        contact_phone: contactPhone,
        contact_email: contactEmail,
        contact_address: contactAddress,
        business_hours: businessHours,
        whatsapp_number: whatsappNumber || null,
        social_facebook: socialFacebook || null,
        social_instagram: socialInstagram || null,
        social_twitter: socialTwitter || null,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save settings');
    }
  };

  const featuredDesigns = designs.filter((d) => d.featured);
  const masterpieceDesigns = designs.filter((d) => d.hall_of_masterpieces);

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-4xl mx-auto">
        <AdminPageHeader
          title="Homepage"
          subtitle="Manage your website's homepage banner and featured content"
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Homepage' }]}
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
            Homepage settings saved successfully.
          </div>
        )}

        <div className="space-y-6">
          {/* Hero Banner */}
          <AdminCard className="p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-1">Hero Banner</h2>
            <p className="text-sm text-neutral-500 mb-5">The main banner visitors see when they land on your website</p>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Hero Title</label>
                <input type="text" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} placeholder="Every Stitch Tells Your Story"
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Hero Subtitle</label>
                <textarea value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} placeholder="Experience bespoke tailoring..." rows={3}
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Hero Background Image</label>
                {heroImage ? (
                  <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-neutral-800">
                    <img src={heroImage} alt="Hero background" className="w-full h-full object-cover" />
                    <button onClick={() => setHeroImage('')} className="absolute top-3 right-3 p-2 bg-black/60 rounded-lg text-white hover:bg-red-500/30 transition-all">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => fileInputRef.current?.click()} disabled={isUploading}
                    className="w-full aspect-[16/9] border-2 border-dashed border-neutral-700 rounded-xl flex flex-col items-center justify-center gap-2 text-neutral-500 hover:border-neutral-600 hover:bg-neutral-800/30 transition-all">
                    {isUploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
                    <span className="text-sm">{isUploading ? 'Uploading...' : 'Upload hero background image'}</span>
                  </button>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </div>
            </div>
          </AdminCard>

          {/* Featured Content */}
          <AdminCard className="p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-1">Featured Content</h2>
            <p className="text-sm text-neutral-500 mb-5">Choose which collection and masterpiece to highlight on the homepage</p>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2 flex items-center gap-2">
                  <Star className="w-4 h-4 text-gold-500" /> Featured Collection
                </label>
                <select value={featuredCollectionId || ''} onChange={(e) => setFeaturedCollectionId(e.target.value || null)}
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 transition-colors">
                  <option value="">No featured collection</option>
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2 flex items-center gap-2">
                  <Award className="w-4 h-4 text-gold-500" /> Featured Masterpiece
                </label>
                <select value={featuredMasterpieceId || ''} onChange={(e) => setFeaturedMasterpieceId(e.target.value || null)}
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 transition-colors">
                  <option value="">No featured masterpiece</option>
                  {masterpieceDesigns.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                {masterpieceDesigns.length === 0 && (
                  <p className="text-xs text-neutral-500 mt-2">No masterpieces available. Mark designs as "Hall of Masterpieces" in the design editor.</p>
                )}
              </div>
            </div>
          </AdminCard>

          {/* Contact Information */}
          <AdminCard className="p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-1">Contact Information</h2>
            <p className="text-sm text-neutral-500 mb-5">Business contact details shown across the website</p>
            <div className="grid sm:grid-cols-2 gap-5">
              <SettingsInput icon={Phone} label="Phone Number" value={contactPhone} onChange={setContactPhone} placeholder="+234 706 183 3725" />
              <SettingsInput icon={Mail} label="Email Address" value={contactEmail} onChange={setContactEmail} placeholder="Info@FRIPETFashion.com.ng" />
              <SettingsInput icon={MessageCircle} label="WhatsApp Number" value={whatsappNumber} onChange={setWhatsappNumber} placeholder="+234 706 183 3725" helperText="Used for WhatsApp enquiry buttons" />
              <SettingsInput icon={Clock} label="Business Hours" value={businessHours} onChange={setBusinessHours} placeholder="Mon - Sat: 9:00 AM - 7:00 PM" />
              <div className="sm:col-span-2">
                <SettingsInput icon={MapPin} label="Business Address" value={contactAddress} onChange={setContactAddress} placeholder="12 Adeola Odeku Street, Victoria Island, Lagos" />
              </div>
            </div>
          </AdminCard>

          {/* Social Media Links */}
          <AdminCard className="p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-1">Social Media Links</h2>
            <p className="text-sm text-neutral-500 mb-5">Links to your social profiles shown in the footer</p>
            <div className="grid sm:grid-cols-3 gap-5">
              <SettingsInput icon={Facebook} label="Facebook" value={socialFacebook} onChange={setSocialFacebook} placeholder="https://facebook.com/..." />
              <SettingsInput icon={Instagram} label="Instagram" value={socialInstagram} onChange={setSocialInstagram} placeholder="https://instagram.com/..." />
              <SettingsInput icon={Twitter} label="Twitter / X" value={socialTwitter} onChange={setSocialTwitter} placeholder="https://twitter.com/..." />
            </div>
          </AdminCard>

          {/* Featured Designs Summary */}
          <AdminCard className="p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-1">Featured Designs</h2>
            <p className="text-sm text-neutral-500 mb-5">Designs currently marked as featured on the homepage</p>
            {featuredDesigns.length === 0 ? (
              <p className="text-sm text-neutral-500 py-4 text-center">No designs are currently featured.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {featuredDesigns.slice(0, 8).map((d) => (
                  <div key={d.id} className="aspect-[3/4] rounded-xl overflow-hidden bg-neutral-800">
                    {d.primary_image && <img src={d.primary_image} alt={d.name} className="w-full h-full object-cover" />}
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>

        <div className="mt-8">
          <Button variant="gold" size="lg" onClick={handleSave} disabled={isSaving} leftIcon={isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}>
            {isSaving ? 'Saving...' : 'Save All Changes'}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}

function SettingsInput({ icon: Icon, label, value, onChange, placeholder, helperText }: {
  icon: React.ElementType;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  helperText?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-400 mb-2 flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5 text-gold-500" /> {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors"
      />
      {helperText && <p className="mt-1 text-xs text-neutral-500">{helperText}</p>}
    </div>
  );
}
