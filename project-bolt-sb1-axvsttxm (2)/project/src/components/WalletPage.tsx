import { useState } from 'react';
import { BadgeCheck, Crown, Gem, History, Sparkles, X } from 'lucide-react';
import { Modal, GemIcon, SectionTitle } from './ui';
import { PlansModal } from './Billing';
import type { Store } from '../store';

const PACKS = [
  { id: 'p200', gems: 200, price: '$1.99' },
  { id: 'p1000', gems: 1000, price: '$9.99' },
  { id: 'p1500', gems: 1500, price: '$14.99' },
  { id: 'p3000', gems: 3000, price: '$29.99' },
  { id: 'p5000', gems: 5000, price: '$49.99' },
  { id: 'p10000', gems: 10000, price: '$99.99' },
];

export function WalletPage({ store, toast }: { store: Store; toast: (m: string) => void }) {
  const { t, state } = store;
  const [plansOpen, setPlansOpen] = useState(false);
  const [txOpen, setTxOpen] = useState(false);
  const [checkout, setCheckout] = useState<(typeof PACKS)[number] | null>(null);

  const planName = state.plan === 'ultra' ? t('ultraPlan') : state.plan === 'plus' ? t('plusPlan') : t('freePlan');

  const confirmBuy = () => {
    if (!checkout) return;
    const bonus = state.firstBuys.includes(checkout.id) ? 0 : checkout.gems;
    store.markFirstBuy(checkout.id);
    store.addGems(checkout.gems + bonus, `${checkout.gems} ${t('gems')}${bonus ? ` + ${bonus} ★` : ''}`, 'topup');
    setCheckout(null);
    toast(t('purchased'));
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pb-28 pt-6 sm:px-6">
      {/* Balance card */}
      <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-gradient-to-br from-ink-800 via-ink-850 to-ink-900 p-6 shadow-glass">
        <div className="absolute -end-10 -top-10 h-40 w-40 rounded-full bg-gold/10 blur-3xl" />
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-[0.25em] text-mist/70">{t('balance')}</div>
          <button onClick={() => setTxOpen(true)} className="btn-ghost !px-3 !py-1.5 text-xs">
            <History size={13} /> {t('txHistory')}
          </button>
        </div>
        <div className="mt-4 flex items-end gap-3">
          <GemIcon size={38} />
          <span className="text-5xl font-extrabold tracking-tight text-white">{state.gems.toLocaleString()}</span>
          <span className="pb-1.5 text-sm font-medium text-mist">{t('gems')}</span>
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-bold text-gold-soft">
          {state.plan === 'free' ? <Gem size={12} /> : state.plan === 'plus' ? <Sparkles size={12} /> : <Crown size={12} />}
          {t('membership')}: {planName}
        </div>
      </div>

      {/* Membership banner */}
      <button
        onClick={() => setPlansOpen(true)}
        className="group mt-5 flex w-full items-center justify-between overflow-hidden rounded-3xl border border-crimson/30 bg-gradient-to-r from-crimson-deep/40 via-ink-800 to-ink-800 p-5 text-start transition hover:border-crimson/60 rtl:bg-gradient-to-l"
      >
        <div>
          <div className="flex items-center gap-2 font-bold text-white">
            <Crown size={16} className="text-gold" /> {t('plans')}
          </div>
          <p className="mt-1 text-xs text-mist">{t('noAds')} · {t('premiumModelsN')} · {t('monthlyGems')}</p>
        </div>
        <span className="btn-gold !px-4 !py-2 text-xs">{t('openPlans')}</span>
      </button>

      {/* Top-up grid */}
      <div className="mt-8">
        <SectionTitle>{t('topUp')}</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PACKS.map((p) => {
            const first = !state.firstBuys.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => setCheckout(p)}
                className="relative flex flex-col items-center rounded-3xl border border-white/[0.08] bg-ink-800/60 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-glowGold"
              >
                {first && (
                  <span className="absolute -top-2.5 rounded-full bg-gradient-to-r from-crimson to-gold px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow-glowCrimson">
                    {t('firstBonus')}
                  </span>
                )}
                <GemIcon size={26} className="mt-2" />
                <div className="mt-3 text-lg font-extrabold text-white">{p.gems.toLocaleString()}</div>
                <div className="text-[10px] uppercase tracking-widest text-mist/60">{t('gems')}</div>
                <div className="mt-3 rounded-full border border-gold/40 bg-gold/10 px-4 py-1 text-sm font-bold text-gold-soft">
                  {p.price}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Transactions drawer */}
      {txOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm animate-fade-in" onClick={() => setTxOpen(false)} />
          <div className="glass-strong absolute end-0 top-0 h-full w-full max-w-sm overflow-y-auto border-s border-white/10 p-6 animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-white">{t('txHistory')}</h3>
              <button onClick={() => setTxOpen(false)} className="btn-ghost !p-2" aria-label="Close"><X size={14} /></button>
            </div>
            {state.transactions.length === 0 ? (
              <p className="text-sm text-mist/60">{t('noTx')}</p>
            ) : (
              <div className="space-y-2">
                {state.transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-ink-800/60 px-4 py-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm text-mist-bright">{tx.label}</div>
                      <div className="text-[10px] text-mist/60">{new Date(tx.at).toLocaleString()}</div>
                    </div>
                    <span className={`text-sm font-bold ${tx.amount >= 0 ? 'text-emerald-400' : 'text-crimson-soft'}`}>
                      {tx.amount >= 0 ? '+' : ''}{tx.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout modal */}
      <Modal open={!!checkout} onClose={() => setCheckout(null)}>
        {checkout && (
          <div className="p-8 text-center">
            <BadgeCheck size={40} className="mx-auto text-gold" />
            <h3 className="mt-4 text-xl font-bold text-white">{t('checkout')}</h3>
            <p className="mt-2 text-sm text-mist">
              {checkout.gems.toLocaleString()} {t('gems')}
              {state.firstBuys.includes(checkout.id) ? '' : ` + ${checkout.gems.toLocaleString()} ★`}
            </p>
            <div className="my-6 rounded-2xl border border-white/10 bg-ink-900/70 px-4 py-3 text-sm text-mist">
              {checkout.price} · simulated checkout
            </div>
            <div className="flex gap-3">
              <button onClick={() => setCheckout(null)} className="btn-ghost flex-1">{t('cancel')}</button>
              <button onClick={confirmBuy} className="btn-gold flex-1">{t('buy')}</button>
            </div>
          </div>
        )}
      </Modal>

      <PlansModal open={plansOpen} onClose={() => setPlansOpen(false)} store={store} toast={toast} />
    </div>
  );
}
