import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Painting, Category, Profile, PickupPoint } from '@/types';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('categories')
      .select('*')
      .order('name')
      .then(({ data }) => {
        setCategories((data as Category[]) || []);
        setLoading(false);
      });
  }, []);

  return { categories, loading };
}

export function useFeaturedPaintings(limit = 8) {
  const [paintings, setPaintings] = useState<Painting[]>([]);
  const [sellers, setSellers] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('paintings')
      .select('*, category:categories(*)')
      .eq('status', 'active')
      .eq('featured', true)
      .order('created_at', { ascending: false })
      .limit(limit)
      .then(async ({ data }) => {
        const paintingsData = (data as Painting[]) || [];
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
      });
  }, [limit]);

  return { paintings, sellers, loading };
}

export function useSeasonalPaintings(tag: string) {
  const [paintings, setPaintings] = useState<Painting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('paintings')
      .select('*, category:categories(*)')
      .eq('status', 'active')
      .eq('seasonal_tag', tag)
      .order('created_at', { ascending: false })
      .limit(4)
      .then(({ data }) => {
        setPaintings((data as Painting[]) || []);
        setLoading(false);
      });
  }, [tag]);

  return { paintings, loading };
}

export function useFeaturedSellers() {
  const [sellers, setSellers] = useState<Profile[]>([]);
  const [paintingCounts, setPaintingCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: sellerData } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'seller')
        .limit(6);
      const sellerList = (sellerData as Profile[]) || [];
      setSellers(sellerList);

      const counts: Record<string, number> = {};
      await Promise.all(
        sellerList.map(async (s) => {
          const { count } = await supabase
            .from('paintings')
            .select('*', { count: 'exact', head: true })
            .eq('seller_id', s.id)
            .eq('status', 'active');
          counts[s.id] = count || 0;
        }),
      );
      setPaintingCounts(counts);
      setLoading(false);
    })();
  }, []);

  return { sellers, paintingCounts, loading };
}

export function usePickupPoints() {
  const [points, setPoints] = useState<PickupPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('pickup_points')
      .select('*')
      .order('name')
      .then(({ data }) => {
        setPoints((data as PickupPoint[]) || []);
        setLoading(false);
      });
  }, []);

  return { points, loading };
}
