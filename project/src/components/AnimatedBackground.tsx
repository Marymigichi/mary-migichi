import { useMemo } from 'react';

export function AnimatedBackground() {
  const elements = useMemo(() => {
    const brushes = [
      { left: '5%', top: '12%', delay: '0s', dur: '7s', size: 52, rotate: -20, color: '#f17a9c' },
      { left: '85%', top: '18%', delay: '1.5s', dur: '9s', size: 44, rotate: 15, color: '#4cc0bd' },
      { left: '12%', top: '70%', delay: '0.8s', dur: '8s', size: 48, rotate: 30, color: '#c9ad7d' },
      { left: '78%', top: '65%', delay: '2.2s', dur: '10s', size: 56, rotate: -15, color: '#f7a8c0' },
      { left: '45%', top: '85%', delay: '1.2s', dur: '7.5s', size: 40, rotate: 45, color: '#7dd9d4' },
    ];

    const splashes = [
      { left: '15%', top: '25%', delay: '0s', dur: '8s', size: 180, color: '#fde8ee' },
      { left: '70%', top: '15%', delay: '2s', dur: '10s', size: 220, color: '#d7f5f2' },
      { left: '8%', top: '60%', delay: '1s', dur: '9s', size: 160, color: '#faf5ec' },
      { left: '82%', top: '55%', delay: '3s', dur: '11s', size: 200, color: '#fde8ee' },
      { left: '50%', top: '40%', delay: '1.5s', dur: '12s', size: 140, color: '#d7f5f2' },
    ];

    const frames = [
      { left: '20%', top: '40%', delay: '0.5s', dur: '9s', size: 60, color: '#f7a8c0' },
      { left: '65%', top: '35%', delay: '2.5s', dur: '8s', size: 50, color: '#b0ebe7' },
      { left: '35%', top: '75%', delay: '1.8s', dur: '10s', size: 55, color: '#ddc79e' },
    ];

    return { brushes, splashes, frames };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
      {/* base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-cream-50 via-blush-50 to-teal-50" />

      {/* watercolor splashes */}
      {elements.splashes.map((s, i) => (
        <div
          key={`splash-${i}`}
          className="absolute rounded-full blur-3xl animate-splash"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            backgroundColor: s.color,
            animationDelay: s.delay,
            animationDuration: s.dur,
          }}
        />
      ))}

      {/* floating paintbrushes */}
      {elements.brushes.map((b, i) => (
        <div
          key={`brush-${i}`}
          className="absolute animate-floatY"
          style={{
            left: b.left,
            top: b.top,
            animationDelay: b.delay,
            animationDuration: b.dur,
            transform: `rotate(${b.rotate}deg)`,
          }}
        >
          <svg width={b.size} height={b.size} viewBox="0 0 48 48" fill="none">
            <rect x="20" y="6" width="8" height="26" rx="2" fill="#c9ad7d" />
            <rect x="18" y="30" width="12" height="10" rx="2" fill="#8B5E3C" />
            <path d="M18 40 Q24 48 30 40 L30 40 L18 40 Z" fill={b.color} />
            <rect x="22" y="10" width="4" height="20" rx="1" fill="#fff" opacity="0.3" />
          </svg>
        </div>
      ))}

      {/* floating canvas frames */}
      {elements.frames.map((f, i) => (
        <div
          key={`frame-${i}`}
          className="absolute animate-floatX"
          style={{
            left: f.left,
            top: f.top,
            animationDelay: f.delay,
            animationDuration: f.dur,
          }}
        >
          <div
            className="rounded-lg border-4 shadow-lg shadow-ink-900/5"
            style={{
              width: f.size,
              height: f.size * 1.2,
              borderColor: f.color,
              backgroundColor: '#fff',
            }}
          >
            <div className="m-1 h-[calc(100%-8px)] rounded bg-gradient-to-br from-blush-100 to-teal-100" />
          </div>
        </div>
      ))}

      {/* subtle dot pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle, #3d3d36 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
}
