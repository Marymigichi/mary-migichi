import { useEffect, useState } from 'react';
import { Package, ArrowRight, Clock, MapPin, Store, Truck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { Order, OrderItem } from '@/types';
import { useRouter, buildPath } from '@/lib/router';
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS } from '@/lib/utils';
import { EmptyState } from '@/components/PaintingCard';

export function OrdersPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<Record<string, OrderItem[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .eq('buyer_id', user.id)
        .order('created_at', { ascending: false });
      const ordersData = (data as Order[]) || [];
      setOrders(ordersData);

      const itemsMap: Record<string, OrderItem[]> = {};
      await Promise.all(
        ordersData.map(async (o) => {
          const { data: items } = await supabase
            .from('order_items')
            .select('*')
            .eq('order_id', o.id);
          itemsMap[o.id] = (items as OrderItem[]) || [];
        }),
      );
      setOrderItems(itemsMap);
      setLoading(false);
    })();
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-600">Sign in to view your orders</h1>
        <button onClick={() => navigate(buildPath('signin'))} className="btn-primary mt-6">Sign In</button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="h-8 w-1/3 animate-pulse rounded bg-cream-200 mb-4" />
        <div className="h-40 w-full animate-pulse rounded-2xl bg-cream-200" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="section-title mb-8">My Orders</h1>
        <EmptyState
          icon={<Package size={32} />}
          title="No orders yet"
          message="When you place an order, it will appear here for tracking."
          action={<button onClick={() => navigate(buildPath('shop'))} className="btn-primary">Start Shopping</button>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => {
          const items = orderItems[order.id] || [];
          return (
            <div key={order.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <p className="text-sm font-semibold text-ink-700">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="flex items-center gap-1 text-xs text-ink-400">
                    <Clock size={12} /> {formatDateTime(order.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`chip ${
                    order.status === 'delivered' ? 'bg-teal-100 text-teal-700' :
                    order.status === 'cancelled' ? 'bg-blush-100 text-blush-600' :
                    'bg-cream-200 text-ink-600'
                  }`}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-ink-400">
                    {order.delivery_method === 'pickup' ? <Store size={12} /> : <Truck size={12} />}
                    {order.delivery_method === 'pickup' ? 'Pickup' : 'Delivery'}
                  </span>
                </div>
              </div>

              {/* Items preview */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {items.map((item) => (
                  <div key={item.id} className="flex shrink-0 items-center gap-2 rounded-xl bg-cream-50 p-2">
                    {item.image_url && <img src={item.image_url} alt={item.title} className="h-12 w-12 rounded-lg object-cover" />}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink-700 line-clamp-1 max-w-[120px]">{item.title}</p>
                      <p className="text-xs text-ink-400">{formatPrice(Number(item.price))}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <p className="font-display text-lg font-semibold text-blush-500">{formatPrice(Number(order.total))}</p>
                <button onClick={() => navigate(buildPath('track', { id: order.id }))} className="btn-ghost">
                  Track Order <ArrowRight size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
