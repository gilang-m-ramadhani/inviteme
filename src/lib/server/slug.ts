// src/lib/server/slug.ts
// Slug validation and generator conforming to DATABASE.md Section 4.3 and reserved_slugs

export const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'dashboard',
  'editor',
  'login',
  'register',
  'auth',
  'settings',
  'assets',
  'terms',
  'privacy',
  'help',
  'faq',
  'support',
  'contact',
  'new',
  'coins',
  'invitations',
  'webhook',
  'webhooks',
  'cron',
]);

const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
}

export function isValidSlug(slug: string): boolean {
  if (slug.length < 3 || slug.length > 60) return false;
  return SLUG_REGEX.test(slug);
}

export function isSlugReserved(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.toLowerCase().trim());
}
