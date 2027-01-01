export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (
    import.meta.env.VITE_API_URL &&
    (url.startsWith('/uploads/') || url.startsWith('/images/gallery/') || url.startsWith('/media/'))
  ) {
    return `${API_URL}${encodeURI(url)}`;
  }
  return encodeURI(url);
}
