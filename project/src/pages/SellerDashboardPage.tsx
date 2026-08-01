import { useEffect, useState } from 'react';
import { Store, Plus, Edit3, Trash2, TrendingUp, DollarSign, Package, Star, Loader2, X, BarChart3, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useCategories } from '@/hooks/useData';
import type { Painting, Category, OrderItem } from '@/types';
import { useRouter, buildPath } from '@/lib/router';
import { formatPrice, formatDate } from '@/lib/utils';

export function SellerDashboardPage() {
  const { user, profile } = useAuth();
  const { notify } = useToast();
  const { categories } = useCategories();
  const { navigate } = useRouter();
  const [paintings, setPaintings] = useState<Painting[]>([]);
  const [soldItems, setSoldItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPainting, setEditingPainting] = useState<Painting | null>(null);

  useEffect(() => {
    if (!user) return;
    if (profile && profile.role !== 'seller') {
      navigate(buildPath('account'));
      return;
    }
    (async () => {
      const { data: paintingData } = await supabase
        .from('paintings')
        .select('*, category:categories(*)')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false });
      setPaintings((paintingData as Painting[]) || []);

      const { data: soldData } = await supabase
        .from('order_items')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false });
      setSoldItems((soldData as OrderItem[]) || []);
      setLoading(false);
    })();
  }, [user, profile, navigate]);

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-600">Sign in to access your dashboard</h1>
        <button onClick={() => navigate(buildPath('signin'))} className="btn-primary mt-6">Sign In</button>
      </div>
    );
  }

  const totalRevenue = soldItems.reduce((sum, i) => sum + Number(i.price), 0);
  const totalSold = soldItems.length;
  const totalListings = paintings.length;
  const avgRating = 4.5;

  // category analytics
  const categorySales: Record<string, number> = {};
  paintings.forEach((p) => {
    const catName = p.category?.name || 'Uncategorized';
    const sold = soldItems.filter((s) => s.painting_id === p.id).length;
    categorySales[catName] = (categorySales[catName] || 0) + sold;
  });
  const topCategory = Object.entries(categorySales).sort((a, b) => b[1] - a[1])[0];

  async function deletePainting(id: string) {
    if (!confirm('Delete this painting? This cannot be undone.')) return;
    const { error } = await supabase.from('paintings').delete().eq('id', id);
    if (error) {
      notify('Failed to delete painting', 'error');
    } else {
      setPaintings((prev) => prev.filter((p) => p.id !== id));
      notify('Painting deleted');
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">Seller Dashboard</h1>
          <p className="mt-1 text-sm text-ink-400">Manage your listings and track performance</p>
        </div>
        <button onClick={() => { setEditingPainting(null); setShowForm(true); }} className="btn-primary">
          <Plus size={18} /> Add Painting
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard icon={<DollarSign size={22} />} label="Total Revenue" value={formatPrice(totalRevenue)} color="teal" />
        <StatCard icon={<Package size={22} />} label="Items Sold" value={String(totalSold)} color="blush" />
        <StatCard icon={<Store size={22} />} label="Active Listings" value={String(totalListings)} color="cream" />
        <StatCard icon={<Star size={22} />} label="Avg Rating" value={avgRating.toFixed(1)} color="teal" />
      </div>

      {/* Analytics */}
      {topCategory && topCategory[1] > 0 && (
        <div className="card p-6 mb-8">
          <h2 className="font-display text-lg font-semibold text-ink-700 mb-4 flex items-center gap-2">
            <BarChart3 size={20} className="text-teal-500" /> Top-Selling Category
          </h2>
          <div className="space-y-3">
            {Object.entries(categorySales)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, count]) => {
                const max = topCategory[1];
                const pct = max > 0 ? (count / max) * 100 : 0;
                return (
                  <div key={cat}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-ink-600">{cat}</span>
                      <span className="text-ink-400">{count} sold</span>
                    </div>
                    <div className="h-2 rounded-full bg-cream-100 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-blush-400 to-teal-400 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Listings */}
      <div className="card p-6">
        <h2 className="font-display text-lg font-semibold text-ink-700 mb-4">My Listings</h2>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-ink-300" />
          </div>
        ) : paintings.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream-100 text-ink-300">
              <ImageIcon size={28} />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-ink-600">No listings yet</h3>
            <p className="mt-1 text-sm text-ink-400">Upload your first painting to start selling.</p>
            <button onClick={() => { setEditingPainting(null); setShowForm(true); }} className="btn-primary mt-4">
              <Plus size={16} /> Add Your First Painting
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {paintings.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-cream-50 p-3">
                <img src={p.image_url} alt={p.title} className="h-16 w-16 rounded-xl object-cover" />
                <div className="flex-1 min-w-[150px]">
                  <p className="text-sm font-semibold text-ink-700">{p.title}</p>
                  <p className="text-xs text-ink-400">{p.category?.name} · {p.medium}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-blush-500">{formatPrice(Number(p.price))}</p>
                  <p className="text-xs text-ink-400">Stock: {p.stock}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => { setEditingPainting(p); setShowForm(true); }}
                    className="rounded-full p-2 text-ink-400 hover:bg-teal-50 hover:text-teal-600"
                    aria-label="Edit"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => deletePainting(p.id)}
                    className="rounded-full p-2 text-ink-400 hover:bg-blush-50 hover:text-blush-500"
                    aria-label="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent sales */}
      {soldItems.length > 0 && (
        <div className="card p-6 mt-6">
          <h2 className="font-display text-lg font-semibold text-ink-700 mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-teal-500" /> Recent Sales
          </h2>
          <div className="space-y-2">
            {soldItems.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-center gap-3 rounded-xl bg-cream-50 p-3">
                {item.image_url && <img src={item.image_url} alt={item.title} className="h-10 w-10 rounded-lg object-cover" />}
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink-700">{item.title}</p>
                  <p className="text-xs text-ink-400">{item.created_at ? formatDate(item.created_at) : ''}</p>
                </div>
                <p className="text-sm font-semibold text-teal-600">{formatPrice(Number(item.price))}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Painting form modal */}
      {showForm && (
        <PaintingForm
          painting={editingPainting}
          categories={categories}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            // reload paintings
            if (user) {
              supabase
                .from('paintings')
                .select('*, category:categories(*)')
                .eq('seller_id', user.id)
                .order('created_at', { ascending: false })
                .then(({ data }) => setPaintings((data as Painting[]) || []));
            }
          }}
        />
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: 'teal' | 'blush' | 'cream' }) {
  const colors = {
    teal: 'bg-teal-100 text-teal-600',
    blush: 'bg-blush-100 text-blush-600',
    cream: 'bg-cream-200 text-ink-600',
  };
  return (
    <div className="card p-5">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[color]}`}>{icon}</div>
      <p className="mt-3 text-xs font-medium uppercase tracking-wider text-ink-400">{label}</p>
      <p className="font-display text-2xl font-semibold text-ink-700">{value}</p>
    </div>
  );
}

function PaintingForm({
  painting,
  categories,
  onClose,
  onSaved,
}: {
  painting: Painting | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: painting?.title || '',
    description: painting?.description || '',
    price: painting?.price?.toString() || '',
    category_id: painting?.category_id || '',
    image_url: painting?.image_url || '',
    width_cm: painting?.width_cm?.toString() || '',
    height_cm: painting?.height_cm?.toString() || '',
    medium: painting?.medium || 'Oil',
    stock: painting?.stock?.toString() || '1',
    seasonal_tag: painting?.seasonal_tag || '',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    const data = {
      seller_id: user.id,
      title: form.title,
      description: form.description || null,
      price: parseFloat(form.price),
      category_id: form.category_id || null,
      image_url: form.image_url,
      width_cm: form.width_cm ? parseInt(form.width_cm) : null,
      height_cm: form.height_cm ? parseInt(form.height_cm) : null,
      medium: form.medium,
      stock: parseInt(form.stock),
      seasonal_tag: form.seasonal_tag || null,
      status: 'active' as const,
    };

    let error;
    if (painting) {
      ({ error } = await supabase.from('paintings').update(data).eq('id', painting.id));
    } else {
      ({ error } = await supabase.from('paintings').insert(data));
    }

    if (error) {
      notify(error.message, 'error');
    } else {
      notify(painting ? 'Painting updated!' : 'Painting added!');
      onSaved();
    }
    setSaving(false);
  }

  return (
    <>
      <div className="fixed inset-0 z-[90] bg-ink-900/30 backdrop-blur-sm animate-fadeIn" onClick={onClose} />
      <div className="fixed left-1/2 top-1/2 z-[100] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 animate-scaleIn">
        <div className="max-h-[90vh] overflow-y-auto rounded-3xl bg-cream-50 p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-semibold text-ink-700">
              {painting ? 'Edit Painting' : 'Add New Painting'}
            </h2>
            <button onClick={onClose} className="rounded-full p-2 text-ink-400 hover:bg-ink-100">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-ink-600">Title</label>
              <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field mt-1" placeholder="Painting title" />
            </div>

            <div>
              <label className="text-sm font-medium text-ink-600">Image URL</label>
              <input type="url" required value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input-field mt-1" placeholder="https://..." />
              {form.image_url && (
                <img src={form.image_url} alt="Preview" className="mt-2 h-32 w-full rounded-xl object-cover" />
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-ink-600">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="input-field mt-1" placeholder="Describe your artwork..." />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-ink-600">Price (USD)</label>
                <input type="number" step="0.01" min="1" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-ink-600">Category</label>
                <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input-field mt-1">
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="text-sm font-medium text-ink-600">Width (cm)</label>
                <input type="number" value={form.width_cm} onChange={(e) => setForm({ ...form, width_cm: e.target.value })} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-ink-600">Height (cm)</label>
                <input type="number" value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: e.target.value })} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-ink-600">Stock</label>
                <input type="number" min="0" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field mt-1" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-ink-600">Medium</label>
                <select value={form.medium} onChange={(e) => setForm({ ...form, medium: e.target.value })} className="input-field mt-1">
                  {['Oil', 'Acrylic', 'Watercolor', 'Mixed', 'Digital'].map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-ink-600">Seasonal Tag (optional)</label>
                <select value={form.seasonal_tag} onChange={(e) => setForm({ ...form, seasonal_tag: e.target.value })} className="input-field mt-1">
                  <option value="">None</option>
                  {['valentine', 'christmas', 'summer', 'spring', 'autumn'].map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? <Loader2 size={18} className="animate-spin" /> : painting ? 'Save Changes' : 'Add Painting'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
