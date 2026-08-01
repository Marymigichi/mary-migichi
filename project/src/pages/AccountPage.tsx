import { useState } from 'react';
import { User, Mail, MapPin, Phone, Store, ShoppingBag, Loader2, Save } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { supabase } from '@/lib/supabase';
import { useRouter, buildPath } from '@/lib/router';

export function AccountPage() {
  const { profile, user, refreshProfile } = useAuth();
  const { notify } = useToast();
  const { navigate } = useRouter();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const [saving, setSaving] = useState(false);
  const [switching, setSwitching] = useState(false);

  if (!user || !profile) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-600">Sign in to view your account</h1>
        <button onClick={() => navigate(buildPath('signin'))} className="btn-primary mt-6">Sign In</button>
      </div>
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, bio, location, phone, avatar_url: avatarUrl })
      .eq('id', user!.id);
    if (error) {
      notify('Failed to save profile', 'error');
    } else {
      await refreshProfile();
      notify('Profile updated!');
    }
    setSaving(false);
  }

  async function becomeSeller() {
    setSwitching(true);
    const { error } = await supabase
      .from('profiles')
      .update({ role: 'seller' })
      .eq('id', user!.id);
    if (error) {
      notify('Failed to upgrade account', 'error');
    } else {
      await refreshProfile();
      notify('You are now a seller! Access the dashboard from the menu.');
    }
    setSwitching(false);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">My Account</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <div className="lg:col-span-1">
          <div className="card p-6 text-center">
            {avatarUrl ? (
              <img src={avatarUrl} alt={profile.full_name} className="mx-auto h-24 w-24 rounded-full object-cover" />
            ) : (
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blush-100 to-teal-100 text-3xl font-semibold text-ink-500">
                {profile.full_name.charAt(0)}
              </div>
            )}
            <h2 className="mt-4 font-display text-lg font-semibold text-ink-700">{profile.full_name}</h2>
            <p className="text-sm text-ink-400">{user.email}</p>
            <span className={`mt-2 inline-block chip ${profile.role === 'seller' ? 'bg-blush-100 text-blush-600' : 'bg-teal-100 text-teal-600'} capitalize`}>
              {profile.role === 'seller' ? <><Store size={12} /> Seller</> : <><ShoppingBag size={12} /> Buyer</>}
            </span>

            {profile.role === 'buyer' && (
              <button onClick={becomeSeller} disabled={switching} className="btn-outline w-full mt-4">
                {switching ? <Loader2 size={16} className="animate-spin" /> : <Store size={16} />}
                Become a Seller
              </button>
            )}
            {profile.role === 'seller' && (
              <button onClick={() => navigate(buildPath('seller'))} className="btn-primary w-full mt-4">
                <Store size={16} /> Seller Dashboard
              </button>
            )}
          </div>
        </div>

        {/* Edit form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSave} className="card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-ink-700">Edit Profile</h2>

            <div>
              <label className="text-sm font-medium text-ink-600">Full Name</label>
              <div className="relative mt-1">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" size={18} />
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field pl-11" />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-ink-600">Avatar URL</label>
              <input type="url" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} className="input-field mt-1" placeholder="https://..." />
            </div>

            <div>
              <label className="text-sm font-medium text-ink-600">Bio</label>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="input-field mt-1" placeholder="Tell us about yourself..." />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-ink-600">Location</label>
                <div className="relative mt-1">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" size={18} />
                  <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="input-field pl-11" placeholder="City, Country" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-ink-600">Phone</label>
                <div className="relative mt-1">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" size={18} />
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field pl-11" placeholder="+254..." />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
