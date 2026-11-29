export const ALLOWED_UPLOAD_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

export type AllowedUploadMimeType = (typeof ALLOWED_UPLOAD_MIME_TYPES)[number];

export const UPLOAD_PURPOSE_MAP = {
  'country-cover': 'studysphere/countries/covers',
  'country-gallery': 'studysphere/countries/gallery',
  'university-logo': 'studysphere/universities/logos',
  'university-cover': 'studysphere/universities/covers',
  'university-gallery': 'studysphere/universities/gallery',
  'blog-featured': 'studysphere/blogs',
  'event-banner': 'studysphere/events',
  'success-story': 'studysphere/success-stories',
  'gallery-item': 'studysphere/gallery',
  'sister-concern': 'studysphere/sister-concerns',
  'cms-hero': 'studysphere/cms/hero',
  'cms-about': 'studysphere/cms/about',
  'cms-team': 'studysphere/cms/team',
  'cms-chairman': 'studysphere/cms/chairman',
} as const;

export type UploadPurpose = keyof typeof UPLOAD_PURPOSE_MAP;
