import { Bookmark, Heart, Play, UserRound } from 'lucide-react';
import { Modal } from './ui';
import type { Character } from '../types';
import type { Store } from '../store';

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${n}`;
}

export function PreviewModal({
  c, onClose, store, onStart,
}: {
  c: Character | null;
  onClose: () => void;
  store: Store;
  onStart: (c: Character) => void;
}) {
  const { t, state, toggle } = store;
  if (!c) return null;
  const followed = state.follows.includes(c.id);
  const bookmarked = state.bookmarks.includes(c.id);

  return (
    <Modal open={!!c} onClose={onClose} wide>
      <div className="grid sm:grid-cols-[240px_1fr]">
        <div className="relative aspect-[3/4] sm:aspect-auto sm:h-full">
          <img src={c.image} alt={c.name} className="h-56 w-full object-cover sm:h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-transparent to-transparent" />
        </div>
        <div className="p-6 sm:p-8">
          <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">{t('preview')}</div>
          <h2 className="mt-2 text-2xl font-extrabold text-white">{c.name}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-mist">
            <span className="inline-flex items-center gap-1.5">
              <UserRound size={12} className="text-gold" /> {c.creator}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Heart size={12} className="text-crimson-soft" /> {fmt(c.interactions)} {t('interactions')}
            </span>
          </div>

          <p dir="auto" className="mt-5 text-sm leading-relaxed text-mist-bright/90">{c.hook}</p>

          <div className="mt-5">
            <div className="text-xs font-bold uppercase tracking-widest text-mist/60">{t('bio')}</div>
            <p dir="auto" className="mt-2 max-h-32 overflow-y-auto pe-1 text-sm leading-relaxed text-mist">{c.bio}</p>
          </div>

          <div className="mt-5">
            <div className="text-xs font-bold uppercase tracking-widest text-mist/60">{t('greeting')}</div>
            <div dir="auto" className="mt-2 rounded-2xl border border-white/[0.07] bg-ink-900/70 p-4 text-sm italic leading-relaxed text-mist-bright/90">
              “{c.greeting}”
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {c.tags.map((tg) => (
              <span key={tg} className="tag-pill">{tg}</span>
            ))}
          </div>

          <div className="mt-7 flex items-center gap-3">
            <button className="btn-primary flex-1 !py-3" onClick={() => onStart(c)}>
              <Play size={16} /> {t('startChat')}
            </button>
            <button
              onClick={() => toggle('follows', c.id)}
              className={`btn-ghost !p-3 ${followed ? '!border-crimson/50 !text-crimson-soft' : ''}`}
              aria-label={t('follow')}
              title={followed ? t('following') : t('follow')}
            >
              <Heart size={16} fill={followed ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={() => toggle('bookmarks', c.id)}
              className={`btn-ghost !p-3 ${bookmarked ? '!border-gold/50 !text-gold' : ''}`}
              aria-label={t('bookmark')}
              title={bookmarked ? t('bookmarked') : t('bookmark')}
            >
              <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
