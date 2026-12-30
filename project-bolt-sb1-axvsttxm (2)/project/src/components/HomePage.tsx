import { useEffect, useMemo, useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Sparkles, ImagePlus, Trash2, SlidersHorizontal } from 'lucide-react';
import { CharCard } from './CharCard';
import { InterestsModal } from './InterestsModal';
import { Empty, SectionTitle } from './ui';
import { CATEGORIES } from '../seed';
import type { Character, Category } from '../types';
import type { Store } from '../store';

export function HomePage({
  store, onPreview, onCreate,
}: {
  store: Store;
  onPreview: (c: Character) => void;
  onCreate: () => void;
}) {
  const { t, state } = store;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category>('trending');
  const [slide, setSlide] = useState(0);
  const [interestsOpen, setInterestsOpen] = useState(false);

  useEffect(() => {
    const iv = setInterval(() => setSlide((s) => (s + 1) % 3), 5200);
    return () => clearInterval(iv);
  }, []);

  const banners = useMemo(
    () => [
      { image: 'https://images.pexels.com/photos/18867525/pexels-photo-18867525.jpeg?auto=compress&cs=tinysrgb&w=1600', title: t('welcome'), sub: t('welcomeSub') },
      { image: 'https://images.pexels.com/photos/3048524/pexels-photo-3048524.jpeg?auto=compress&cs=tinysrgb&w=1600', title: t('exploreAll'), sub: t('tagline') },
      { image: 'https://images.pexels.com/photos/2816903/pexels-photo-2816903.jpeg?auto=compress&cs=tinysrgb&w=1600', title: t('kizuna'), sub: t('featured') },
    ],
    [t],
  );

  const mine = state.characters.filter((c) => c.custom);
  const list = useMemo(() => {
    let l = state.characters;
    // gender filter
    if (state.genderFilter !== 'all') {
      l = l.filter((c) =>
        state.genderFilter === 'female' ? c.gender !== 'male' : c.gender !== 'female',
      );
    }
    if (cat === 'trending') {
      // interests prioritize: characters matching more selected genres float up
      l = [...l].sort((a, b) => {
        const score = (c: typeof a) => c.genres.filter((g) => state.interests.includes(g)).length;
        const diff = score(b) - score(a);
        return diff !== 0 ? diff : b.interactions - a.interactions;
      });
    } else if (cat === 'new') l = [...l].reverse();
    else l = l.filter((c) => c.category === cat);
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      l = l.filter(
        (c) =>
          c.name.toLowerCase().includes(s) ||
          c.hook.toLowerCase().includes(s) ||
          c.tags.some((tg) => tg.toLowerCase().includes(s)) ||
          c.genres.some((g) => g.toLowerCase().includes(s)) ||
          c.creator.toLowerCase().includes(s),
      );
    }
    return l;
  }, [state.characters, state.genderFilter, state.interests, cat, q]);

  const genderBtn = (id: 'all' | 'male' | 'female', label: string) => (
    <button
      key={id}
      onClick={() => store.setGenderFilter(id)}
      className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold leading-none transition-all duration-200 ${
        state.genderFilter === id
          ? 'border-crimson/60 bg-crimson/15 text-crimson-soft'
          : 'border-white/10 bg-white/[0.03] text-mist hover:bg-white/[0.08]'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="pb-28 md:pb-12">
      {/* Compact featured banner */}
      <div className="relative mx-4 mt-4 overflow-hidden rounded-2xl border border-white/[0.08] sm:mx-6">
        {banners.map((b, i) => (
          <div key={i} className={`transition-opacity duration-700 ${i === slide ? 'block' : 'hidden'}`}>
            <img src={b.image} alt="" className="h-32 w-full object-cover object-[center_35%] sm:h-44" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
            <div className="absolute bottom-0 p-4 sm:p-5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-ink-950/60 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-gold backdrop-blur">
                <Sparkles size={9} /> {t('featured')}
              </div>
              <h2 className="mt-2 text-lg font-extrabold leading-tight text-white sm:text-2xl">{b.title}</h2>
              <p className="hidden text-xs text-mist sm:block">{b.sub}</p>
            </div>
          </div>
        ))}
        <div className="absolute bottom-3 end-4 flex gap-2">
          <button
            onClick={() => setSlide((s) => (s + 2) % 3)}
            className="rounded-full border border-white/15 bg-ink-950/60 p-1.5 text-white backdrop-blur transition hover:bg-ink-700"
            aria-label="Previous"
          >
            <ChevronLeft size={13} className="rtl:rotate-180" />
          </button>
          <button
            onClick={() => setSlide((s) => (s + 1) % 3)}
            className="rounded-full border border-white/15 bg-ink-950/60 p-1.5 text-white backdrop-blur transition hover:bg-ink-700"
            aria-label="Next"
          >
            <ChevronRight size={13} className="rtl:rotate-180" />
          </button>
        </div>
        <div className="absolute bottom-4 start-1/2 flex -translate-x-1/2 gap-1.5 rtl:translate-x-1/2">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === slide ? 'w-5 bg-gold' : 'w-1.5 bg-white/30'}`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Search + category pills — one aligned row */}
      <div className="sticky top-14 z-20 mt-4 bg-ink-900/85 px-4 py-2.5 backdrop-blur-lg sm:px-6">
        <div className="flex flex-nowrap items-center gap-3">
          <div className="relative min-w-0 shrink-0 basis-52 grow sm:basis-72">
            <Search size={16} className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2 text-mist/50" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('searchPh')}
              className="field !py-2 !ps-10 !text-xs"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-nowrap gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {genderBtn('all', t('allGenders'))}
            {genderBtn('male', t('boys'))}
            {genderBtn('female', t('girls'))}
            <span className="mx-1 my-auto h-5 w-px shrink-0 bg-white/10" />
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11px] font-semibold leading-none transition-all duration-200 ${
                  cat === c
                    ? 'border-gold/60 bg-gold/15 text-gold-soft shadow-glowGold'
                    : 'border-white/10 bg-white/[0.03] text-mist hover:bg-white/[0.08]'
                }`}
              >
                {t(c)}
              </button>
            ))}
            <button
              onClick={() => setInterestsOpen(true)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold leading-none transition-all duration-200 ${
                state.interests.length > 0
                  ? 'border-gold/60 bg-gold/15 text-gold-soft'
                  : 'border-white/10 bg-white/[0.03] text-mist hover:bg-white/[0.08]'
              }`}
              title={t('interestsTitle')}
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal size={11} /> {state.interests.length > 0 ? state.interests.length : t('myInterests')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* My characters */}
      {mine.length > 0 && (
        <div className="mt-6 px-4 sm:px-6">
          <SectionTitle>{t('myChars')}</SectionTitle>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {mine.map((c) => (
              <div key={c.id} className="relative">
                <CharCard c={c} onClick={() => onPreview(c)} />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    store.deleteCharacter(c.id);
                  }}
                  className="absolute top-3 start-3 rounded-full border border-white/15 bg-ink-950/70 p-1.5 text-crimson-soft backdrop-blur transition hover:bg-crimson hover:text-white"
                  aria-label={t('delete')}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="mt-6 px-4 sm:px-6">
        <SectionTitle action={
          <button onClick={onCreate} className="btn-ghost !px-3 !py-1.5 text-xs">
            <ImagePlus size={13} /> {t('createChar')}
          </button>
        }>
          {t(cat)}
        </SectionTitle>
        {list.length === 0 ? (
          <Empty text={t('noChars')} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
            {list.map((c) => (
              <CharCard key={c.id} c={c} onClick={() => onPreview(c)} />
            ))}
          </div>
        )}
      </div>
      <InterestsModal open={interestsOpen} onClose={() => setInterestsOpen(false)} store={store} />
    </div>
  );
}
