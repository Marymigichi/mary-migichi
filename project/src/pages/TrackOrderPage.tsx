import { useEffect, useState } from 'react';
import { Package, Truck, MapPin, Store, CheckCircle2, Clock, Navigation, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Order, OrderItem, PickupPoint } from '@/types';
import { useRouter, buildPath } from '@/lib/router';
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS, getProgressStep } from '@/lib/utils';

export function TrackOrderPage({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [pickupPoint, setPickupPoint] = useState<PickupPoint | null>(null);
  const [loading, setLoading] = useState(true);
  const { navigate } = useRouter();

  useEffect(() => {
    (async () => {
      const { data: orderData } = await supabase
        .from('orders')
        .select('*, pickup_point:pickup_points(*)')
        .eq('id', id)
        .maybeSingle();
      const o = orderData as Order | null;
      setOrder(o);
      setPickupPoint(o?.pickup_point || null);

      if (o) {
        const { data: itemData } = await supabase
          .from('order_items')
          .select('*')
          .eq('order_id', o.id);
        setItems((itemData as OrderItem[]) || []);
      }
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="h-8 w-1/2 animate-pulse rounded bg-cream-200 mb-4" />
        <div className="h-64 w-full animate-pulse rounded-2xl bg-cream-200" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-600">Order not found</h1>
        <button onClick={() => navigate(buildPath('orders'))} className="btn-primary mt-6">View My Orders</button>
      </div>
    );
  }

  const isPickup = order.delivery_method === 'pickup';
  const stepCount = isPickup ? 3 : 4;
  const currentStep = getProgressStep(order.status, isPickup);

  const steps = isPickup
    ? [
        { icon: <Package size={20} />, label: 'Order Received', desc: 'We received your order' },
        { icon: <Store size={20} />, label: 'Ready for Pickup', desc: 'Available at the gallery' },
        { icon: <CheckCircle2 size={20} />, label: 'Picked Up', desc: 'Order complete' },
      ]
    : [
        { icon: <Package size={20} />, label: 'Processing', desc: 'Preparing your order' },
        { icon: <Truck size={20} />, label: 'Shipped', desc: 'On the way to you' },
        { icon: <Navigation size={20} />, label: 'Out for Delivery', desc: 'Almost there!' },
        { icon: <CheckCircle2 size={20} />, label: 'Delivered', desc: 'Package delivered' },
      ];

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(buildPath('orders'))} className="mb-6 flex items-center gap-2 text-sm text-ink-400 hover:text-teal-600">
        <ArrowLeft size={16} /> My Orders
      </button>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">Track Order</h1>
          <p className="mt-1 text-sm text-ink-400">Order #{order.id.slice(0, 8).toUpperCase()}</p>
          <p className="text-xs text-ink-400">Placed on {formatDateTime(order.created_at)}</p>
        </div>
        <span className={`chip ${
          order.status === 'delivered' ? 'bg-teal-100 text-teal-700' :
          order.status === 'cancelled' ? 'bg-blush-100 text-blush-600' :
          'bg-cream-200 text-ink-600'
        }`}>
          {ORDER_STATUS_LABELS[order.status] || order.status}
        </span>
      </div>

      {/* Progress tracker */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-1 flex-col items-center text-center relative">
              {/* line */}
              {i < steps.length - 1 && (
                <div className={`absolute top-6 left-1/2 w-full h-1 rounded-full -z-0 ${i < currentStep ? 'bg-teal-400' : 'bg-ink-100'}`} />
              )}
              {/* circle */}
              <div className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all ${
                i < currentStep ? 'border-teal-500 bg-teal-500 text-white' :
                i === currentStep ? 'border-blush-500 bg-blush-500 text-white animate-pulseSoft' :
                'border-ink-200 bg-white text-ink-300'
              }`}>
                {i < currentStep ? <CheckCircle2 size={20} /> : step.icon}
              </div>
              <p className={`mt-2 text-xs font-medium ${i <= currentStep ? 'text-ink-700' : 'text-ink-300'}`}>
                {step.label}
              </p>
              <p className="hidden sm:block text-[10px] text-ink-400">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Delivery / pickup info */}
      {isPickup && pickupPoint ? (
        <div className="card p-6 mb-6">
          <h2 className="font-display text-lg font-semibold text-ink-700 mb-3 flex items-center gap-2">
            <Store size={20} className="text-teal-500" /> Pickup Point
          </h2>
          <div className="rounded-2xl bg-teal-50 p-4">
            <p className="font-semibold text-ink-700">{pickupPoint.name}</p>
            <p className="text-sm text-ink-500 flex items-center gap-1.5 mt-1"><MapPin size={14} /> {pickupPoint.address}{pickupPoint.city && `, ${pickupPoint.city}`}</p>
            <p className="text-sm text-teal-600 mt-1">{pickupPoint.hours}</p>
            {pickupPoint.lat && pickupPoint.lng && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${pickupPoint.lat}&mlon=${pickupPoint.lng}&zoom=16`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-teal-600 hover:text-teal-700"
              >
                <Navigation size={14} /> Get Directions
              </a>
            )}
          </div>
          {order.status === 'ready_for_pickup' && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-blush-50 p-3 text-sm text-blush-600">
              <Clock size={16} /> Your order is ready! Please pick it up during opening hours.
            </div>
          )}
        </div>
      ) : (
        <div className="card p-6 mb-6">
          <h2 className="font-display text-lg font-semibold text-ink-700 mb-3 flex items-center gap-2">
            <Truck size={20} className="text-teal-500" /> Delivery Address
          </h2>
          <div className="rounded-2xl bg-teal-50 p-4">
            <p className="text-sm text-ink-500 flex items-start gap-1.5">
              <MapPin size={16} className="mt-0.5 shrink-0" /> {order.delivery_address}
            </p>
          </div>
          {(order.status === 'shipped' || order.status === 'out_for_delivery') && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-teal-50 p-3 text-sm text-teal-600">
              <Navigation size={16} className="animate-spinSlow" /> Your package is on the move. Live tracking coming soon!
            </div>
          )}
        </div>
      )}

      {/* Order items */}
      <div className="card p-6">
        <h2 className="font-display text-lg font-semibold text-ink-700 mb-4">Order Items</h2>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex gap-3">
              {item.image_url && <img src={item.image_url} alt={item.title} className="h-16 w-16 rounded-xl object-cover" />}
              <div className="flex-1">
                <p className="text-sm font-medium text-ink-700">{item.title}</p>
                <p className="text-xs text-ink-400">{formatPrice(Number(item.price))}</p>
              </div>
              <p className="text-sm font-semibold text-ink-700">{formatPrice(Number(item.price))}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 border-t border-ink-100 pt-4 flex justify-between">
          <span className="font-display text-lg font-semibold text-ink-700">Total</span>
          <span className="font-display text-lg font-semibold text-blush-500">{formatPrice(Number(order.total))}</span>
        </div>
        <div className="mt-2 flex items-center justify-between text-sm text-ink-400">
          <span>Payment: {order.payment_method?.toUpperCase()}</span>
          <span>Ref: {order.payment_ref}</span>
        </div>
      </div>
    </div>
  );
}
