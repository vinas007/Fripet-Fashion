import { supabase } from './supabase';

export type StorageBucket = 'design-images' | 'hero-images' | 'collection-images' | 'appointment-images';

function generateFilePath(file: File, prefix?: string): string {
  const ext = file.name.split('.').pop() || 'jpg';
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  const base = `${timestamp}-${random}.${ext}`;
  return prefix ? `${prefix}/${base}` : base;
}

export async function uploadImage(
  bucket: StorageBucket,
  file: File,
  prefix?: string
): Promise<{ url: string; path: string } | null> {
  const filePath = generateFilePath(file, prefix);

  const { error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Storage upload error:', error.message);
    return null;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return { url: data.publicUrl, path: filePath };
}

export async function uploadImages(
  bucket: StorageBucket,
  files: File[],
  prefix?: string
): Promise<{ url: string; path: string; originalName: string }[]> {
  const results: { url: string; path: string; originalName: string }[] = [];

  for (const file of files) {
    if (file.size > 5 * 1024 * 1024) {
      console.warn(`Skipping "${file.name}" — larger than 5MB`);
      continue;
    }
    const result = await uploadImage(bucket, file, prefix);
    if (result) {
      results.push({ ...result, originalName: file.name });
    }
  }

  return results;
}

export async function deleteImage(bucket: StorageBucket, path: string): Promise<boolean> {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) {
    console.error('Storage delete error:', error.message);
    return false;
  }
  return true;
}

export function extractStoragePath(url: string): string | null {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/');
    const bucketIndex = segments.findIndex((s) =>
      ['design-images', 'hero-images', 'collection-images'].includes(s)
    );
    if (bucketIndex === -1) return null;
    return segments.slice(bucketIndex + 1).join('/');
  } catch {
    return null;
  }
}
