import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { Painting, Profile } from '@/types';
import { PaintingCard, PaintingCardSkeleton, EmptyState } from '@/components/PaintingCard';
import { useRouter, buildPath } from '@/lib/router';

export function FavoritesPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [paintings, setPaintings] = useState<Painting[]>([]);
  const [sellers, setSellers] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: favs } = await supabase
        .from('favorites')
        .select('painting_id')
        .eq('buyer_id', user.id);
      const favIds = (favs || []).map((f: { painting_id: string }) => f.painting_id);

      if (favIds.length === 0) {
        setPaintings([]);
        setLoading(false);
        return;
      }

      const { data: paintingData } = await supabase
        .from('paintings')
        .select('*, category:categories(*)')
        .in('id', favIds)
        .eq('status', 'active');
      const paintingsData = (paintingData as Painting[]) || [];
      setPaintings(paintingsData);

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
        setSellers(sellerMap);
      }
      setLoading(false);
    })();
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-600">Sign in to view favorites</h1>
        <button onClick={() => navigate(buildPath('signin'))} className="btn-primary mt-6">Sign In</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">My Favorites</h1>

      {loading ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <PaintingCardSkeleton key={i} />)}
        </div>
      ) : paintings.length === 0 ? (
        <EmptyState
          icon={<Heart size={32} />}
          title="No favorites yet"
          message="Tap the heart icon on any painting to save it here."
          action={<button onClick={() => navigate(buildPath('shop'))} className="btn-primary">Browse Paintings</button>}
        />
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {paintings.map((p, i) => (
            <PaintingCard key={p.id} painting={p} seller={sellers[p.seller_id]} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
