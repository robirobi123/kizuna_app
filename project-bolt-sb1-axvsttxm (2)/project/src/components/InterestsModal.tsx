import { SlidersHorizontal, Check, Pencil } from 'lucide-react';
import { Modal } from './ui';
import { GENRE_GROUPS } from '../seed';
import type { Store } from '../store';

export function InterestsModal({
  open, onClose, store,
}: {
  open: boolean;
  onClose: () => void;
  store: Store;
}) {
  const { t, state, toggleInterest } = store;

  return (
    <Modal open={open} onClose={onClose}>
      <div className="p-6 sm:p-8">
        <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-cherry-soft">Kizuna</div>
        <h2 className="mt-1 text-2xl font-extrabold text-white">{t('interestsTitle')}</h2>

        {/* My interests */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold uppercase tracking-widest text-mist/60">{t('myInterests')}</div>
            <span className="inline-flex items-center gap-1 text-[10px] text-mist/50">
              <Pencil size={10} /> {t('edit')}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {state.interests.length === 0 && (
              <p className="text-xs text-mist/50">{t('interestsHint')}</p>
            )}
            {state.interests.map((g) => (
              <button
                key={g}
                onClick={() => toggleInterest(g)}
                className="inline-flex items-center gap-1.5 rounded-full border border-cherry/60 bg-cherry/15 px-3.5 py-1.5 text-xs font-semibold text-cherry-soft transition hover:bg-cherry/25"
              >
                {t(`genre.${g}`) === `genre.${g}` ? g : t(`genre.${g}`)} <Check size={11} />
              </button>
            ))}
          </div>
        </div>

        {/* Discover more — grouped */}
        <div className="mt-7">
          <div className="text-xs font-bold uppercase tracking-widest text-mist/60">{t('discoverMore')}</div>
          <div className="mt-3 space-y-5">
            {GENRE_GROUPS.map((grp) => (
              <div key={grp.key}>
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mist/40">{t(grp.key)}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {grp.items.map((g) => {
                    const on = state.interests.includes(g);
                    const label = t(`genre.${g}`) === `genre.${g}` ? g : t(`genre.${g}`);
                    return (
                      <button
                        key={g}
                        onClick={() => toggleInterest(g)}
                        className={`rounded-2xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                          on
                            ? 'border-cherry/60 bg-cherry/15 text-cherry-soft shadow-glowGold'
                            : 'border-white/10 bg-white/[0.03] text-mist hover:border-cherry/40 hover:bg-white/[0.07]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button onClick={onClose} className="btn-gold mt-7 w-full !py-3">
          <SlidersHorizontal size={15} /> {t('save')}
        </button>
      </div>
    </Modal>
  );
}
