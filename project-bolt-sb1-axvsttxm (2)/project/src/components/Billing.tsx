import { useEffect, useState } from 'react';
import { Check, Crown, Gem, Play, Sparkles } from 'lucide-react';
import { Modal, GemIcon } from './ui';
import type { Store } from '../store';
import type { Plan } from '../types';

export function PlansModal({
  open, onClose, store, toast,
}: {
  open: boolean;
  onClose: () => void;
  store: Store;
  toast: (m: string) => void;
}) {
  const { t, state, setPlan } = store;

  const tiers: { id: Plan; price: string; name: string; perks: string[]; icon: typeof Gem; hot?: boolean }[] = [
    { id: 'free', price: '$0', name: t('freePlan'), icon: Gem, perks: [t('adsFree') === '' ? '' : `${t('continueChat')} · ${t('exploreAll')}`] },
    { id: 'plus', price: '$9.99', name: t('plusPlan'), icon: Sparkles, hot: true, perks: [t('noAds'), t('premiumModelsN')] },
    { id: 'ultra', price: '$16.99', name: t('ultraPlan'), icon: Crown, perks: [t('noAds'), t('monthlyGems')] },
  ];

  return (
    <Modal open={open} onClose={onClose}>
      <div className="p-6 sm:p-8">
        <div className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t('membership')}</div>
        <h2 className="text-2xl font-extrabold text-white">{t('plans')}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {tiers.map(({ id, price, name, perks, icon: Icon, hot }) => {
            const active = state.plan === id;
            return (
              <div
                key={id}
                className={`relative flex flex-col rounded-3xl border p-5 transition-colors ${
                  active
                    ? 'border-gold/60 bg-gold/[0.06] shadow-glowGold'
                    : hot
                      ? 'border-crimson/40 bg-crimson/[0.05]'
                      : 'border-white/10 bg-ink-800/60'
                }`}
              >
                {hot && !active && (
                  <span className="absolute -top-2.5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 rounded-full bg-crimson px-3 py-0.5 text-[10px] font-bold text-white">
                    ★
                  </span>
                )}
                <Icon size={20} className={active ? 'text-gold' : hot ? 'text-crimson-soft' : 'text-mist'} />
                <div className="mt-3 font-bold text-white">{name}</div>
                <div className="mt-1 text-2xl font-extrabold">
                  {price}
                  <span className="text-xs font-medium text-mist">{t('perMo')}</span>
                </div>
                <ul className="mt-4 flex-1 space-y-2">
                  {perks.filter(Boolean).map((p) => (
                    <li key={p} className="flex items-start gap-2 text-xs text-mist">
                      <Check size={13} className="mt-0.5 shrink-0 text-gold" /> {p}
                    </li>
                  ))}
                </ul>
                <button
                  disabled={active}
                  onClick={() => {
                    setPlan(id);
                    toast(t('activated'));
                  }}
                  className={`mt-5 ${active ? 'btn-ghost opacity-70' : hot ? 'btn-primary' : 'btn-ghost'} w-full`}
                >
                  {active ? t('currentPlan') : t('activate')}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

export function AdModal({ open, onDone, t }: { open: boolean; onDone: () => void; t: (k: string) => string }) {
  const [left, setLeft] = useState(5);
  useEffect(() => {
    if (!open) return;
    setLeft(5);
    const iv = setInterval(() => setLeft((n) => (n <= 1 ? 0 : n - 1)), 1000);
    return () => clearInterval(iv);
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-ink-950/90 backdrop-blur" />
      <div className="glass-strong relative w-full max-w-md overflow-hidden rounded-3xl p-8 text-center shadow-glass animate-fade-up">
        <div className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">{t('adNotice')}</div>
        <div className="mx-auto mt-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-gold/30 bg-gold/10">
          <Play size={36} className="animate-pulse-soft text-gold" />
        </div>
        <p className="mt-6 text-sm text-mist">
          {t('adIn')} <span className="font-bold text-gold-soft">{left}{t('sec')}</span>
        </p>
        <button className="btn-gold mt-6 w-full" disabled={left > 0} onClick={onDone}>
          {t('continueWord')}
        </button>
      </div>
    </div>
  );
}

export function GemPrompt({
  open, onClose, onWatchAd, t,
}: {
  open: boolean;
  onClose: () => void;
  onWatchAd: () => void;
  t: (k: string) => string;
}) {
  return (
    <Modal open={open} onClose={onClose}>
      <div className="p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-gold/10">
          <GemIcon size={30} />
        </div>
        <h3 className="mt-5 text-xl font-bold text-white">{t('outOfGems')}</h3>
        <p className="mt-2 text-sm text-mist">{t('outOfGemsMsg')}</p>
        <div className="mt-6 flex flex-col gap-3">
          <button className="btn-gold w-full" onClick={onWatchAd}>
            <Play size={15} /> {t('watchAd')}
          </button>
          <a
            href="#wallet"
            onClick={onClose}
            className="btn-ghost w-full"
          >
            {t('openPlans')}
          </a>
        </div>
      </div>
    </Modal>
  );
}
