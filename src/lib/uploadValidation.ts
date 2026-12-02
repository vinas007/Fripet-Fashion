export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const MAX_FILE_SIZE_LOGO = 2 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const ACCEPTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

export interface FileValidationResult {
  valid: boolean;
  error: string | null;
}

export function validateImageFile(file: File, maxSize: number = MAX_FILE_SIZE): FileValidationResult {
  if (file.size > maxSize) {
    const maxMB = Math.round(maxSize / (1024 * 1024));
    return { valid: false, error: `"${file.name}" is too large. Maximum size is ${maxMB}MB.` };
  }

  if (file.size === 0) {
    return { valid: false, error: `"${file.name}" is empty.` };
  }

  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: `"${file.name}" is not a supported image format. Use JPG, PNG, WebP, or GIF.` };
  }

  const ext = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
  if (!ACCEPTED_IMAGE_EXTENSIONS.includes(ext)) {
    return { valid: false, error: `"${file.name}" has an unsupported file extension.` };
  }

  return { valid: true, error: null };
}

export function validateImageFiles(files: File[], maxSize: number = MAX_FILE_SIZE): { valid: File[]; errors: string[] } {
  const valid: File[] = [];
  const errors: string[] = [];

  for (const file of files) {
    const result = validateImageFile(file, maxSize);
    if (result.valid) {
      valid.push(file);
    } else {
      errors.push(result.error!);
    }
  }

  return { valid, errors };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
