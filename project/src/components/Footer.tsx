import { Heart, Instagram, Facebook, Twitter, Youtube } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useRouter, buildPath } from '@/lib/router';

export function Footer() {
  const { navigate } = useRouter();

  const linkCols = [
    {
      title: 'Shop',
      links: [
        { label: 'All Paintings', path: buildPath('shop') },
        { label: 'Abstract', path: buildPath('shop', { category: 'abstract' }) },
        { label: 'Landscape', path: buildPath('shop', { category: 'landscape' }) },
        { label: 'Portraits', path: buildPath('shop', { category: 'portraits' }) },
        { label: 'Modern', path: buildPath('shop', { category: 'modern' }) },
      ],
    },
    {
      title: 'Sell',
      links: [
        { label: 'Become a Seller', path: buildPath('signup') },
        { label: 'Seller Dashboard', path: buildPath('seller') },
        { label: 'My Account', path: buildPath('account') },
      ],
    },
    {
      title: 'Help',
      links: [
        { label: 'Track My Order', path: buildPath('orders') },
        { label: 'About Us', path: buildPath('about') },
      ],
    },
  ];

  return (
    <footer className="relative mt-20 border-t border-ink-100 bg-cream-100/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo size={48} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-400">
              Art for Every Heart. Discover paintings from talented artists worldwide,
              delivered to your door or ready for pickup at partner galleries.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-400 shadow-sm transition-all hover:bg-blush-100 hover:text-blush-500 hover:scale-110"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {linkCols.map((col) => (
            <div key={col.title}>
              <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-ink-600">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.path}
                      className="text-sm text-ink-400 transition-colors hover:text-teal-600"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ink-200/60 pt-6 sm:flex-row">
          <p className="text-xs text-ink-400">
            &copy; {new Date().getFullYear()} Mayp House Decors. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-ink-400">
            Made with <Heart size={12} className="fill-blush-400 text-blush-400" /> for art lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
