import { useEffect, useState } from 'react';
import { Crown, Play, PhoneOff, Mic, Volume2 } from 'lucide-react';
import { Modal } from './ui';
import { SakuraGem } from './Season';
import type { Character } from '../types';
import type { Store } from '../store';

export function CallModal({
  open,
  onClose,
  char,
  store,
  onWatchAd,
  onSubscribe,
}: {
  open: boolean;
  onClose: () => void;
  char: Character;
  store: Store;
  onWatchAd: () => void;
  onSubscribe: () => void;
}) {
  const { t, state } = store;
  const [inCall, setInCall] = useState(false);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    if (!open) {
      setInCall(false);
      setSecs(0);
    }
  }, [open]);

  useEffect(() => {
    if (!inCall) return;
    const iv = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [inCall]);

  if (!open) return null;

  const subscriber = state.plan !== 'free';
  const hasPass = Date.now() < Number(localStorage.getItem('kizuna.callPass') ?? 0);

  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');

  return (
    <Modal open={open} onClose={onClose}>
      <div className="p-8 text-center">
        {inCall ? (
          <>
            <div className="relative mx-auto h-24 w-24">
              <img src={char.image} alt={char.name} className="h-full w-full rounded-full border-2 border-cherry/60 object-cover" />
              <span className="absolute inset-0 animate-ping rounded-full border-2 border-cherry/30" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-white">{char.name}</h3>
            <p className="mt-1 text-xs tracking-widest text-cherry-soft">{mm}:{ss}</p>
            <div className="mt-7 flex items-center justify-center gap-4">
              <button className="btn-ghost !rounded-full !p-4" title={t('speak')}><Mic size={18} /></button>
              <button className="btn-ghost !rounded-full !p-4" title="Voice"><Volume2 size={18} /></button>
              <button
                onClick={() => setInCall(false)}
                className="inline-flex items-center justify-center rounded-full bg-crimson p-4 text-white shadow-glowCrimson transition hover:brightness-110"
                aria-label={t('back')}
              >
                <PhoneOff size={18} />
              </button>
            </div>
          </>
        ) : subscriber || hasPass ? (
          <>
            <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border border-cherry/40">
              <img src={char.image} alt={char.name} className="h-full w-full object-cover" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">{char.name}</h3>
            <p className="mt-1 text-xs text-mist">{hasPass ? t('callPassActive') : t('callReady')}</p>
            <button className="btn-gold mt-6 w-full !py-3" onClick={() => setInCall(true)}>
              <Volume2 size={16} /> {t('startCall')}
            </button>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-cherry/30 bg-cherry/10">
              <SakuraGem size={30} />
            </div>
            <h3 className="mt-5 text-xl font-bold text-white">{t('callLocked')}</h3>
            <p className="mt-2 text-sm text-mist">{t('callLockedMsg')}</p>
            <div className="mt-6 flex flex-col gap-3">
              <button className="btn-gold w-full" onClick={onWatchAd}>
                <Play size={15} /> {t('watchAd')}
              </button>
              <button className="btn-ghost w-full" onClick={onSubscribe}>
                <Crown size={15} /> {t('openPlans')}
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

/** Short timed ad that grants a temporary call pass. */
export function CallAdModal({ open, onDone, t }: { open: boolean; onDone: () => void; t: (k: string) => string }) {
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
        <div className="mx-auto mt-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-gold/30 bg-gold/10">
          <Play size={30} className="animate-pulse-soft text-gold" />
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
