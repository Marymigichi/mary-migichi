import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Heart, Palette, Truck, MapPin, Star, Quote } from 'lucide-react';
import type { Painting, Profile, Category } from '@/types';
import { useFeaturedPaintings, useCategories, useFeaturedSellers, useSeasonalPaintings } from '@/hooks/useData';
import { PaintingCard, PaintingCardSkeleton } from '@/components/PaintingCard';
import { useRouter, buildPath } from '@/lib/router';
import { formatPrice } from '@/lib/utils';

export function HomePage() {
  const { navigate } = useRouter();
  const { paintings, sellers, loading } = useFeaturedPaintings(8);
  const { categories } = useCategories();
  const { sellers: featuredSellers, paintingCounts } = useFeaturedSellers();
  const { paintings: valentinePaintings } = useSeasonalPaintings('valentine');
  const { paintings: christmasPaintings } = useSeasonalPaintings('christmas');

  // rotating hero gallery
  const heroImages = paintings.slice(0, 5);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    if (heroImages.length === 0) return;
    const timer = setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const seasonalPaintings = [...valentinePaintings, ...christmasPaintings].slice(0, 4);

  return (
    <div className="space-y-20">
      {/* HERO */}
      <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          {/* Left: text */}
          <div className="relative z-10 animate-fadeUp">
            <div className="inline-flex items-center gap-2 rounded-full bg-blush-100 px-4 py-1.5 text-sm font-medium text-blush-600">
              <Sparkles size={14} />
              Art for Every Heart
            </div>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] text-ink-700 sm:text-6xl lg:text-7xl">
              Find the painting
              <br />
              that speaks to
              <br />
              <span className="relative inline-block text-blush-500">
                your heart
                <svg className="absolute -bottom-2 left-0 w-full" height="12" viewBox="0 0 200 12" fill="none">
                  <path d="M2 8 Q50 2 100 6 T198 4" stroke="#4cc0bd" strokeWidth="3" strokeLinecap="round" fill="none" />
                </svg>
              </span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-400">
              Browse thousands of original paintings from talented artists worldwide.
              Home delivery with live tracking, or pickup at partner galleries near you.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button onClick={() => navigate(buildPath('shop'))} className="btn-primary text-base !px-8 !py-3.5">
                Explore Gallery
                <ArrowRight size={18} />
              </button>
              <button onClick={() => navigate(buildPath('signup'))} className="btn-ghost text-base !px-6 !py-3.5">
                Become a Seller
              </button>
            </div>

            {/* trust badges */}
            <div className="mt-10 flex flex-wrap gap-6">
              {[
                { icon: <Palette size={18} />, label: '1,000+ Original Works' },
                { icon: <Truck size={18} />, label: 'Tracked Delivery' },
                { icon: <MapPin size={18} />, label: 'Gallery Pickup' },
              ].map((badge) => (
                <div key={badge.label} className="flex items-center gap-2 text-sm text-ink-500">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-teal-600">
                    {badge.icon}
                  </span>
                  {badge.label}
                </div>
              ))}
            </div>
          </div>

          {/* Right: rotating gallery */}
          <div className="relative h-[420px] sm:h-[520px]">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-[2.5rem] bg-cream-200" />
            ) : (
              <>
                {/* main image */}
                <div className="relative h-full w-full">
                  {heroImages.map((p, i) => (
                    <div
                      key={p.id}
                      className={`absolute inset-0 transition-all duration-1000 ${
                        i === heroIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                      }`}
                    >
                      <img
                        src={p.image_url}
                        alt={p.title}
                        className="h-full w-full rounded-[2.5rem] object-cover shadow-2xl shadow-ink-900/15"
                      />
                      <div className="absolute bottom-0 left-0 right-0 rounded-b-[2.5rem] bg-gradient-to-t from-ink-900/70 to-transparent p-6">
                        <p className="font-display text-lg font-semibold text-white">{p.title}</p>
                        <p className="text-sm text-cream-100">{formatPrice(Number(p.price))}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* floating decorative frames */}
                <div className="absolute -left-6 top-8 animate-floatY">
                  <div className="rounded-2xl border-4 border-blush-300 bg-white p-1.5 shadow-xl">
                    <div className="h-16 w-16 rounded-lg bg-gradient-to-br from-blush-200 to-teal-200" />
                  </div>
                </div>
                <div className="absolute -right-4 bottom-12 animate-floatX">
                  <div className="rounded-2xl border-4 border-teal-300 bg-white p-1.5 shadow-xl">
                    <div className="h-20 w-20 rounded-lg bg-gradient-to-br from-teal-200 to-cream-300" />
                  </div>
                </div>

                {/* dots */}
                <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                  {heroImages.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setHeroIndex(i)}
                      className={`h-2 rounded-full transition-all ${
                        i === heroIndex ? 'w-8 bg-blush-500' : 'w-2 bg-ink-200'
                      }`}
                      aria-label={`Slide ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* animated brush sweep banner */}
        <div className="relative mt-12 overflow-hidden rounded-full bg-gradient-to-r from-blush-400 to-teal-400 py-3">
          <div className="absolute inset-0 flex items-center">
            <div className="h-full w-1/3 animate-brushSweep bg-white/20" />
          </div>
          <div className="relative flex items-center justify-center gap-3 text-center text-sm font-medium text-white">
            <Heart size={16} className="fill-white" />
            <span>"Art for Every Heart" — Free shipping on orders over $200</span>
            <Heart size={16} className="fill-white" />
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="section-title">Browse by Style</h2>
          <p className="mt-3 text-ink-400">Find the perfect piece in your favorite genre</p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((cat, i) => (
            <CategoryCard key={cat.id} category={cat} index={i} />
          ))}
        </div>
      </section>

      {/* FEATURED PAINTINGS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="section-title">Featured Artworks</h2>
            <p className="mt-3 text-ink-400">Hand-picked pieces from our top sellers</p>
          </div>
          <a href={buildPath('shop')} className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-teal-600 hover:text-teal-700">
            View All <ArrowRight size={16} />
          </a>
        </div>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <PaintingCardSkeleton key={i} />)
            : paintings.map((p, i) => (
                <PaintingCard key={p.id} painting={p} seller={sellers[p.seller_id]} index={i} />
              ))}
        </div>
      </section>

      {/* FEATURED ARTISTS */}
      {featuredSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="section-title">Meet the Artists</h2>
            <p className="mt-3 text-ink-400">Talented creators behind the works you love</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredSellers.map((seller, i) => (
              <ArtistCard key={seller.id} seller={seller} count={paintingCounts[seller.id] || 0} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* SEASONAL PROMOTIONS */}
      {seasonalPaintings.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-blush-100 px-4 py-1.5 text-sm font-medium text-blush-600">
              <Sparkles size={14} />
              Seasonal Specials
            </div>
            <h2 className="mt-3 section-title">Art for Every Season</h2>
            <p className="mt-3 text-ink-400">Limited-edition pieces for Valentine's, Christmas, and more</p>
          </div>
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {seasonalPaintings.map((p, i) => (
              <PaintingCard key={p.id} painting={p} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="section-title">How It Works</h2>
          <p className="mt-3 text-ink-400">From gallery to your wall in three simple steps</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: <Palette size={28} />, title: 'Browse & Choose', desc: 'Explore paintings by style, artist, or season. Add your favorites to the cart.' },
            { icon: <Truck size={28} />, title: 'Delivery or Pickup', desc: 'Choose home delivery with live tracking, or pickup at a partner gallery near you.' },
            { icon: <Heart size={28} />, title: 'Enjoy & Share', desc: 'Receive your artwork, leave a review, and share your discovery with friends.' },
          ].map((step, i) => (
            <div key={step.title} className="card p-8 text-center animate-fadeUp" style={{ animationDelay: `${i * 120}ms` }}>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-100 to-teal-100 text-blush-500">
                {step.icon}
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-ink-700">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-400">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="section-title">Loved by Collectors</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { name: 'Sarah M.', text: 'The tracking feature is amazing — I watched my painting travel from the gallery to my doorstep. Beautiful packaging too!', rating: 5 },
            { name: 'David K.', text: 'I found an incredible abstract piece that transformed my living room. The pickup option at a local gallery was so convenient.', rating: 5 },
            { name: 'Amani O.', text: 'As a seller, the dashboard makes it easy to manage my listings and track sales. I have reached buyers I never could have otherwise.', rating: 5 },
          ].map((t, i) => (
            <div key={i} className="card p-6 animate-fadeUp" style={{ animationDelay: `${i * 100}ms` }}>
              <Quote size={28} className="text-blush-200" />
              <p className="mt-3 text-sm leading-relaxed text-ink-500">{t.text}</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 font-semibold text-teal-600">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink-700">{t.name}</p>
                  <div className="flex gap-0.5">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} size={12} className="fill-blush-400 text-blush-400" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blush-400 via-blush-500 to-teal-500 px-8 py-16 text-center sm:px-16">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -right-10 -bottom-10 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
          <h2 className="relative font-display text-4xl font-semibold text-white sm:text-5xl">
            Ready to find your next piece?
          </h2>
          <p className="relative mt-4 max-w-lg mx-auto text-cream-50/90">
            Join thousands of art lovers. Sign up to save favorites, track orders, and support artists worldwide.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <button onClick={() => navigate(buildPath('shop'))} className="rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-blush-500 shadow-lg transition-all hover:scale-105 active:scale-95">
              Start Browsing
            </button>
            <button onClick={() => navigate(buildPath('signup'))} className="rounded-full border-2 border-white/50 px-8 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10 active:scale-95">
              Create Account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function CategoryCard({ category, index }: { category: Category; index: number }) {
  const { navigate } = useRouter();
  return (
    <a
      href={buildPath('shop', { category: category.slug })}
      className="group card relative overflow-hidden p-6 text-center transition-all hover:shadow-lg hover:-translate-y-1 animate-fadeUp"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-100 to-teal-100 text-blush-500 transition-transform group-hover:scale-110 group-hover:rotate-6">
        <Palette size={26} />
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-ink-700">{category.name}</h3>
      <p className="mt-1 text-xs text-ink-400 line-clamp-2">{category.description}</p>
    </a>
  );
}

function ArtistCard({ seller, count, index }: { seller: Profile; count: number; index: number }) {
  return (
    <div className="card p-6 flex items-center gap-4 animate-fadeUp" style={{ animationDelay: `${index * 80}ms` }}>
      {seller.avatar_url ? (
        <img src={seller.avatar_url} alt={seller.full_name} className="h-16 w-16 rounded-2xl object-cover" />
      ) : (
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-xl font-semibold text-teal-600">
          {seller.full_name.charAt(0)}
        </div>
      )}
      <div className="flex-1">
        <h3 className="font-display text-lg font-semibold text-ink-700">{seller.full_name}</h3>
        {seller.location && (
          <p className="flex items-center gap-1 text-xs text-ink-400">
            <MapPin size={12} /> {seller.location}
          </p>
        )}
        <p className="mt-1 text-xs text-ink-400 line-clamp-1">{seller.bio}</p>
        <p className="mt-1 text-xs font-medium text-teal-500">{count} works available</p>
      </div>
    </div>
  );
}
