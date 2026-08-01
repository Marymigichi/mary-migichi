import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useRouter, buildPath } from '@/lib/router';
import { formatPrice } from '@/lib/utils';

export function CartDrawer() {
  const { items, isOpen, setIsOpen, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const { navigate } = useRouter();

  if (!isOpen) return null;

  function handleCheckout() {
    setIsOpen(false);
    navigate(buildPath('cart'));
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[90] bg-ink-900/30 backdrop-blur-sm animate-fadeIn"
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 z-[100] flex h-full w-full max-w-md flex-col bg-cream-50 shadow-2xl animate-slideInRight">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-blush-500" />
            <h2 className="font-display text-lg font-semibold text-ink-700">
              Your Cart {totalItems > 0 && `(${totalItems})`}
            </h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-full p-2 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-600"
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cream-100 text-ink-300">
              <ShoppingBag size={32} />
            </div>
            <h3 className="mt-5 font-display text-lg font-semibold text-ink-600">Your cart is empty</h3>
            <p className="mt-2 text-sm text-ink-400">Browse the gallery and find art for your heart.</p>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate(buildPath('shop'));
              }}
              className="btn-primary mt-6"
            >
              Shop Paintings
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.painting.id} className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
                    <img
                      src={item.painting.image_url}
                      alt={item.painting.title}
                      className="h-20 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold text-ink-700 line-clamp-1">{item.painting.title}</h4>
                        <button
                          onClick={() => removeFromCart(item.painting.id)}
                          className="shrink-0 rounded-full p-1 text-ink-300 transition-colors hover:bg-blush-50 hover:text-blush-500"
                          aria-label="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <p className="text-xs text-ink-400">{item.painting.medium}</p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-1 rounded-full border border-ink-200 bg-cream-50">
                          <button
                            onClick={() => updateQuantity(item.painting.id, item.quantity - 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100"
                            aria-label="Decrease"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold text-ink-700">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.painting.id, item.quantity + 1)}
                            disabled={item.quantity >= item.painting.stock}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100 disabled:opacity-30"
                            aria-label="Increase"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <p className="font-display text-sm font-semibold text-blush-500">
                          {formatPrice(Number(item.painting.price) * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-ink-100 bg-white px-5 py-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm text-ink-400">Subtotal</span>
                <span className="font-display text-xl font-semibold text-ink-700">{formatPrice(totalPrice)}</span>
              </div>
              <p className="mb-3 text-xs text-ink-300">Shipping & taxes calculated at checkout.</p>
              <button onClick={handleCheckout} className="btn-primary w-full justify-between">
                View Cart & Checkout
                <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
