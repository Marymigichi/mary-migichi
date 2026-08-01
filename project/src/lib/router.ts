import { useState, useEffect, useCallback } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'shop'; category?: string; search?: string }
  | { name: 'painting'; id: string }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'auth'; mode: 'signin' | 'signup' }
  | { name: 'account' }
  | { name: 'orders' }
  | { name: 'track'; id: string }
  | { name: 'seller' }
  | { name: 'favorites' }
  | { name: 'about' };

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const [path, queryString] = hash.split('?');
  const segments = path.split('/').filter(Boolean);
  const params = new URLSearchParams(queryString || '');

  if (segments.length === 0) return { name: 'home' };

  switch (segments[0]) {
    case 'shop':
      return { name: 'shop', category: params.get('category') || undefined, search: params.get('q') || undefined };
    case 'painting':
      return { name: 'painting', id: segments[1] || '' };
    case 'cart':
      return { name: 'cart' };
    case 'checkout':
      return { name: 'checkout' };
    case 'signin':
      return { name: 'auth', mode: 'signin' };
    case 'signup':
      return { name: 'auth', mode: 'signup' };
    case 'account':
      return { name: 'account' };
    case 'orders':
      return { name: 'orders' };
    case 'track':
      return { name: 'track', id: segments[1] || '' };
    case 'seller':
      return { name: 'seller' };
    case 'favorites':
      return { name: 'favorites' };
    case 'about':
      return { name: 'about' };
    default:
      return { name: 'home' };
  }
}

export function useRouter() {
  const [route, setRoute] = useState<Route>(parseHash());

  useEffect(() => {
    const handler = () => {
      setRoute(parseHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  const navigate = useCallback((path: string) => {
    window.location.hash = path;
  }, []);

  return { route, navigate };
}

export function buildPath(path: string, params?: Record<string, string>): string {
  if (!params) return `#/${path}`;
  const qs = new URLSearchParams(params).toString();
  return `#/${path}${qs ? `?${qs}` : ''}`;
}
