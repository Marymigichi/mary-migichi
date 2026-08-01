import { useEffect, useState } from 'react';
import { SlidersHorizontal, X, Package, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Painting, Category, Profile } from '@/types';
import { PaintingCard, PaintingCardSkeleton, EmptyState } from '@/components/PaintingCard';
import { useCategories } from '@/hooks/useData';
import { useRouter, buildPath } from '@/lib/router';
import { formatPrice } from '@/lib/utils';

const PAGE_SIZE = 24;

interface ShopPageProps {
  categorySlug?: string;
  searchQuery?: string;
}

export function ShopPage({ categorySlug, searchQuery }: ShopPageProps) {
  const { categories, loading: catsLoading } = useCategories();
  const [paintings, setPaintings] = useState<Painting[]>([]);
  const [sellers, setSellers] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [sortBy, setSortBy] = useState<'newest' | 'price_low' | 'price_high'>('newest');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(categorySlug || null);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const { navigate } = useRouter();

  useEffect(() => {
    setSelectedCategory(categorySlug || null);
  }, [categorySlug]);

  useEffect(() => {
    setPage(0);
  }, [selectedCategory, searchQuery, sortBy, priceRange]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setPaintings([]);

      let query = supabase
        .from('paintings')
        .select('*, category:categories(*)', { count: 'exact' })
        .eq('status', 'active')
        .gte('price', priceRange[0])
        .lte('price', priceRange[1]);

      if (selectedCategory) {
        const cat = categories.find((c) => c.slug === selectedCategory);
        if (cat) query = query.eq('category_id', cat.id);
      }

      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
      }

      if (sortBy === 'newest') query = query.order('created_at', { ascending: false });
      if (sortBy === 'price_low') query = query.order('price', { ascending: true });
      if (sortBy === 'price_high') query = query.order('price', { ascending: false });

      query = query.range(0, PAGE_SIZE - 1);

      const { data, count } = await query;
      const paintingsData = (data as Painting[]) || [];
      setPaintings(paintingsData);
      setTotalCount(count || 0);

      await loadSellers(paintingsData);
      setLoading(false);
    })();
  }, [selectedCategory, searchQuery, sortBy, categories, priceRange]);

  async function loadSellers(paintingsData: Painting[]) {
    const sellerIds = [...new Set(paintingsData.map((p) => p.seller_id))];
    if (sellerIds.length > 0) {
      const { data: sellerData } = await supabase
        .from('profiles')
        .select('*')
        .in('id', sellerIds);
      const sellerMap: Record<string, Profile> = {};
      (sellerData as Profile[])?.forEach((s) => {
        sellerMap[s.id] = s;
      });
      setSellers((prev) => ({ ...prev, ...sellerMap }));
    }
  }

  async function loadMore() {
    if (loadingMore || paintings.length >= totalCount) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    const from = nextPage * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    let query = supabase
      .from('paintings')
      .select('*, category:categories(*)')
      .eq('status', 'active')
      .gte('price', priceRange[0])
      .lte('price', priceRange[1]);

    if (selectedCategory) {
      const cat = categories.find((c) => c.slug === selectedCategory);
      if (cat) query = query.eq('category_id', cat.id);
    }

    if (searchQuery) {
      query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
    }

    if (sortBy === 'newest') query = query.order('created_at', { ascending: false });
    if (sortBy === 'price_low') query = query.order('price', { ascending: true });
    if (sortBy === 'price_high') query = query.order('price', { ascending: false });

    query = query.range(from, to);

    const { data } = await query;
    const newPaintings = (data as Painting[]) || [];
    setPaintings((prev) => [...prev, ...newPaintings]);
    await loadSellers(newPaintings);
    setPage(nextPage);
    setLoadingMore(false);
  }

  const hasMore = paintings.length < totalCount;
  const activeCategory = categories.find((c) => c.slug === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <nav className="flex items-center gap-2 text-xs text-ink-400 mb-3">
          <a href={buildPath('')} className="hover:text-teal-600">Home</a>
          <span>/</span>
          <span className="text-ink-600">Shop</span>
          {activeCategory && (
            <>
              <span>/</span>
              <span className="text-blush-500">{activeCategory.name}</span>
            </>
          )}
        </nav>
        <h1 className="section-title">
          {searchQuery ? `Results for "${searchQuery}"` : activeCategory ? activeCategory.name : 'All Paintings'}
        </h1>
        <p className="mt-2 text-ink-400">
          {activeCategory?.description || 'Discover original artworks from talented artists worldwide.'}
        </p>
      </div>

      <div className="flex gap-8">
        {/* Sidebar filters (desktop) */}
        <aside className="hidden lg:block w-60 shrink-0">
          <FilterPanel
            categories={categories}
            catsLoading={catsLoading}
            selectedCategory={selectedCategory}
            onSelectCategory={(slug) => navigate(slug ? buildPath('shop', { category: slug }) : buildPath('shop'))}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
          />
        </aside>

        {/* Main */}
        <div className="flex-1">
          {/* Toolbar */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(true)}
                className="lg:hidden btn-ghost !py-2 !px-4"
              >
                <SlidersHorizontal size={16} />
                Filters
              </button>
              <p className="text-sm text-ink-400">
                {loading ? 'Loading...' : `${totalCount.toLocaleString()} painting${totalCount !== 1 ? 's' : ''}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-ink-400 hidden sm:block">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-full border border-ink-200 bg-white px-4 py-2 text-sm text-ink-600 focus:outline-none focus:border-teal-400"
              >
                <option value="newest">Newest</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <PaintingCardSkeleton key={i} />
              ))}
            </div>
          ) : paintings.length === 0 ? (
            <EmptyState
              icon={<Package size={32} />}
              title="No paintings found"
              message="Try adjusting your filters or search terms to find more artworks."
              action={
                <button onClick={() => navigate(buildPath('shop'))} className="btn-primary">
                  Clear Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
                {paintings.map((p, i) => (
                  <PaintingCard key={p.id} painting={p} seller={sellers[p.seller_id]} index={i % PAGE_SIZE} />
                ))}
              </div>

              {/* Load more */}
              {hasMore && (
                <div className="mt-10 flex flex-col items-center gap-3">
                  <p className="text-sm text-ink-400">
                    Showing {paintings.length} of {totalCount.toLocaleString()}
                  </p>
                  <button onClick={loadMore} disabled={loadingMore} className="btn-secondary">
                    {loadingMore ? <Loader2 size={18} className="animate-spin" /> : <ChevronRight size={18} />}
                    Load More
                  </button>
                </div>
              )}
              {!hasMore && totalCount > PAGE_SIZE && (
                <p className="mt-10 text-center text-sm text-ink-400">You've reached the end — {totalCount.toLocaleString()} paintings shown.</p>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFilters && (
        <>
          <div className="fixed inset-0 z-[90] bg-ink-900/30 backdrop-blur-sm animate-fadeIn lg:hidden" onClick={() => setShowFilters(false)} />
          <div className="fixed left-0 top-0 z-[100] h-full w-80 max-w-[85vw] bg-cream-50 shadow-2xl animate-slideInRight lg:hidden overflow-y-auto">
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <h2 className="font-display text-lg font-semibold text-ink-700">Filters</h2>
              <button onClick={() => setShowFilters(false)} className="rounded-full p-2 text-ink-400 hover:bg-ink-100">
                <X size={20} />
              </button>
            </div>
            <div className="p-5">
              <FilterPanel
                categories={categories}
                catsLoading={catsLoading}
                selectedCategory={selectedCategory}
                onSelectCategory={(slug) => {
                  navigate(slug ? buildPath('shop', { category: slug }) : buildPath('shop'));
                  setShowFilters(false);
                }}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function FilterPanel({
  categories,
  catsLoading,
  selectedCategory,
  onSelectCategory,
  priceRange,
  setPriceRange,
}: {
  categories: Category[];
  catsLoading: boolean;
  selectedCategory: string | null;
  onSelectCategory: (slug: string | null) => void;
  priceRange: [number, number];
  setPriceRange: (r: [number, number]) => void;
}) {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-ink-600">Categories</h3>
        {catsLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-8 animate-pulse rounded-lg bg-cream-200" />
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            <button
              onClick={() => onSelectCategory(null)}
              className={`block w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                !selectedCategory ? 'bg-teal-100 text-teal-700 font-medium' : 'text-ink-500 hover:bg-cream-100'
              }`}
            >
              All Styles
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.slug)}
                className={`block w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  selectedCategory === cat.slug ? 'bg-teal-100 text-teal-700 font-medium' : 'text-ink-500 hover:bg-cream-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-ink-600">Price Range</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm text-ink-500">
            <span>{formatPrice(priceRange[0])}</span>
            <span>{formatPrice(priceRange[1])}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1000"
            step="50"
            value={priceRange[1]}
            onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
            className="w-full accent-blush-500"
          />
          <div className="flex gap-2">
            {[
              { label: 'Under $250', range: [0, 250] as [number, number] },
              { label: '$250-$400', range: [250, 400] as [number, number] },
              { label: '$400+', range: [400, 1000] as [number, number] },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => setPriceRange(preset.range)}
                className="rounded-full border border-ink-200 px-3 py-1 text-xs text-ink-500 hover:border-teal-400 hover:text-teal-600"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
