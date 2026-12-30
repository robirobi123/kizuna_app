import { useState } from 'react';
import { ImagePlus, Sparkles, UserRound, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../seed';
import { Empty, SectionTitle } from './ui';
import type { Category } from '../types';
import type { Store } from '../store';

export function CreatePage({ store, toast, charMode = true }: { store: Store; toast: (m: string) => void; charMode?: boolean }) {
  const { t, state } = store;
  const [tab, setTab] = useState<'char' | 'persona'>(charMode ? 'char' : 'persona');

  // character form
  const [name, setName] = useState('');
  const [hook, setHook] = useState('');
  const [bio, setBio] = useState('');
  const [greeting, setGreeting] = useState('');
  const [tags, setTags] = useState('');
  const [cat, setCat] = useState<Category>('romance');
  const [image, setImage] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('female');
  const [genres, setGenres] = useState('');

  // persona form
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');

  const myChars = state.characters.filter((c) => c.custom);
  const myPersonas = state.personas;

  const pickFile = (f: File | null) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setImage(String(r.result));
    r.readAsDataURL(f);
  };

  const submitChar = () => {
    if (!name.trim() || !hook.trim()) return;
    store.upsertCharacter({
      name: name.trim(),
      hook: hook.trim(),
      bio: bio.trim() || hook.trim(),
      greeting: greeting.trim() || '…',
      image: image.trim() || 'https://images.pexels.com/photos/12945178/pexels-photo-12945178.jpeg?auto=compress&cs=tinysrgb&w=600',
      gallery: image.trim() ? [image.trim()] : [],
      tags: tags.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4),
      gender,
      genres: genres.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4),
      category: cat,
      creator: '@you',
    });
    setName(''); setHook(''); setBio(''); setGreeting(''); setTags(''); setImage(''); setGenres('');
    toast(t('save'));
  };

  const submitPersona = () => {
    if (!pName.trim()) return;
    store.upsertPersona({ name: pName.trim(), desc: pDesc.trim() });
    setPName(''); setPDesc('');
    toast(t('save'));
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pb-28 pt-6 sm:px-6">
      <div className="mb-6 flex gap-2">
        <button onClick={() => setTab('char')} className={`flex-1 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${tab === 'char' ? 'border-gold/60 bg-gold/10 text-gold-soft' : 'border-white/10 bg-white/[0.03] text-mist'}`}>
          <Sparkles size={14} className="me-1.5 inline" /> {t('createChar')}
        </button>
        <button onClick={() => setTab('persona')} className={`flex-1 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${tab === 'persona' ? 'border-gold/60 bg-gold/10 text-gold-soft' : 'border-white/10 bg-white/[0.03] text-mist'}`}>
          <UserRound size={14} className="me-1.5 inline" /> {t('createPersona')}
        </button>
      </div>

      {tab === 'char' ? (
        <div className="glass space-y-4 rounded-3xl p-6">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-mist">{t('charImage')}</label>
            <div className="flex items-center gap-3">
              <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-ink-900">
                {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : (
                  <div className="flex h-full items-center justify-center text-mist/40"><ImagePlus size={16} /></div>
                )}
              </div>
              <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" className="field flex-1" />
              <label className="btn-ghost shrink-0 cursor-pointer">
                {t('upload')}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
              </label>
            </div>
          </div>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('charName')} className="field" />
          <input value={hook} onChange={(e) => setHook(e.target.value)} placeholder={t('charHook')} className="field" />
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder={t('charBio')} rows={3} className="field resize-none" />
          <textarea value={greeting} onChange={(e) => setGreeting(e.target.value)} placeholder={t('charGreeting')} rows={2} className="field resize-none" />
          <div className="grid grid-cols-2 gap-3">
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder={t('charTags')} className="field" />
            <select value={cat} onChange={(e) => setCat(e.target.value as Category)} className="field">
              {CATEGORIES.filter((c) => c !== 'trending' && c !== 'new').map((c) => (
                <option key={c} value={c} className="bg-ink-900">{t(c)}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select value={gender} onChange={(e) => setGender(e.target.value as 'male' | 'female' | 'other')} className="field">
              <option value="female" className="bg-ink-900">{t('girls')}</option>
              <option value="male" className="bg-ink-900">{t('boys')}</option>
              <option value="other" className="bg-ink-900">{t('allGenders')} / {t('none')}</option>
            </select>
            <input value={genres} onChange={(e) => setGenres(e.target.value)} placeholder={t('genres')} className="field" />
          </div>
          <button onClick={submitChar} className="btn-primary w-full !py-3">{t('save')}</button>
        </div>
      ) : (
        <div className="glass space-y-4 rounded-3xl p-6">
          <input value={pName} onChange={(e) => setPName(e.target.value)} placeholder={t('personaName')} className="field" />
          <textarea value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder={t('personaDesc')} rows={3} className="field resize-none" />
          <button onClick={submitPersona} className="btn-primary w-full !py-3">{t('save')}</button>
        </div>
      )}

      {tab === 'char' ? (
        <div className="mt-8">
          <SectionTitle>{t('myChars')}</SectionTitle>
          {myChars.length === 0 ? <Empty text={t('noChars')} /> : (
            <div className="space-y-2">
              {myChars.map((c) => (
                <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-ink-800/60 p-3">
                  <img src={c.image} alt="" className="h-12 w-9 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-white">{c.name}</div>
                    <div className="truncate text-xs text-mist">{c.hook}</div>
                  </div>
                  <button onClick={() => store.deleteCharacter(c.id)} className="btn-ghost !p-2 text-crimson-soft" aria-label={t('delete')}><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8">
          <SectionTitle>{t('myPersonas')}</SectionTitle>
          {myPersonas.length === 0 ? <Empty text={t('noPersonas')} /> : (
            <div className="space-y-2">
              {myPersonas.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-ink-800/60 p-3">
                  <UserRound size={18} className="text-gold" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-white">{p.name}</div>
                    <div className="truncate text-xs text-mist">{p.desc || '—'}</div>
                  </div>
                  <button onClick={() => store.deletePersona(p.id)} className="btn-ghost !p-2 text-crimson-soft" aria-label={t('delete')}><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
