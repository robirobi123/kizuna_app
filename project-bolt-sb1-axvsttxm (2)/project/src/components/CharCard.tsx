import { MessageCircle } from 'lucide-react';
import type { Character } from '../types';

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${n}`;
}

export function CharCard({ c, onClick }: { c: Character; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="card-frame group relative block w-full text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <img
          src={c.image}
          alt={c.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-crimson-deep/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="absolute top-3 end-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink-950/60 px-2.5 py-1 text-[10px] font-semibold text-mist-bright backdrop-blur-md">
            <MessageCircle size={11} className="text-gold" />
            {fmt(c.interactions)}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 dir="ltr" className="truncate text-base font-bold text-white">{c.name}</h3>
          <p dir="ltr" className="mt-1 line-clamp-2 text-xs leading-relaxed text-mist">{c.hook}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {c.tags.slice(0, 2).map((tg) => (
              <span key={tg} className="tag-pill">{tg}</span>
            ))}
          </div>
        </div>
      </div>
    </button>
  );
}
