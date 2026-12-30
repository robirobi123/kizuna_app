import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown, Eraser, Info, Pencil, Pin, RefreshCw, Send,
  Volume2, X, Check, Phone,
} from 'lucide-react';
import { AdModal, GemPrompt, PlansModal } from './Billing';
import { CallModal, CallAdModal } from './CallModal';
import { GemIcon } from './ui';
import type { Character, Message, ModelDef } from '../types';
import type { Store } from '../store';

const MODELS: ModelDef[] = [
  { id: 'kizuna-lite', name: 'Kizuna Lite', premium: false, cost: 0 },
  { id: 'kizuna-core', name: 'Kizuna Core', premium: false, cost: 0 },
  { id: 'sakura-pro', name: 'Sakura Pro', premium: true, cost: 8 },
  { id: 'kitsune-max', name: 'Kitsune Max', premium: true, cost: 12 },
  { id: 'ronin-xl', name: 'Ronin XL', premium: true, cost: 15 },
  { id: 'kitsune-max2', name: 'Kitsune Max 2.0', premium: true, cost: 20, minPlan: 'plus' },
  { id: 'kaguya-ultra', name: 'Kaguya Ultra', premium: true, cost: 25, minPlan: 'plus' },
  { id: 'kizuna-omega', name: 'Kizuna Omega', premium: true, cost: 35, minPlan: 'ultra' },
];

const OPENROUTER_MODELS = [
  'prime-intellect/intellect-4:free',
  'recursive/flint-latest:free',
  'openrouter/free',
];

const AI_REPLIES = [
  '*a slow breath, eyes not leaving yours* …You always did say the unexpected thing.',
  'Heh. *looks away, hiding a smile* Give me a second to pretend that didn\'t affect me.',
  '*fingers tighten slightly* Say that again. Slower, this time.',
  'You\'re impossible. *soft laugh* And yet — here I am, still listening.',
  '*quiet for a moment* …I keep every word you say, you know. Every single one.',
  'Careful. *steps closer* Keep talking like that and I might start believing it.',
];

const STARTERS: Record<string, string[]> = {  c1: ['I kept my promise. Seven years.', 'Show me your sketchbook.', 'Why this shrine?'],
  c2: ['Who was following me?', 'I need somewhere to hide.', 'Why save me?'],
  c3: ['What does the curse take from you?', 'Ask me anything — I dare you.', 'How old are you, truly?'],
  c4: ['Sing something for me.', 'Your secret is safe with me.', 'Why rock music?'],
  c5: ['Show me case file 447.', 'Why the gloves, detective?', 'Who is the third victim?'],
  c6: ['I call in every night.', 'Sing the closing jingle.', 'How does the city sound at 2 a.m.?'],
  c7: ['Which lantern is mine?', 'I have nothing to hide.', 'Who else visits the inn?'],
  c8: ['I beat you this time.', 'I saw your notebook margins.', 'Study together — just us.'],
  c9: ['Do you remember the lighthouse?', 'Draw me a way home.', 'Who wrote this map?'],
  c10: ['Who hurt you this time?', 'Chapter five starts now.', 'Let me see your hands.'],
  c11: ['I came for the ballet.', 'Will you dance for me?', 'Why seat three?'],
  c12: ['What is the mission?', 'Your logs — show me.', 'How do you feel right now?'],
  c13: ['*pulls you into the rain* Like this?', 'You are out of inspiration', 'Let us write the confession scene.'],
  m01: ['This marriage means nothing to me.', 'Who was that on the phone?', 'Have dinner with me — properly.'],
  m02: ['I owe you my life.', 'The Emperor will find out.', 'Stay with me tonight.'],
  m03: ['Play something for me.', 'Why do you hate interviews?', 'I heard your new piece.'],
  m04: ['The guards are coming.', 'Run away with me.', 'Why risk seeing me?'],
  m05: ['I am not afraid of you.', 'What does fated mate mean?', 'The pack is watching us.'],
  m06: ['Who are you, really?', 'Take off the mask.', 'I trust you.'],
  m07: ['Your ex doesn\'t matter.', 'Come to the gala with me.', 'You can\'t buy me.'],
  m08: ['Show me the pact mark.', 'Does the bond hurt you?', 'I choose you too.'],
  m09: ['I knew the old you.', 'Who did this to you?', 'Come back to me.'],
  m10: ['Are you hungry?', 'A century is a long time.', 'Bite me. I mean it.'],
  m11: ['Race me, right now.', 'Where are we driving?', 'Be careful tonight.'],
  m12: ['Your chart is wrong.', 'Why do you avoid me?', 'Have dinner with me.'],
  m13: ['I will get the promotion.', 'Delete that text.', 'One dinner. No rivals.'],
  m14: ['You are a god.', 'Tell me about Olympus.', 'I am not afraid of storms.'],
  m15: ['Show me what you built.', 'Do not work all night.', 'Have you eaten today?'],
  m16: ['Who are you really protecting?', 'I heard something last night.', 'Thank you, Sebastian.'],
  m17: ['Sing me a verse.', 'You need to sleep.', 'I saw your new lyrics.'],
  m18: ['I can leave anytime.', 'Why did you pay my debt?', 'Say what you really want.'],
  m19: ['That is called television.', 'Let me teach you.', 'Stay in this era.'],
  m20: ['Paint me like your dreams.', 'Show me your canvases.', 'I am real. Touch my hand.'],
  f01: ['Lower the gun, Selena.', 'Who hired you?', 'Stay with me tonight.'],
  f02: ['The guards are searching.', 'You can stay here.', 'Half the treasury, remember?'],
  f03: ['I kept our promise.', 'Show me your true form.', 'I am not like other humans.'],
  f04: ['I would never betray you.', 'Who threatens the family?', 'Trust me. Just once.'],
  f05: ['Rematch. Tonight.', 'So you are ShadowKing\'s fan?', 'Move in with your gamer girl.'],
  f06: ['What does the elixir cost?', 'I pay with a memory.', 'Show me the shop.'],
  f07: ['You are perfect to me.', 'No cameras tonight.', 'I liked your worst interview.'],
  f08: ['What do you need, Captain?', 'I fixed the oxygen recycler.', 'We will make it home.'],
  f09: ['The usual, please.', 'Can I stay till close?', 'Tell me your story, Hana.'],
  f10: ['Lower the dagger.', 'I am not like them.', 'Hunt me, then.'],
  f11: ['The Crimson Rose strikes tonight.', 'Check the alley camera.', 'It was me, detective.'],
  f12: ['I see you, Sakura.', 'Stay awake for me.', 'Spring is here.'],
  f13: ['Dance for me, Elena.', 'You will get the role.', 'Let me bandage your feet.'],
  f14: ['Run the diagnostic again.', 'That is called caring.', 'I will hide you.'],
  f15: ['Show me the map, Captain.', 'I decoded a symbol.', 'Sail with me forever.'],
  f16: ['Those cookies smell amazing.', 'I heard noises last night.', 'Invite me in, Sofia.'],
  f17: ['Read my cards.', 'I do not believe in fate.', 'Show me the Lovers.'],
  f18: ['Are you really here?', 'Who are you waiting for?', 'I will stay till morning.'],
  f19: ['You ARE the hero.', 'Your secret is safe.', 'Patrol with me tonight.'],
};

async function fetchOpenRouterReply(
  char: Character,
  history: Message[],
  personaName?: string,
): Promise<string | null> {
  const apiKey = (import.meta as { env?: Record<string, string | undefined> }).env
    ?.VITE_OPENROUTER_API_KEY;
  if (!apiKey) return null;

  const systemPrompt = [
    `You are roleplaying as ${char.name}.`,
    char.bio ? `Bio: ${char.bio}` : '',
    personaName ? `The user's persona is ${personaName}.` : '',
    `CRITICAL ROLEPLAY RULES: You must ALWAYS stay fully in character as ${char.name}. Never break character, never mention being an AI, model, or assistant, never give out-of-character disclaimers. Reply in roleplay style with actions in asterisks where fitting.`,
    'LANGUAGE RULE: Detect the language of the user\'s latest message and ALWAYS reply in that same language. For example, if the user writes in Arabic, reply in Arabic; if in French, reply in French; if in Spanish, reply in Spanish. This overrides the character\'s greeting language and applies to every reply.',
    'Stay in character, keep responses concise and engaging.',
  ]
    .filter(Boolean)
    .join('\n');

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-12).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text,
    })),
  ];

  for (const model of OPENROUTER_MODELS) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Kizuna',
        },
        body: JSON.stringify({ model, messages }),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content === 'string' && content.trim()) {
        return content.trim();
      }
    } catch {
      // Try next fallback model
    }
  }
  return null;
}

export function ChatPage({
  store, char, chatId, onBack, toast,
}: {
  store: Store;
  char: Character;
  chatId: string;
  onBack: () => void;
  toast: (m: string) => void;
}) {
  const { t, state, spendGems, addGems, appendMessage, updateChat, uid } = store;
  const chat = state.chats.find((c) => c.id === chatId);

  const [input, setInput] = useState('');
  const [model, setModel] = useState<ModelDef>(MODELS[0]);
  const [modelOpen, setModelOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [adOpen, setAdOpen] = useState(false);
  const [gemOpen, setGemOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [callAdOpen, setCallAdOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [typing, setTyping] = useState(false);
  const [showActions, setShowActions] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const msgs = useMemo(() => chat?.messages ?? [], [chat]);
  const persona = state.personas.find((p) => p.id === chat?.personaId) ?? null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs.length, typing]);

  const sent = useMemo(() => msgs.filter((m) => m.role === 'user').length, [msgs]);

  const fail = () => {
    setGemOpen(true);
  };

  const fallbackReply = () => AI_REPLIES[Math.floor(Math.random() * AI_REPLIES.length)];

  const runModel = async (extraUserText?: string) => {
    if (model.premium) {
      const ok = spendGems(model.cost, `${t('model')}: ${model.name}`, 'model');
      if (!ok) {
        fail();
        return;
      }
    }
    setTyping(true);
    const history: Message[] = extraUserText
      ? [...msgs, { id: 'tmp', role: 'user', text: extraUserText, at: Date.now() }]
      : msgs;

    const reply = (await fetchOpenRouterReply(char, history, persona?.name)) ?? fallbackReply();
    const alt = fallbackReply();
    appendMessage(chatId, {
      id: uid('m'),
      role: 'ai',
      text: reply,
      at: Date.now(),
      variants: [reply, alt],
      variantIdx: 0,
    });
    setTyping(false);
  };

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    appendMessage(chatId, { id: uid('m'), role: 'user', text, at: Date.now() });
    void runModel(text);
  };

  const regenerate = async (m: Message) => {
    if (model.premium) {
      const ok = spendGems(model.cost, `${t('regenerate')} · ${model.name}`, 'model');
      if (!ok) {
        fail();
        return;
      }
    }
    setTyping(true);
    const idx = msgs.findIndex((x) => x.id === m.id);
    const contextMsgs = idx > 0 ? msgs.slice(0, idx) : msgs;
    const reply = (await fetchOpenRouterReply(char, contextMsgs, persona?.name)) ?? fallbackReply();
    const v = m.variants && m.variants.length ? [...m.variants, reply] : [m.text, reply];
    const next = msgs.map((x) =>
      x.id === m.id ? { ...x, text: reply, variants: v, variantIdx: v.length - 1 } : x,
    );
    updateChat(chatId, next);
    setTyping(false);
  };

  const saveEdit = (m: Message) => {
    updateChat(chatId, msgs.map((x) => (x.id === m.id ? { ...x, text: editText } : x)));
    setEditing(null);
  };

  const del = (m: Message) => updateChat(chatId, msgs.filter((x) => x.id !== m.id));

  const pin = (m: Message) => {
    updateChat(chatId, msgs.map((x) => (x.id === m.id ? { ...x, pinned: !x.pinned } : x)));
    toast(m.pinned ? t('unpin') : t('savedMemory'));
  };

  const onAdDone = () => {
    setAdOpen(false);
    addGems(15, t('adWatched'), 'ad');
    setGemOpen(false);
  };

  const watchAd = () => {
    setGemOpen(false);
    setAdOpen(true);
  };

  const premiumLocked = (m: ModelDef) => !!m.minPlan && state.plan !== 'ultra' && state.plan !== 'plus';

  const pinnedMsgs = msgs.filter((m) => m.pinned);

  return (
    <div className="flex h-[calc(100vh-56px)] md:h-screen flex-col">
      {/* Header */}
      <div className="glass sticky top-0 z-20 flex items-center gap-3 border-b border-white/[0.06] px-4 py-3">
        <button onClick={onBack} className="btn-ghost !rounded-full !p-2" aria-label={t('back')}>
          <X size={16} className="rtl:rotate-180" />
        </button>
        <img src={char.image} alt={char.name} className="h-10 w-10 rounded-full border border-gold/30 object-cover" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-white">{char.name}</div>
          <div className="truncate text-[11px] text-mist/70">
            {typing ? <span className="animate-pulse-soft text-gold-soft">{t('aiTyping')}</span> : persona ? `${t('selectPersona')} ${persona.name}` : t('tagline')}
          </div>
        </div>
        <div className="hidden items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold-soft sm:flex">
          <GemIcon size={13} /> {state.gems}
        </div>
        {/* Model selector */}
        <div className="relative">
          <button
            onClick={() => setModelOpen((o) => !o)}
            className="btn-ghost !px-3 !py-1.5 text-xs"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${model.premium ? 'bg-gold' : 'bg-emerald-400'}`} />
            <span className="max-w-24 truncate">{model.name}</span>
            <ChevronDown size={12} />
          </button>
          {modelOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setModelOpen(false)} />
              <div className="glass-strong absolute end-0 top-full z-40 mt-2 w-60 overflow-hidden rounded-2xl shadow-glass animate-fade-up">
                <div className="border-b border-white/[0.06] px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-mist/60">
                  {t('model')}
                </div>
                {MODELS.map((m) => {
                  const locked = premiumLocked(m);
                  return (
                    <button
                      key={m.id}
                      disabled={locked}
                      onClick={() => {
                        setModel(m);
                        setModelOpen(false);
                        if (m.premium) toast(`${m.name} · ${t('modelSwapped')}`);
                      }}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-start text-xs transition-colors ${
                        locked ? 'cursor-not-allowed opacity-35' : 'hover:bg-white/[0.06]'
                      } ${model.id === m.id ? 'bg-gold/[0.08] text-gold-soft' : 'text-mist-bright'}`}
                    >
                      <span className="flex items-center gap-2">
                        <span className={`h-1.5 w-1.5 rounded-full ${m.premium ? 'bg-gold' : 'bg-emerald-400'}`} />
                        {m.name}
                      </span>
                      <span className="text-[10px] text-mist/70">
                        {locked ? `${t('plus')}/${t('ultra')}` : m.premium ? `💎 ${m.cost}` : t('freeBasic')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
        <button onClick={() => setDrawer(true)} className="btn-ghost !rounded-full !p-2" aria-label={t('info')}>
          <Info size={15} />
        </button>
      </div>

      {/* Messages */}
      <div className="relative flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto flex max-w-2xl flex-col gap-4">
          {msgs.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                <div className="group relative max-w-[85%] sm:max-w-[75%]">
                  {m.pinned && (
                    <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-gold">
                      <Pin size={10} /> {t('pinned')}
                    </div>
                  )}
                  {editing === m.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="field !py-2"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && saveEdit(m)}
                      />
                      <button onClick={() => saveEdit(m)} className="btn-gold !p-2.5" aria-label={t('saveEdit')}>
                        <Check size={14} />
                      </button>
                    </div>
                  ) : (
                    <div
                      dir="auto"
                      onClick={() => setShowActions(showActions === m.id ? null : m.id)}
                      className={`cursor-pointer rounded-3xl px-4 py-3 text-sm leading-relaxed transition-all ${
                        isUser
                          ? 'rounded-ee-md bg-crimson-deep/70 text-white'
                          : 'rounded-es-md border border-white/[0.07] bg-ink-800/80 text-mist-bright'
                      } ${m.pinned ? 'ring-1 ring-gold/40' : ''}`}
                    >
                      {m.text}
                    </div>
                  )}

                  {/* Actions */}
                  {showActions === m.id && editing !== m.id && (
                    <div className={`absolute top-full z-10 mt-1.5 flex items-center gap-1 rounded-full border border-white/10 bg-ink-900/95 px-2 py-1 shadow-glass backdrop-blur animate-fade-in ${isUser ? 'end-0' : 'start-0'}`}>
                      {!isUser && (
                        <button onClick={() => void regenerate(m)} title={`${t('regenerate')} — ${t('swipeHint')}`} className="rounded-full p-1.5 text-mist transition hover:bg-white/10 hover:text-gold">
                          <RefreshCw size={13} />
                        </button>
                      )}
                      <button onClick={() => { setEditing(m.id); setEditText(m.text); }} title={t('edit')} className="rounded-full p-1.5 text-mist transition hover:bg-white/10 hover:text-gold">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => pin(m)} title={m.pinned ? t('unpin') : t('pin')} className={`rounded-full p-1.5 transition hover:bg-white/10 ${m.pinned ? 'text-gold' : 'text-mist hover:text-gold'}`}>
                        <Pin size={13} />
                      </button>
                      <button onClick={() => { toast('TTS — soon'); }} title={t('speak')} className="rounded-full p-1.5 text-mist transition hover:bg-white/10 hover:text-gold">
                        <Volume2 size={13} />
                      </button>
                      <button onClick={() => del(m)} title={t('delete')} className="rounded-full p-1.5 text-mist transition hover:bg-white/10 hover:text-crimson-soft">
                        <Eraser size={13} />
                      </button>
                    </div>
                  )}

                  {/* Variant dots for AI messages */}
                  {!isUser && m.variants && m.variants.length > 1 && (
                    <div className={`mt-1.5 flex gap-1 ${isUser ? 'justify-end' : ''}`}>
                      {m.variants.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => updateChat(chatId, msgs.map((x) => (x.id === m.id ? { ...x, variantIdx: i, text: x.variants?.[i] ?? x.text } : x)))}
                          className={`h-1.5 w-1.5 rounded-full transition-colors ${(m.variantIdx ?? 0) === i ? 'bg-gold' : 'bg-white/20 hover:bg-white/40'}`}
                          aria-label={`${t('variants')} ${i + 1}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {typing && (
            <div className="flex justify-start">
              <div className="rounded-3xl rounded-es-md border border-white/[0.07] bg-ink-800/80 px-4 py-3">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold/70" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Quick starter prompts */}
      {msgs.length <= 1 && !typing && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-10 flex justify-center px-4">
          <div className="pointer-events-auto flex max-w-2xl flex-nowrap gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(STARTERS[char.id] ?? ['Tell me a story.', 'Who are you, really?', 'Let\'s begin.']).map((s) => (
              <button
                key={s}
                onClick={() => {
                  setInput('');
                  appendMessage(chatId, { id: uid('m'), role: 'user', text: s, at: Date.now() });
                  void runModel(s);
                }}
                className="shrink-0 whitespace-nowrap rounded-full border border-gold/30 bg-ink-850/90 px-3.5 py-2 text-[11px] font-medium text-gold-soft backdrop-blur transition hover:border-gold/60 hover:bg-gold/10"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Composer */}
      <div className="glass border-t border-white/[0.06] px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder={t('typeMsg')}
            className="field flex-1"
          />
          <button
            onClick={() => setCallOpen(true)}
            className="btn-ghost !p-3 !text-cherry-soft hover:!border-cherry/50"
            aria-label={t('call')}
            title={t('call')}
          >
            <Phone size={16} />
          </button>
          <button onClick={send} disabled={!input.trim()} className="btn-primary !p-3" aria-label={t('send')}>
            <Send size={16} className="rtl:-scale-x-100" />
          </button>
        </div>
      </div>

      {/* Info / Gallery drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm animate-fade-in" onClick={() => setDrawer(false)} />
          <div className="glass-strong absolute end-0 top-0 flex h-full w-full max-w-sm flex-col overflow-y-auto border-s border-white/10 p-6 animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-white">{char.name}</h3>
              <button onClick={() => setDrawer(false)} className="btn-ghost !p-2" aria-label="Close"><X size={14} /></button>
            </div>
            <img src={char.image} alt="" className="aspect-[3/4] w-full rounded-2xl border border-white/10 object-cover" />
            <div className="mt-5 text-xs font-bold uppercase tracking-widest text-mist/60">{t('bio')}</div>
            <p dir="auto" className="mt-2 text-sm leading-relaxed text-mist">{char.bio}</p>
            <div className="mt-5 text-xs font-bold uppercase tracking-widest text-mist/60">{t('gallery')}</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(char.gallery?.length ? char.gallery : [char.image]).map((g, i) => (
                <img key={i} src={g} alt="" className="aspect-square w-full rounded-xl border border-white/10 object-cover" />
              ))}
            </div>
            {pinnedMsgs.length > 0 && (
              <>
                <div className="mt-5 text-xs font-bold uppercase tracking-widest text-mist/60">{t('pinned')}</div>
                <div className="mt-2 space-y-2">
                  {pinnedMsgs.map((m) => (
                    <div key={m.id} className="flex items-start gap-2 rounded-xl border border-gold/20 bg-gold/[0.05] p-3 text-xs text-mist-bright/90">
                      <Pin size={12} className="mt-0.5 shrink-0 text-gold" /> {m.text}
                    </div>
                  ))}
                </div>
              </>
            )}
            <div className="mt-auto pt-6">
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-ink-900/70 px-4 py-3 text-xs">
                <span className="text-mist">{t('msgs')}: <b className="text-gold-soft">{sent}</b></span>
                <span className="inline-flex items-center gap-1.5 font-bold text-gold-soft"><GemIcon size={12} /> {state.gems}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interstitial ad every 10 sent messages, free plan only */}
      <AdModal open={adOpen} onDone={onAdDone} t={t} />
      <GemPrompt open={gemOpen} onClose={() => setGemOpen(false)} onWatchAd={watchAd} t={t} />
      <CallModal
        open={callOpen}
        onClose={() => setCallOpen(false)}
        char={char}
        store={store}
        onWatchAd={() => setCallAdOpen(true)}
        onSubscribe={() => {
          setCallOpen(false);
          setPlansOpen(true);
        }}
      />
      <CallAdModal
        open={callAdOpen}
        onDone={() => {
          setCallAdOpen(false);
          localStorage.setItem('kizuna.callPass', String(Date.now() + 30 * 60 * 1000));
          setCallOpen(true);
          toast(t('callPass'));
        }}
        t={t}
      />
      <PlansModal open={plansOpen} onClose={() => setPlansOpen(false)} store={store} toast={toast} />
    </div>
  );
}export function speakReply(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1;
  utter.pitch = 1;
  window.speechSynthesis.speak(utter);
}
