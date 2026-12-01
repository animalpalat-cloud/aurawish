/**
 * Helper to generate responsive srcset/sizes attributes for external CDN images (e.g. Unsplash)
 * while preserving all existing Supabase Storage URLs untouched.
 */
export function getResponsiveImageProps(url, sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 800px') {
  if (!url || typeof url !== 'string') return {};

  if (url.includes('images.unsplash.com')) {
    try {
      const parsed = new URL(url);
      if (!parsed.searchParams.has('auto')) parsed.searchParams.set('auto', 'format');
      if (!parsed.searchParams.has('fit')) parsed.searchParams.set('fit', 'crop');
      if (!parsed.searchParams.has('q')) parsed.searchParams.set('q', '80');

      const widths = [400, 800, 1200];
      const srcSet = widths
        .map(w => {
          const u = new URL(parsed.toString());
          u.searchParams.set('w', String(w));
          return `${u.toString()} ${w}w`;
        })
        .join(', ');

      return { srcSet, sizes };
    } catch {
      return {};
    }
  }

  return {};
}
