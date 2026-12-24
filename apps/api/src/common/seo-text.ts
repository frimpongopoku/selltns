import { BadRequestException } from '@nestjs/common';

// Limits for "Search & sharing" text (shop and product). Google shows about
// 60 characters of a title and 160 of a description; a little slack above
// that, a hard stop well before anything silly.
export const SEO_TITLE_MAX = 80;
export const SEO_DESCRIPTION_MAX = 300;

/** Trimmed text, `undefined` when not sent, or a 400 when too long. */
export function seoText(
  value: unknown,
  max: number,
  what: 'title' | 'description',
): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') {
    throw new BadRequestException(`The sharing ${what} must be text.`);
  }
  const text = value.trim();
  if (text.length > max) {
    throw new BadRequestException(
      `Keep the sharing ${what} under ${max} characters.`,
    );
  }
  return text;
}
