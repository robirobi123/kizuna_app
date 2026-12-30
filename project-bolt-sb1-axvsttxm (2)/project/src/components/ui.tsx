import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open, onClose, children, wide,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
      <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div
        className={`glass-strong relative w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-glass animate-fade-up`}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 end-4 z-10 rounded-full border border-white/10 bg-ink-900/70 p-2 text-mist transition hover:bg-ink-700 hover:text-white"
        >
          <X size={16} />
        </button>
        {children}
      </div>
    </div>
  );
}

export function Toast({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] animate-fade-up">
      <div className="glass-strong rounded-full border-gold/40 px-5 py-2.5 text-sm font-medium text-gold-soft shadow-glowGold">
        {msg}
      </div>
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-lg font-bold text-mist-bright">{children}</h2>
      {action}
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/10 bg-ink-800/40 px-6 py-10 text-center text-sm text-mist/60">
      {text}
    </div>
  );
}

export function GemIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  // Winter theme: sakura blossom stands in for the gem.
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      {[0, 72, 144, 216, 288].map((r) => (
        <path
          key={r}
          transform={`rotate(${r} 12 12)`}
          d="M12 3.2c1.9 0 3.4 1.3 3.4 3.1 0 1.4-1 2.4-2.2 3.1l-1.2.8-1.2-.8C9.6 8.7 8.6 7.7 8.6 6.3c0-1.8 1.5-3.1 3.4-3.1Z"
          fill="url(#gemg)"
          stroke="rgba(143,45,70,.4)"
          strokeWidth="0.5"
        />
      ))}
      <circle cx="12" cy="12" r="2" fill="#F3DDB8" />
      <defs>
        <linearGradient id="gemg" x1="8" y1="3" x2="16" y2="20">
          <stop stopColor="#F6C6D3" />
          <stop offset="1" stopColor="#D9536F" />
        </linearGradient>
      </defs>
    </svg>
  );
}
