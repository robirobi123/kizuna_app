import { useState, useEffect, useCallback, useRef } from 'react';
import type { AppState, Character, Chat, Gender, Lang, Persona, Tx, Plan, Message } from './types';
import { SEED, TRENDING_IDS } from './seed';
import { translate, isRTL } from './i18n';

const KEY = 'kizuna.state.v1';

function fresh(): AppState {
  const characters = SEED.map((c) =>
    TRENDING_IDS.includes(c.id) ? { ...c, interactions: c.interactions + 4217 } : c,
  );
  return {
    lang: 'ar',
    gems: 320,
    plan: 'free',
    characters,
    personas: [],
    chats: [],
    msgCount: 0,
    transactions: [
      { id: 't0', type: 'bonus', label: 'Welcome bonus', amount: 320, at: Date.now() },
    ],
    firstBuys: [],
    follows: [],
    bookmarks: [],
    genderFilter: 'all',
    interests: [],
  };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = fresh();
    const stored = parsed.characters?.length ? parsed.characters : [];
    // Re-skin default characters with the latest curated art, preserving user edits/counts.
    const characters = stored.length
      ? stored.map((c) => {
          const seed = SEED.find((s) => s.id === c.id);
          return seed && !c.custom
            ? { ...seed, interactions: c.interactions, custom: false }
            : c;
        }).concat(SEED.filter((s) => !stored.some((c) => c.id === s.id)))
      : base.characters;
    return { ...base, ...parsed, characters };
  } catch {
    return fresh();
  }
}

function migrate(s: AppState): AppState {
  // Characters saved before gender/genres existed get sensible defaults.
  const characters = s.characters.map((c) => ({
    ...c,
    gender: c.gender ?? 'other',
    genres: c.genres ?? c.tags ?? [],
  }));
  return {
    ...s,
    characters,
    genderFilter: s.genderFilter ?? 'all',
    interests: s.interests ?? [],
  };
}

let counter = 0;
const uid = (p: string) => `${p}_${Date.now().toString(36)}${(counter++).toString(36)}`;

export function useStore() {
  const [state, setState] = useState<AppState>(() => migrate(load()));
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full — ignore */
    }
  }, [state]);

  const t = useCallback((key: string) => translate(state.lang, key), [state.lang]);

  const setLang = useCallback((lang: Lang) => setState((s) => ({ ...s, lang })), []);

  const setGenderFilter = useCallback(
    (g: AppState['genderFilter']) => setState((s) => ({ ...s, genderFilter: g })),
    [],
  );

  const toggleInterest = useCallback(
    (genre: string) =>
      setState((s) => ({
        ...s,
        interests: s.interests.includes(genre)
          ? s.interests.filter((g) => g !== genre)
          : [...s.interests, genre],
      })),
    [],
  );

  useEffect(() => {
    const dir = isRTL(state.lang) ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', state.lang);
  }, [state.lang]);

  const addGems = useCallback((n: number, label: string, type: Tx['type'] = 'topup') => {
    setState((s) => ({
      ...s,
      gems: s.gems + n,
      transactions: [{ id: uid('tx'), type, label, amount: n, at: Date.now() }, ...s.transactions],
    }));
  }, []);

  const spendGems = useCallback((n: number, label: string, type: Tx['type'] = 'model'): boolean => {
    let ok = false;
    setState((s) => {
      if (s.gems < n) return s;
      ok = true;
      return {
        ...s,
        gems: s.gems - n,
        transactions: [{ id: uid('tx'), type, label, amount: -n, at: Date.now() }, ...s.transactions],
      };
    });
    return ok;
  }, []);

  const setPlan = useCallback((plan: Plan) => {
    setState((s) => ({
      ...s,
      plan,
      transactions: [
        { id: uid('tx'), type: 'plan', label: `Membership: ${plan}`, amount: 0, at: Date.now() },
        ...s.transactions,
      ],
    }));
  }, []);

  const upsertCharacter = useCallback((c: Omit<Character, 'id' | 'interactions' | 'custom' | 'gender' | 'genres'> & { id?: string; gender?: Gender; genres?: string[] }) => {
    let id = c.id ?? '';
    setState((s) => {
      if (c.id) {
        return {
          ...s,
          characters: s.characters.map((x) => (x.id === c.id ? { ...x, ...c, id: c.id! } : x)),
        };
      }
      id = uid('cc');
      const nc: Character = { ...c, id, interactions: 0, custom: true, gender: c.gender ?? 'other', genres: c.genres ?? [] };
      return { ...s, characters: [nc, ...s.characters] };
    });
    return id;
  }, []);

  const deleteCharacter = useCallback((id: string) => {
    setState((s) => ({ ...s, characters: s.characters.filter((c) => c.id !== id), chats: s.chats.filter((ch) => ch.charId !== id) }));
  }, []);

  const upsertPersona = useCallback((p: Omit<Persona, 'id'> & { id?: string }) => {
    setState((s) => {
      if (p.id) return { ...s, personas: s.personas.map((x) => (x.id === p.id ? { ...x, ...p, id: p.id! } : x)) };
      return { ...s, personas: [...s.personas, { ...p, id: uid('ps') }] };
    });
  }, []);

  const deletePersona = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      personas: s.personas.filter((p) => p.id !== id),
      chats: s.chats.map((c) => (c.personaId === id ? { ...c, personaId: null } : c)),
    }));
  }, []);

  const getChat = useCallback(
    (charId: string, personaId: string | null): Chat | undefined =>
      state.chats.find((c) => c.charId === charId && (c.personaId ?? null) === (personaId ?? null)),
    [state.chats],
  );

  const openChat = useCallback((charId: string, personaId: string | null): string => {
    let chatId = '';
    setState((s) => {
      const existing = s.chats.find((c) => c.charId === charId && (c.personaId ?? null) === (personaId ?? null));
      if (existing) {
        chatId = existing.id;
        return s;
      }
      const char = s.characters.find((c) => c.id === charId);
      chatId = uid('ch');
      const chat: Chat = {
        id: chatId,
        charId,
        personaId,
        updatedAt: Date.now(),
        messages: char ? [{ id: uid('m'), role: 'ai', text: char.greeting, at: Date.now() }] : [],
      };
      return { ...s, chats: [chat, ...s.chats] };
    });
    return chatId;
  }, []);

  const appendMessage = useCallback((chatId: string, msg: Message) => {
    setState((s) => ({
      ...s,
      msgCount: s.msgCount + (msg.role === 'user' ? 1 : 0),
      chats: s.chats.map((c) =>
        c.id === chatId ? { ...c, messages: [...c.messages, msg], updatedAt: Date.now() } : c,
      ),
    }));
  }, []);

  const updateChat = useCallback((chatId: string, messages: Message[]) => {
    setState((s) => ({
      ...s,
      chats: s.chats.map((c) => (c.id === chatId ? { ...c, messages, updatedAt: Date.now() } : c)),
    }));
  }, []);

  const deleteChat = useCallback((chatId: string) => {
    setState((s) => ({ ...s, chats: s.chats.filter((c) => c.id !== chatId) }));
  }, []);

  const toggle = useCallback((key: 'follows' | 'bookmarks', id: string) => {
    setState((s) => {
      const list = s[key];
      return { ...s, [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] };
    });
  }, []);

  const markFirstBuy = useCallback((pkgId: string) => {
    setState((s) => ({ ...s, firstBuys: [...s.firstBuys, pkgId] }));
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(KEY);
    setState(fresh());
  }, []);

  return {
    state, t, setLang, setGenderFilter, toggleInterest, addGems, spendGems, setPlan,
    upsertCharacter, deleteCharacter, upsertPersona, deletePersona,
    getChat, openChat, appendMessage, updateChat, deleteChat,
    toggle, markFirstBuy, reset, uid,
  };
}

export type Store = ReturnType<typeof useStore>;
