import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useRouter, buildPath } from '@/lib/router';
import { formatPrice } from '@/lib/utils';
import { EmptyState } from '@/components/PaintingCard';

export function CartPage() {
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const { navigate } = useRouter();

  const shipping = totalPrice >= 200 ? 0 : 15;
  const tax = totalPrice * 0.08;
  const grandTotal = totalPrice + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="section-title mb-8">Your Cart</h1>
        <EmptyState
          icon={<ShoppingBag size={32} />}
          title="Your cart is empty"
          message="Browse our gallery and find art for your heart."
          action={<button onClick={() => navigate(buildPath('shop'))} className="btn-primary">Shop Paintings</button>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">Your Cart ({totalItems})</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.painting.id} className="card flex gap-4 p-4">
              <img src={item.painting.image_url} alt={item.painting.title} className="h-28 w-28 shrink-0 rounded-2xl object-cover" />
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-ink-700">{item.painting.title}</h3>
                    {item.painting.category && <p className="text-xs text-teal-500">{item.painting.category.name}</p>}
                    {item.painting.medium && <p className="text-xs text-ink-400">{item.painting.medium}</p>}
                  </div>
                  <button onClick={() => removeFromCart(item.painting.id)} className="rounded-full p-2 text-ink-300 transition-colors hover:bg-blush-50 hover:text-blush-500" aria-label="Remove">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-1 rounded-full border border-ink-200 bg-cream-50">
                    <button onClick={() => updateQuantity(item.painting.id, item.quantity - 1)} className="flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100" aria-label="Decrease">
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-ink-700">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.painting.id, item.quantity + 1)} disabled={item.quantity >= item.painting.stock} className="flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100 disabled:opacity-30" aria-label="Increase">
                      <Plus size={14} />
                    </button>
                  </div>
                  <p className="font-display text-lg font-semibold text-blush-500">
                    {formatPrice(Number(item.painting.price) * item.quantity)}
                  </p>
                </div>
              </div>
            </div>
          ))}

          <button onClick={() => navigate(buildPath('shop'))} className="flex items-center gap-2 text-sm font-medium text-teal-600 hover:text-teal-700">
            <ArrowLeft size={16} /> Continue Shopping
          </button>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-20 p-6">
            <h2 className="font-display text-xl font-semibold text-ink-700 mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-ink-500">
                <span>Subtotal</span>
                <span className="font-medium text-ink-700">{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span>Shipping</span>
                <span className="font-medium text-ink-700">{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span>Tax (8%)</span>
                <span className="font-medium text-ink-700">{formatPrice(tax)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-blush-500">Add {formatPrice(200 - totalPrice)} more for free shipping!</p>
              )}
              <div className="border-t border-ink-100 pt-3 flex justify-between">
                <span className="font-display text-lg font-semibold text-ink-700">Total</span>
                <span className="font-display text-lg font-semibold text-blush-500">{formatPrice(grandTotal)}</span>
              </div>
            </div>
            <button onClick={() => navigate(buildPath('checkout'))} className="btn-primary w-full mt-5 justify-between">
              Checkout <ArrowRight size={16} />
            </button>
            <p className="mt-3 text-center text-xs text-ink-400">Secure payment with M-Pesa, PayPal, or card</p>
          </div>
        </div>
      </div>
    </div>
  );
}
