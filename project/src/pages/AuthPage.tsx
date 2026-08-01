import { useState } from 'react';
import { Mail, Lock, User, Store, ShoppingBag, Loader2, Palette } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, buildPath } from '@/lib/router';

export function AuthPage({ mode }: { mode: 'signin' | 'signup' }) {
  const { signIn, signUp } = useAuth();
  const { navigate } = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignUp = mode === 'signup';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (isSignUp) {
      const { error } = await signUp(email, password, fullName, role);
      if (error) setError(error);
      else navigate(buildPath(''));
    } else {
      const { error } = await signIn(email, password);
      if (error) setError(error);
      else navigate(buildPath(''));
    }
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="card p-8">
        <div className="text-center mb-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-100 to-teal-100 text-blush-500">
            <Palette size={32} />
          </div>
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink-700">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-1 text-sm text-ink-400">
            {isSignUp ? 'Join Mayp House Decors today' : 'Sign in to your account'}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-2xl bg-blush-50 px-4 py-3 text-sm text-blush-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="text-sm font-medium text-ink-600">Full Name</label>
              <div className="relative mt-1">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" size={18} />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-field pl-11"
                  placeholder="Jane Doe"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-ink-600">Email</label>
            <div className="relative mt-1">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-11"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-ink-600">Password</label>
            <div className="relative mt-1">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" size={18} />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pl-11"
                placeholder="••••••••"
              />
            </div>
          </div>

          {isSignUp && (
            <div>
              <label className="text-sm font-medium text-ink-600">I want to</label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-all ${
                    role === 'buyer' ? 'border-teal-400 bg-teal-50' : 'border-ink-100 hover:border-teal-200'
                  }`}
                >
                  <ShoppingBag size={24} className={role === 'buyer' ? 'text-teal-600' : 'text-ink-300'} />
                  <span className="text-sm font-medium text-ink-700">Buy Art</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-all ${
                    role === 'seller' ? 'border-blush-400 bg-blush-50' : 'border-ink-100 hover:border-blush-200'
                  }`}
                >
                  <Store size={24} className={role === 'seller' ? 'text-blush-500' : 'text-ink-300'} />
                  <span className="text-sm font-medium text-ink-700">Sell Art</span>
                </button>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 size={18} className="animate-spin" /> : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-400">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <a href={buildPath(isSignUp ? 'signin' : 'signup')} className="font-medium text-teal-600 hover:text-teal-700">
            {isSignUp ? 'Sign in' : 'Sign up'}
          </a>
        </p>

        {isSignUp && (
          <div className="mt-6 rounded-2xl bg-cream-100 p-4">
            <p className="text-xs text-ink-400">
              <span className="font-semibold text-ink-500">Demo accounts:</span>
              <br />
              Buyer: any new account you create
              <br />
              Seller: amelia@mayphouse.com / demo1234
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
