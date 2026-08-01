import { Heart, ShoppingBag, Star, MapPin } from 'lucide-react';
import { useState } from 'react';
import type { Painting, Profile } from '@/types';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useRouter, buildPath } from '@/lib/router';
import { supabase } from '@/lib/supabase';

interface PaintingCardProps {
  painting: Painting;
  seller?: Profile | null;
  index?: number;
}

export function PaintingCard({ painting, seller, index = 0 }: PaintingCardProps) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { notify } = useToast();
  const { navigate } = useRouter();
  const [fav, setFav] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  async function toggleFav(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      notify('Sign in to save favorites', 'info');
      navigate(buildPath('signin'));
      return;
    }
    setFavLoading(true);
    if (fav) {
      await supabase
        .from('favorites')
        .delete()
        .eq('buyer_id', user.id)
        .eq('painting_id', painting.id);
      setFav(false);
    } else {
      await supabase
        .from('favorites')
        .insert({ buyer_id: user.id, painting_id: painting.id });
      setFav(true);
    }
    setFavLoading(false);
  }

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (painting.stock <= 0) {
      notify('Sorry, this painting is out of stock', 'error');
      return;
    }
    addToCart(painting);
    notify(`${painting.title} added to cart`);
  }

  return (
    <a
      href={buildPath('painting', { id: painting.id })}
      className="group card overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-ink-900/10 hover:-translate-y-1 animate-fadeUp"
      style={{ animationDelay: `${Math.min(index * 60, 600)}ms` }}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-cream-100">
        <img
          src={painting.image_url}
          alt={painting.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/40 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

        {/* favorite button */}
        <button
          onClick={toggleFav}
          disabled={favLoading}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm shadow-sm transition-all hover:scale-110 hover:bg-white"
          aria-label="Add to favorites"
        >
          <Heart
            size={16}
            className={fav ? 'fill-blush-500 text-blush-500' : 'text-ink-400'}
          />
        </button>

        {/* seasonal badge */}
        {painting.seasonal_tag && (
          <span className="absolute left-3 top-3 chip bg-blush-500 text-white shadow-sm capitalize">
            {painting.seasonal_tag} Special
          </span>
        )}

        {/* quick add button */}
        <button
          onClick={handleAddToCart}
          className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink-700 shadow-lg opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-teal-500 hover:text-white"
        >
          <ShoppingBag size={14} />
          Add
        </button>

        {/* stock indicator */}
        {painting.stock <= 2 && painting.stock > 0 && (
          <span className="absolute bottom-3 left-3 chip bg-blush-100 text-blush-600">
            Only {painting.stock} left
          </span>
        )}
        {painting.stock === 0 && (
          <span className="absolute bottom-3 left-3 chip bg-ink-700 text-cream-50">
            Sold Out
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-semibold leading-tight text-ink-700 line-clamp-1">
            {painting.title}
          </h3>
          <p className="shrink-0 font-display text-lg font-semibold text-blush-500">
            {formatPrice(Number(painting.price))}
          </p>
        </div>

        {painting.category && (
          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-teal-500">
            {painting.category.name}
          </p>
        )}

        {seller && (
          <div className="mt-3 flex items-center gap-2">
            {seller.avatar_url ? (
              <img src={seller.avatar_url} alt={seller.full_name} className="h-6 w-6 rounded-full object-cover" />
            ) : (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-100 text-[10px] font-semibold text-teal-600">
                {seller.full_name.charAt(0)}
              </div>
            )}
            <span className="text-xs text-ink-400">by {seller.full_name}</span>
          </div>
        )}

        {painting.medium && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-ink-300">
            <Star size={12} className="text-blush-300" />
            <span>{painting.medium}</span>
            {painting.width_cm && painting.height_cm && (
              <span>· {painting.width_cm}×{painting.height_cm}cm</span>
            )}
          </div>
        )}
      </div>
    </a>
  );
}

export function PaintingCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-[4/5] animate-pulse bg-cream-200" />
      <div className="p-4 space-y-2">
        <div className="h-5 w-2/3 animate-pulse rounded bg-cream-200" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-cream-200" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-cream-200" />
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cream-100 text-ink-300">
        {icon}
      </div>
      <h3 className="mt-5 font-display text-xl font-semibold text-ink-600">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-ink-400">{message}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
