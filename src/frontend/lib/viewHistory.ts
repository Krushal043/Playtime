import { Product } from '@/shared/types';

const RECENT_VIEWS_KEY = 'raftaar_recent_views_v1';
const SESSION_VIEWS_KEY = 'raftaar_session_views_v1';
const MAX_RECENT_ITEMS = 12;

export interface RecentViewEntry {
  id: string;
  viewedAt: number;
  views: number;
}

/**
 * Records a product view in localStorage, keeping the most recently viewed
 * items first while deduplicating and tracking per-user frequency.
 */
export function recordProductView(productId: string): RecentViewEntry[] {
  if (typeof window === 'undefined' || !productId) return [];

  try {
    const raw = window.localStorage.getItem(RECENT_VIEWS_KEY);
    const parsed: RecentViewEntry[] = raw ? JSON.parse(raw) : [];
    const existing = parsed.find((item) => item.id === productId);
    const nextEntry: RecentViewEntry = {
      id: productId,
      viewedAt: Date.now(),
      views: (existing?.views || 0) + 1,
    };

    const updated = [nextEntry, ...parsed.filter((item) => item.id !== productId)].slice(
      0,
      MAX_RECENT_ITEMS
    );
    window.localStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

/**
 * Returns recently viewed product IDs ordered by recency (newest first),
 * optionally excluding the currently active product.
 */
export function getRecentlyViewedIds(excludeId?: string, limit = 8): string[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(RECENT_VIEWS_KEY);
    const parsed: RecentViewEntry[] = raw ? JSON.parse(raw) : [];
    return parsed
      .filter((item) => item.id && item.id !== excludeId)
      .sort((a, b) => b.viewedAt - a.viewedAt)
      .slice(0, limit)
      .map((item) => item.id);
  } catch {
    return [];
  }
}

/**
 * Prevents inflated server view counts when a user refreshes the same product
 * page multiple times in one browser session.
 */
export function shouldIncrementServerView(productId: string): boolean {
  if (typeof window === 'undefined' || !productId) return false;

  try {
    const raw = window.sessionStorage.getItem(SESSION_VIEWS_KEY);
    const seen: string[] = raw ? JSON.parse(raw) : [];
    if (seen.includes(productId)) return false;

    const updated = [...seen, productId];
    window.sessionStorage.setItem(SESSION_VIEWS_KEY, JSON.stringify(updated));
    return true;
  } catch {
    return true;
  }
}

/**
 * Ranks products by popularity score:
 * Primary: viewCount (real MongoDB views)
 * Secondary: weighted engagement (reviewsCount * 0.4 + rating * 50)
 */
export function rankMostViewedProducts(
  products: Product[],
  excludeId?: string,
  limit = 8
): Product[] {
  return [...products]
    .filter((p) => p.id !== excludeId)
    .sort((a, b) => {
      const scoreA = (a.viewCount || 0) * 1.0 + (a.reviewsCount || 0) * 0.35 + (a.rating || 4.5) * 20;
      const scoreB = (b.viewCount || 0) * 1.0 + (b.reviewsCount || 0) * 0.35 + (b.rating || 4.5) * 20;
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

/**
 * Resolves recently viewed Product objects in exact recency order.
 */
export function resolveRecentlyViewedProducts(
  products: Product[],
  excludeId?: string,
  limit = 8
): Product[] {
  const ids = getRecentlyViewedIds(excludeId, limit);
  if (ids.length === 0) return [];

  const productMap = new Map(products.map((p) => [p.id, p]));
  return ids.map((id) => productMap.get(id)).filter((p): p is Product => Boolean(p));
}
