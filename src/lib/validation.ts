export function sanitizeText(input: string): string {
  if (!input) return '';
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

export function sanitizeEmail(input: string): string {
  if (!input) return '';
  return input.replace(/[^a-zA-Z0-9@._+-]/g, '').trim().toLowerCase();
}

export function sanitizePhone(input: string): string {
  if (!input) return '';
  return input.replace(/[^0-9+\-\s()]/g, '').trim();
}

export function sanitizeSlug(input: string): string {
  if (!input) return '';
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

const MAX_TEXT_LENGTH = 5000;
const MAX_NAME_LENGTH = 200;
const MAX_SUBJECT_LENGTH = 300;

export function truncateInput(input: string, max: number = MAX_TEXT_LENGTH): string {
  if (!input) return '';
  return input.slice(0, max);
}

export function validateFormInput(input: string, type: 'text' | 'name' | 'email' | 'phone' | 'message' | 'subject'): { value: string; error: string | null } {
  if (!input || input.trim().length === 0) {
    return { value: '', error: null };
  }

  switch (type) {
    case 'email':
      return { value: sanitizeEmail(input), error: null };
    case 'phone':
      return { value: sanitizePhone(input), error: null };
    case 'name':
      return { value: truncateInput(sanitizeText(input), MAX_NAME_LENGTH), error: null };
    case 'subject':
      return { value: truncateInput(sanitizeText(input), MAX_SUBJECT_LENGTH), error: null };
    case 'message':
      return { value: truncateInput(sanitizeText(input), MAX_TEXT_LENGTH), error: null };
    default:
      return { value: truncateInput(sanitizeText(input), MAX_TEXT_LENGTH), error: null };
  }
}
