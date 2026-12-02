import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  Save,
  X,
  Upload,
  Star,
  Award,
  Trash2,
  ImagePlus,
  GripVertical,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Video,
  Search,
  Eye,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminDesign, useAdminDesigns, emptyDesignForm, type DesignFormData } from '../../hooks/useAdminDesigns';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading } from '../../components/admin';
import { Button, Input, Textarea } from '../../components/ui';
import { cn, slugify, formatCurrency } from '../../lib/utils';
import { uploadImages, type StorageBucket } from '../../lib/storage';
import { validateImageFiles } from '../../lib/uploadValidation';

const sizeOptions = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom'];

export function DesignFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const isEditMode = Boolean(id);

  const { design, isLoading: designLoading } = useAdminDesign(id);
  const { collections, createDesign, updateDesign } = useAdminDesigns();

  const [form, setForm] = useState<DesignFormData>(emptyDesignForm);
  const [videoUrl, setVideoUrl] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [fabricInput, setFabricInput] = useState('');
  const [colorInput, setColorInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingFilesRef = useRef<File[]>([]);

  useEffect(() => {
    if (isEditMode && design) {
      setForm({
        name: design.name || '',
        description: design.description || '',
        collection_id: design.collection_id,
        price: design.price || 0,
        compare_at_price: design.compare_at_price,
        images: design.images || [],
        primary_image: design.primary_image,
        fabric_options: design.fabric_options || [],
        color_options: design.color_options || [],
        available_sizes: design.available_sizes || [],
        tailoring_duration_days: design.tailoring_duration_days || 14,
        care_instructions: design.care_instructions || '',
        featured: design.featured || false,
        active: design.active ?? true,
        occasion: design.occasion || '',
        designer_notes: design.designer_notes || '',
        status: design.status || 'draft',
        hall_of_masterpieces: design.hall_of_masterpieces || false,
      });
      setVideoUrl((design as Record<string, unknown>).video_url as string || '');
      setSeoTitle((design as Record<string, unknown>).seo_title as string || '');
      setSeoDescription((design as Record<string, unknown>).seo_description as string || '');
    }
  }, [isEditMode, design]);

  const update = (updates: Partial<DesignFormData>) => setForm((prev) => ({ ...prev, ...updates }));

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;
  if (isEditMode && designLoading) return <AdminLoading />;
  if (isEditMode && !design) {
    return (
      <AdminLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-neutral-600" />
            <h1 className="text-xl font-display font-semibold text-white mb-2">Design Not Found</h1>
            <Link to="/admin/designs" className="text-gold-500 hover:underline">Back to Designs</Link>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = 'Title is required';
    if (!form.price || form.price <= 0) errors.price = 'Price must be greater than 0';
    if (form.images.length === 0) errors.images = 'At least one image is required';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    setSaveError(null);
    if (!validate()) return;

    setIsSaving(true);
    try {
      let finalImages = [...form.images];

      if (pendingFilesRef.current.length > 0) {
        setIsUploading(true);
        const bucket: StorageBucket = 'design-images';
        const uploaded = await uploadImages(bucket, pendingFilesRef.current);
        setIsUploading(false);

        if (uploaded.length !== pendingFilesRef.current.length) {
          setSaveError('Some images failed to upload. Please try again.');
          setIsSaving(false);
          return;
        }

        const previewCount = pendingFilesRef.current.length;
        finalImages = [...form.images.slice(0, form.images.length - previewCount), ...uploaded.map((u) => u.url)];
        pendingFilesRef.current = [];
      }

      const formToSave = {
        ...form,
        images: finalImages,
        primary_image: form.primary_image || (finalImages.length > 0 ? finalImages[0] : null),
        video_url: videoUrl || null,
        seo_title: seoTitle || null,
        seo_description: seoDescription || null,
      };

      if (isEditMode && id) {
        await updateDesign(id, formToSave);
      } else {
        await createDesign(formToSave);
      }
      navigate('/admin/designs');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save design');
    } finally {
      setIsSaving(false);
      setIsUploading(false);
    }
  };

  const processFiles = useCallback(async (files: File[]) => {
    const { valid, errors: validationErrors } = validateImageFiles(files);
    if (validationErrors.length > 0) {
      setSaveError(validationErrors[0]);
    }
    if (valid.length === 0) return;

    pendingFilesRef.current = [...pendingFilesRef.current, ...valid];

    // Simulate progress for UX
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => Math.min(prev + 15, 90));
    }, 100);

    const previews = await Promise.all(
      valid.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          })
      )
    );

    clearInterval(interval);
    setUploadProgress(100);
    setTimeout(() => setUploadProgress(0), 500);

    update({ images: [...form.images, ...previews] });
  }, [form.images]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await processFiles(Array.from(files));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
    if (files.length > 0) await processFiles(files);
  };

  const addImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    update({ images: [...form.images, url] });
    setImageUrlInput('');
  };

  const removeImage = (index: number) => {
    const newImages = form.images.filter((_, i) => i !== index);
    const newPrimary = form.primary_image === form.images[index] ? null : form.primary_image;
    update({ images: newImages, primary_image: newPrimary });
  };

  const setPrimaryImage = (index: number) => {
    update({ primary_image: form.images[index] });
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === form.images.length - 1) return;
    const newImages = [...form.images];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newImages[index], newImages[swapIndex]] = [newImages[swapIndex], newImages[index]];
    update({ images: newImages });
  };

  const addFabric = () => {
    const value = fabricInput.trim();
    if (value && !form.fabric_options.includes(value)) {
      update({ fabric_options: [...form.fabric_options, value] });
    }
    setFabricInput('');
  };

  const removeFabric = (fabric: string) => {
    update({ fabric_options: form.fabric_options.filter((f) => f !== fabric) });
  };

  const addColor = () => {
    const value = colorInput.trim();
    if (value && !form.color_options.includes(value)) {
      update({ color_options: [...form.color_options, value] });
    }
    setColorInput('');
  };

  const removeColor = (color: string) => {
    update({ color_options: form.color_options.filter((c) => c !== color) });
  };

  const toggleSize = (size: string) => {
    if (form.available_sizes.includes(size)) {
      update({ available_sizes: form.available_sizes.filter((s) => s !== size) });
    } else {
      update({ available_sizes: [...form.available_sizes, size] });
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-5xl mx-auto">
        <AdminPageHeader
          title={isEditMode ? 'Edit Design' : 'Upload New Design'}
          subtitle={isEditMode ? form.name : 'Add a new fashion design to your catalog'}
          breadcrumbs={[
            { label: 'Dashboard', path: '/admin' },
            { label: 'Designs', path: '/admin/designs' },
            { label: isEditMode ? 'Edit' : 'New' },
          ]}
          actions={
            <div className="flex items-center gap-3">
              <Link to="/admin/designs">
                <Button variant="ghost" size="sm" disabled={isSaving} className="text-neutral-400 hover:text-white">
                  Cancel
                </Button>
              </Link>
              <Button
                variant="gold"
                size="sm"
                onClick={handleSave}
                disabled={isSaving}
                leftIcon={isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              >
                {isSaving ? 'Saving...' : isEditMode ? 'Save Changes' : 'Publish Design'}
              </Button>
            </div>
          }
        />

        {saveError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{saveError}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Drag-and-drop uploader */}
            <AdminCard className="p-6">
              <h2 className="font-display text-lg font-semibold text-white mb-1">Design Images</h2>
              <p className="text-sm text-neutral-500 mb-5">Drag and drop images, or click to browse. The cover image is shown as the main thumbnail.</p>

              {/* Drop zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300',
                  isDragging
                    ? 'border-gold-500 bg-gold-500/5'
                    : 'border-neutral-700 hover:border-neutral-600 hover:bg-neutral-800/30',
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all', isDragging ? 'bg-gold-500/20 text-gold-400' : 'bg-neutral-800 text-neutral-500')}>
                  <Upload className="w-6 h-6" strokeWidth={1.5} />
                </div>
                <p className="text-sm font-medium text-neutral-200 mb-1">
                  {isDragging ? 'Drop images here' : 'Drag and drop images here'}
                </p>
                <p className="text-xs text-neutral-500">or click to browse — PNG, JPG up to 5MB each</p>
              </div>

              {/* Upload progress */}
              {isUploading && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-neutral-400">Uploading...</span>
                    <span className="text-xs text-gold-500">{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-gold rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              {/* URL input */}
              <div className="flex gap-2 mt-4">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addImageUrl(); } }}
                  placeholder="Or paste an image URL..."
                  className="flex-1 px-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors"
                />
                <Button variant="secondary" size="sm" onClick={addImageUrl} disabled={!imageUrlInput.trim()}>
                  Add URL
                </Button>
              </div>

              {/* Image previews with reorder */}
              {form.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
                  {form.images.map((image, index) => (
                    <div
                      key={index}
                      className={cn(
                        'relative group rounded-xl overflow-hidden border-2 transition-all aspect-[3/4] bg-neutral-800',
                        form.primary_image === image ? 'border-gold-500' : 'border-transparent',
                      )}
                    >
                      <img src={image} alt={`Design ${index + 1}`} className="w-full h-full object-cover" />

                      {/* Cover badge */}
                      {form.primary_image === image && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-gold-500 text-white text-xs font-medium rounded-full">
                          Cover
                        </span>
                      )}

                      {/* Hover actions */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                        {form.primary_image !== image && (
                          <button onClick={() => setPrimaryImage(index)} className="p-2 bg-white/10 rounded-lg hover:bg-gold-500/30 text-white transition-all" title="Set as cover">
                            <Star className="w-4 h-4" />
                          </button>
                        )}
                        <div className="flex items-center gap-1">
                          <button onClick={() => moveImage(index, 'up')} disabled={index === 0} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed" title="Move up">
                            <ChevronUp className="w-4 h-4" />
                          </button>
                          <button onClick={() => moveImage(index, 'down')} disabled={index === form.images.length - 1} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed" title="Move down">
                            <ChevronDown className="w-4 h-4" />
                          </button>
                          <button onClick={() => removeImage(index)} className="p-2 bg-red-500/20 rounded-lg hover:bg-red-500/30 text-red-400 transition-all" title="Remove">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {validationErrors.images && (
                <p className="text-sm text-red-400 mt-2">{validationErrors.images}</p>
              )}
            </AdminCard>

            {/* Design Details */}
            <AdminCard className="p-6">
              <h2 className="font-display text-lg font-semibold text-white mb-5">Design Details</h2>
              <div className="space-y-5">
                <DarkInput label="Title" value={form.name} onChange={(e) => update({ name: e.target.value })} error={validationErrors.name} placeholder="e.g. Royal Blue Agbada" required />
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Slug</label>
                  <div className="px-4 py-3 bg-neutral-800/30 border border-neutral-700/50 rounded-xl text-sm text-neutral-500">
                    {form.name ? slugify(form.name) : 'auto-generated-from-title'}
                  </div>
                </div>
                <DarkTextarea label="Description" value={form.description} onChange={(e) => update({ description: e.target.value })} placeholder="Describe the design, its inspiration, and what makes it special..." rows={5} />
                <DarkInput label="Occasion" value={form.occasion} onChange={(e) => update({ occasion: e.target.value })} placeholder="e.g. Wedding, Corporate, Casual, State Dinner" helperText="The event or setting this design is best suited for" />
                <DarkInput label="Video URL" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="e.g. https://youtube.com/watch?v=..." leftIcon={<Video className="w-4 h-4" />} helperText="Optional video showcase for this design" />
              </div>
            </AdminCard>

            {/* Pricing & Collection */}
            <AdminCard className="p-6">
              <h2 className="font-display text-lg font-semibold text-white mb-5">Pricing & Collection</h2>
              <div className="grid sm:grid-cols-2 gap-5">
                <DarkInput label="Price (NGN)" type="number" value={form.price || ''} onChange={(e) => update({ price: parseFloat(e.target.value) || 0 })} error={validationErrors.price} placeholder="0" required />
                <DarkInput label="Compare-at Price (NGN)" type="number" value={form.compare_at_price || ''} onChange={(e) => update({ compare_at_price: e.target.value ? parseFloat(e.target.value) : null })} placeholder="Optional" helperText="Original price for showing discounts" />
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Collection</label>
                  <select
                    value={form.collection_id || ''}
                    onChange={(e) => update({ collection_id: e.target.value || null })}
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 transition-colors"
                  >
                    <option value="">Uncategorized</option>
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <DarkInput label="Tailoring Duration (days)" type="number" value={form.tailoring_duration_days} onChange={(e) => update({ tailoring_duration_days: parseInt(e.target.value) || 14 })} helperText="How long it takes to craft this design" />
              </div>
            </AdminCard>

            {/* Fabric & Color Options */}
            <AdminCard className="p-6">
              <h2 className="font-display text-lg font-semibold text-white mb-5">Fabric & Color Options</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Fabric Options</label>
                  <div className="flex gap-2 mb-2">
                    <input type="text" value={fabricInput} onChange={(e) => setFabricInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFabric(); } }} placeholder="Add a fabric and press Enter" className="flex-1 px-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
                    <Button variant="secondary" size="sm" onClick={addFabric}>Add</Button>
                  </div>
                  {form.fabric_options.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {form.fabric_options.map((fabric) => (
                        <span key={fabric} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800/60 text-neutral-300 rounded-full text-sm">
                          {fabric}
                          <button onClick={() => removeFabric(fabric)} className="text-neutral-500 hover:text-red-400 transition-colors"><X className="w-3.5 h-3.5" /></button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Color Options</label>
                  <div className="flex gap-2 mb-2">
                    <input type="text" value={colorInput} onChange={(e) => setColorInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addColor(); } }} placeholder="Add a color and press Enter" className="flex-1 px-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
                    <Button variant="secondary" size="sm" onClick={addColor}>Add</Button>
                  </div>
                  {form.color_options.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {form.color_options.map((color) => (
                        <span key={color} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800/60 text-neutral-300 rounded-full text-sm">
                          {color}
                          <button onClick={() => removeColor(color)} className="text-neutral-500 hover:text-red-400 transition-colors"><X className="w-3.5 h-3.5" /></button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Available Sizes</label>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((size) => (
                      <button key={size} onClick={() => toggleSize(size)} className={cn('px-4 py-2 rounded-xl text-sm font-medium transition-all', form.available_sizes.includes(size) ? 'bg-gold-500 text-white' : 'bg-neutral-800/50 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200')}>
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </AdminCard>

            {/* Designer Notes */}
            <AdminCard className="p-6">
              <h2 className="font-display text-lg font-semibold text-white mb-1">Designer Notes</h2>
              <p className="text-sm text-neutral-500 mb-5">Internal notes about this design (not shown to customers)</p>
              <div className="space-y-5">
                <DarkTextarea value={form.designer_notes} onChange={(e) => update({ designer_notes: e.target.value })} placeholder="Notes about construction, materials, client requests, or design decisions..." rows={4} />
                <DarkTextarea label="Care Instructions" value={form.care_instructions} onChange={(e) => update({ care_instructions: e.target.value })} placeholder="How customers should care for this garment..." rows={3} />
              </div>
            </AdminCard>

            {/* SEO */}
            <AdminCard className="p-6">
              <h2 className="font-display text-lg font-semibold text-white mb-1">SEO Settings</h2>
              <p className="text-sm text-neutral-500 mb-5">Optimize this design for search engines</p>
              <div className="space-y-5">
                <DarkInput label="SEO Title" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="Custom title for search engines" helperText={`${seoTitle.length}/60 characters`} />
                <DarkTextarea label="SEO Description" value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder="Meta description for search engine results..." rows={3} helperText={`${seoDescription.length}/160 characters`} />
              </div>
            </AdminCard>
          </div>

          {/* Right column - sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 space-y-6">
              {/* Status & visibility */}
              <AdminCard className="p-6">
                <h2 className="font-display text-lg font-semibold text-white mb-5">Status & Visibility</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-400 mb-2">Status</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['draft', 'published', 'hidden'] as const).map((status) => (
                        <button key={status} onClick={() => update({ status })} className={cn('px-3 py-2.5 rounded-xl text-sm font-medium capitalize transition-all', form.status === status ? 'bg-gold-500 text-white' : 'bg-neutral-800/50 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200')}>
                          {status}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-neutral-500 mt-2">
                      {form.status === 'published' && 'Visible on the public website'}
                      {form.status === 'draft' && 'Only visible in the admin area'}
                      {form.status === 'hidden' && 'Hidden from the public website'}
                    </p>
                  </div>
                  <ToggleRow icon={Star} label="Featured on Homepage" description="Show in the featured grid" checked={form.featured} onChange={(v) => update({ featured: v })} />
                  <ToggleRow icon={Award} label="Hall of Masterpieces" description="Showcase in the Hall section" checked={form.hall_of_masterpieces} onChange={(v) => update({ hall_of_masterpieces: v })} />
                </div>
              </AdminCard>

              {/* Preview */}
              <AdminCard className="overflow-hidden">
                <div className="p-4 border-b border-neutral-800/60">
                  <h2 className="font-display text-sm font-semibold text-white">Live Preview</h2>
                </div>
                <div className="aspect-[3/4] bg-neutral-800 overflow-hidden">
                  {form.images.length > 0 ? (
                    <img src={form.primary_image || form.images[0]} alt={form.name || 'Design preview'} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImagePlus className="w-12 h-12 text-neutral-700" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-display font-semibold text-white truncate">{form.name || 'Untitled Design'}</p>
                  {form.occasion && <p className="text-xs text-neutral-500 mt-0.5">{form.occasion}</p>}
                  <p className="text-sm font-semibold text-gold-500 mt-1">{form.price ? formatCurrency(form.price) : '—'}</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <StatusPill status={form.status} />
                    {form.featured && <span className="p-1 rounded bg-gold-500/20 text-gold-400"><Star className="w-3 h-3" /></span>}
                    {form.hall_of_masterpieces && <span className="p-1 rounded bg-gold-500/20 text-gold-400"><Award className="w-3 h-3" /></span>}
                  </div>
                </div>
              </AdminCard>

              <Button variant="gold" size="lg" className="w-full" onClick={handleSave} disabled={isSaving} leftIcon={isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}>
                {isSaving ? 'Saving...' : isEditMode ? 'Save Changes' : 'Publish Design'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function DarkInput({ label, error, helperText, leftIcon, required, ...props }: {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  required?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-neutral-400 mb-2">{label}{required && <span className="text-gold-500 ml-1">*</span>}</label>}
      <div className="relative">
        {leftIcon && <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500">{leftIcon}</div>}
        <input className={cn('w-full px-4 py-3 bg-neutral-800/50 border rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors', error ? 'border-red-500/50' : 'border-neutral-700/50', leftIcon && 'pl-11')} {...props} />
      </div>
      {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
      {helperText && !error && <p className="mt-1 text-xs text-neutral-500">{helperText}</p>}
    </div>
  );
}

function DarkTextarea({ label, error, helperText, ...props }: {
  label?: string;
  error?: string;
  helperText?: string;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-neutral-400 mb-2">{label}</label>}
      <textarea className={cn('w-full px-4 py-3 bg-neutral-800/50 border rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors resize-none', error ? 'border-red-500/50' : 'border-neutral-700/50')} {...props} />
      {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
      {helperText && !error && <p className="mt-1 text-xs text-neutral-500">{helperText}</p>}
    </div>
  );
}

function ToggleRow({ icon: Icon, label, description, checked, onChange }: {
  icon: React.ElementType;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer group">
      <div>
        <span className="text-sm font-medium text-neutral-300 flex items-center gap-1.5">
          <Icon className="w-4 h-4 text-gold-500" />
          {label}
        </span>
        <p className="text-xs text-neutral-500 mt-0.5">{description}</p>
      </div>
      <button type="button" onClick={() => onChange(!checked)} className={cn('relative w-11 h-6 rounded-full transition-colors flex-shrink-0', checked ? 'bg-gold-500' : 'bg-neutral-700')}>
        <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform', checked && 'translate-x-5')} />
      </button>
    </label>
  );
}

function StatusPill({ status }: { status: string }) {
  const config: Record<string, string> = {
    published: 'bg-emerald-500/10 text-emerald-400',
    draft: 'bg-amber-500/10 text-amber-400',
    hidden: 'bg-neutral-500/10 text-neutral-400',
  };
  return <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize', config[status] || config.draft)}>{status}</span>;
}
