import { useEffect, useState } from 'react';
import {
  Home, MessageCircle, UserRound, Wallet, Globe, Trash2, Plus,
  Compass, Crown, Settings, PanelLeftClose, PanelLeftOpen, Heart,
} from 'lucide-react';
import { HomePage } from './HomePage';import { PreviewModal } from './PreviewModal';
import { ChatPage } from './ChatPage';
import { CreatePage } from './CreatePage';
import { WalletPage } from './WalletPage';
import { AdModal, PlansModal } from './Billing';
import { Empty, Toast } from './ui';
import { SakuraGem } from './Season';
import { LANGS } from '../i18n';
import { SakuraCrest } from './SakuraCrest';
import { PetalLayer, PetalToggle } from './Season';
import type { Character, Lang } from '../types';
import type { Store } from '../store';

type Tab = 'home' | 'chats' | 'following' | 'create' | 'personas' | 'wallet' | 'settings';

const SIDEBAR: { id: Tab; icon: typeof Home; key: string }[] = [
  { id: 'home', icon: Compass, key: 'explore' },
  { id: 'following', icon: Heart, key: 'follow' },
  { id: 'personas', icon: UserRound, key: 'personas' },
  { id: 'wallet', icon: Wallet, key: 'wallet' },
  { id: 'chats', icon: MessageCircle, key: 'chat' },
  { id: 'create', icon: Plus, key: 'create' },
];

export function Shell({ store }: { store: Store }) {
  const { t, state } = store;
  const [tab, setTab] = useState<Tab>('home');
  const [preview, setPreview] = useState<Character | null>(null);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [adOpen, setAdOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const toast = (m: string) => {
    setToastMsg(m);
    window.setTimeout(() => setToastMsg(null), 2200);
  };

  // Interstitial ad every 10 sent messages (free plan only)
  const [seenAds, setSeenAds] = useState(0);
  useEffect(() => {
    if (state.plan !== 'free') return;
    const due = Math.floor(state.msgCount / 10);
    if (due > seenAds) {
      setSeenAds(due);
      setAdOpen(true);
    }
  }, [state.msgCount, state.plan, seenAds]);

  const startChat = (c: Character) => {
    setPreview(null);
    const id = store.openChat(c.id, null);
    setActiveChat(id);
  };

  const charOf = (charId: string) => state.characters.find((c) => c.id === charId);

  // Active chat view takes over the screen
  if (activeChat) {
    const c = charOf(state.chats.find((ch) => ch.id === activeChat)?.charId ?? '');
    if (c) {
      return (
        <>
          <ChatPage store={store} char={c} chatId={activeChat} onBack={() => setActiveChat(null)} toast={toast} />
          <Toast msg={toastMsg} />
        </>
      );
    }
  }

  const followed = state.characters.filter((c) => state.follows.includes(c.id));

  return (
    <div className="min-h-screen">
      <div className="flex">
        {/* Desktop sidebar */}
        <aside
          className={`sticky top-0 hidden h-screen shrink-0 flex-col border-e border-white/[0.06] bg-ink-900/70 backdrop-blur-xl transition-[width] duration-300 md:flex ${
            collapsed ? 'w-[72px]' : 'w-60'
          }`}
        >
          <div className="flex h-14 items-center gap-2 px-4">
            <SakuraCrest size={32} className="shrink-0 drop-shadow-[0_0_10px_rgba(200,29,58,.5)]" />
            {!collapsed && <span className="text-lg font-extrabold tracking-tight text-white">{t('appName')}</span>}
          </div>
          <nav className="mt-2 flex-1 space-y-1 px-3">
            {SIDEBAR.map(({ id, icon: Icon, key }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  title={t(key)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-gold/[0.12] text-gold-soft'
                      : 'text-mist/70 hover:bg-white/[0.05] hover:text-mist-bright'
                  }`}
                >
                  <Icon size={18} className={active ? 'drop-shadow-[0_0_8px_rgba(227,178,90,.5)]' : ''} />
                  {!collapsed && <span className="truncate">{t(key)}</span>}
                  {!collapsed && id === 'chats' && state.chats.length > 0 && (
                    <span className="ms-auto rounded-full bg-crimson/20 px-2 py-0.5 text-[10px] font-bold text-crimson-soft">
                      {state.chats.length}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              onClick={() => setPlansOpen(true)}
              title={t('plans')}
              className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-mist/70 transition-all duration-200 hover:bg-white/[0.05] hover:text-mist-bright"
            >
              <Crown size={18} />
              {!collapsed && <span className="truncate">{t('plans')}</span>}
            </button>
            <button
              onClick={() => setTab('settings')}
              title={t('language')}
              className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                tab === 'settings' ? 'bg-gold/[0.12] text-gold-soft' : 'text-mist/70 hover:bg-white/[0.05] hover:text-mist-bright'
              }`}
            >
              <Settings size={18} />
              {!collapsed && <span className="truncate">{t('language')}</span>}
            </button>
          </nav>
          <div className="border-t border-white/[0.06] p-3">
            {!collapsed && (
              <div className="mb-3 flex items-center justify-between rounded-2xl border border-gold/25 bg-gold/[0.07] px-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-soft">
                  <SakuraGem size={13} /> {state.gems}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-mist/60">{t(state.plan === 'free' ? 'freePlan' : state.plan === 'plus' ? 'plusPlan' : 'ultraPlan')}</span>
              </div>
            )}
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold text-mist/60 transition hover:bg-white/[0.05] hover:text-mist-bright"
            >
              {collapsed ? <PanelLeftOpen size={16} /> : <><PanelLeftClose size={16} /> {t('back')}</>}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Top bar */}
          <header className="glass sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/[0.06] px-4">
            <span className="flex items-center gap-2 md:hidden">
              <SakuraCrest size={30} className="shrink-0 drop-shadow-[0_0_10px_rgba(200,29,58,.5)]" />
              <span className="text-lg font-extrabold tracking-tight text-white">{t('appName')}</span>
            </span>
            <div className="hidden text-sm font-bold text-mist-bright md:block">
              {t(tab === 'home' ? 'explore' : tab)}
            </div>
            <div className="flex-1" />
            <div className="flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold-soft">
              <SakuraGem size={13} /> {state.gems}
            </div>
            <PetalToggle />
            <div className="relative">
              <button onClick={() => setLangOpen((o) => !o)} className="btn-ghost !rounded-full !p-2" aria-label={t('language')}>
                <Globe size={15} />
              </button>
              {langOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setLangOpen(false)} />
                  <div className="glass-strong absolute end-0 top-full z-40 mt-2 w-44 overflow-hidden rounded-2xl shadow-glass animate-fade-up">
                    {LANGS.map((l) => (
                      <button
                        key={l.id}
                        onClick={() => {
                          store.setLang(l.id as Lang);
                          setLangOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-xs transition-colors hover:bg-white/[0.06] ${
                          state.lang === l.id ? 'bg-gold/[0.08] font-bold text-gold-soft' : 'text-mist-bright'
                        }`}
                      >
                        <span>{l.flag}</span> {l.native}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </header>

          {tab === 'home' && (
            <HomePage store={store} onPreview={setPreview} onCreate={() => setTab('create')} />
          )}

          {tab === 'chats' && (
            <div className="mx-auto max-w-2xl px-4 pb-28 pt-6 sm:px-6">
              <h2 className="mb-4 text-lg font-bold text-mist-bright">{t('chatsTitle')}</h2>
              {state.chats.length === 0 ? (
                <Empty text={t('emptyChats')} />
              ) : (
                <div className="space-y-2">
                  {[...state.chats]
                    .sort((a, b) => b.updatedAt - a.updatedAt)
                    .map((ch) => {
                      const c = charOf(ch.charId);
                      if (!c) return null;
                      const last = ch.messages[ch.messages.length - 1];
                      return (
                        <div
                          key={ch.id}
                          className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-ink-800/60 p-3 transition hover:border-gold/30"
                        >
                          <button onClick={() => setActiveChat(ch.id)} className="flex min-w-0 flex-1 items-center gap-3 text-start">
                            <img src={c.image} alt="" className="h-12 w-12 rounded-full border border-white/10 object-cover" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-white">{c.name}</div>
                              <div className="truncate text-xs text-mist/70">{last?.text ?? t('newChat')}</div>
                            </div>
                          </button>
                          <button
                            onClick={() => store.deleteChat(ch.id)}
                            className="btn-ghost !p-2 text-crimson-soft"
                            aria-label={t('deleteChat')}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {tab === 'following' && (
            <div className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6">
              <h2 className="mb-4 text-lg font-bold text-mist-bright">{t('follow')}</h2>
              {followed.length === 0 ? (
                <Empty text={t('noChars')} />
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {followed.map((c) => (
                    <button key={c.id} onClick={() => setPreview(c)} className="card-frame text-start">
                      <div className="relative aspect-[3/4] overflow-hidden">
                        <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
                        <div className="absolute bottom-0 p-3">
                          <div className="truncate text-sm font-bold text-white">{c.name}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'create' && <CreatePage store={store} toast={toast} charMode />}
          {tab === 'personas' && <CreatePage store={store} toast={toast} charMode={false} />}

          {tab === 'wallet' && <WalletPage store={store} toast={toast} />}

          {tab === 'settings' && (
            <div className="mx-auto max-w-2xl px-4 pb-28 pt-6 sm:px-6">
              <h2 className="mb-4 text-lg font-bold text-mist-bright">{t('language')}</h2>
              <div className="glass grid gap-2 rounded-3xl p-4 sm:grid-cols-2">
                {LANGS.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => store.setLang(l.id as Lang)}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                      state.lang === l.id
                        ? 'border-gold/60 bg-gold/10 text-gold-soft'
                        : 'border-white/10 bg-white/[0.03] text-mist hover:bg-white/[0.07]'
                    }`}
                  >
                    <span className="text-base">{l.flag}</span> {l.native}
                    <span className="ms-auto text-[10px] font-medium uppercase tracking-wider text-mist/50">{l.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile bottom nav — compact */}
      <nav className="glass-strong fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t border-white/[0.06] px-1 md:hidden">
        {([...SIDEBAR.slice(0, 4), { id: 'chats' as Tab, icon: MessageCircle, key: 'chat' }]).map(({ id, icon: Icon, key }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[9px] font-semibold transition-all duration-200 ${
                active ? 'text-gold' : 'text-mist/60'
              }`}
            >
              <Icon size={18} className={active ? 'drop-shadow-[0_0_8px_rgba(227,178,90,.6)]' : ''} />
              {t(key)}
            </button>
          );
        })}
      </nav>

      <PreviewModal c={preview} onClose={() => setPreview(null)} store={store} onStart={startChat} />
      <PetalLayer />
      <Toast msg={toastMsg} />
      <PlansModal open={plansOpen} onClose={() => setPlansOpen(false)} store={store} toast={toast} />
      <AdModal open={adOpen} onDone={() => setAdOpen(false)} t={t} />
    </div>
  );
}
