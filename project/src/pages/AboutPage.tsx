import { Palette, Heart, Truck, Store, Shield, Globe, Sparkles, Users } from 'lucide-react';
import { useRouter, buildPath } from '@/lib/router';

export function AboutPage() {
  const { navigate } = useRouter();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 rounded-full bg-blush-100 px-4 py-1.5 text-sm font-medium text-blush-600">
          <Sparkles size={14} /> Our Story
        </div>
        <h1 className="mt-5 font-display text-4xl font-semibold text-ink-700 sm:text-5xl">
          Art for Every Heart
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg leading-relaxed text-ink-400">
          Mayp House Decors is an online marketplace where talented artists share their work
          with the world. We believe everyone deserves to own a piece of art that moves them —
          and every artist deserves a place to be discovered.
        </p>
      </div>

      {/* Mission */}
      <div className="card p-8 mb-8">
        <h2 className="font-display text-2xl font-semibold text-ink-700 mb-4">Our Mission</h2>
        <p className="text-ink-500 leading-relaxed">
          We connect art lovers with creators across the globe. Whether you're looking for a
          bold abstract for your living room, a serene landscape for your office, or a portrait
          that captures a loved one — you'll find it here. With home delivery and live tracking,
          or pickup at partner galleries, buying art has never been easier or more personal.
        </p>
      </div>

      {/* Values */}
      <div className="grid gap-5 sm:grid-cols-2 mb-12">
        {[
          { icon: <Palette size={24} />, title: 'Original Art', desc: 'Every painting is a genuine, original work from a real artist.' },
          { icon: <Truck size={24} />, title: 'Tracked Delivery', desc: 'Watch your art travel from the studio to your door with live tracking.' },
          { icon: <Store size={24} />, title: 'Gallery Pickup', desc: 'Pick up your purchase at partner galleries and explore local art scenes.' },
          { icon: <Shield size={24} />, title: 'Secure Payments', desc: 'Pay your way — M-Pesa, PayPal, credit card, or cash on delivery.' },
          { icon: <Users size={24} />, title: 'Artist Support', desc: 'Sellers keep control of their listings, pricing, and inventory.' },
          { icon: <Globe size={24} />, title: 'Global Reach', desc: 'Artists and buyers from around the world, all in one place.' },
        ].map((v, i) => (
          <div key={i} className="card p-6 flex gap-4 animate-fadeUp" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-100 to-teal-100 text-blush-500">
              {v.icon}
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-ink-700">{v.title}</h3>
              <p className="mt-1 text-sm text-ink-400">{v.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="rounded-[2rem] bg-gradient-to-br from-teal-400 to-blush-400 p-10 text-center">
        <Heart size={32} className="mx-auto text-white" />
        <h2 className="mt-4 font-display text-3xl font-semibold text-white">Join Our Community</h2>
        <p className="mt-2 text-cream-50/90">Whether you're buying or selling, there's a place for you at Mayp House.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => navigate(buildPath('shop'))} className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-blush-500 shadow-lg transition-all hover:scale-105">
            Browse Paintings
          </button>
          <button onClick={() => navigate(buildPath('signup'))} className="rounded-full border-2 border-white/50 px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10">
            Become a Seller
          </button>
        </div>
      </div>
    </div>
  );
}
