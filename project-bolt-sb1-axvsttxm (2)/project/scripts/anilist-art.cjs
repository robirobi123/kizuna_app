// One-off codemod: resolve each Kizuna character to a matching AniList
// character portrait (dark anime/manhwa aesthetic) and bake the CDN URLs
// into src/seed.ts. Also fetches 3 dark series banners for the hero carousel.
// Removes all Pollinations URLs.
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'src', 'seed.ts');

const MAP = {
  c1: 'Shouko Nishimiya',
  c2: 'Kaito Kuroba',
  c3: 'Albedo',
  c4: 'Mio Akiyama',
  c5: 'Kyoko Kirigiri',
  c6: 'Nana Osaki',
  c7: 'Hotaru Takegawa',
  c8: 'Taiga Aisaka',
  c9: 'Yuuko Ichihara',
  c10: 'Makunouchi Ippo',
  c11: 'Moka Akashiya',
  c12: 'Aigis',
  c13: 'Chika Fujiwara',
  m01: 'Daisuke Kambe',
  m02: 'Levi Ackerman',
  m03: 'Kousei Arima',
  m04: 'Zen Wistaria',
  m05: 'Kiba',
  m06: 'Kakashi Hatake',
  m07: 'Sinbad',
  m08: 'Yuta Okkotsu',
  m09: 'Haru Yoshida',
  m10: 'Alucard',
  m11: 'Takumi Fujiwara',
  m12: 'Kenzo Tenma',
  m13: 'Kyouya Ootori',
  m14: 'Lu Bu',
  m15: 'L Lawliet',
  m16: 'Sebastian Michaelis',
  m17: 'Ranmaru Kurosaki',
  m18: 'Ryo Asuka',
  m19: 'Gintoki Sakata',
  m20: 'Yatora Yaguchi',
  f01: 'Yor Forger',
  f02: 'Shirayuki',
  f03: 'Tomoe',
  f04: 'Kirari Momobami',
  f05: 'Chiaki Nanami',
  f06: 'Sucy Manbavaran',
  f07: 'Kaguya Shinomiya',
  f08: 'Yuki Mori',
  f09: 'Cocoa Hoto',
  f10: 'Seras Victoria',
  f11: 'Akane Tsunemori',
  f12: 'Sakura Kinomoto',
  f13: 'Ahiru Arima',
  f14: 'Violet Evergarden',
  f15: 'Nami',
  f16: 'Momo Ayase',
  f17: 'Kurumi Tokisaki',
  f18: 'Yuuko Kanoe',
  f19: 'Ochako Uraraka',
};

const BANNER_MEDIA = ['Jujutsu Kaisen', 'Cyberpunk Edgerunners', 'Chainsaw Man'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CHECKPOINT = path.join(__dirname, 'anilist-cache.json');
function loadCheckpoint() {
  try {
    return JSON.parse(fs.readFileSync(CHECKPOINT, 'utf8'));
  } catch {
    return { chars: {}, banners: [] };
  }
}

async function gql(query, variables) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    if (res.status === 429) {
      process.stdout.write('  (rate limited, waiting 25s...)\n');
      await sleep(25000);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    const json = await res.json();
    if (json.errors) {
      if (json.errors.some((e) => e.status === 429)) {
        process.stdout.write('  (rate limited, waiting 25s...)\n');
        await sleep(25000);
        continue;
      }
      throw new Error(JSON.stringify(json.errors));
    }
    return json.data;
  }
  throw new Error('rate limited: too many retries');
}

async function charImage(name) {
  const data = await gql(
    `query ($s: String) { Character(search: $s) { id name { full } image { large } } }`,
    { s: name },
  );
  const c = data?.Character;
  if (!c || !c.image?.large) throw new Error(`No image for "${name}"`);
  return { url: c.image.large, name: c.name.full, series: '?' };
}

async function bannerImage(title) {
  const data = await gql(
    `query ($s: String) { Media(search: $s, type: ANIME) { title { romaji } bannerImage coverImage { extraLarge } } }`,
    { s: title },
  );
  const m = data?.Media;
  const url = m?.bannerImage || m?.coverImage?.extraLarge;
  if (!url) throw new Error(`No banner for "${title}"`);
  return { url, series: m.title.romaji };
}

(async () => {
  const ck = loadCheckpoint();
  const resolved = {};
  const ids = Object.keys(MAP);
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    if (ck.chars[id]) {
      resolved[id] = ck.chars[id];
      continue;
    }
    const r = await charImage(MAP[id]);
    if (!r.url.includes('s4.anilist.co')) throw new Error(`unexpected image host for ${id}: ${r.url}`);
    resolved[id] = r;
    ck.chars[id] = r;
    fs.writeFileSync(CHECKPOINT, JSON.stringify(ck));
    process.stdout.write(`${i + 1}/${ids.length} ${id} <- ${r.name}\n`);
    await sleep(2200);
  }

  const banners = [];
  for (let i = 0; i < BANNER_MEDIA.length; i++) {
    const title = BANNER_MEDIA[i];
    if (ck.banners[i]) {
      banners.push(ck.banners[i]);
      continue;
    }
    const b = await bannerImage(title);
    banners.push(b);
    ck.banners[i] = b;
    fs.writeFileSync(CHECKPOINT, JSON.stringify(ck));
    process.stdout.write(`banner: ${b.series}\n`);
    await sleep(2200);
  }

  let src = fs.readFileSync(file, 'utf8');

  // Replace per-character image URLs (only when still pollinations-backed).
  for (const id of ids) {
    const re = new RegExp("(id: '" + id + "',[\\s\\S]*?image: )`https://image\\.pollinations\\.ai[^`]*`");
    if (!re.test(src)) continue; // already swapped on an earlier run
    src = src.replace(re, `$1'${resolved[id].url}'`);
  }

  // Collapse every gallery to empty (UI falls back to the main portrait).
  src = src.replace(/gallery: \[[^\]]*\],/gs, 'gallery: [],');

  // Replace the BANNERS block.
  const bannerEntries = banners
    .map((b) => {
      const known = {
      'Jujutsu Kaisen': ['Tokyo Midnight', 'Where every neon light hides a story'],
      'Cyberpunk: Edgerunners': ['Rain-soaked alleys', 'Mystery waits in the glow'],
      'Chainsaw Man': ['Shibuya after hours', 'Your story starts at midnight'],
    };
      const [t, s] = known[b.series] ?? [b.series, 'Dark stories after midnight'];
      return `  {\n    image: '${b.url}',\n    title: '${t}',\n    sub: '${s}',\n  },`;
    })
    .join('\n');
  const bannerRe = /export const BANNERS = \[[\s\S]*?\n\];/;
  if (!bannerRe.test(src)) throw new Error('BANNERS block not found');
  src = src.replace(bannerRe, `export const BANNERS = [\n${bannerEntries}\n];`);

  if (/pollinations/.test(src)) throw new Error('Pollinations URLs still present');

  fs.writeFileSync(file, src);
  console.log(`OK: baked ${ids.length} portraits + ${banners.length} banners.`);
})().catch((e) => {
  console.error('FAILED:', e.message);
  process.exit(1);
});
