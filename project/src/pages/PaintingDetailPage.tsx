import { useEffect, useState } from 'react';
import { ArrowLeft, ShoppingBag, Heart, Star, Share2, MapPin, Ruler, Palette, Check, Minus, Plus, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Painting, Profile, Review, Category } from '@/types';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useRouter, buildPath } from '@/lib/router';
import { formatPrice, formatDate } from '@/lib/utils';
import { PaintingCard } from '@/components/PaintingCard';

export function PaintingDetailPage({ id }: { id: string }) {
  const [painting, setPainting] = useState<Painting | null>(null);
  const [seller, setSeller] = useState<Profile | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Painting[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [isFav, setIsFav] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { addToCart } = useCart();
  const { user, profile } = useAuth();
  const { notify } = useToast();
  const { navigate } = useRouter();

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from('paintings')
        .select('*, category:categories(*)')
        .eq('id', id)
        .maybeSingle();
      const p = data as Painting | null;
      setPainting(p);
      setCategory(p?.category || null);

      if (p) {
        const { data: sellerData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', p.seller_id)
          .maybeSingle();
        setSeller(sellerData as Profile | null);

        const { data: reviewData } = await supabase
          .from('reviews')
          .select('*, buyer:profiles(*)')
          .eq('painting_id', p.id)
          .order('created_at', { ascending: false });
        setReviews((reviewData as Review[]) || []);

        if (p.category_id) {
          const { data: relatedData } = await supabase
            .from('paintings')
            .select('*, category:categories(*)')
            .eq('category_id', p.category_id)
            .neq('id', p.id)
            .eq('status', 'active')
            .limit(4);
          setRelated((relatedData as Painting[]) || []);
        }

        if (user) {
          const { data: fav } = await supabase
            .from('favorites')
            .select('id')
            .eq('buyer_id', user.id)
            .eq('painting_id', p.id)
            .maybeSingle();
          setIsFav(!!fav);
        }
      }
      setLoading(false);
    })();
  }, [id, user]);

  function handleAddToCart() {
    if (!painting) return;
    if (painting.stock <= 0) {
      notify('Sorry, this painting is out of stock', 'error');
      return;
    }
    for (let i = 0; i < qty; i++) addToCart(painting);
    notify(`${qty} × ${painting.title} added to cart`);
  }

  async function toggleFav() {
    if (!user || !painting) {
      notify('Sign in to save favorites', 'info');
      navigate(buildPath('signin'));
      return;
    }
    if (isFav) {
      await supabase.from('favorites').delete().eq('buyer_id', user.id).eq('painting_id', painting.id);
      setIsFav(false);
      notify('Removed from favorites');
    } else {
      await supabase.from('favorites').insert({ buyer_id: user.id, painting_id: painting.id });
      setIsFav(true);
      notify('Added to favorites');
    }
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: painting?.title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      notify('Link copied to clipboard');
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !painting) return;
    const { data } = await supabase
      .from('reviews')
      .insert({ painting_id: painting.id, buyer_id: user.id, rating: newReview.rating, comment: newReview.comment })
      .select('*, buyer:profiles(*)')
      .single();
    if (data) {
      setReviews((prev) => [data as Review, ...prev]);
      setNewReview({ rating: 5, comment: '' });
      setShowReviewForm(false);
      notify('Review posted!');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse rounded-[2rem] bg-cream-200" />
          <div className="space-y-4">
            <div className="h-10 w-2/3 animate-pulse rounded bg-cream-200" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-cream-200" />
            <div className="h-32 w-full animate-pulse rounded bg-cream-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!painting) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-600">Painting not found</h1>
        <p className="mt-2 text-ink-400">This artwork may have been removed.</p>
        <button onClick={() => navigate(buildPath('shop'))} className="btn-primary mt-6">Back to Shop</button>
      </div>
    );
  }

  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => window.history.back()} className="mb-6 flex items-center gap-2 text-sm text-ink-400 hover:text-teal-600">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image */}
        <div className="relative">
          <div className="relative overflow-hidden rounded-[2rem] shadow-xl shadow-ink-900/10">
            <img src={painting.image_url} alt={painting.title} className="w-full object-cover" />
            {painting.seasonal_tag && (
              <span className="absolute left-4 top-4 chip bg-blush-500 text-white shadow-md capitalize">
                {painting.seasonal_tag} Special
              </span>
            )}
          </div>
        </div>

        {/* Details */}
        <div>
          {category && (
            <a href={buildPath('shop', { category: category.slug })} className="text-sm font-medium uppercase tracking-wider text-teal-500 hover:text-teal-600">
              {category.name}
            </a>
          )}
          <h1 className="mt-2 font-display text-4xl font-semibold text-ink-700">{painting.title}</h1>

          <div className="mt-3 flex items-center gap-4">
            <p className="font-display text-3xl font-semibold text-blush-500">{formatPrice(Number(painting.price))}</p>
            {reviews.length > 0 && (
              <div className="flex items-center gap-1">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} className={i < Math.round(avgRating) ? 'fill-blush-400 text-blush-400' : 'text-ink-200'} />
                  ))}
                </div>
                <span className="text-sm text-ink-400">({reviews.length})</span>
              </div>
            )}
          </div>

          {seller && (
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
              {seller.avatar_url ? (
                <img src={seller.avatar_url} alt={seller.full_name} className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-lg font-semibold text-teal-600">
                  {seller.full_name.charAt(0)}
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-ink-700">{seller.full_name}</p>
                {seller.location && <p className="flex items-center gap-1 text-xs text-ink-400"><MapPin size={11} /> {seller.location}</p>}
                <p className="text-xs text-ink-400 line-clamp-1">{seller.bio}</p>
              </div>
            </div>
          )}

          {painting.description && (
            <p className="mt-5 text-sm leading-relaxed text-ink-500">{painting.description}</p>
          )}

          {/* Specs */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {painting.medium && (
              <Spec icon={<Palette size={16} />} label="Medium" value={painting.medium} />
            )}
            {painting.width_cm && painting.height_cm && (
              <Spec icon={<Ruler size={16} />} label="Dimensions" value={`${painting.width_cm}×${painting.height_cm} cm`} />
            )}
            <Spec icon={<Check size={16} />} label="Availability" value={painting.stock > 0 ? `${painting.stock} in stock` : 'Sold out'} />
          </div>

          {/* Quantity + actions */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center gap-1 rounded-full border border-ink-200 bg-white">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-10 w-10 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100" aria-label="Decrease">
                <Minus size={16} />
              </button>
              <span className="w-8 text-center font-semibold text-ink-700">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(painting.stock, q + 1))} disabled={qty >= painting.stock} className="flex h-10 w-10 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100 disabled:opacity-30" aria-label="Increase">
                <Plus size={16} />
              </button>
            </div>
            <button onClick={handleAddToCart} disabled={painting.stock <= 0} className="btn-primary flex-1">
              <ShoppingBag size={18} /> Add to Cart
            </button>
            <button onClick={toggleFav} className="flex h-12 w-12 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-400 transition-all hover:border-blush-400 hover:text-blush-500" aria-label="Favorite">
              <Heart size={20} className={isFav ? 'fill-blush-500 text-blush-500' : ''} />
            </button>
            <button onClick={handleShare} className="flex h-12 w-12 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-400 transition-all hover:border-teal-400 hover:text-teal-600" aria-label="Share">
              <Share2 size={20} />
            </button>
          </div>

          {/* Delivery info */}
          <div className="mt-6 rounded-2xl bg-teal-50 p-4">
            <p className="flex items-center gap-2 text-sm font-medium text-teal-700">
              <MapPin size={16} /> Delivery & Pickup Options
            </p>
            <p className="mt-1 text-xs text-teal-600">
              Choose home delivery with live tracking, or pickup at a partner gallery. Options shown at checkout.
            </p>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title text-2xl">Reviews ({reviews.length})</h2>
          {user && profile?.role === 'buyer' && (
            <button onClick={() => setShowReviewForm((v) => !v)} className="btn-ghost">
              <MessageCircle size={16} /> Write a Review
            </button>
          )}
        </div>

        {showReviewForm && (
          <form onSubmit={submitReview} className="mb-6 card p-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-ink-600">Rating</label>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button key={r} type="button" onClick={() => setNewReview((s) => ({ ...s, rating: r }))}>
                    <Star size={24} className={r <= newReview.rating ? 'fill-blush-400 text-blush-400' : 'text-ink-200'} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-ink-600">Comment</label>
              <textarea
                value={newReview.comment}
                onChange={(e) => setNewReview((s) => ({ ...s, comment: e.target.value }))}
                rows={3}
                className="input-field mt-1"
                placeholder="Share your thoughts about this artwork..."
              />
            </div>
            <button type="submit" className="btn-primary">Post Review</button>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-ink-400">No reviews yet. Be the first to share your thoughts!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r.id} className="card p-5">
                <div className="flex items-center gap-3">
                  {r.buyer?.avatar_url ? (
                    <img src={r.buyer.avatar_url} alt={r.buyer.full_name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-100 text-sm font-semibold text-ink-500">
                      {r.buyer?.full_name?.charAt(0) || 'A'}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-ink-700">{r.buyer?.full_name || 'Anonymous'}</p>
                    <p className="text-xs text-ink-400">{formatDate(r.created_at)}</p>
                  </div>
                  <div className="ml-auto flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={14} className={i < r.rating ? 'fill-blush-400 text-blush-400' : 'text-ink-200'} />
                    ))}
                  </div>
                </div>
                {r.comment && <p className="mt-3 text-sm text-ink-500">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title text-2xl mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p, i) => (
              <PaintingCard key={p.id} painting={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Spec({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-cream-100 p-3">
      <div className="flex items-center gap-1.5 text-ink-400">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-1 text-sm font-semibold text-ink-700">{value}</p>
    </div>
  );
}
