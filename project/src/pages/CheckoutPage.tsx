import { useState } from 'react';
import { Truck, MapPin, CreditCard, Check, ArrowLeft, Loader2, Store, Wallet, Smartphone } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { usePickupPoints } from '@/hooks/useData';
import { supabase } from '@/lib/supabase';
import { useRouter, buildPath } from '@/lib/router';
import { formatPrice } from '@/lib/utils';
import type { DeliveryMethod, PaymentMethod } from '@/types';

export function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user, profile } = useAuth();
  const { notify } = useToast();
  const { points } = usePickupPoints();
  const { navigate } = useRouter();

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState(profile?.location || '');
  const [pickupPointId, setPickupPointId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa');
  const [notes, setNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  const shipping = totalPrice >= 200 ? 0 : 15;
  const tax = totalPrice * 0.08;
  const grandTotal = totalPrice + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-600">Your cart is empty</h1>
        <button onClick={() => navigate(buildPath('shop'))} className="btn-primary mt-6">Shop Paintings</button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-600">Sign in to checkout</h1>
        <p className="mt-2 text-ink-400">You need an account to place an order.</p>
        <button onClick={() => navigate(buildPath('signin'))} className="btn-primary mt-6">Sign In</button>
      </div>
    );
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (deliveryMethod === 'delivery' && !deliveryAddress.trim()) {
      notify('Please enter a delivery address', 'error');
      return;
    }
    if (deliveryMethod === 'pickup' && !pickupPointId) {
      notify('Please select a pickup point', 'error');
      return;
    }

    setProcessing(true);
    try {
      const orderData: Record<string, unknown> = {
        buyer_id: user!.id,
        total: grandTotal,
        delivery_method: deliveryMethod,
        status: 'processing',
        payment_method: paymentMethod,
        payment_ref: `DEMO-${Date.now()}`,
        notes: notes || null,
      };

      if (deliveryMethod === 'delivery') {
        orderData.delivery_address = deliveryAddress;
      } else {
        orderData.pickup_point_id = pickupPointId;
      }

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: order.id,
        painting_id: item.painting.id,
        title: item.painting.title,
        price: Number(item.painting.price),
        image_url: item.painting.image_url,
        seller_id: item.painting.seller_id,
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      clearCart();
      notify('Order placed successfully!');
      navigate(buildPath('track', { id: order.id }));
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to place order', 'error');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(buildPath('cart'))} className="mb-6 flex items-center gap-2 text-sm text-ink-400 hover:text-teal-600">
        <ArrowLeft size={16} /> Back to Cart
      </button>

      <h1 className="section-title mb-8">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-3">
        {/* Left: options */}
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery method */}
          <section className="card p-6">
            <h2 className="font-display text-lg font-semibold text-ink-700 mb-4">Delivery Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <DeliveryOption
                active={deliveryMethod === 'delivery'}
                onClick={() => setDeliveryMethod('delivery')}
                icon={<Truck size={22} />}
                title="Home Delivery"
                desc="Tracked delivery to your address"
              />
              <DeliveryOption
                active={deliveryMethod === 'pickup'}
                onClick={() => setDeliveryMethod('pickup')}
                icon={<Store size={22} />}
                title="Gallery Pickup"
                desc="Pickup at a partner gallery"
              />
            </div>

            {deliveryMethod === 'delivery' && (
              <div className="mt-4 animate-fadeUp">
                <label className="text-sm font-medium text-ink-600">Delivery Address</label>
                <textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  rows={2}
                  className="input-field mt-1"
                  placeholder="Enter your full delivery address..."
                  required
                />
                <p className="mt-2 flex items-center gap-1.5 text-xs text-teal-600">
                  <MapPin size={12} /> Live tracking will be available once your order ships
                </p>
              </div>
            )}

            {deliveryMethod === 'pickup' && (
              <div className="mt-4 animate-fadeUp">
                <label className="text-sm font-medium text-ink-600">Select Pickup Point</label>
                <div className="mt-2 space-y-2">
                  {points.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPickupPointId(p.id)}
                      className={`flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                        pickupPointId === p.id
                          ? 'border-teal-400 bg-teal-50'
                          : 'border-ink-100 bg-white hover:border-teal-200'
                      }`}
                    >
                      <div className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 ${pickupPointId === p.id ? 'border-teal-500 bg-teal-500' : 'border-ink-200'}`}>
                        {pickupPointId === p.id && <Check size={12} className="text-white" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-ink-700">{p.name}</p>
                        <p className="text-xs text-ink-400">{p.address}{p.city && `, ${p.city}`}</p>
                        <p className="text-xs text-teal-500">{p.hours}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Payment method */}
          <section className="card p-6">
            <h2 className="font-display text-lg font-semibold text-ink-700 mb-4">Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <PaymentOption active={paymentMethod === 'mpesa'} onClick={() => setPaymentMethod('mpesa')} icon={<Smartphone size={20} />} title="M-Pesa" desc="Pay via mobile money" />
              <PaymentOption active={paymentMethod === 'paypal'} onClick={() => setPaymentMethod('paypal')} icon={<Wallet size={20} />} title="PayPal" desc="Pay with your PayPal account" />
              <PaymentOption active={paymentMethod === 'card'} onClick={() => setPaymentMethod('card')} icon={<CreditCard size={20} />} title="Credit Card" desc="Visa, Mastercard, Amex" />
              <PaymentOption active={paymentMethod === 'cod'} onClick={() => setPaymentMethod('cod')} icon={<Truck size={20} />} title="Cash on Delivery" desc="Pay when you receive" />
            </div>
            <p className="mt-3 text-xs text-ink-400">
              This is a demo checkout. No real payment will be processed.
            </p>
          </section>

          {/* Notes */}
          <section className="card p-6">
            <label className="text-sm font-medium text-ink-600">Order Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="input-field mt-1"
              placeholder="Any special instructions for delivery or pickup..."
            />
          </section>
        </div>

        {/* Right: order summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-20 p-6">
            <h2 className="font-display text-lg font-semibold text-ink-700 mb-4">Order Summary</h2>
            <div className="space-y-3 max-h-48 overflow-y-auto mb-4">
              {items.map((item) => (
                <div key={item.painting.id} className="flex gap-3">
                  <img src={item.painting.image_url} alt={item.painting.title} className="h-14 w-14 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink-700 line-clamp-1">{item.painting.title}</p>
                    <p className="text-xs text-ink-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-ink-700">{formatPrice(Number(item.painting.price) * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-ink-100 pt-4 text-sm">
              <div className="flex justify-between text-ink-500">
                <span>Subtotal</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span>Tax</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="border-t border-ink-100 pt-2 flex justify-between">
                <span className="font-display text-lg font-semibold text-ink-700">Total</span>
                <span className="font-display text-lg font-semibold text-blush-500">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <button type="submit" disabled={processing} className="btn-primary w-full mt-5">
              {processing ? (
                <><Loader2 size={18} className="animate-spin" /> Processing...</>
              ) : (
                <>Place Order</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function DeliveryOption({ active, onClick, icon, title, desc }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
        active ? 'border-teal-400 bg-teal-50' : 'border-ink-100 bg-white hover:border-teal-200'
      }`}
    >
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${active ? 'bg-teal-500 text-white' : 'bg-cream-100 text-ink-400'}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-semibold text-ink-700">{title}</p>
        <p className="text-xs text-ink-400">{desc}</p>
      </div>
    </button>
  );
}

function PaymentOption({ active, onClick, icon, title, desc }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
        active ? 'border-blush-400 bg-blush-50' : 'border-ink-100 bg-white hover:border-blush-200'
      }`}
    >
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${active ? 'bg-blush-500 text-white' : 'bg-cream-100 text-ink-400'}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-semibold text-ink-700">{title}</p>
        <p className="text-xs text-ink-400">{desc}</p>
      </div>
    </button>
  );
}
