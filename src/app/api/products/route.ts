import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Product from '@/backend/models/Product';
import { ALL_PRODUCTS } from '@/shared/data/products';
import { optimizeCloudinaryUrl } from '@/backend/lib/cloudinary';
import { withCircuitBreaker } from '@/backend/lib/circuitBreaker';

function normalizeProduct(prod: any) {
  const p = typeof prod.toObject === 'function' ? prod.toObject() : { ...prod };
  if (p.image) p.image = optimizeCloudinaryUrl(p.image);
  if (p.videoUrl) p.videoUrl = optimizeCloudinaryUrl(p.videoUrl);
  if (Array.isArray(p.images)) {
    p.images = p.images.map((img: any) =>
      img && typeof img === 'object' && img.url
        ? { ...img, url: optimizeCloudinaryUrl(img.url) }
        : img
    );
  }
  if (!p.packs || !Array.isArray(p.packs) || p.packs.length === 0) {
    const price = Number(p.basePrice) || 499;
    const origPrice = Number(p.originalPrice) || Math.round(price * 1.4);
    p.packs = [
      {
        packSize: 1,
        label: 'Single Pack (Standard)',
        price,
        originalPrice: origPrice,
        discount: 'Special Deal',
      },
    ];
  }
  return p;
}

function filterAndSortProducts(list: any[], searchParams: URLSearchParams) {
  const categoriesParam = searchParams.get('categories') || '';
  const selectedCategories = categoriesParam
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);
  const q = (searchParams.get('search') || '').toLowerCase().trim();
  const priceRange = searchParams.get('priceRange') || 'all';
  const minRating = Number(searchParams.get('minRating') || 0);
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sortBy = searchParams.get('sort') || 'featured';

  let filtered = list.filter((prod) => {
    const matchesCat =
      selectedCategories.length === 0 || selectedCategories.includes(prod.category);
    const matchesSearch =
      !q ||
      (prod.name || '').toLowerCase().includes(q) ||
      (prod.tagline || '').toLowerCase().includes(q) ||
      (prod.description || '').toLowerCase().includes(q);
    const price = prod.packs?.[0]?.price || prod.basePrice || 0;
    const matchesPrice =
      priceRange === 'all' ||
      (priceRange === 'under500' && price <= 500) ||
      (priceRange === '500to1000' && price > 500 && price <= 1000) ||
      (priceRange === 'above1000' && price > 1000);
    const matchesRating = (prod.rating || 5) >= minRating;
    const matchesStock = !inStockOnly || prod.inStock !== false;

    return matchesCat && matchesSearch && matchesPrice && matchesRating && matchesStock;
  });

  if (sortBy === 'price-asc') {
    filtered = [...filtered].sort(
      (a, b) => (a.packs?.[0]?.price || a.basePrice) - (b.packs?.[0]?.price || b.basePrice)
    );
  } else if (sortBy === 'price-desc') {
    filtered = [...filtered].sort(
      (a, b) => (b.packs?.[0]?.price || b.basePrice) - (a.packs?.[0]?.price || a.basePrice)
    );
  } else if (sortBy === 'rating') {
    filtered = [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sortBy === 'most-viewed') {
    filtered = [...filtered].sort((a, b) => {
      const diff = (b.viewCount || 0) - (a.viewCount || 0);
      if (diff !== 0) return diff;
      return (b.reviewsCount || 0) - (a.reviewsCount || 0);
    });
  }

  return filtered;
}

const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const pageParam = searchParams.get('page');
  const limitParam = searchParams.get('limit');

  try {
    const baseList = await withCircuitBreaker(
      'mongodb',
      async () => {
        await connectToDatabase();
        if (id) {
          const product = await Product.findOne({ id }).lean();
          return product ? [normalizeProduct(product)] : [];
        }
        const dbProducts = await Product.find({}).sort({ sortOrder: 1, createdAt: -1 }).lean();
        return dbProducts && dbProducts.length > 0
          ? dbProducts.map(normalizeProduct)
          : ALL_PRODUCTS.map(normalizeProduct);
      },
      () => {
        if (id) {
          const staticProd = ALL_PRODUCTS.find((p) => p.id === id);
          return staticProd ? [normalizeProduct(staticProd)] : [];
        }
        return ALL_PRODUCTS.map(normalizeProduct);
      }
    );

    if (id) {
      const staticProd = baseList[0] || ALL_PRODUCTS.find((p) => p.id === id);
      return NextResponse.json(
        {
          success: true,
          product: staticProd ? normalizeProduct(staticProd) : null,
        },
        { headers: PUBLIC_CACHE_HEADERS }
      );
    }

    if (pageParam || limitParam) {
      const page = Math.max(1, Number(pageParam) || 1);
      const limit = Math.max(1, Math.min(50, Number(limitParam) || 6));
      const filtered = filterAndSortProducts(baseList, searchParams);
      const total = filtered.length;
      const start = (page - 1) * limit;
      const paged = filtered.slice(start, start + limit);

      return NextResponse.json(
        {
          success: true,
          products: paged,
          total,
          page,
          limit,
          hasMore: start + paged.length < total,
        },
        { headers: PUBLIC_CACHE_HEADERS }
      );
    }

    return NextResponse.json({ success: true, products: baseList }, { headers: PUBLIC_CACHE_HEADERS });
  } catch (error: any) {
    console.error('Products fetch error, falling back to static data:', error);
    const baseList = ALL_PRODUCTS.map(normalizeProduct);

    if (pageParam || limitParam) {
      const page = Math.max(1, Number(pageParam) || 1);
      const limit = Math.max(1, Math.min(50, Number(limitParam) || 6));
      const filtered = filterAndSortProducts(baseList, searchParams);
      const total = filtered.length;
      const start = (page - 1) * limit;
      const paged = filtered.slice(start, start + limit);

      return NextResponse.json(
        {
          success: true,
          products: paged,
          total,
          page,
          limit,
          hasMore: start + paged.length < total,
        },
        { headers: PUBLIC_CACHE_HEADERS }
      );
    }

    return NextResponse.json({ success: true, products: baseList }, { headers: PUBLIC_CACHE_HEADERS });
  }
}
