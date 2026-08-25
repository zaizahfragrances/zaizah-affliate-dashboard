export const STORE_URL = (import.meta.env.VITE_STORE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export function refLink(code: string, path = '') {
  return `${STORE_URL}${path}?ref=${code}`;
}

export function refSlug(code: string) {
  return `${STORE_URL}/ref/${code}`;
}
