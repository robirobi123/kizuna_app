import { useEffect, useMemo, useState } from 'react';
import { Sparkles, Snowflake } from 'lucide-react';

/** Sakura blossom icon used everywhere Gems appear (winter theme). */
export function SakuraGem({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      {[0, 72, 144, 216, 288].map((r) => (
        <path
          key={r}
          transform={`rotate(${r} 12 12)`}
          d="M12 3.2c1.9 0 3.4 1.3 3.4 3.1 0 1.4-1 2.4-2.2 3.1l-1.2.8-1.2-.8C9.6 8.7 8.6 7.7 8.6 6.3c0-1.8 1.5-3.1 3.4-3.1Z"
          fill="url(#skg)"
          stroke="rgba(143,45,70,.4)"
          strokeWidth="0.5"
        />
      ))}
      <circle cx="12" cy="12" r="2" fill="#F3DDB8" />
      <defs>
        <linearGradient id="skg" x1="8" y1="3" x2="16" y2="20">
          <stop stopColor="#F6C6D3" />
          <stop offset="1" stopColor="#D9536F" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const PETAL_STYLES = [
  { left: '6%', dur: '11s', delay: '0s', size: 13, sway: '42px' },
  { left: '16%', dur: '14s', delay: '3s', size: 9, sway: '-30px' },
  { left: '27%', dur: '10s', delay: '6s', size: 15, sway: '55px' },
  { left: '38%', dur: '16s', delay: '1.5s', size: 8, sway: '-48px' },
  { left: '49%', dur: '12s', delay: '8s', size: 12, sway: '36px' },
  { left: '60%', dur: '15s', delay: '4.5s', size: 10, sway: '-40px' },
  { left: '71%', dur: '11.5s', delay: '9s', size: 14, sway: '50px' },
  { left: '82%', dur: '13.5s', delay: '2s', size: 9, sway: '-34px' },
  { left: '91%', dur: '12.5s', delay: '7s', size: 11, sway: '44px' },
];

/** Subtle falling sakura petals overlay; season-aware + user-toggleable. */
export function PetalLayer() {
  const enabled = usePetalEnabled();

  if (!enabled) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" aria-hidden>
      {PETAL_STYLES.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            animationDuration: p.dur,
            animationDelay: p.delay,
            ['--sway' as string]: p.sway,
          }}
        />
      ))}
    </div>
  );
}

const PETAL_KEY = 'kizuna.petals.v1';

/** Auto-on during the winter season (Dec–Feb), with a manual toggle persisted in localStorage. */
export function usePetalEnabled(): boolean {
  const [userPref, setUserPref] = useState<boolean | null>(() => {
    try {
      const raw = localStorage.getItem(PETAL_KEY);
      return raw === null ? null : raw === 'on';
    } catch {
      return null;
    }
  });

  const season = useMemo(() => {
    const m = new Date().getMonth(); // 0-based; Dec=11, Jan=0, Feb=1
    return m === 11 || m <= 1;
  }, []);

  useEffect(() => {
    const h = () => {
      try {
        const raw = localStorage.getItem(PETAL_KEY);
        setUserPref(raw === null ? null : raw === 'on');
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('kizuna:petals', h);
    return () => window.removeEventListener('kizuna:petals', h);
  }, []);

  return userPref ?? season;
}

export function setPetalPref(on: boolean) {
  try {
    localStorage.setItem(PETAL_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event('kizuna:petals'));
}

/** Small snowflake/sakura toggle button for the header. */
export function PetalToggle() {
  const enabled = usePetalEnabled();
  return (
    <button
      onClick={() => setPetalPref(!enabled)}
      title="Sakura petals"
      aria-label="Toggle sakura petals"
      className={`btn-ghost !rounded-full !p-2 ${enabled ? '!border-cherry/50 !text-cherry-soft' : ''}`}
    >
      {enabled ? <Sparkles size={15} /> : <Snowflake size={15} />}
    </button>
  );
}
