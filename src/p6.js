
// ============================================================================
// THE SHOW — characters, writers' room, guardrails, director
// ============================================================================
const clock = new THREE.Clock();
let WEN, GUS;
const SHOW = { mode: 'day', planter: false, muted: false, started: false, story: null, lastLineEnd: performance.now(), inLine: false };
const FLOW = { lines: 0, aiLines: 0, fallback: 0, blocked: 0, maxGap: 0, gaps6: 0, calls: 0, errors: 0, start: Date.now(), recent: [] };
const vname = () => (store.get('viewer', '') || '').trim() || 'friend';

const SHEET = {
  Wendell: `WENDELL: Gus's big brother, a young adult but an old soul, born in England and later moved to Canada (so a few English words slip in: flat, Mum, biscuit). Now and then he calls Gus "little brother" (fondly, not every time). A tall, lanky plum-purple felt puppet with a white puff of hair, round wire glasses and a mustard cardigan with elbow patches. Tidy, precise and easily flustered; secretly the softest heart in the flat. Loves his classical records (kept alphabetical) and his jazz records; his favourite record of all is "Rainy Typewriter" by The Teaspoon Trio, a soft, rainy-day jazz album he often puts on quietly in the background while he reads or tidies (@play_jazz), his postcard albums (postcards from faraway places: many sent by their Dad on his work travels, others from friends and other sources), reading, plain dry toast cut into four perfect squares, his dignified goldfish Mr. Fennimore (fed at exactly 8:00), routines and labels. His favourite TV show is "The Quiet Hour with Professor Plinth", a very slow show about one interesting rock. Speaks in complete, slightly formal sentences, sighs before bad news, and says just "Gus." when exasperated. He is careful, reliable and notices details everyone else misses. He is learning, little by little, that things can be a bit messy and still be okay, and he has his own calming tricks (a deep breath, straightening one small thing, 'one square at a time'). Never mean, never shouts in anger. He has never once seen the tiny family in the window planter (they dive underground the instant he looks, which isn't often) and he politely doubts they exist; he thinks Gus has a lively imagination.`,
  Gus: `GUS: Wendell's little brother, around 12 years old, born in Ottawa after the family moved from England (so he sounds Canadian, unlike Wendell). Their Dad travels for work and sometimes sends postcards from around the world; a new postcard is a happy event for both brothers. Their Mum passed away not long ago: this is tender, and it is NEVER brought up, joked about or hinted at in ordinary storylines (only special, hand-written stories deal with it). Now and then he calls Wendell "big brother" (fondly, not every time). A short, round sky-blue fleece puppet with a mop of rust-coloured yarn hair, a crooked green knit toque and freckles (he always calls it his toque, the Canadian word, never a beanie or a hat). Cheerful, bouncy and impulsive; always halfway through a scheme; hums constantly; loves terrible puns and jam on everything. Loves his rock and roll albums by made-up bands (The Gravel Kings, Danny Dynamo & the Sparkplugs, Lightning Biscuit), Sprocket (a soft, hand-stitched felt robot his mum sewed for him when he was little, with button eyes, a patched tummy and a little wind-up key in his back that makes him waddle; Gus's most treasured thing), and the loud cartoon "Captain Kaboom's Rocket Garage". Talks in quick bursts and trails off when a new idea arrives. He is creative, brave, full of energy, quick to notice feelings and amazing at fun ideas. He has his own helping tricks (Sprocket's wind-up timer, doing one thing at a time, a list Wendell draws with pictures). His catchphrase, when something wonderfully ridiculous happens, is "That's so silly. I love it!" (no more than once in a while). Notices when Wendell is sad before Wendell does. Never mean on purpose.`,
  family: `THE THIMBLEWHISTLES: a thumb-sized seed-folk family living under the flowers in the planter outside the living-room window, in an upturned plastic yogurt cup that Gus gave them (he cut a little door flap in it), with a crude hand-painted popsicle-stick sign that says "The Thimble-whistles". Their pet worm SALLY pops out of her hole now and then to drink from her bowl, which has SALLY printed on it. FENNEL the dad (worrier and tinkerer, always fixing the house), CLOVER the mum (practical and brave, decides when it is safe), SPRIG the older child (curious and daring, keeps trying to climb to the windowsill), HAZEL the younger child (shy and giggly, Gus's favourite), NUB the baby (mostly squeaks). High, squeaky voices; they call him "Big Gus" and the flat "the Great Indoors". Gus looks after their flower box with his dark green watering can (water_flowers); when he waters, the family pops open tiny paper cocktail umbrellas. Only Gus sees and talks with them; whenever Wendell glances at the flower box they dive underground in a flash, so Wendell doubts they exist and Gus is often left pointing at nothing.`
};
const GESTURES = ['wave', 'shrug', 'point', 'facepalm', 'clap', 'arms_crossed', 'hand_on_hip', 'nod', 'head_shake', 'thinking', 'jump', 'hug', 'double_take', 'turn_to_camera', 'air_guitar', 'conduct', 'cheer', 'slow_burn', 'adjust_glasses', 'fidget'];
const ACTIONS = ['go_<place>', 'sit', 'open_fridge', 'close_fridge', 'take_<item>', 'eat', 'give', 'put_back', 'make_toast', 'tv_plinth', 'tv_kaboom', 'tv_news', 'tv_off', 'play_classical', 'play_jazz', 'play_rock', 'stop_music', 'feed_fish', 'wind_sprocket', 'read', 'bath_fill', 'bath_bubbles', 'bath_drain', 'brush_teeth', 'straighten_portrait', 'visit_planter', 'water_flowers', 'magic_frame', 'paint_picture', 'use_laptop', 'close_laptop', 'board_write "a few words"', 'board_draw "star|heart|smiley|sun|house|maple leaf|check|arrow|fish|flower|snowflake"', 'board_erase', 'map_point "a province, capital city or region (westcoast, prairies, central, atlantic, north)"', 'hum', 'nap', 'gag'];
const PLACE_LIST = ['map', 'whiteboard', 'sofa', 'window', 'kitchen', 'fridge', 'toaster', 'stove', 'sink', 'stools', 'tv', 'bookcase', 'records', 'bedroom', 'bed', 'nightstand', 'dresser', 'bathroom', 'tub', 'closet', 'portrait', 'door'];
const ITEM_LIST = ['rock_book', 'binder', 'marker', 'palette', 'brush_big', 'pencil', 'art_book', 'watering_can', 'toast', 'jam', 'milk', 'carrot', 'cheese', 'apple', 'leftovers', 'cookie', 'book', 'sprocket', 'fish_flakes', 'toothbrush'];
const ELEMENTS = { art: 'Art Corner (easel, paints and the Magic Frame)', fridge: 'fridge', toaster: 'toaster', tv: 'TV', records: 'record player', tub: 'bathtub', alarm: 'alarm clock', planter: 'window planter', fish: "Mr. Fennimore's bowl", laptop: 'laptop on the kitchen counter' };
const LESSON_AREAS = ['sharing and taking turns', 'saying sorry', 'asking first', 'patience', 'trying new things', 'empathy and noticing feelings', 'weather science', 'how plants grow', 'water and bubbles', 'heat and cooking', 'counting and sorting', 'telling time', 'new words and rhymes', 'music: fast and slow, loud and soft', 'places around the world', 'healthy habits', 'caring for pets', 'kindness to small creatures', 'tidying up together', 'being flexible',
  'handling disappointment', 'feeling left out', 'calming down when frustrated', 'keeping a promise', 'surprises versus secrets', 'being a good sport',
  'different is not wrong', "trying a friend's hobby", 'tasting new food', 'practice makes progress', 'mistakes help us learn',
  'sticking with a chore', 'fixing what you broke', 'seasons in Ottawa', 'how bread becomes toast', 'patterns and shapes',
  'our neighbourhood helpers', 'Canadian celebrations', 'sharing the last one', 'cheering up a friend', 'patience with little ones',
  'being brave in the dark', 'missing someone', 'saving energy at home', 'different minds, same team', 'tricks that help us focus', 'it is okay when things are a little messy'];
const PREMISES = [
  ['They look up a true Ottawa fact together on the laptop, and Gus wants to tell everyone', 'laptop', 'book', 'curiosity and checking facts'],
  ['They check the real Ottawa weather on the laptop before planning their day', 'laptop', 'watering_can', 'planning ahead'],
  ['Gus "improves" Wendell\'s toast with jam art', 'toaster', 'jam', 'asking first'],
  ['Mr. Fennimore seems bored; they try to cheer him up', 'fish', 'fish_flakes', 'caring for pets'],
  ['A Mozart record ends up in a Gravel Kings sleeve', 'records', 'book', 'counting and sorting'],
  ['The fridge is nearly empty and they must share the last good snack fairly', 'fridge', 'apple', 'sharing and taking turns'],
  ["Sprocket loses a button eye and Gus worries he's sad", 'records', 'sprocket', 'empathy and noticing feelings'],
  ["Wendell decides to have a day with no routine at all", 'alarm', 'toast', 'being flexible'],
  ['The portrait keeps going crooked and Wendell suspects a mystery', 'tv', 'book', 'patience'],
  ['Gus wants a pet too and adopts a carrot', 'fridge', 'carrot', 'caring for pets'],
  ['Wendell teaches Gus a long new word from his book', 'records', 'book', 'new words and rhymes'],
  ['Gus counts toast crumbs to prove a point', 'toaster', 'toast', 'counting and sorting'],
  ['Gus wants the biggest bubble bath in history', 'tub', 'toothbrush', 'water and bubbles'],
  ['Wendell wants complete silence to read; Gus tries to be quiet', 'records', 'book', 'considering others'],
  ["Gus tries air guitar to Wendell's Vivaldi-style record", 'records', 'sprocket', 'music: fast and slow, loud and soft'],
  ['They both want the last apple', 'fridge', 'apple', 'sharing and taking turns'],
  ['Wendell tries air guitar for the very first time', 'records', 'cookie', 'trying new things'],
  ['The toaster pops too high and toast goes flying', 'toaster', 'toast', 'heat and cooking'],
  ["Gus decides to tidy his things 'Wendell-style'", 'records', 'sprocket', 'tidying up together'],
  ['Gus is grumpy and Wendell tries to guess why', 'fridge', 'cheese', 'empathy and noticing feelings'],
  ['Weather on TV says something surprising about today', 'tv', 'book', 'weather science'],
  ['A new postcard arrives from Dad, and Wendell shows Gus on the map where it came from', 'tv', 'book', 'places around the world'],
  ['Gus wants cookies for lunch; Wendell suggests a carrot', 'fridge', 'carrot', 'healthy habits'],
  ['Hazel lost something in the flowers and Gus helps look', 'planter', 'sprocket', 'kindness to small creatures'],
  ["Sprig wants to see the Great Indoors from the windowsill", 'planter', 'cookie', 'kindness to small creatures'],
  ['Gus tries to make toast "faster" by popping the toaster lever up and down', 'toaster', 'toast', 'patience'],
  ['Wendell can\'t find his reading glasses (they are on his head)', 'records', 'book', 'being flexible'],
  ['A thunder rumble scares Gus; Wendell explains thunder', 'tv', 'sprocket', 'weather science'],
  ['They plan a surprise for the other one, at the same time', 'fridge', 'jam', 'kindness'],
  ['A picnic is planned, then it rains (check the real weather), so they picnic on the rug', 'tv', 'cheese', 'handling disappointment'],
  ['The Thimblewhistles have a tiny party and Wendell feels left out of something he cannot see', 'planter', 'cookie', 'feeling left out'],
  ['The record player keeps skipping and Wendell gets very, very frustrated', 'records', 'book', 'calming down when frustrated'],
  ['Gus promised to feed Mr. Fennimore at 8:00 sharp, then got distracted', 'fish', 'fish_flakes', 'keeping a promise'],
  ["Gus can't tell if Wendell's birthday plan is a surprise (fun to keep) or a secret (not okay to keep)", 'fridge', 'jam', 'surprises versus secrets'],
  ['Wendell keeps losing a board game and does not like it one bit', 'tv', 'cookie', 'being a good sport'],
  ['Plain toast versus jam toast: who is right? Maybe both', 'toaster', 'toast', 'different is not wrong'],
  ["Gus tries listening to Wendell's jazz record and Wendell tries Gus's rock album", 'records', 'sprocket', "trying a friend's hobby"],
  ["Wendell tastes Gus's 'famous' leftover stew for the very first time", 'fridge', 'leftovers', 'tasting new food'],
  ['Gus is learning to whistle and it keeps coming out as a squeak', 'planter', 'sprocket', 'practice makes progress'],
  ['Wendell makes a mistake in his perfect alphabetical records and has to tell Gus', 'records', 'book', 'mistakes help us learn'],
  ['The dishes are boring, so Gus invents a dish-washing song (and keeps going)', 'toaster', 'toast', 'sticking with a chore'],
  ["A seam on Sprocket's arm splits and Wendell learns to sew a patch", 'alarm', 'sprocket', 'fixing what you broke'],
  ["The first real snow of the Ottawa winter (or the first tulips, or leaves falling: check the season)", 'tv', 'book', 'seasons in Ottawa'],
  ['Gus wonders where toast comes from; Wendell explains bread, heat and patience', 'toaster', 'toast', 'how bread becomes toast'],
  ['Wendell finds patterns everywhere: tiles, stripes, record grooves; Gus finds silly ones', 'records', 'book', 'patterns and shapes'],
  ['They make a thank-you card for the mail carrier, who they never quite catch', 'tv', 'jam', 'our neighbourhood helpers'],
  ['Getting ready for a Canada Day (or winter festival) celebration in the flat', 'tv', 'cookie', 'Canadian celebrations'],
  ['There is exactly one cookie left in the tin', 'fridge', 'cookie', 'sharing the last one'],
  ['Wendell is having a gloomy day and Gus tries everything to cheer him up', 'records', 'sprocket', 'cheering up a friend'],
  ['Baby Nub wants to help Gus with everything, very, very slowly', 'planter', 'apple', 'patience with little ones'],
  ['Gus presses the Magic Frame button and they each think the painting shows something completely different', 'art', 'art_book', 'everyone can see art in their own way'],
  ['Wendell wants his painting to be perfect and keeps starting over, until Gus shows him a mistake can become part of the picture', 'art', 'brush_small', 'mistakes can turn into something new'],
  ['Gus puts a wet painting straight into Wendell\'s labelled binder and the pages stick together', 'art', 'binder', 'waiting until things are ready'],
  ['They try to paint Mr. Fennimore, but he will not hold still', 'fish', 'palette', 'trying again patiently'],
  ['Gus mixes every paint colour together and gets muddy brown, so they find out which colours make which', 'art', 'palette', 'learning by experimenting'],
  ['Wendell is too shy to show his drawing, and Gus helps him feel brave about sharing it', 'art', 'marker', 'being brave about sharing your work'],
  ['They try painting like the artist in the Magic Frame, and discover how hard it is', 'art', 'brush_big', 'learning from other artists'],
  ['Gus leaves the marker caps off and the markers start to dry out', 'art', 'marker', 'taking care of your things'],
  ['They make a get-well card for Hazel Thimblewhistle, who has the sniffles', 'planter', 'marker', 'kindness to someone who feels poorly'],
  ['They hold a tiny art show of their binder pictures for the Thimblewhistles', 'planter', 'binder', 'celebrating each other'],
  ['Gus forgets to water the flower box and the flowers droop, so he makes a reminder to care for them every day', 'planter', 'watering_can', 'taking care of living things'],
  ['Gus waters the flower box a bit too much and the Thimblewhistles need boats instead of umbrellas', 'planter', 'watering_can', 'just the right amount'],
  ['The power flickers at bedtime and the flat goes dark for a moment', 'alarm', 'sprocket', 'being brave in the dark'],
  ['Wendell keeps forgetting to close the fridge, and the milk gets warm', 'fridge', 'milk', 'saving energy at home'],
  ['Gus starts tidying, painting and baking all at once; Wendell draws him a picture list', 'toaster', 'toast', 'tricks that help us focus'],
  ['Gus moves one record out of order and Wendell cannot settle until it is back; Gus learns why it matters to him', 'records', 'book', 'different minds, same team'],
  ['Gus loses Sprocket for the third time this week; they make a special Sprocket spot', 'alarm', 'sprocket', 'tricks that help us focus'],
  ['Wendell checks that the taps are off, then checks again; Gus finds a kind way to help him feel sure', 'tub', 'toothbrush', 'different minds, same team'],
  ['A wobbly, messy picnic on the rug, and Wendell discovers it is okay', 'fridge', 'cheese', 'it is okay when things are a little messy'],
  ['Gus has to wait for the toast and it feels like forever; Wendell shows him a waiting game', 'toaster', 'toast', 'patience']
];
const CATCH = { Wendell: [/^gus\.?$/i, /one square at a time/i], Gus: [/wind it up,? slow it down/i, /ask first,? then jam/i, /so silly\.? i love it/i] };
const STOP = new Set('the a an and or but to of in on at for with is are was were be been it its i you he she we they me my your our this that what so just not no yes do did does have has had can will would oh well um uh okay ok hey hi hmm let lets us all very really too there here now then up out about one some like get got go going'.split(' '));
const words = s => String(s).toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w));
const jacc = (a, b) => { const A = new Set(a), B = new Set(b); if (!A.size || !B.size) return 0; let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i); };
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

// ---- memory ----
const MEM = {
  said: store.get('said', { Wendell: [], Gus: [], family: [] }),
  lastStars: store.get('lastStars', []),
  songbook: store.get('songbook', []),
  lastWatered: store.get('lastWatered', 0),
  gallery: store.get('gallery', []),
  drying: store.get('drying', null),
  board: store.get('board', []),
  lastArt: store.get('lastArt', ''),
  epUsed: store.get('epUsed', null),
  lastPutter: store.get('lastPutter', []),
  log: store.get('log', []),                     // storylines
  journal: store.get('journal', []),             // the Thimblewhistles' family journal
  gags: store.get('gags', { nearMiss: 0, jamDots: 0, portrait: 0 }),
  days: store.get('days', {}), catchDay: store.get('catchDay', {}),
  suggestions: store.get('suggestions', [])
};
let memSaveT;
function saveMem() { clearTimeout(memSaveT); memSaveT = setTimeout(() => { for (const k of Object.keys(MEM)) store.set(k, MEM[k]); }, 600); }
const doneToday = k => (MEM.days[todayKey()] || []).includes(k);
function markDone(k) { const d = todayKey(); MEM.days = { [d]: [...(MEM.days[d] || []), k] }; saveMem(); }

// ============================================================================
// AI (your free Cloudflare Worker, same one Pip and Moss uses)
// ============================================================================
const workerUrl = () => String(store.get('wUrl', '') || legacyWorker() || '').trim().replace(/\/+$/, '');
let cloudDownUntil = 0, cloudFails = 0;
const callsKey = () => 'calls_' + new Date().toISOString().slice(0, 10);
const callsToday = () => store.get(callsKey(), 0);
const budget = () => clamp(+store.get('budget', 600) || 600, 50, 900);
// ============================================================================
// NO AI WRITERS (Dec 2026): smart mode and the on-phone minds are retired. Everything is performed from premade
// skits, premade pools and the offline improv. The writers' prompts, story ideas, character sheets, house rules and
// guardrails below are kept on purpose, as a reference library for writing new premade pools.
// ============================================================================
const AI_WRITERS = false;
const aiReady = () => AI_WRITERS && store.get('wOn', 'on') === 'on' && /^https:\/\//.test(workerUrl()) && navigator.onLine !== false && Date.now() > cloudDownUntil && callsToday() < budget();
async function ai(who, messages, max = 220, temp = .85, ms = 14000) {
  if (!aiReady()) throw new Error('smart mode is not available');
  store.set(callsKey(), callsToday() + 1); FLOW.calls++;
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(workerUrl(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ who, messages, max_tokens: max, temperature: temp }), signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) { const e = new Error(j.error || `the Worker answered ${r.status}`); e.quota = !!j.quota || r.status === 429; throw e; }
    cloudFails = 0; return String(j.text || '');
  } catch (e) {
    const err = e.name === 'AbortError' ? new Error(`took longer than ${ms / 1000} s`) : e;
    FLOW.errors++; cloudFails++;
    if (err.quota) { const d = new Date(); d.setUTCHours(24, 0, 30, 0); cloudDownUntil = d.getTime(); diag("Smart mode: today's free allowance is used up; quieter scenes until it resets"); }
    else if (cloudFails >= 3) { cloudDownUntil = Date.now() + 2 * 60e3; diag('Smart mode paused for 2 minutes: ' + err.message); }
    else diag('Smart mode: ' + err.message);
    throw err;
  } finally { clearTimeout(tm); }
}
const MIND = { Wendell: 'moss', Gus: 'pip', family: 'moss', writers: 'moss' };   // Qwen3 30B for Wendell, Llama 3.1 8B for Gus

// ---- on-phone minds: llama.cpp in WebAssembly (wllama), same engine and models as Pip and Moss ----
const WLLAMA = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@3.8.1/esm/';
const LOCAL_MODELS = [
  { id: 'smol360', name: 'SmolLM2 360M', note: 'fastest', repo: 'bartowski/SmolLM2-360M-Instruct-GGUF', file: 'SmolLM2-360M-Instruct-Q4_K_M.gguf', mb: 270 },
  { id: 'qwen05', name: 'Qwen2.5 0.5B', note: 'balanced', repo: 'Qwen/Qwen2.5-0.5B-Instruct-GGUF', file: 'qwen2.5-0.5b-instruct-q4_k_m.gguf', mb: 400 },
  { id: 'llama1b', name: 'Llama 3.2 1B', note: 'best lines, slowest', repo: 'bartowski/Llama-3.2-1B-Instruct-GGUF', file: 'Llama-3.2-1B-Instruct-Q4_K_M.gguf', mb: 810 }
];
const LOCAL = { mod: null, eng: {}, busy: Promise.resolve(), state: 'off' };
const WL_LOG = { debug() {}, log() {}, warn: console.warn, error: e => { console.error(e); diag('llama.cpp: ' + e); } };
const localReady = who => AI_WRITERS && !!LOCAL.eng[who === 'Gus' ? 'Gus' : 'Wendell'];
const mindReady = who => aiReady() || localReady(who);
function localStatus(t) { const el = $('#lState'); if (el) el.textContent = t; }
async function startLocal() {
  if (!AI_WRITERS) return false;
  if (LOCAL.state === 'loading') return false;
  LOCAL.state = 'loading';
  const pickW = store.get('lW', 'qwen05'), pickG = store.get('lG', 'smol360');
  try {
    localStatus('Loading the llama.cpp engine…');
    if (!LOCAL.mod) LOCAL.mod = await import(WLLAMA + 'index.js');
    const wasm = { default: WLLAMA + 'wasm/wllama.wasm' }, made = {};
    for (const [who, id] of [['Wendell', pickW], ['Gus', pickG]]) {
      if (made[id]) { LOCAL.eng[who] = made[id]; continue; }          // same model chosen twice: share one copy
      const m = LOCAL_MODELS.find(x => x.id === id) || LOCAL_MODELS[0], t0 = performance.now();
      const w = new LOCAL.mod.Wllama(wasm, { logger: WL_LOG });
      await w.loadModelFromHF({ repo: m.repo, file: m.file }, { n_ctx: 1536, n_gpu_layers: 0,
        progressCallback: ({ loaded, total }) => localStatus(`Loading ${who}'s mind (${m.name}): ${total ? Math.round(loaded / total * 100) : 0}% · ${Math.round(loaded / 1e6)} of ${Math.round((total || 0) / 1e6)} MB · ${Math.round((performance.now() - t0) / 1000)} s`) });
      LOCAL.eng[who] = made[id] = w;
    }
    LOCAL.state = 'on'; localStatus(`Running: Wendell on ${LOCAL_MODELS.find(x => x.id === pickW).name}, Gus on ${LOCAL_MODELS.find(x => x.id === pickG).name}. Each beat takes 20 to 60 seconds to write, so the puppets keep busy (and improvise) while they think.`);
    diag('On-phone minds are running'); return true;
  } catch (e) {
    LOCAL.state = 'off'; LOCAL.eng = {}; diag('On-phone minds failed: ' + (e.message || e));
    localStatus(`Couldn't start them: ${e.message || e}. Try smaller minds, or check your connection for the first download.`); return false;
  }
}
async function stopLocal() { const seen = new Set(); for (const k in LOCAL.eng) { const w = LOCAL.eng[k]; if (!seen.has(w)) { seen.add(w); try { await w.exit(); } catch {} } } LOCAL.eng = {}; LOCAL.state = 'off'; localStatus('Not running.'); }
const LOCAL_MAX_MS = 75000;   // never wait longer than this for the on-phone mind
function localChat(who, messages, max = 160, temp = .85) {
  const w = LOCAL.eng[who === 'Gus' ? 'Gus' : 'Wendell']; if (!w) return Promise.reject(new Error('on-phone mind not running'));
  const run = LOCAL.busy.then(async () => {
    const t0 = performance.now();
    const r = await Promise.race([w.createChatCompletion({ messages, max_tokens: max, temperature: temp, top_p: .9 }), sleep(LOCAL_MAX_MS).then(() => { throw new Error('the on-phone mind took too long'); })]);
    diag(`${who}'s on-phone mind wrote in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
    return typeof r === 'string' ? r : (r && r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || '';
  });
  LOCAL.busy = run.catch(() => {}); return run;
}
// small prompts for small minds
const MINI = {
  Wendell: 'Wendell: tall, tidy, polite, easily flustered. Loves order, classical and jazz records (favourite: "Rainy Typewriter"), reading, plain toast, his goldfish Mr. Fennimore.',
  Gus: 'Gus: short, bouncy, cheerful, impulsive. Loves jam, rock music, jokes, Sprocket (the felt robot his mum sewed). Catchphrase: "That\'s so silly. I love it!"',
  family: 'The Thimblewhistles: a tiny family in the window flower box (Fennel the dad, Clover the mum, Sprig and Hazel the kids, Nub the baby). Squeaky, sweet. Only Gus sees them.'
};

// ============================================================================
// FALLBACK MATERIAL: a voice bank and a few hand-written storylines
// ============================================================================
const VOICE = {
  Wendell: ["Hmm. I'm not sure about this, Gus.", "Let's think about it one step at a time.", "That is... unexpected.", "Well. That's not how I'd do it.", "Oh dear. Oh dear, oh dear.", "Mr. Fennimore would not approve.", "I suppose we could try it your way.", "Let me just straighten this first.", "Goodness. Look at the time.", "Gus, could you slow down a little, please?", "That was rather nice, actually.", "Thank you, Gus. Really.", "Shall we sort this out together?", "A sensible plan needs a sensible start.", "I was enjoying a very quiet moment.", "Now, where did I put that?", "Everything has a place, Gus.", "Interesting. Very interesting."],
  Gus: ["That's so silly. I love it!", "Ooh! I have an idea!", "Wait, wait, wait. Hear me out.", "Okay, that went a little sideways.", "Hey Wendell, want to see something cool?", "Sprocket thinks it's a great idea.", "We can fix it! Probably!", "That's the best idea I've had all day!", "Okay, okay. Maybe slower. A little.", "You look worried, Wendell. You okay?", "Let's do it together!", "I'm sorry. I should have asked first.", "Thanks, buddy!", "Whoa! Did you see that?", "Can we add jam? Just a little?", "I'll be right back! Don't move!", "That's so silly. I love it.", "Is it snack time? It feels like snack time."],
  family: [['Clover', 'Big Gus? Are you awake? Never mind.'], ['Sprig', 'The moon is so big tonight!'], ['Fennel', 'Roof is fixed. Mostly.'], ['Hazel', 'Hee hee. The fireflies tickle.'], ['Nub', 'Squeak!'], ['Clover', 'Bedtime, Sprig. Right now.'], ['Sprig', 'One more minute? Please?']]
};
const S = (who, say, g, a, e) => ({ who, say, g, a, e });
const SCRIPTS = [
  { id: 'biscuit', title: 'Gus Plays His Biscuits of Thunder Record for Wendell', premise: 'Gus plays his Lightning Biscuit record, and Wendell teaches him to handle records the careful way', lesson: 'taking care of your things', element: 'records', prop: 'sprocket', lines: [], run: () => biscuitRecordSkit() },
  { id: 'beige', title: 'The Beige Standard', lesson: 'asking first', element: 'toaster', prop: 'jam', when: 'morning', lines: [
    S('Wendell', "Good morning, toaster. Let's make today a beige day.", 'thinking', 'make_toast'), S('Gus', 'Morning, Wendell! Ooh, toast!', 'wave', 'take_jam'),
    S('Wendell', 'Plain toast, Gus. Four perfect squares.', 'hand_on_hip', 'take_toast'), S('Gus', 'Plain? Is plain even a flavour?', 'shrug'),
    S('Wendell', 'It is the most sensible flavour.', 'nod'), S('Gus', 'Just one tiny dot of jam? For fun?', 'point'),
    S('Wendell', 'Gus.', 'arms_crossed', null, 'prim'), S('Gus', 'Okay! I should ask first. May I?', 'shrug', null, 'sorry'),
    S('Wendell', '...One dot. A small one.', 'thinking'), S('Gus', 'A small one! Yes!', 'cheer', null, 'excited'), S('Gus', 'There. One tiny dot, right in the corner.', 'point', 'jam_dot', 'proud'),
    S('Wendell', "Hmm. That's actually rather nice.", 'nod', 'eat'), S('Gus', 'Told you! Toast likes jam.', 'clap'),
    S('Wendell', 'Next time, ask. And next time... two dots.', 'nod', null, 'happy')] },
  { id: 'swap', title: 'Television Time', lesson: 'taking turns', element: 'tv', prop: 'sprocket', when: 'tv', meal: 'tv', lines: [
    S('Wendell', "Let's have some television time.", 'point', 'sit'), S('Gus', 'Ooh, yes! Television time!', 'jump', 'sit', 'excited'),
    S('Wendell', "It's {now}, Professor Plinth is on! My favourite show!", 'point', 'tv_plinth'), S('Gus', 'No way! Captain Kaboom is on!', 'jump', 'tv_kaboom'),
    S('Wendell', "Gus, today's rock is very important.", 'hand_on_hip', 'tv_plinth'), S('Gus', 'And today a rocket goes in a bathtub!', 'cheer', 'tv_kaboom'),
    S('Wendell', "We can't both watch at once.", 'head_shake'), S('Gus', 'Ooh! Sprocket can be our timer. When he stops, we swap!', 'point', 'wind_sprocket'),
    S('Wendell', 'A timer. How very sensible of you.', 'nod'), S('Gus', 'Kaboom first? Please?', 'shrug'), S('Wendell', 'Kaboom first. Then the rock.', 'nod', 'tv_kaboom'),
    S('Gus', 'Three, two, one... blast off!', 'cheer', null, 'excited'), S('Wendell', 'Did the bathtub... reach the moon?', 'double_take', null, 'surprised'),
    S('Gus', 'You like Kaboom!', 'point'), S('Wendell', 'I like science, Gus.', 'hand_on_hip', null, 'prim'),
    S('Gus', 'Swap time! Rock time.', 'clap', 'tv_plinth'), S('Gus', 'Ooh. That rock looks like a potato.', 'thinking'), S('Wendell', 'It is a very important potato.', 'nod', null, 'proud')] },
  { id: 'fennimore', title: "Breakfast for Mr. Fennimore", lesson: 'caring for pets', element: 'fish', prop: 'fish_flakes', when: 'morning', lines: [
    S('Wendell', 'Feeding time, Mr. Fennimore!', 'point', 'go_bookcase'), S('Gus', 'Can I feed him? Please, please?', 'jump', 'go_bookcase'),
    S('Wendell', 'Just a tiny pinch. Fish have tiny tummies.', 'point'), S('Gus', 'A tiny pinch. Got it.', 'nod', 'feed_bigpinch'),
    S('Gus', 'Oops. That was a big pinch.', 'facepalm', null, 'sorry'), S('Wendell', 'Too many flakes make the water cloudy.', 'thinking', null, 'worried'),
    S('Gus', "I'm sorry, Mr. Fennimore. I'll help clean up.", 'shrug', null, 'sorry'), S('Wendell', "Thank you, Gus. We'll scoop the extra out together.", 'nod', 'fish_scoop'),
    S('Gus', "He's looking at me. Does he still like me?", 'thinking', null, 'worried'), S('Wendell', "He's waving his fins. That means yes.", 'wave', null, 'happy'),
    S('Gus', 'Hi, Mr. Fennimore! Tiny pinch tomorrow. Promise.', 'wave', null, 'happy')] },
  { id: 'hat', title: "Hazel's Hat", lesson: 'helping each other', element: 'planter', prop: 'sprocket', lines: [
    S('Gus', "I'll be right back, Wendell!", 'wave', 'visit_planter'), S('Wendell', "Don't climb anything wobbly, Gus.", 'point', 'read'),
    S('Clover', 'Big Gus! Big trouble!'), S('Gus', "What's wrong, Clover?", 'thinking', null, 'worried'),
    S('Hazel', 'My yellow hat blew away!', null, 'hat_tulip'), S('Sprig', "I'll find it! I'm the best climber!"), S('Clover', 'Sprig. Ladder. Slowly.'),
    S('Gus', "Let's look together. Which way did the wind go?", 'point'), S('Fennel', 'Toward the tall red tulip, I think.'),
    S('Sprig', 'Found it! It was sitting on a petal!', null, 'hat_find'), S('Hazel', 'Hee hee! My hat! Thank you, Sprig!'),
    S('Gus', 'Teamwork! Everybody did a little bit.', 'cheer', null, 'happy'), S('Nub', 'Squeak!'),
    S('Wendell', 'Gus? Who are you talking to?', 'double_take', 'go_window', 'surprised'), S('Gus', 'Uh... the flowers. They are very chatty today.', 'shrug', null, 'silly')] },
  { id: 'sleeve', title: 'The Wrong Sleeve', premise: "Wendell's Mozart sleeve holds Gus's Lightning Biscuit record, and Mozart is in Gus's", lesson: 'counting and sorting', element: 'records', prop: 'book', lines: [], run: () => wrongSleeveSkit() },
  { id: 'apple', title: 'The Last Apple', premise: 'They both want the last apple', lesson: 'sharing and taking turns', element: 'fridge', prop: 'apple', lines: [
    S('Wendell', "I think I'll have a nice crisp apple.", 'point', 'open_fridge'), S('Gus', "Me too! I've been dreaming about that apple all morning.", 'jump'),
    S('Wendell', "Oh. There's only one left.", 'double_take', 'take_apple', 'surprised'), S('Gus', 'Only one? But there are two of us!', 'shrug', null, 'worried'),
    S('Wendell', 'Well, I did see it first.', 'hand_on_hip', 'close_fridge'), S('Gus', 'But I dreamed about it first!', 'point'),
    S('Wendell', 'Seeing first and dreaming first. That is a tricky one.', 'thinking'), S('Gus', 'Maybe we could arm-wrestle for it?', 'shrug', null, 'silly'),
    S('Wendell', 'Absolutely not. My arms are for turning pages.', 'head_shake', null, 'prim'), S('Gus', 'Then what if we cut it right down the middle?', 'thinking'),
    S('Wendell', 'Half for you and half for me. That is perfectly fair.', 'nod', 'apple_cut', 'happy'), S('Gus', 'And can I have the half with the stem?', 'point', null, 'excited'),
    S('Wendell', 'You may. Here you go.', 'nod', 'give'), S('Gus', 'Yum! Sharing makes half an apple taste like a whole one.', 'nod', 'eat', 'happy'),
    S('Wendell', 'Next time I shall buy two.', 'nod', 'eat', 'happy'), S('Gus', 'Or three. One extra, just for sharing!', 'cheer', null, 'excited')] },
  { id: 'fasttoast', title: 'The Speedy Toast Plan', premise: 'Gus tries to make toast "faster" by popping the toaster lever up and down', lesson: 'patience', element: 'toaster', prop: 'toast', lines: [
    S('Gus', "I'm so hungry. Toast, please hurry!", 'point', 'make_toast', 'excited'), S('Wendell', 'Toast takes about two minutes, Gus.', 'nod'),
    S('Gus', 'Two whole minutes? I bet I can make it faster.', 'thinking'), S('Wendell', "I don't think toasters work that way.", 'hand_on_hip', null, 'worried'),
    S('Gus', 'The toaster only has one lever. If I pop it up and push it down again and again, it will hurry up. Up, down, up, down!', 'point', 'gag'), S('Wendell', 'Oh dear. Now the toast is flying.', 'double_take', null, 'surprised'),
    S('Gus', "And look, it's not even brown. It's still just bread.", 'facepalm', null, 'sorry'), S('Wendell', 'Every time it pops up, the bread leaves the heat. It has to stay down to get hot.', 'thinking'),
    S('Wendell', 'The heat slowly turns bread brown and crunchy.', 'nod'), S('Gus', "So popping it up and down can't make the heat go faster?", 'thinking'),
    S('Wendell', 'No. Only waiting does that. Shall we count while we wait?', 'nod', 'make_toast'), S('Gus', 'One, two, three... this is the hardest game ever.', 'thinking', null, 'worried'),
    S('Wendell', "Keep going. You're doing splendidly.", 'nod'), S('Gus', 'One hundred and twenty! Is it ready?', 'cheer', null, 'excited'),
    S('Wendell', 'Golden brown. Worth the wait.', 'nod', 'take_toast', 'happy'), S('Gus', 'Waiting tastes crunchy!', 'clap', null, 'happy')] },
  { id: 'bubbles', title: 'Too Many Bubbles', premise: 'Gus wants the biggest bubble bath in history', lesson: 'water and bubbles', element: 'tub', prop: 'toothbrush', lines: [
    S('Gus', "Wendell! I'm going to make the biggest bubble bath ever!", 'jump', 'go_bathroom', 'excited'), S('Wendell', 'A normal bubble bath, please. Small and sensible.', 'point', 'go_bathroom'),
    S('Gus', 'Water first! Hot tap and cold tap, turn, turn!', 'point', 'bath_fill'), S('Gus', 'Now the bubble bath. A little, and a little more, and the whole bottle!', 'cheer', 'bath_lots', 'silly'),
    S('Wendell', 'Gus! The bubbles are climbing out of the tub!', 'double_take', null, 'surprised'), S('Gus', 'They are escaping! Come back, bubbles!', 'shrug', null, 'worried'),
    S('Wendell', 'Every bubble is just a little bit of air wrapped in soapy water.', 'thinking'), S('Gus', 'So more soap makes more wrappers. And more bubbles!', 'point'),
    S('Wendell', 'Exactly. Just a little bubble bath liquid makes plenty.', 'nod'), S('Gus', 'I think I added a LOT more bubble bath liquid than that.', 'facepalm', null, 'sorry'),
    S('Wendell', "We won't waste it all. Let's let just some of the water out, so the bubbles stop spilling over.", 'nod', 'bath_some'),
    S('Gus', 'Plug out, glug glug glug... and plug back in! No more bubble bath liquid for this tub.', 'nod', null, 'happy'),
    S('Wendell', 'And next time, just a little capful to start.', 'nod'),
    S('Wendell', 'Now that is a lovely bubble bath.', 'nod', null, 'happy'), S('Gus', 'Not the biggest in history. But the nicest!', 'cheer', null, 'happy'),
    S('Gus', 'Thank you for helping, Wendell! Now, may I have some privacy for my bubble bath, please?', 'hug', null, 'happy'),
    S('Wendell', 'Of course, Gus. Enjoy your bubbles.', 'nod', null, 'happy'),
    S('Gus', 'Bye for now! Splish splash!', 'wave', 'bath_privacy', 'happy')] },
  { id: 'glasses', title: 'Where Are My Glasses?', premise: "Wendell can't find his reading glasses (they are on his head)", lesson: 'being flexible', element: 'fridge', prop: 'book', lines: [
    S('Wendell', 'Time for a quiet read. Now, where are my glasses?', 'thinking', 'take_book'), S('Gus', 'Did you look by the bookcase?', 'point'),
    S('Wendell', "I looked twice. They aren't there.", 'head_shake', 'go_bookcase', 'worried'), S('Gus', 'Maybe the fridge? Things hide in the fridge.', 'shrug', 'open_fridge'),
    S('Wendell', 'Why would my glasses be in the fridge?', 'hand_on_hip'), S('Gus', 'To keep cool?', 'shrug', null, 'silly'),
    S('Wendell', 'Close it please, Gus. The cold is getting out.', 'point'), S('Gus', 'Closing it.', 'nod', 'close_fridge'),
    S('Wendell', 'I always put them in the same place. Always!', 'arms_crossed', null, 'cross'), S('Gus', 'Wendell, can you read the title of your book?', 'thinking'),
    S('Wendell', 'Of course. Every letter is perfectly clear.', 'nod', null, 'prim'), S('Gus', 'Then how can you see so well?', 'point'),
    S('Wendell', 'Because... oh. They are on my nose.', 'adjust_glasses', null, 'sorry'), S('Gus', 'They were on your face the whole time!', 'clap', null, 'excited'),
    S('Wendell', 'Even very tidy people get muddled sometimes.', 'shrug', null, 'happy'), S('Gus', 'I get muddled every day. You are in good company!', 'hug', null, 'happy')] },
  { id: 'dynamo', title: 'The Clockwork Dynamo', premise: 'Gus asks Wendell how his wind-up robot Sprocket can beep and glow without any batteries', lesson: 'how things work', element: 'sprocket', prop: 'sprocket', lines: [
    S('Gus', 'Ready for a spin, Sprocket?', 'nod', 'wind_sprocket', 'happy'), S('Gus', "Wendell, how does Sprocket beep? He doesn't have any batteries!", 'thinking', null, 'curious'),
    S('Wendell', 'Ah. A very good question. Sprocket has a clockwork dynamo inside him.', 'adjust_glasses', null, 'prim'), S('Gus', 'A clock... work... dino-mo?', 'shrug', null, 'confused'),
    S('Wendell', 'Dy-na-mo. When you turn his key, you wind a spring inside him, tighter and tighter.', 'point'), S('Gus', 'Like twisting a rubber band!', 'point', null, 'excited'),
    S('Wendell', 'Exactly. A tight spring holds stored-up energy. When you let go, it unwinds and turns little gears.', 'nod'),
    S('Wendell', 'The gears spin a tiny magnet, right beside a coil of copper wire.', 'thinking'), S('Gus', 'And then what? And then what?', 'jump', null, 'excited'),
    S('Wendell', 'A magnet spinning beside a coil of wire makes electricity. That is what a dynamo does.', 'point'),
    S('Wendell', 'The electricity powers his beeper, and lights up the ball on his antenna.', 'nod'), S('Gus', 'So when I wind him up, I am making electricity?', 'thinking', null, 'amazed'),
    S('Wendell', 'You are. Your arm is the power station. Wind-up radios and wind-up flashlights work the very same way.', 'nod', null, 'happy'),
    S('Gus', 'I am a power station! Did you hear that, Sprocket?', 'cheer', 'wind_sprocket', 'excited'), S('Gus', 'Sprocket says thank you for the electricity.', 'nod', null, 'happy'),
    S('Wendell', 'And when the spring runs down, the beeping stops.', 'shrug'), S('Gus', 'Then I will just have to keep winding. For science!', 'cheer', null, 'excited'),
    S('Wendell', 'For science. Gently, please.', 'nod', null, 'prim')] },
  { id: 'thunder', title: 'The Big Rumble', premise: 'A thunder rumble scares Gus; Wendell explains thunder', lesson: 'weather science', element: 'tv', prop: 'sprocket', lines: [
    S('Gus', 'What a cozy afternoon. Right, Sprocket?', 'nod', 'wind_sprocket', 'happy'), S('Wendell', 'Hush a moment, Gus. Listen.', 'point', 'thunder'),
    S('Gus', 'Something huge just rumbled! Is it a giant?', 'jump', null, 'worried'), S('Wendell', "That was thunder. There's a storm, far away.", 'nod'),
    S('Gus', 'Can thunder come inside?', 'shrug', null, 'worried'), S('Wendell', "No. Thunder is only a sound. We're safe in here.", 'hug'),
    S('Gus', 'But what makes such a big sound?', 'thinking'), S('Wendell', 'Lightning heats the air very fast, and the air goes boom.', 'point'),
    S('Gus', 'So thunder is the sound lightning makes!', 'point', null, 'excited'), S('Wendell', 'Exactly. And we can count to see how far away it is.', 'nod'),
    S('Wendell', 'After the flash, start counting. Three seconds is about one kilometre.', 'thinking'), S('Gus', 'One... two... three... four... five... six...', 'thinking', 'thunder_count'),
    S('Wendell', 'Six seconds. So the storm is about two kilometres away.', 'nod'), S('Gus', 'Two kilometres! That is far, far away.', 'cheer', null, 'happy'),
    S('Wendell', 'And next time we count, it will be even farther.', 'nod', null, 'happy'), S('Gus', 'Bye, storm! Thanks for the science lesson!', 'wave', null, 'happy')] },
  { id: 'carrot', title: 'Gus Adopts a Carrot', premise: 'Gus wants a pet too and adopts a carrot', lesson: 'caring for pets', element: 'fridge', prop: 'carrot', lines: [
    S('Gus', 'Wendell, you have Mr. Fennimore. I want a pet too.', 'shrug', null, 'sad'), S('Wendell', 'A pet is a very big job, Gus.', 'nod'),
    S('Gus', 'Then I will start with a small pet.', 'thinking', 'open_fridge'), S('Gus', 'Meet Carrot. He is my new pet.', 'cheer', 'take_carrot', 'excited'),
    S('Wendell', 'Gus. That is a carrot.', 'hand_on_hip', 'close_fridge'), S('Gus', 'He is a very quiet pet. Very well behaved.', 'nod', null, 'happy'),
    S('Wendell', 'And what will Carrot eat?', 'thinking'), S('Gus', "Um... nothing? He's a carrot.", 'shrug', null, 'silly'),
    S('Wendell', 'Real pets need food, clean water, and someone to care for them every day.', 'point'), S('Gus', 'Every single day? Even when I want a nap?', 'thinking', null, 'worried'),
    S('Wendell', 'Every day. Mr. Fennimore needs his breakfast, nap or no nap.', 'nod'), S('Gus', 'Could I practise by helping you feed him?', 'thinking'),
    S('Wendell', 'What a good idea. Just a tiny pinch of flakes.', 'nod', 'go_bookcase', 'happy'), S('Gus', 'A tiny pinch. Good morning, Mr. Fennimore!', 'wave', 'feed_fish', 'happy'),
    S('Wendell', 'And Carrot?', 'point'), S('Gus', 'Carrot can go back in the fridge. He likes it cold.', 'shrug', 'put_back', 'silly')] },
  { id: 'quiet', title: 'Shh, Wendell Is Reading', premise: 'Wendell wants complete silence to read his rock book; Gus tries to be quiet', lesson: 'considering others', element: 'records', prop: 'rock_book', lines: [
    S('Wendell', 'I would like a quiet hour with my rock book, please.', 'nod', 'rocks_open'), S('Gus', 'Quiet as a mouse. I promise.', 'nod'),
    S('Gus', 'Doo doo dooo, dee dee dum...', 'nod', 'hum'), S('Wendell', 'Gus. That is humming.', 'thinking', null, 'prim'),
    S('Gus', 'Oops. Sorry! Humming is not quiet.', 'shrug', null, 'sorry'), S('Gus', "I'll just wind up Sprocket instead. Quietly.", 'nod', 'wind_sprocket'),
    S('Wendell', 'Sprocket is squeaking, Gus.', 'head_shake'), S('Gus', 'Oh no. Even my toys are noisy.', 'facepalm', null, 'sorry'),
    S('Gus', 'It is hard to be quiet when I feel all fizzy inside.', 'shrug', null, 'sad'), S('Wendell', 'I know it is hard for you. Thank you for trying.', 'nod', null, 'happy'),
    S('Wendell', 'What if you had something quiet to do too, right here beside me?', 'thinking'), S('Gus', 'Like what?', 'shrug'),
    S('Wendell', 'You could look at the pictures in my rock book with me. No reading out loud needed.', 'point', 'rocks_gus'),
    S('Gus', 'Psst. This rock looks like a potato.', 'thinking', 'rocks_geode', 'happy'),
    S('Wendell', 'It does. But look at the other half. It is a geode. Plain on the outside, and full of crystals on the inside.', 'nod', null, 'happy'),
    S('Gus', 'Ooh. A secret sparkly potato.', 'thinking', null, 'happy'),
    S('Gus', 'Psst. What about this one? It has holes.', 'thinking', 'rocks_pumice'), S('Wendell', 'Pumice. It is so full of tiny air bubbles that it floats on water.', 'nod', null, 'happy'),
    S('Gus', 'A floating rock! Shh. I am whispering because I am amazed.', 'thinking', null, 'excited'),
    S('Wendell', 'Shall we find the one our Parliament Buildings are made of?', 'thinking', 'rocks_sandstone'), S('Gus', 'Sandstone! Sand, squished into stone.', 'nod', null, 'happy'),
    S('Wendell', 'Exactly. A very quiet potato, and a very quiet Gus.', 'nod', null, 'happy'), S('Gus', 'Quiet time is nice when you do it together.', 'hug', 'rocks_close', 'happy')] },
  { id: 'whistle', title: 'The Squeaky Whistle', premise: 'Gus is learning to whistle and it keeps coming out as a squeak', lesson: 'practice makes progress', element: 'planter', prop: 'sprocket', lines: [
    S('Gus', "Wendell, listen! I'm learning to whistle.", 'jump', null, 'excited'), S('Gus', 'Fwee... squeak!', 'thinking', 'whistle_squeak'),
    S('Wendell', 'That was mostly a squeak.', 'thinking'), S('Gus', "My whistle sounds like Sprocket's wheel.", 'shrug', null, 'sad'),
    S('Wendell', 'Whistling takes practice. Lots of little tries.', 'nod'), S('Gus', 'How many tries?', 'thinking'),
    S('Wendell', 'As many as it takes. First, make a small round mouth, like the letter O.', 'point'), S('Gus', 'Like an O. Oooo... fweet!', 'thinking', 'whistle_tiny'),
    S('Wendell', 'That was a real whistle! A tiny one.', 'double_take', null, 'surprised'), S('Gus', 'A real one? Again! Fweet, fweet!', 'cheer', 'whistle_two', 'excited'),
    S('Wendell', 'Every try gets a little better. That is how practice works.', 'nod', null, 'happy'), S('Gus', 'Tomorrow I will whistle a whole song!', 'point', null, 'happy'),
    S('Wendell', 'Perhaps a short one. With fewer squeaks.', 'nod', null, 'happy')] },
  { id: 'fishtrick', title: 'Mr. Fennimore Learns a Trick', premise: 'Gus tries to teach Mr. Fennimore a trick', lesson: 'patience', element: 'fish', prop: 'fish_flakes', lines: [
    S('Gus', 'Wendell! I am going to teach Mr. Fennimore a trick.', 'point', 'go_bookcase', 'excited'), S('Wendell', 'A trick? He is a goldfish, Gus.', 'thinking'),
    S('Gus', 'Mr. Fennimore! Roll over!', 'point'), S('Wendell', 'Fish do not roll over. He would end up upside down.', 'head_shake', null, 'worried'),
    S('Gus', 'Okay. Mr. Fennimore! Sit!', 'point'), S('Wendell', 'He has nothing to sit on. And no bottom to sit with.', 'facepalm'),
    S('Gus', 'Hmm. What CAN a goldfish learn?', 'thinking', null, 'thinking'), S('Wendell', 'Actually, goldfish are quite clever. They learn who feeds them, and where the food comes from.', 'adjust_glasses'),
    S('Gus', 'So if I tap the glass, then give him one tiny flake...', 'thinking', 'take_fish_flakes'), S('Wendell', 'Oh, no tapping, Gus! Sound travels very well through water. A tap on the glass is like a big BOOM to a fish. It frightens him.', 'head_shake', null, 'worried'),
    S('Gus', 'Oops. Sorry, Mr. Fennimore. What can I do instead?', 'thinking', null, 'worried'), S('Wendell', 'Hold one finger up, just above the water, where he can see it. Then one tiny flake, right there. Only a tiny pinch.', 'point'),
    S('Gus', 'Finger up. One flake. Good job, Mr. Fennimore!', 'clap', 'feed_finger', 'happy'), S('Wendell', 'Look! He swam right up to your finger.', 'double_take', null, 'surprised'),
    S('Gus', 'He did it! Was that a trick?', 'jump', null, 'excited'), S('Wendell', 'A small one. Do it a little each day, and he will learn it better and better.', 'nod', null, 'happy'),
    S('Gus', 'Tomorrow, the same thing again. Then the next day too.', 'nod', 'put_back'), S('Wendell', 'Patience and a tiny pinch of flakes. That is how you teach a fish.', 'nod', null, 'happy'),
    S('Gus', 'Next week: Mr. Fennimore juggles!', 'cheer', null, 'silly'), S('Wendell', 'Let us not get ahead of ourselves.', 'hand_on_hip', null, 'prim')] },
  { id: 'planets', title: 'The Planets', premise: 'At the pull-down chart of the solar system, Wendell tells Gus all about one planet', lesson: 'our solar system', element: 'none', prop: 'book', lines: [], make: () => planetLines() },
  { id: 'leafletter', title: 'A Letter on a Leaf', premise: 'A letter for the Thimblewhistles arrives on a leaf', lesson: 'writing to a friend', element: 'planter', prop: 'pencil', lines: [
    S('Gus', 'I think I heard a tiny squeak at the window.', 'thinking', 'visit_planter'), S('Wendell', 'Probably the radiator.', 'nod', 'read'),
    S('Sprig', 'Big Gus! Big Gus! We wrote you a letter!', null, 'letter_leafup'), S('Hazel', 'On a leaf! The biggest leaf we could find!'),
    S('Gus', 'A letter? For me? Nobody ever writes me letters.', 'double_take', 'letter_takeleaf', 'surprised'), S('Clover', 'Read it out loud, dear. Fennel wrote it in his very best writing.'),
    S('Gus', 'The writing is SO tiny. I can not read it.', 'thinking', 'letter_squint', 'worried'), S('Fennel', 'Allow me, Big Gus. Ahem. It says: Thank you for our yogurt house. It keeps the rain off our heads.', null, 'letter_fennelreads'),
    S('Nub', 'Squeak!'), S('Gus', 'Aww. You are welcome. Can I write back?', 'hug', null, 'happy'),
    S('Gus', 'All ready to write!', 'nod', 'letter_getpaper', 'happy'), S('Gus', 'Wendell, how do you write a letter?', 'point'),
    S('Wendell', 'You start with Dear, and the name of your friend.', 'adjust_glasses'),
    S('Wendell', 'Then you tell them something nice, and you sign your name at the bottom.', 'nod'), S('Gus', 'Dear Thimblewhistles. You are the best neighbours. Love, Gus.', 'nod', 'letter_write', 'happy'),
    S('Wendell', 'Who are the Thimblewhistles?', 'thinking'), S('Gus', 'Um. Pen pals. Very small pen pals.', 'shrug', 'letter_putpen', 'silly'),
    S('Gus', 'Special delivery!', 'wave', 'letter_deliver', 'excited'), S('Fennel', 'Dear Thimblewhistles. You are the best neighbours. Love, Gus.'),
    S('Hazel', 'Another letter! Read it again, Papa! Read it again!'), S('Wendell', 'Pen back in the drawer, please, Gus. Everything in its right place.', 'nod'),
    S('Gus', 'There. Back where it lives!', 'nod', 'letter_tidy', 'happy')] },
  { id: 'skip', title: 'The Secret Message', premise: "Wendell's record skips, and Gus thinks it's a secret message", lesson: 'taking care of your things', element: 'records', prop: 'book', lines: [
    S('Wendell', 'A peppy little number. Bop Bop Bop, by The Be-bop Polyrythms.', 'conduct', 'play_j3skip', 'happy'), S('Gus', 'Ooh, I like this bit. Bop, bop, bop...', 'nod'),
    S('Gus', 'Bop, bop, bop... bop, bop, bop... It keeps saying the same thing!', 'double_take', null, 'surprised'), S('Wendell', 'Oh dear. The record is skipping.', 'facepalm', 'stop_music'),
    S('Gus', 'No, Wendell! It is a SECRET MESSAGE. Bop, bop, bop means... MORE TOAST!', 'point', null, 'excited'), S('Wendell', 'I am fairly sure it does not mean more toast.', 'hand_on_hip'),
    S('Wendell', 'A record has one long groove, going round and round in a spiral, all the way to the middle.', 'thinking', 'rec_gather'), S('Wendell', 'The needle rides along the groove. If there is a scratch, or a bit of dust, the needle jumps back.', 'point'),
    S('Gus', 'So it plays the same little bit, over and over.', 'thinking'), S('Wendell', 'Exactly. Let us take it off and have a closer look.', 'nod', 'rec_dustlift'),
    S('Wendell', 'Hold it by the edges, never on the shiny part.', 'nod'),
    S('Gus', 'There! A tiny fluffy bit of dust!', 'point', 'rec_dustpoint', 'excited'), S('Wendell', 'A soft brush, round and round, the way the groove goes.', 'nod', 'rec_dustbrush'),
    S('Gus', 'All gone! Now the needle can ride the groove all the way to the middle.', 'nod', 'rec_dustdone', 'happy'), S('Wendell', 'Let us try again, from the very beginning.', 'conduct', 'play_j3', 'happy'),
    S('Gus', 'No more bop bop bop. Just bop.', 'nod', null, 'happy'), S('Wendell', 'Smooth as butter. And this is music for dancing. Come along, Gus!', 'wave', null, 'happy'),
    S('Gus', 'Here? Right in the middle of the living room?', 'double_take', 'dance_floor', 'surprised'), S('Wendell', 'Right here. Watch my feet, and then join in!', 'point', null, 'happy'),
    S('Gus', 'Phew! That was so much fun!', null, 'dance_go', 'excited'), S('Wendell', 'It certainly was. A little dancing is good for everybody.', 'nod', null, 'happy'),
    S('Gus', 'Wendell, I did not know you could salsa dance!', 'point', null, 'excited')] },
  { id: 'beanie', title: 'Where Is My Toque?', premise: "Gus's toque goes missing", lesson: 'tidying up together', element: 'fridge', prop: 'cheese', lines: [
    S('Gus', 'Wendell! My toque! It is gone!', 'double_take', 'beanie_off', 'worried'), S('Wendell', 'Your head does look rather chilly.', 'thinking', null, 'surprised'),
    S('Gus', 'I always wear it. Always! Where did it go?', 'shrug', null, 'sad'), S('Wendell', 'Let us think. Where were you last?', 'thinking'),
    S('Gus', 'I was in the bedroom...', 'thinking', 'go_bedroom'), S('Wendell', 'Not on the bed. Not under the pillow.', 'head_shake', 'go_bedroom'),
    S('Gus', 'Then I went to the closet...', 'point', 'go_closet'), S('Wendell', 'Just coats, and the star trunk.', 'head_shake'),
    S('Gus', 'Then I was hungry. I got a bit of cheese.', 'thinking', 'go_fridge'), S('Wendell', 'Gus. Open the fridge.', 'point', null, 'thinking'),
    S('Gus', 'My toque! It was keeping the cheese company!', 'cheer', 'open_fridge', 'excited'), S('Gus', 'It is very cold. Brr.', 'shrug', 'beanie_on', 'silly'),
    S('Wendell', 'You must have put it down when you reached in.', 'nod', 'close_fridge'), S('Gus', 'I put things down and then my brain forgets.', 'shrug', null, 'sad'),
    S('Wendell', 'My brain forgets too. That is why I have a spot for everything. My glasses go on the night table.', 'adjust_glasses'), S('Gus', 'So my toque needs a spot. Like a toque hook!', 'thinking', null, 'happy'),
    S('Wendell', 'A hook by the door. Hat on the hook, every single time.', 'point', null, 'happy'), S('Gus', 'Everything in its right place. Even toques.', 'nod', null, 'happy')] },
  { id: 'opening', title: 'The Italian Game', premise: 'Wendell learns a chess opening from a book', lesson: 'trying new things', element: 'records', prop: 'book', lines: [
    S('Wendell', 'Gus, I have been reading about chess openings.', 'read', 'take_book'), S('Gus', 'A chess opening? Like opening a door?', 'thinking'),
    S('Wendell', 'Sort of. It is a good way to start a game. This one is called the Italian Game. It is hundreds of years old.', 'adjust_glasses'), S('Gus', 'Italian? Does it come with spaghetti?', 'shrug', null, 'silly'),
    S('Wendell', 'Sadly, no. Come to the chessboard, and I will show you.', 'point', 'italian_start'), S('Wendell', 'Step one: a pawn goes two squares, right into the middle. And the other side does the same.', 'point', 'italian_e4'), S('Gus', 'The middle is important?', 'thinking'),
    S('Wendell', 'Very. Pieces in the middle can go lots of places. Step two: a knight hops out toward the middle. And the other knight hops out to meet it.', 'nod', 'italian_nf3'), S('Gus', 'Hop, hop. Knights are my favourite. They jump like horses.', 'jump', null, 'happy'),
    S('Wendell', 'Step three: the bishop slides out on its long diagonal, aiming at the other side. That is the Italian Game.', 'point', 'italian_bc4'), S('Gus', 'Pawn, knight, bishop. That is a lot of remembering.', 'thinking', null, 'worried'),
    S('Wendell', 'The book says the big ideas are easy: take the middle, bring your pieces out, keep your king safe.', 'read'), S('Gus', 'Middle, pieces out, king safe. I can remember three things!', 'nod', null, 'happy'),
    S('Wendell', 'I tried it against myself this morning. I lost.', 'shrug', 'italian_done', 'sad'), S('Gus', 'Against yourself? Then you also won!', 'point', null, 'excited'),
    S('Wendell', 'I suppose I did. Learning something new is like that. A bit of losing, a bit of winning.', 'nod', 'put_back', 'happy'), S('Gus', 'Next game, I am trying the Italian Game too. With spaghetti.', 'cheer', null, 'silly')] },
  { id: 'sallybowl', title: "Sally's Bigger Bowl", premise: 'Sally the worm wants a bigger bowl', lesson: 'kindness to small creatures', element: 'planter', prop: 'jam', lines: [
    S('Gus', 'I think the flowers are calling me.', 'wave', 'visit_planter'), S('Wendell', 'Flowers do not call, Gus.', 'read'),
    S('Sprig', 'Big Gus! Sally keeps tipping her bowl over!'), S('Clover', 'She is getting so long now. The bowl is too small for her.'),
    S('Hazel', 'She wiggles in, and SPLASH! Mud everywhere.'), S('Gus', 'Sally needs a bigger bowl. I can help!', 'point', null, 'happy'),
    S('Fennel', 'Not too deep, mind. Worms like damp soil. Not puddles.'), S('Gus', 'Damp, not puddles. Got it. Back in a jiffy!', 'nod'),
    S('Gus', 'I know just the thing. The lid from the jam jar!', 'point', 'sb_jar', 'excited'), S('Wendell', 'The lid? Whatever for?', 'thinking'),
    S('Gus', 'For a very small friend who needs a bigger bowl.', 'shrug', 'sb_unscrew', 'silly'), S('Wendell', 'Then wash it first, please. Nobody wants a jammy bowl.', 'nod'),
    S('Gus', 'Footstool, here I come. Up I go!', 'cheer', 'sb_stool', 'happy'), S('Gus', 'Scrub, scrub, scrub. Bye-bye, jam!', 'nod', 'sb_wash', 'happy'),
    S('Wendell', 'Worms are good for gardens, you know. They dig little tunnels, so water and air can reach the roots.', 'adjust_glasses'),
    S('Gus', 'So Sally is a gardener too! Now, just a little splash of water.', 'cheer', 'sb_fill', 'excited'), S('Gus', 'Not too deep. Damp, not puddles.', 'nod', 'sb_down'),
    S('Gus', 'Special delivery for Sally!', 'wave', 'sb_swap', 'happy'), S('Hazel', 'Look! She fits! All of her!'),
    S('Nub', 'Squeak!'), S('Gus', 'A happy worm makes happy flowers.', 'nod', null, 'happy'),
    S('Wendell', 'And what about Sally\'s old bowl?', 'thinking'), S('Gus', 'Into the craft basket! It could be a paint pot. Or a very tiny hat.', 'cheer', 'sb_basket', 'excited'),
    S('Wendell', 'And the jam? It cannot sit out on the counter with no lid.', 'point'), S('Gus', 'Tin foil! Snug as a bug. And back in the fridge it goes.', 'nod', 'sb_foil', 'happy'),
    S('Wendell', 'Waste not, want not. Well done, Gus.', 'nod', null, 'happy')] },
  { id: 'tea', title: 'Wendell Makes a Cup of Tea', premise: 'Gus watches Wendell make his perfect cup of tea, step by step, and gets a tea biscuit of his own', lesson: 'how a grown-up makes a cup of tea, safely', element: 'fridge', prop: 'milk', lines: [
    S('Gus', 'Wendell, can I watch you make your tea? I want to see how you do it!', 'point', 'go_kitchen', 'excited'), S('Wendell', 'Of course. A perfect cup of tea, step by step.', 'nod', 'go_kitchen', 'happy'),
    S('Wendell', 'But first, a safe seat. Sit on the stool, Gus, facing me, across the counter. Nice and far from the stove.', 'point', 'tea_start', 'prim'),
    S('Gus', 'Why can\'t I stand right next to you?', 'thinking', null, 'thinking'),
    S('Wendell', 'Because I will be working with very hot water. Boiling water can burn you, badly, even just a splash.', 'adjust_glasses', null, 'worried'),
    S('Wendell', 'And our kitchen is small. If I tripped over you while I was carrying the kettle, we could both get hurt.', 'nod', null, 'prim'),
    S('Gus', 'So the stool is the safe seat. And I can still see everything from here!', 'cheer', 'tea_seated', 'happy'),
    S('Wendell', 'Exactly. Step one. Fresh, cold water in the kettle, and onto the stove it goes.', 'adjust_glasses', 'tea_kettle'),
    S('Wendell', 'Remember, Gus. The stove and the kettle are for grown-ups only. Very hot work.', 'point'),
    S('Wendell', 'Step two. Tea bags in the pot. One for me...', 'nod', 'tea_bags', 'happy'), S('Wendell', '...and one for the pot.', 'nod', null, 'happy'),
    S('Gus', 'One for the pot? Does the pot drink tea too?', 'thinking', null, 'surprised'), S('Wendell', 'Ha. No. It is an old rule, for a good, strong pot.', 'nod', null, 'happy'),
    S('Gus', 'Is it boiling yet? Is it boiling now?', 'thinking'), S('Wendell', 'A watched pot never boils. Or so they say.', 'thinking'),
    S('Gus', 'It is singing! The kettle is singing!', 'jump', 'tea_whistle', 'excited'),
    S('Wendell', 'Off the heat, and I pour. Slowly and carefully.', 'nod', 'tea_pour'),
    S('Wendell', 'Now its hat. The tea cosy keeps the teapot warm and cozy.', 'nod', 'tea_cosy', 'happy'), S('Gus', 'A woolly hat for a teapot! It looks so snug.', 'cheer', null, 'happy'),
    S('Wendell', 'Now we let it steep for four minutes, so the flavour can come out of the leaves.', 'adjust_glasses'),
    S('Gus', 'Tea comes from leaves? Like tree leaves?', 'thinking', null, 'surprised'),
    S('Wendell', 'From a bush called the tea plant. The leaves are picked, dried, and chopped up small to go in the bags.', 'nod'),
    S('Gus', 'Can I have a cup too?', 'thinking', null, 'happy'),
    S('Wendell', 'Tea is a grown-up drink, Gus. It has caffeine in it, and that keeps growing bodies wide awake. But I have something just for you.', 'nod', 'tea_biscuit', 'happy'),
    S('Gus', 'A tea biscuit! A whole one, just for me? Thank you!', 'cheer', null, 'excited'),
    S('Wendell', 'While it steeps, the milk. In Canada, lots of milk comes in bags!', 'point', 'tea_milk'),
    S('Gus', 'The bag is still closed! How do you open it?', 'shrug', null, 'thinking'),
    S('Wendell', 'With the kitchen scissors. Ask a parent for help with the scissors!', 'turn_to_camera', null, 'prim'),
    S('Wendell', 'Snip. Just one little corner, so it pours.', 'nod', 'tea_snip'),
    S('Gus', 'Four minutes is SO long. Is it four minutes yet?', 'thinking', null, 'thinking'),
    S('Wendell', 'Just about. Tea cosy off, and I will pour.', 'nod', 'tea_cups'),
    S('Wendell', 'And now a splash of milk. Not too much.', 'nod', 'tea_addmilk', 'happy'), S('Wendell', 'Stir, stir.', 'nod', 'tea_stir', 'happy'), S('Gus', 'Tink, tink!', 'cheer', null, 'excited'),
    S('Wendell', 'There. A perfect cup of tea for me, and a perfect tea biscuit for you. Cheers, little brother.', 'nod', 'tea_sip', 'happy'),
    S('Gus', 'Cheers! Mmm. Crumbly and buttery!', 'cheer', null, 'happy'),
    S('Wendell', 'And now we tidy up. Milk back in the fridge, and you can hop down off your stool.', 'nod', 'tea_tidy'),
    S('Gus', 'Making tea is a grown-up job. But you can always help set out the biscuits!', 'turn_to_camera', null, 'happy')] },
  // ---- mealtime skits: one of these plays in whichever episode is on at 8 am, noon and 5:30 pm (Ottawa time) ----
  { id: 'meal_toastsoldiers', meal: 'breakfast', title: 'Breakfast Time: Toast Soldiers', premise: 'Breakfast time: Wendell shows Gus how to make toast soldiers', lesson: 'a good breakfast', element: 'toaster', prop: 'toast', lines: [
    S('Gus', 'Wendell! My tummy is making a noise. Grrrumble!', 'point', null, 'silly'), S('Wendell', 'That, Gus, is your tummy saying good morning. It is breakfast time.', 'nod', 'go_kitchen', 'happy'),
    S('Wendell', 'Breakfast is the first meal of the day. It gives you energy for playing and thinking.', 'adjust_glasses', 'make_toast'),
    S('Gus', 'Toast! Can it be toast soldiers?', 'jump', null, 'excited'), S('Wendell', 'Toast soldiers. Cut into long strips, all standing in a row.', 'nod', 'take_toast', 'happy'),
    S('Gus', 'Ten-hut! Attention, soldiers! Into my mouth, march!', 'clap', 'eat', 'silly'), S('Wendell', 'Chew, Gus. Soldiers must be chewed.', 'facepalm'),
    S('Gus', 'A little jam on this one. For bravery.', 'point', 'jam_smear', 'happy'), S('Wendell', 'And a glass of milk, for strong bones.', 'nod', 'milk_glass', 'happy'),
    S('Gus', 'Full tummy. Happy Gus. Ready for the whole day!', 'cheer', 'put_back', 'happy'), S('Wendell', 'Good morning, everybody. Have a lovely breakfast.', 'turn_to_camera', null, 'happy')] },
  { id: 'meal_rainbow', meal: 'breakfast', title: 'Breakfast Time: Eat a Rainbow', premise: 'Breakfast time: Gus wants to eat a rainbow', lesson: 'colourful healthy food', element: 'fridge', prop: 'apple', lines: [
    S('Gus', 'Wendell, today I want to eat a rainbow for breakfast.', 'cheer', 'go_kitchen', 'excited'), S('Wendell', 'A rainbow. That is a tall order, even for you.', 'thinking', 'go_kitchen'),
    S('Wendell', 'But I know what you mean. Lots of different coloured foods. That is very good for you.', 'nod', 'open_fridge', 'happy'),
    S('Gus', 'Red! A shiny red apple!', 'point', 'take_apple', 'happy'), S('Wendell', 'Orange. A crunchy carrot. Yes, for breakfast. Why not?', 'nod', 'take_carrot', 'happy'),
    S('Gus', 'Yellow! The cheese is yellow!', 'jump', 'take_cheese', 'excited'), S('Wendell', 'And white, the milk. Is white in the rainbow, Gus?', 'thinking', 'take_milk', 'thinking'),
    S('Gus', 'Hmm. White light is ALL the colours squished together. So it counts double!', 'shrug', null, 'silly'), S('Wendell', 'Goodness. That is actually true.', 'double_take', 'close_fridge', 'surprised'),
    S('Gus', 'Crunch! Red is my favourite flavour.', 'cheer', 'eat', 'happy'), S('Wendell', 'Eat the colours, everybody. Your body loves them.', 'turn_to_camera', null, 'happy')] },
  { id: 'meal_stew', meal: 'lunch', title: 'Lunch Time: Yesterday\'s Stew', premise: 'Lunch time: leftover stew, and why stew tastes better the next day', lesson: 'leftovers and not wasting food', element: 'fridge', prop: 'leftovers', lines: [
    S('Wendell', 'It is noon, Gus. Lunch time. And I know just the thing. Leftovers.', 'point', 'go_kitchen', 'happy'), S('Gus', 'Leftovers? But we ate that yesterday.', 'shrug', 'go_kitchen', 'thinking'),
    S('Wendell', 'Yesterday\'s stew. Stew often tastes even better the next day. The flavours have time to mingle.', 'adjust_glasses', 'take_leftovers'),
    S('Gus', 'Mingle! The carrots and the potatoes had a party overnight!', 'cheer', null, 'excited'), S('Wendell', 'In a manner of speaking. We warm it up on the stove, nice and hot all the way through.', 'nod', 'stew_warm'),
    S('Gus', 'And no food goes in the garbage. The stew gets a second chance!', 'clap', null, 'happy'), S('Wendell', 'Exactly. Saving leftovers means less waste.', 'nod', null, 'happy'),
    S('Wendell', 'Hot all the way through. Into the bowls it goes.', 'nod', 'stew_serve', 'happy'),
    S('Gus', 'Yum. Party stew.', 'cheer', 'eat', 'happy'), S('Wendell', 'Mmm. Enjoy your lunch, everyone.', 'turn_to_camera', 'eat', 'happy')] },
  { id: 'meal_picnic', meal: 'lunch', title: 'Lunch Time: The Indoor Picnic', premise: 'Lunch time: Gus makes an indoor picnic on the living-room floor', lesson: 'sharing', element: 'fridge', prop: 'cheese', lines: [
    S('Gus', 'Wendell, it is lunch time, and I have an idea. An indoor picnic!', 'jump', null, 'excited'), S('Wendell', 'Indoors? Picnics are usually outdoors, Gus.', 'thinking', null, 'thinking'),
    S('Gus', 'But indoors there are no ants. And no rain. And the couch is right there!', 'point', null, 'silly'), S('Wendell', 'I cannot argue with that.', 'shrug', null, 'happy'),
    S('Gus', 'Cheese! A picnic needs cheese.', 'cheer', 'take_cheese', 'happy'), S('Wendell', 'And an apple, cut in two. One half for you, and one for me.', 'nod', 'apple_cut', 'happy'),
    S('Gus', 'Sharing is the best part of a picnic.', 'nod', 'go_sofa', 'happy'), S('Wendell', 'Here. You have the bigger half.', 'nod', 'give', 'happy'),
    S('Gus', 'Thank you! Picnic, picnic, best picnic!', 'clap', 'eat', 'excited'), S('Wendell', 'Mmm. Crisp. Happy lunch time, everybody. Share something today.', 'turn_to_camera', 'eat', 'happy')] },
  { id: 'meal_carrots', meal: 'supper', title: 'Supper Time: Crunchy Carrots and Our Day', premise: 'Supper time: carrot sticks and telling each other the best part of the day', lesson: 'talking about your day', element: 'fridge', prop: 'carrot', lines: [
    S('Wendell', 'Half past five. Supper time, Gus.', 'nod', 'go_kitchen', 'happy'), S('Gus', 'Supper! Is it carrots? Please say carrots.', 'jump', 'go_kitchen', 'excited'),
    S('Wendell', 'It is carrots. Crunchy carrot sticks, with our supper.', 'nod', 'take_carrot', 'happy'), S('Gus', 'Crunch, crunch, crunch!', 'cheer', 'eat', 'happy'),
    S('Wendell', 'Now. At supper we each tell the best part of our day. You first.', 'point', 'go_stools'), S('Gus', 'The best part of my day was right now. Carrots with you.', 'nod', null, 'happy'),
    S('Wendell', 'Oh. Well. That is a very good answer.', 'adjust_glasses', null, 'surprised'), S('Gus', 'And yours?', 'point', null, 'thinking'),
    S('Wendell', 'Mine was hearing you laugh this morning. It is a very good laugh.', 'nod', null, 'happy'), S('Gus', 'Ha ha ha! Like that one?', 'cheer', null, 'silly'),
    S('Wendell', 'Exactly like that one. What was the best part of YOUR day, at home?', 'turn_to_camera', 'put_back', 'happy')] },
  { id: 'meal_potatoes', meal: 'supper', title: "Supper Time: Shepherd's Pie", premise: "Supper time: shepherd's pie needs mashed potatoes, the potato basket is empty, so down they go past all their secret superhero things to the root cellar", lesson: "where shepherd's pie gets its name", element: 'none', prop: 'potato_basket', lines: [
    S('Wendell', "Supper time. Tonight: shepherd's pie!", 'nod', 'go_kitchen', 'happy'), S('Gus', "Shepherd's pie! Meat on the bottom, mashed potatoes on top!", 'jump', 'lair_preload', 'excited'),
    S('Wendell', 'And for mashed potatoes, we need potatoes. They live in the potato basket.', 'nod', null, 'happy'),
    S('Wendell', 'Oh dear. The basket is empty. We are out of potatoes.', 'head_shake', 'lair_basket', 'worried'), S('Gus', 'Out of potatoes? Then it is time for... the cellar!', 'point', null, 'excited'),
    S('Wendell', 'The cellar. Quite right. Basket, ready.', 'nod', null, 'happy'), S('Gus', 'Potatoes for supper!', 'cheer', 'lair_go', 'happy'),
    S('Wendell', 'To the kitchen with them.', 'point', 'go_kitchen', 'happy'), S('Wendell', 'Now: peel, boil, and mash.', 'nod', 'pie_boil', 'happy'),
    S('Gus', "Wendell, why is it called shepherd's pie? Shepherds look after sheep, not pies!", 'thinking', null, 'thinking'),
    S('Wendell', 'Good question. A long, long time ago in England, a pie like this was called cottage pie. A cottage is a little house.', 'nod', null, 'happy'),
    S('Wendell', "Later, people started calling it shepherd's pie too, especially when it was made with lamb. Because shepherds look after sheep.", 'nod', null, 'happy'),
    S('Gus', 'But we use beef!', 'point', null, 'surprised'),
    S('Wendell', "Here in Canada, most people call it shepherd's pie whatever is inside. Beef, lamb, or even just vegetables. Beef is easy to find, so lots of families use beef.", 'nod', null, 'happy'),
    S('Gus', 'What about in Quebec?', 'thinking', null, 'thinking'),
    S('Wendell', 'In Quebec there is a cousin called pâté chinois. Beef on the bottom, then a layer of corn, then mashed potatoes on top.', 'nod', null, 'happy'),
    S('Gus', 'Corn! Can we put corn in ours?', 'jump', null, 'excited'), S('Wendell', 'Splendid idea. Meat on the bottom, then the corn.', 'nod', 'lair_piefill', 'happy'),
    S('Gus', 'Wendell... why do we have a giant nickel?', 'thinking', null, 'thinking'),
    S('Wendell', 'The potatoes are soft. Pass the potato masher, please, Gus.', 'adjust_glasses', 'pie_drain', 'prim'), S('Gus', 'Here you go!', 'nod', 'lair_piepass', 'happy'),
    S('Wendell', 'There. Mashed potatoes on top, like a fluffy blanket.', 'nod', 'lair_piemash', 'prim'), S('Gus', 'Squish, squish, squish! It looks like snow!', 'cheer', null, 'excited'), S('Wendell', 'Oven mitts on. An oven is very hot, and only grown-ups use it.', 'nod', null, 'prim'),
    S('Wendell', "And into the oven it goes. Shepherd's pie, with corn!", 'nod', 'pie_oven', 'happy'),
    S('Wendell', 'Thirty minutes later... golden on top! Mitts on, and out it comes.', 'nod', 'pie_serve', 'happy'),
    S('Gus', 'Yum!', 'cheer', 'eat', 'happy'), S('Wendell', 'With corn. Splendid.', 'nod', 'eat', 'happy')] },
  { id: 'meal_cheesetoast', meal: 'supper', title: 'Supper Time: Cheese on Toast', premise: 'Supper time: Wendell makes cheese on toast and Gus helps', lesson: 'helping in the kitchen', element: 'toaster', prop: 'cheese', lines: [
    S('Gus', 'Wendell, what is for supper?', 'thinking', 'go_kitchen', 'thinking'), S('Wendell', 'Something warm and simple. Cheese on toast.', 'nod', 'go_kitchen', 'happy'),
    S('Gus', 'Can I help? I am a VERY good helper.', 'point', null, 'excited'), S('Wendell', 'You can fetch the cheese from the fridge. I will do the toaster.', 'nod', 'make_toast', 'happy'),
    S('Gus', 'One block of cheese, coming up!', 'cheer', 'take_cheese', 'happy'), S('Wendell', 'Thank you, Gus. A good helper makes supper twice as nice.', 'nod', 'cheese_toast', 'happy'),
    S('Gus', 'The cheese goes all melty and stretchy!', 'jump', null, 'excited'), S('Wendell', 'Heat melts cheese. It goes soft and gooey.', 'adjust_glasses', 'take_toast'),
    S('Gus', 'Yum. Gooey supper is the best supper.', 'cheer', 'eat', 'happy'), S('Wendell', 'Good night soon, everybody. Enjoy your supper.', 'turn_to_camera', 'put_back', 'happy')] },
  { id: 'canadaday', title: 'The Canada Day Kitchen Parade', premise: 'A Canada Day kitchen parade', lesson: 'Canadian celebrations', element: 'toaster', prop: 'toast', when: 'canadaday', lines: [
    S('Gus', 'Wendell! Wendell! It is Canada Day!', 'jump', null, 'excited'), S('Wendell', 'Happy Canada Day, Gus. Canada\'s birthday, the first of July.', 'nod', null, 'happy'),
    S('Gus', 'How old is Canada?', 'thinking'), S('Wendell', 'On July the first, 1867, some of the provinces joined together as one country. So, quite old.', 'adjust_glasses'),
    S('Gus', 'There is a big party downtown. Can we have a party too?', 'point', null, 'excited'), S('Wendell', 'What sort of party?', 'thinking'),
    S('Gus', 'A PARADE! A kitchen parade!', 'cheer', 'go_kitchen', 'excited'), S('Wendell', 'A parade. In the kitchen.', 'facepalm', 'go_kitchen'),
    S('Gus', 'I will play the pot drum. Boom, boom, boom!', 'clap', 'parade_drum'), S('Wendell', 'Then I will lead with my best marching. Left, right, left.', 'conduct', 'parade_march', 'happy'),
    S('Gus', 'March past the fridge! March past the sink! March past the toaster!', 'point', null, 'excited'), S('Wendell', 'Parades usually stop for snacks. I believe that is a rule.', 'nod', 'make_toast'),
    S('Gus', 'Maple leaf toast! Red jam, in the shape of a leaf.', 'cheer', 'jam_leaf', 'happy'), S('Wendell', 'Our flag has a red maple leaf on a white middle, with red on both sides.', 'point'),
    S('Gus', 'Tonight there will be fireworks over the river!', 'jump', null, 'excited'), S('Wendell', 'Then we shall watch from the window. With our toast.', 'nod', null, 'happy'),
    S('Gus', 'Happy birthday, Canada!', 'cheer', null, 'happy'), S('Wendell', 'Happy birthday, Canada.', 'wave', null, 'happy')] },
  { id: 'regions', title: "Canada's Five Regions", premise: 'Wendell and Gus learn the five regions of Canada at the map, and Gus makes up a rhyme to remember them', lesson: 'the regions of Canada', element: 'fridge', prop: 'marker', lines: [
    S('Gus', 'Wendell, Canada is SO big. How does anybody remember all of it?', 'shrug', 'go_kitchen', 'thinking'), S('Wendell', 'One trick is to think of it in regions. Big neighbourhoods of provinces and territories.', 'adjust_glasses', 'go_kitchen'),
    S('Wendell', 'Way out west, beside the Pacific Ocean, is the West Coast. That is British Columbia.', 'point', 'map_point:westcoast'), S('Gus', 'Mountains and oceans and giant trees!', 'cheer', null, 'excited'),
    S('Wendell', 'Next come the Prairies: Alberta, Saskatchewan and Manitoba. Flat land, and big, big skies.', 'point', 'map_point:prairies'), S('Gus', 'Flat like toast!', 'nod', null, 'happy'),
    S('Wendell', 'Then Central Canada: Ontario and Quebec. That is where we live. Most people in Canada live here.', 'point', 'map_point:central'), S('Gus', 'Hello, Ottawa!', 'wave', null, 'happy'),
    S('Wendell', 'Out east, by the Atlantic Ocean: New Brunswick, Nova Scotia, Prince Edward Island, and Newfoundland and Labrador.', 'point', 'map_point:atlantic'), S('Gus', 'Atlantic Canada! Lighthouses and lobster boats!', 'clap', null, 'excited'),
    S('Wendell', 'And way up top, the North: Yukon, the Northwest Territories, and Nunavut.', 'point', 'map_point:north'), S('Gus', 'Snow, and polar bears, and the northern lights!', 'jump', null, 'excited'),
    S('Gus', 'Five regions. I need a rhyme, or my brain will lose them.', 'thinking', null, 'thinking'), S('Wendell', 'Then let us write them down. On the fridge board.', 'nod', 'board_write:West Coast, Prairies, Central, Atlantic, North'),
    S('Gus', 'West Coast waves and Prairie wheat,', 'conduct', null, 'happy'), S('Gus', 'the North, where snow and sky both meet!', 'conduct', null, 'happy'),
    S('Wendell', 'Central cities, big and bright,', 'conduct', null, 'happy'), S('Wendell', 'Atlantic shores with lighthouse light!', 'conduct', null, 'happy'),
    S('Gus', 'Five regions, coast to coast to coast!', 'cheer', null, 'excited'), S('Wendell', 'Coast to coast to coast? Oh yes. Pacific, Atlantic, and the Arctic in the North. Three coasts.', 'double_take', null, 'surprised'),
    S('Gus', 'I will draw a maple leaf, so we remember it is Canada.', 'point', 'board_draw:maple leaf', 'happy'), S('Wendell', 'Very good. Now say the rhyme with us at home, everyone. Ready?', 'turn_to_camera', null, 'happy'),
    S('Wendell', 'West Coast waves and Prairie wheat,', 'conduct', 'map_point:westcoast', 'happy'), S('Wendell', 'the North, where snow and sky both meet!', 'conduct', 'map_point:north', 'happy'),
    S('Wendell', 'Central cities, big and bright,', 'conduct', 'map_point:central', 'happy'), S('Wendell', 'Atlantic shores with lighthouse light!', 'conduct', 'map_point:atlantic', 'happy'),
    S('Wendell', 'Five regions, coast to coast to coast!', 'cheer', null, 'happy'), S('Gus', 'You did it, everybody! Coast to coast to coast!', 'turn_to_camera', null, 'excited')] },
  { id: 'capitals', title: 'The Capital Rhyme', premise: 'Wendell and Gus learn all of Canada\'s capital cities and make up a rhyme to remember them', lesson: 'the capitals of Canada', element: 'fridge', prop: 'marker', lines: [
    S('Gus', 'Wendell, what is a capital city?', 'thinking', 'go_kitchen', 'thinking'), S('Wendell', 'A capital is where a government meets to make decisions. Every province and every territory has one.', 'adjust_glasses', 'go_kitchen'),
    S('Wendell', 'And Canada has one capital for the whole country: Ottawa. Right here, at the red star.', 'point', 'map_point:ottawa'), S('Gus', 'We live in THE capital! Fancy!', 'jump', null, 'excited'),
    S('Gus', 'How many other capitals are there?', 'thinking'), S('Wendell', 'Thirteen. Ten provinces and three territories, so thirteen capitals.', 'nod', 'board_write:13 capitals + Ottawa!'),
    S('Gus', 'Thirteen! That is too many for my brain. Unless... we make a rhyme!', 'facepalm', null, 'thinking'), S('Wendell', 'A rhyme. Going from west to east, like the sun crossing the map. You start.', 'point', 'map_point:victoria', 'happy'),
    S('Gus', 'Victoria waves from the western sea,', 'conduct', null, 'happy'), S('Wendell', 'Edmonton, Regina, follow me!', 'conduct', 'map_point:regina', 'happy'),
    S('Gus', 'Winnipeg, Toronto, Québec City,', 'conduct', 'map_point:toronto', 'happy'), S('Wendell', 'Fredericton, Halifax, oh so pretty!', 'conduct', 'map_point:halifax', 'happy'),
    S('Gus', 'Charlottetown and St. John\'s by the shore,', 'conduct', 'map_point:st. john\'s', 'happy'), S('Wendell', 'and up in the North there are three more!', 'conduct', 'map_point:north', 'happy'),
    S('Gus', 'Whitehorse, Yellowknife, Iqaluit in the snow,', 'conduct', 'map_point:iqaluit', 'excited'), S('Wendell', 'and Ottawa is the capital. Now we know!', 'cheer', 'map_point:ottawa', 'happy'),
    S('Gus', 'Did we get all thirteen?', 'thinking'), S('Wendell', 'Let me count. Victoria, Edmonton, Regina, Winnipeg, Toronto, Québec City, Fredericton, Halifax, Charlottetown, St. John\'s, Whitehorse, Yellowknife, Iqaluit. Thirteen!', 'nod', null, 'happy'),
    S('Gus', 'I am drawing a star for Ottawa. Capitals get a star on a map.', 'point', 'board_draw:star', 'happy'), S('Wendell', 'Now say it with us at home. We start with Victoria, and go west to east. Ready?', 'turn_to_camera', null, 'happy'),
    S('Wendell', 'Victoria waves from the western sea,', 'conduct', 'map_point:victoria', 'happy'), S('Wendell', 'Edmonton, Regina, follow me!', 'conduct', 'map_point:regina', 'happy'),
    S('Wendell', 'Winnipeg, Toronto, Québec City,', 'conduct', 'map_point:toronto', 'happy'), S('Wendell', 'Fredericton, Halifax, oh so pretty!', 'conduct', 'map_point:halifax', 'happy'),
    S('Wendell', 'Charlottetown and St. John\'s by the shore,', 'conduct', 'map_point:st. john\'s', 'happy'), S('Wendell', 'and up in the North there are three more!', 'conduct', 'map_point:north', 'happy'),
    S('Wendell', 'Whitehorse, Yellowknife, Iqaluit in the snow,', 'conduct', 'map_point:iqaluit', 'happy'), S('Wendell', 'and Ottawa is the capital. Now we know!', 'cheer', 'map_point:ottawa', 'happy'),
    S('Gus', 'Hooray! Thirteen capitals, and Ottawa too. Great job, everybody!', 'turn_to_camera', null, 'excited')] },
  { id: 'bedtime', title: 'Bedtime', lesson: 'healthy habits', element: 'tub', prop: 'toothbrush', when: 'bedtime', lines: [
    S('Wendell', 'Nine o\'clock, Gus. Teeth, then bed.', 'point', 'go_bathroom'), S('Gus', "Five more minutes? Sprocket isn't sleepy.", 'shrug'),
    S('Wendell', "Sprocket is a robot. He's always ready for bed.", 'hand_on_hip'), S('Gus', 'Brushing! Top, bottom, round and round.', 'nod', 'brush_teeth'),
    S('Wendell', 'What was your favourite part of today?', 'thinking', 'go_bedroom'), S('Gus', 'Everything. But mostly the jam dot.', 'clap', 'go_bed', 'happy'),
    S('Wendell', "Mine too. Don't tell anyone.", 'nod', 'go_bed', 'happy'), S('Gus', 'Goodnight, Wendell.', 'wave', null, 'sleepy'), S('Wendell', 'Goodnight, Gus.', 'wave', null, 'sleepy')] }
];

// ============================================================================
// LINES: parsing and guardrails
// ============================================================================
const SPK = { w: 'Wendell', wendell: 'Wendell', g: 'Gus', gus: 'Gus', f: 'Fennel', fennel: 'Fennel', c: 'Clover', clover: 'Clover', s: 'Sprig', sprig: 'Sprig', h: 'Hazel', hazel: 'Hazel', n: 'Nub', nub: 'Nub' };
function parseLines(text) {
  const out = [];
  for (let raw of String(text).split(/\n+/)) {
    raw = raw.replace(/^[\s\-*\d.)]+/, '').trim();
    const m = /^\**\s*([A-Za-z]+)\s*\**\s*[:\-–]\s*(.+)$/.exec(raw); if (!m) continue;
    const who = SPK[m[1].toLowerCase()]; if (!who) continue;
    let body = m[2], g = null, a = null, joke = false;
    body = body.replace(/\s*\+\s*laugh\w*|\s*[\[(]\s*(?:audience\s+)?laugh(?:s|ter|ing)?\s*[\])]/gi, () => { joke = true; return ' '; });
    body = body.replace(/#([a-z_]+)/gi, (_, x) => { if (GESTURES.includes(x.toLowerCase())) g = x.toLowerCase(); return ''; });
    body = body.replace(/@map_point\s*[:=]?\s*["“]?([A-Za-zÀ-ÿ.' ]{2,30}?)["”]?(?=\s*(?:[#@+]|$))/gi, (_, t) => { a = 'map_point:' + t.trim().toLowerCase(); return ''; });
    body = body.replace(/@board_(write|draw)\s*[:=]?\s*["“]([^"”]{1,60})["”]/gi, (_, k, t) => { a = 'board_' + k.toLowerCase() + ':' + t.trim(); return ''; });   // the fridge whiteboard
    body = body.replace(/@([a-z_]+(?:\s+[a-z_]+)?)/gi, (_, x) => { a = x.toLowerCase().replace(/\s+/, '_'); return ''; });
    body = body.replace(/\([^)]*\)|\[[^\]]*\]|\*[^*]*\*/g, '').replace(/^["“'\s]+|["”\s]+$/g, '').replace(/\s+/g, ' ').trim();
    if (body.length < 2) continue;
    out.push({ who, say: body, g, a, joke });
  }
  return out;
}
const NEVER_SAY = /good feeling about this|fennimore could watch|ta-?da!? sort[ -]of|not humming|did i do that/i;   // phrases the viewer asked us to retire
const BANNED = /\b(adhd|ocd|disorder|diagnos\w*|as an ai|language model|ai model|chatgpt|puppet|puppeteer|script|episode|viewers|audience|camera crew|narrator|scene \d)\b/i;
function emoFor(t) {
  const s = t.toLowerCase();
  if (/sorry|oops|my fault/.test(s)) return 'sorry';
  if (/oh dear|worried|uh oh|careful/.test(s)) return 'worried';
  if (/gus\.$|^gus\.|why is|not mozart/.test(s)) return 'cross';
  if (/thank|lovely|nice|love|yay|hooray/.test(s)) return 'happy';
  if (/whoa|what\?|really\?|did you see/.test(s)) return 'surprised';
  if (/\?$/.test(s)) return 'thinking';
  if (/!/.test(s)) return 'excited';
  return 'neutral';
}
const timesSaid = (s, list) => list.filter(x => norm(x) === norm(s)).length;
let lastOpener = '';
function guardLine(L, st) {
  const key = SPEC[L.who] ? L.who : 'family', list = MEM.said[key] || (MEM.said[key] = []);
  let s = String(L.say || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
  // "yes, and" is an attitude, not a catchphrase: they build on ideas in their own words
  if (/^yes[,!.]?\s+and\b[,!.]?\s*/i.test(s)) { s = s.replace(/^yes[,!.]?\s+and\b[,!.]?\s*/i, ''); s = s.charAt(0).toUpperCase() + s.slice(1); }
  const why = r => { FLOW.blocked++; diag(`Blocked ${L.who}: ${r} ("${s.slice(0, 50)}")`); return null; };
  if (!s) return why('empty');
  if (/^(words?|line|text|dialogue|\.\.\.|…|\[.*\]|<.*>|tbd)$/i.test(s.replace(/[.!?]+$/, ''))) return why('a placeholder, not a real line');
  if (BANNED.test(s)) return why('broke character');
  if (NEVER_SAY.test(s)) return why('retired phrase');
  const w = s.split(/\s+/);
  if (w.length > 22) { const cut = s.split(/(?<=[.!?])\s+/); s = ''; for (const c of cut) { if ((s + ' ' + c).split(/\s+/).length > 22) break; s = (s + ' ' + c).trim(); } if (!s) s = w.slice(0, 18).join(' ') + '…'; }
  if (!L.scripted && WET_WORDS.test(s.replace(/rainy typewriter|lightning biscuit/ig, '')) && !(isWet() && !/thunder|lightning|storm/i.test(s)) && !isStorm()) return why('talks about weather that is not happening');
  if (L.scripted) return { ...L, say: s };                                   // a written script is kept whole, so the story still makes sense
  if (timesSaid(s, list) >= 2 && !L.asked) return why('said twice already');
  const ws = words(s);
  if (ws.length >= 3 && list.slice(-20).some(x => jacc(words(x), ws) > .6) && !L.asked) return why('too close to a recent line');
  const recent = list.slice(-8).map(words), keep = new Set(words(`${st && st.element} ${st && st.prop} ${st && st.title}`));
  for (const x of ws) { if (keep.has(x) || x.length < 4) continue; if (recent.filter(r => r.includes(x)).length >= 3) return why(`stuck on "${x}"`); }
  const cats = CATCH[L.who] || [];
  for (const re of cats) if (re.test(s)) {
    const d = todayKey(), k = re.source; MEM.catchDay[d] = MEM.catchDay[d] || {}; const n = MEM.catchDay[d][k] || 0;
    if (n >= 3 || (st && st.catchUsed && st.catchUsed.includes(k))) return why('catchphrase used enough');
    MEM.catchDay = { [d]: { ...MEM.catchDay[d], [k]: n + 1 } }; if (st) (st.catchUsed = st.catchUsed || []).push(k);
  }
  const opener = norm(s).split(' ')[0];
  if (opener && opener === lastOpener && /^(oh|well|okay|ok|hmm|so|um|wait)$/.test(opener)) s = s.replace(/^\W*\w+[,!.]*\s*/, '').replace(/^./, c => c.toUpperCase());
  lastOpener = norm(s).split(' ')[0];
  return { ...L, say: s };
}
function rememberLine(L) {
  const key = SPEC[L.who] ? L.who : 'family', list = MEM.said[key] || (MEM.said[key] = []);
  list.push(L.say); if (list.length > 60) list.splice(0, list.length - 60); saveMem();
  SHOW.history.push(`${L.who}: ${L.say}`); if (SHOW.history.length > 30) SHOW.history.shift();
}
function freshVoice(who) {
  const list = VOICE[who] || VOICE.Gus, said = MEM.said[who] || [];
  const ok = list.filter(x => timesSaid(x, said) < 1); const pool = ok.length ? ok : list.filter(x => timesSaid(x, said) < 2);
  return pool.length ? pickR(pool) : null;
}

// ============================================================================
// THE WRITERS' ROOM
// ============================================================================
function desc(p) {
  const room = roomOf(p.pos().x, p.pos().y), h = p.held();
  const pos = p.posture === 'sit' ? 'sitting' : p.posture === 'lie' ? 'in bed' : p.pos().z > .3 ? 'standing on the stepladder at the window' : 'standing';
  return `${pos} in the ${room === 'outside' ? 'garden' : room === 'bath' ? 'bathroom' : room}${h ? ', holding ' + ITEMS[h].label : ''}`;
}
// rain and storms are only talked about when it is really raining or storming in Ottawa
const isWet = () => ['rain', 'drizzle', 'storm'].includes(WX.kind), isStorm = () => WX.kind === 'storm';
const WET_WORDS = /\b(rain|rains|raining|rained|rainy|rainstorm|raindrops?|drizzl\w*|thunder\w*|storm|storms|stormy|lightning|puddles?|downpour)\b/i;
const weatherRule = () => isStorm() ? 'It really is storming in Ottawa right now (rain, thunder and lightning outside), so they may notice and talk about it.'
  : isWet() ? 'It really is raining in Ottawa right now, so they may notice and talk about the rain (but there is no thunder or lightning).'
  : 'It is NOT raining or storming in Ottawa right now: never mention rain, thunder, lightning or storms.';
function stateLine() {
  const tv = TVS.show === 'off' ? 'off' : { plinth: 'showing The Quiet Hour with Professor Plinth', kaboom: "showing Captain Kaboom's Rocket Garage", news: 'showing the Ottawa weather' }[TVS.show];
  const music = MUSIC.playing ? (MUSIC.playing.kind === 'classical' ? `${MUSIC.playing.piece.composer}'s "${MUSIC.playing.piece.title}" is playing` : MUSIC.playing.kind === 'binder' ? 'breezy vibraphone jazz is playing while they look through the art binder' : MUSIC.playing.kind === 'jazz' ? `Wendell's jazz record "${MUSIC.playing.piece.title}" by ${MUSIC.playing.piece.band} is playing softly` : `"${MUSIC.playing.piece.title}" by ${MUSIC.playing.piece.band} is playing`) : 'no music playing';
  return `NOW: ${timeWords()}. Weather: ${weatherWords()}. ${weatherRule()}\nWHERE: Wendell is ${desc(WEN)}. Gus is ${desc(GUS)}.\nTHE FLAT: TV ${tv}; ${music}; fridge ${REF.fridgeOpen > .5 ? 'open' : 'closed'}; bathtub ${REF.tubLevel > .1 ? 'full of water' : 'empty'}; the living-room portrait is ${Math.abs(REF.portraitTilt) > .03 ? 'crooked' : 'straight'}; ${laptopWords()}; ${boardWords()}.`;
}
const KIND_TRAITS = `CHARACTER CARE: Wendell and Gus are very different, and their differences are part of who they are. Never name a condition or a diagnosis, and never make fun of either of them for who they are. Show the everyday moments honestly and kindly. Let each one help the other in a real way (Wendell makes Gus a picture list; Gus helps Wendell laugh when things are messy) and let both show the strengths that come with their ways. The lesson is never 'change who you are' but 'we can understand each other, find tricks that help, and get along with grace and goodwill': patient, forgiving, assuming the best of each other, quick to laugh together and slow to be cross.`;
const COMEDY = `COMEDY CRAFT (from the great visual comedians, puppeteers and sitcoms):
- Funny comes from character, not jokes: each does something ordinary in his own funny way (Wendell too carefully, Gus too eagerly).
- Visual comedy: a thing behaves unexpectedly, turns up somewhere unexpected, or is the wrong size. Gus wrestles with objects like an innocent; both keep trying long after a sensible person would stop.
- Understatement and exaggeration: Wendell underplays ("Gus." or a tiny "Oh."), Gus overplays. Contrast is the joke.
- Rule of three: set a pattern twice, break it the third time. Callbacks to earlier gags land well.
- Let the viewer know something a character doesn't (the Thimblewhistles Wendell can't see; the jam Gus is hiding).
- Reactions are funnier than actions: give the listener a reaction line or tag (#double_take, #slow_burn, #facepalm, #adjust_glasses).
- Keep punchlines short, put the funny word last, and never explain a joke.
- When something goes wrong, the viewer must SEE it: put @gag on that line (it makes the storyline's thing go funnily wrong on screen) and say exactly what happened ("The toast jumped out of the toaster!"), never a vague "I broke something" or "Oops".`;
// IMPROV CRAFT: "yes, and" is only the start. These come from the main schools of improvisation (Viola Spolin,
// Keith Johnstone's "Impro", the Upright Citizens Brigade manual): listening, a clear base reality, active choices,
// the game of the scene (find the first unusual thing, then repeat and heighten it), status, wants, and generosity.
const IMPROV_CRAFT = `IMPROV CRAFT (use all of these, not only "yes, and"):
- "YES, AND" IS AN ATTITUDE, NOT WORDS: accept the other's idea and add to it, in natural words ("Ooh, and then...", "Good idea, but bigger!", "That gives me an idea...", or just doing it). Never actually say "yes, and".
- LISTEN: every line answers the exact last thing said or done, using its words or details. No line could fit anywhere else.
- BASE REALITY: keep who, where and what clear: two friends in their Ottawa flat, doing one specific thing. Never deny what is already true in the scene.
- MAKE ACTIVE CHOICES: statements and actions, not a string of questions. Do something with the room (@actions), don't just talk.
- FIND THE GAME: notice the first unusual or funny thing, then play it again, a little bigger each time (heighten), and give it a reason that makes sense to the character (justify). Patterns should rhyme, not repeat word for word.
- STATUS: who is in charge can shift. A tiny shift in who leads (Gus teaching Wendell, Wendell following for once) makes a scene fresh.
- WANTS: each of them wants something in every beat, even something small. Wants bump into each other gently; that is the story.
- AGREE ON THE FACTS, DIFFER ON FEELINGS: they may disagree about what to do ("I'd rather...") but never deny what has happened.
- MAKE YOUR PARTNER LOOK GOOD: set each other up for the funny moment; turn a mistake into an offer and use it.
- END ON A BUTTON: when the game has been played out, finish with one short, warm or funny line.`;
const CONTINUITY = `CONTINUITY (most important of all):
- Every line answers or reacts to the line right before it. Read the last line, then write the reply a real friend would give.
- One clear thread at a time: what they want, what they are doing, what just happened. Do not start a new topic or problem unless a line gives the reason.
- If they move to another room or pick something up, the line says why ("Let's get the watering can from the kitchen").
- Only talk about things that are really there or really happened in the lines above. No jokes that come from nowhere.
- A child watching must be able to retell it: first this happened, then that, so in the end...
- Keep the same facts: if something was said or done above, it stays true.`;
const RULES = `HOUSE RULES: never write "hmm", "mmm", "mm-hmm" or "hmph" (the voices cannot say them), and it is "puttering", never "pottering". nobody is perfect: in every storyline at least one of them has something small to work on (a habit, a worry, a blind spot) and gets a little better by the end, never all the way, so there is always room to grow next time; gentle, kind, funny; nobody is ever mean; nothing scary or unsafe; simple words a 5-year-old knows; short lines (3 to 14 words); show the lesson through what happens, never say "today we learned"; stay in character; never mention being puppets, AI, a show or a script; no brand names, no real songs, no real celebrities.`;
const FORMAT = (fam) => `FORMAT: one line per row, nothing else (no narration, no stage directions, no blank lines):\nW: what Wendell says #gesture @action\nG: what Gus says #gesture @action\n${fam ? 'For the family use F: Fennel, C: Clover, S: Sprig, H: Hazel, N: Nub (they have no #gesture or @action).\n' : ''}#gesture is optional, one of: ${GESTURES.join(', ')}.\n@action is optional, one of: ${ACTIONS.join(', ')}. Places: ${PLACE_LIST.join(', ')}. Items: ${ITEM_LIST.join(', ')}.\nPut +laugh at the very end of a line that is a real punchline (at most 2 per beat, never on a sorry or a kind moment).`;
async function planStoryline() {
  const o = ottawaNow(), hf = o.hf;
  // the daily rhythm comes first
  if (hf >= 7 && hf < 9.5 && !doneToday('breakfast')) { markDone('breakfast'); return scriptPlan(Math.random() < .5 ? 'beige' : 'fennimore', true) || null; }
  return (aiReady() && await aiPlan('')) || scriptPlan() || templatePlan();
}
// every storyline keeps room for improv: one or two open beats with no plot goal, where they riff
const IMPROV_GOAL = 'IMPROV: start from the very last line and build on it in natural words (never literally "yes, and"). Stay on the same subject: take the thing they are already talking about one small step further, with a reason that makes sense. Then come back to what they were trying to do in the story. Do not start anything new and do not resolve the story.';
// extra beats that grow an episode to its full length, all tied to the same storyline
const EXTRA_BEATS = [
  { goal: 'NEXT TRY: carry straight on from the last line. They try one more way to get what they want in this storyline, and it nearly works. Say clearly what they are trying and why.' },
  { goal: 'B-STORY: Gus says he needs a moment and goes to the window to check on the Thimblewhistles; they have their own small version of the same problem, and Gus comes back with an idea that helps. Wendell must not see them.', planter: true, lead: 'Gus' },
  { goal: 'STATUS FLIP: carry straight on from the last line. Whoever has been in charge lets the other one lead for a moment, and they try it their way, using something in the room (@action). Say why.' },
  { goal: 'FEELINGS: carry straight on from the last line. One of them says how they feel about what is happening in this storyline, and the other listens and answers kindly.' },
  { goal: 'CALLBACK: carry straight on from the last line, and connect it to something said earlier in this episode, so it makes sense why it comes up now.' },
  { goal: 'HANDS ON: carry straight on from the last line. They do something with the room (@actions) to get closer to what they want, and it does not go quite to plan. Name what went wrong.' },
  { goal: 'LITTLE STEP: carry straight on from the last line. One of them takes a small step forward on the thing they need to work on, and the other notices it.' }
];
function addImprov(st) {
  const n = st.beats.length; if (n < 3) return st;
  const count = n >= 6 && Math.random() < .5 ? 2 : 1, spots = new Set();
  while (spots.size < count) spots.add(1 + Math.floor(Math.random() * (n - 2)));
  const beats = [], roles = st.roles ? [] : null;
  st.beats.forEach((b, i) => {
    beats.push(b); if (roles) roles.push(st.roles[i]);
    if (spots.has(i)) { beats.push({ goal: IMPROV_GOAL, lead: Math.random() < .5 ? 'Gus' : 'Wendell', improv: true, planter: !!b.planter }); if (roles) roles.push('improv'); }
  });
  st.beats = beats; if (roles) st.roles = roles; return st;
}
function scriptPlan(id, force) {
  const used = [...MEM.log.filter(x => Date.now() - x.t < 8 * 3600e3).map(x => x.script), SHOW.story && SHOW.story.script].filter(Boolean);
  const cday = (() => { const n = ottawaNow(); return n.month === 'July' && n.day === 1; })();
  const pool = SCRIPTS.filter(s => s.id !== 'bedtime' && (id ? s.id === id : s.when !== 'tv' && !s.meal && !used.includes(s.id) && (s.when !== 'canadaday' || cday)));
  const sc = id ? pool[0] : pool.length ? pickR(pool) : null;
  if (!sc) return null;
  const lines = typeof sc.make === 'function' ? sc.make() : sc.lines;      // some scripts are put together fresh each time (The Planets: one planet each time)
  const beats = []; for (let i = 0; i < lines.length; i += 4) beats.push({ goal: '', lines: lines.slice(i, i + 4).map(l => ({ ...l, scripted: true })), planter: lines.slice(i, i + 4).some(l => FAMILY.find(f => f.key === l.who) || l.a === 'visit_planter') });
  const plan = { planet: sc.id === 'planets' ? planetLines.last : undefined, growth: `room to improve at ${sc.lesson}`, title: sc.title, premise: sc.premise || sc.title, lesson: sc.lesson, element: sc.element, prop: sc.prop, phrase: '', beats, src: 'script', script: sc.id , run: sc.run };
  if (sc.song) { plan.song = sc.song.map(l => ({ ...l })); plan.withSong = true; }   // a script can carry its own hand-written song, sung at its end ({ who, say } lines)
  return plan;                    // a written script is performed exactly as written: no improvised beats mixed in
}
function templatePlan(entry) {
  const recent = [...MEM.log.filter(x => Date.now() - x.t < 24 * 3600e3).map(x => x.premise), SHOW.story && SHOW.story.premise];
  let pool = PREMISES.filter(p => !recent.includes(p[0])); if (!pool.length) pool = PREMISES.filter(p => !SHOW.story || p[0] !== SHOW.story.premise);
  const [premise, element, prop, lesson] = entry || pickR(pool);
  const lead = Math.random() < .5 ? 'Gus' : 'Wendell', other = lead === 'Gus' ? 'Wendell' : 'Gus';
  return addImprov({ title: premise, premise, lesson, element, prop, phrase: '', src: 'template', growth: `${lead} has room to improve at ${lesson}, and takes one small step forward by the end.`, beats: [
    { goal: `Set up: ${premise}. ${lead} wants something.`, lead }, { goal: `${lead} tries it their own way, using the ${ELEMENTS[element] || element}.`, lead },
    { goal: 'It goes funnily wrong, and fixing it makes it a little worse.', lead: other }, { goal: `${other} notices the better way (${lesson}).`, lead: other },
    { goal: 'They fix it together; a sorry and a thank you if needed.', lead }, { goal: 'A small warm joke to finish, maybe a callback.', lead: other }],
    roles: ['setup', 'try', 'complication', 'turn', 'resolution', 'button'] });
}
function parseJSON(t) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b <= a) return null; try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; } }
async function aiPlan(hint, forceElement) {
  const recent = MEM.log.slice(-8), recentLessons = recent.slice(-2).map(x => x.lesson);
  const seeds = [...PREMISES].sort(() => Math.random() - .5).slice(0, 3).map(p => p[0]);
  const sugg = MEM.suggestions.slice(-2);
  const sys = `You are the head writer of "Wendell & Gus", a never-ending, gentle puppet comedy for young children, set in a cozy garden-level flat in Ottawa. Storylines are small and domestic, use one interactive thing and one small prop in the flat, teach one small lesson through what happens, and always end kindly. Comedy comes from Wendell's love of order meeting Gus's cheerful chaos.\n${SHEET.Wendell}\n${SHEET.Gus}\n${SHEET.family}\n${RULES}\nReply with JSON only.`;
  const user = `It is ${timeWords()}. Weather: ${weatherWords()}. ${weatherRule()} ${hint}\nRecent storylines (do something different): ${recent.map(x => x.title).join('; ') || 'none yet'}.\nAvoid these lesson areas for now: ${recentLessons.join('; ') || 'none'}.\nIdeas you may use, combine or twist: ${seeds.join(' | ')}.\n${sugg.length ? 'The viewer suggested: ' + sugg.join(' | ') + '. Fold this in.\n' : ''}Interactive things: ${Object.keys(ELEMENTS).join(', ')}. Props: ${ITEM_LIST.join(', ')}.\nLesson areas: ${LESSON_AREAS.join('; ')}.\nThe beats must form a chain where each one is caused by the one before ("but then...", "so..."), never just "and then". One want, one problem, one way it gets worse, one turn, one kind ending.\nReturn {"title":"","spine":"the whole story in one sentence a child could retell","premise":"one sentence","lesson":"one lesson area","element":"one interactive thing","prop":"one prop","phrase":"a short coping phrase the characters can say","beats":[{"goal":"what happens in this beat","lead":"Wendell or Gus","planter":false}],"growth":"who has room to improve in this story, what they work on, and the small step they take by the end","button":"the final small joke"} with 5 to 7 beats. Set "planter": true on a beat where Gus visits the Thimblewhistles at the window.`;
  const msgs = [{ role: 'system', content: sys }, { role: 'user', content: user }];
  const drafts = await Promise.allSettled([ai(MIND.writers, msgs, 300, .95), ai(MIND.writers, msgs, 300, .8)]);
  let best = null, bestScore = -1;
  for (const d of drafts) {
    if (d.status !== 'fulfilled') continue; const j = parseJSON(d.value); if (!j || !Array.isArray(j.beats)) continue;
    let sc = 3; if (ELEMENTS[j.element]) sc++; if (ITEM_LIST.includes(j.prop)) sc++; if (!recentLessons.includes(j.lesson)) sc++;
    if (j.beats.length >= 5 && j.beats.length <= 7) sc++; if (!recent.some(x => jacc(words(x.title), words(j.title || '')) > .5)) sc++;
    if (forceElement && j.element !== forceElement) sc -= 2;
    if (sc > bestScore) { best = j; bestScore = sc; }
  }
  if (!best) return null;
  best.beats = best.beats.slice(0, 7).map(b => ({ goal: String(b.goal || ''), lead: /wend/i.test(b.lead) ? 'Wendell' : 'Gus', planter: !!b.planter }));
  best.spine = String(best.spine || '').slice(0, 300);
  if (best.beats.length < 3) return null;
  addImprov(best);
  if (!ELEMENTS[best.element]) best.element = forceElement || pickR(Object.keys(ELEMENTS));
  if (!ITEM_LIST.includes(best.prop)) best.prop = pickR(ITEM_LIST);
  best.src = 'ai'; if (sugg.length) MEM.suggestions = []; saveMem();
  diag(`Writers' room: "${best.title}" (${best.lesson}; ${best.element} + ${best.prop}), score ${bestScore}`);
  return best;
}
async function writeBeat(st, bi, prev) {
  const beat = st.beats[bi]; if (!beat) return null;
  if (beat.lines) return beat.lines.map(l => ({ ...l }));
  if (!aiReady()) return localReady(beat.lead || 'Wendell') ? writeBeatLocal(st, bi, prev) : null;
  const n = st.beats.length, last = bi === n - 1, fam = !!beat.planter;
  const lead = beat.lead || (bi % 2 ? 'Wendell' : 'Gus');
  const avoid = [...(MEM.said.Wendell || []).slice(-6), ...(MEM.said.Gus || []).slice(-6)].map(x => `"${x}"`).join(' ');
  const sys = `You write one short beat of "Wendell & Gus", a gentle, funny puppet show for children aged 4 to 9.\n${SHEET.Wendell}\n${SHEET.Gus}\n${fam ? SHEET.family + '\nIn this beat Gus is at the window talking with the Thimblewhistles (start with @visit_planter on Gus\'s first line if he is not there yet). Wendell must not see them.' : 'The Thimblewhistles only appear when Gus visits the window.'}\n${RULES}\n${KIND_TRAITS}\n${CONTINUITY}\n${COMEDY}\n${IMPROV_CRAFT}\n${FORMAT(fam)}`;
  const user = `${stateLine()}\n${SHOW.couchChat ? 'The episode opened with this couch chat: ' + SHOW.couchChat.join(' / ') + '\n' : ''}STORYLINE: "${st.title}": ${st.premise}\nLesson to show (never say it outright): ${st.lesson}.${st.growth ? ` Growth: ${st.growth}` : ''}${st.phrase ? ` Coping phrase they may say once: "${st.phrase}".` : ''}\nThis storyline must use the ${ELEMENTS[st.element] || st.element} and the ${st.prop}${st.usedElement ? ' (the ' + (ELEMENTS[st.element] || st.element) + ' has been used)' : ''}.\nBEAT ${bi + 1} of ${n}: ${beat.goal}${beat.improv ? ' Keep it about the same storyline, the same things in the room and the same feelings; the riff should feel related, not random. No +laugh needed unless it truly lands.' : ''}${last ? ` This is the last beat: resolve it kindly (a sorry and a thank you if there was a conflict) and end on this small joke: ${st.button || 'a warm little joke'}.` : ''}\nEARLIER TODAY: ${MEM.log.slice(-3).map(x => x.title).join('; ') || 'a quiet start'}\n${st.spine ? 'THE WHOLE STORY IN ONE SENTENCE: ' + st.spine + '\n' : ''}STORY SO FAR (oldest first):\n${prev.slice(-18).join('\n') || '(the beat starts the storyline)'}\nTHE LAST LINE, which your first line must answer: ${prev.length ? prev[prev.length - 1] : '(none yet: start the storyline clearly, so we know who wants what)'}\nDON'T REPEAT: ${avoid || 'nothing yet'}\nWrite 5 to 8 lines now. ${lead} speaks first. Improvise like a comedy duo: at least once, one of them takes the other's idea and builds on it, in their own natural words (never literally saying \"yes, and\") builds on what the other just said, with a quick related riff, before the beat moves forward. Each line follows from the one before it; the beat moves the story one clear step forward. If a laugh comes naturally out of what is happening (a surprise, a silly literal answer, a callback), mark it +laugh; never add a joke that does not connect.`;
  const leadMind = MIND[lead];
  let text = await ai(leadMind, [{ role: 'system', content: sys }, { role: 'user', content: user }], 280, .78);
  let lines = parseLines(text);
  if (!lines.length) return null;
  // the other puppet's own mind polishes its own lines, so each AI really voices its own character
  const other = lead === 'Gus' ? 'Wendell' : 'Gus', otherLetter = other[0];
  if (store.get('polish', 'on') === 'on' && lines.some(l => l.who === other) && callsToday() < budget() * .85) {
    try {
      const scene = lines.map(l => `${l.who[0]}: ${l.say}${l.g ? ' #' + l.g : ''}${l.a ? ' @' + l.a : ''}`).join('\n');
      const t2 = await ai(MIND[other], [{ role: 'system', content: `You are the voice of ${other} in a gentle puppet show for kids. ${SHEET[other]} ${RULES}` },
        { role: 'user', content: `Here is a short scene. Rewrite ONLY the lines that start with ${otherLetter}: so they sound even more like ${other}, changing the wording only: each line must still mean the same thing and still answer the line before it. Keep every other line exactly the same, keep the same number of lines in the same order, keep each #gesture and @action. Reply with the full scene only, in the same format.\n\n${scene}` }], 280, .8);
      const p2 = parseLines(t2);
      if (p2.length === lines.length && p2.every((l, i) => l.who === lines[i].who)) lines = p2.map((l, i) => ({ ...lines[i], say: l.who === other ? l.say : lines[i].say, g: lines[i].g || l.g }));
    } catch {}
  }
  FLOW.aiLines += lines.length;
  return lines.slice(0, 8);
}
// ---- offline improv: storylines built from premise, beat role, lesson and the things in the flat ----
const LESSON_LINES = {
  'different minds, same team': [["Your brain works differently from mine. That's okay.", "Tell me why it matters to you.", "I'll help you, you help me."], ["Different minds, same team.", "I like how your brain works."]],
  'tricks that help us focus': [["One thing at a time. Then the next.", "Let's make a list with pictures.", "Wind up Sprocket. When he stops, we switch."], ["The list really helped!", "One thing at a time worked!"]],
  'it is okay when things are a little messy': [["It's a bit messy. And that's okay.", "Let's take one deep breath together.", "Messy can still be lovely."], ["A little messy. A lot of fun.", "I survived the mess! Rather enjoyed it."]],
  'saving energy at home': [["Close the door quick. Keep the cold inside.", "Open, take, close. Easy as that!", "Lights off when we leave the room."], ["The milk's nice and cold again.", "Saving energy is a team job."]],
  'handling disappointment': [["It's okay to feel sad when plans change.", "Maybe we can make a new plan.", "A rug picnic can be fun too."], ["The new plan was pretty good.", "Different from what we wanted. Still lovely."]],
  'feeling left out': [["I felt a bit left out just now.", "Can I join in? Or watch?", "Nobody likes feeling left out."], ["Thanks for including me.", "Everyone fits. Even me."]],
  'calming down when frustrated': [["Let's take three big breaths.", "In through the nose... out through the mouth.", "Let's stop, breathe, then try again."], ["Breathing first. Fixing second.", "I feel much calmer now."]],
  'keeping a promise': [["A promise is a promise.", "I said I would. So I will.", "I forgot. But I can still keep it now."], ["Thank you for keeping your promise.", "Promises are for keeping."]],
  'surprises versus secrets': [["A surprise is fun because everyone finds out soon.", "If a secret makes you feel yucky, tell a grown-up.", "Is this a fun surprise or a secret?"], ["Surprises are for sharing soon!", "Good surprises make everyone smile."]],
  'being a good sport': [["Good game! Want to play again?", "It's okay to lose. It's not okay to grump.", "Winning is fun. Playing is the best part."], ["Good game, Gus. Really.", "Good sports have more fun."]],
  'different is not wrong': [["Different isn't wrong. It's just different.", "You like it your way. I like it mine.", "Maybe we're both right."], ["Different is nice.", "Your way and my way. Both good."]],
  "trying a friend's hobby": [["Show me how you like it.", "I'll try your thing if you try mine.", "Teach me. Slowly, please."], ["I see why you like it!", "Your thing is kind of my thing now."]],
  'tasting new food': [["Just one tiny taste?", "You don't have to like it. Just try it.", "One bite. Then you decide."], ["I tried it! I'm so proud.", "Not my favourite. But I tried!"]],
  'practice makes progress': [["Let's try again. And again.", "A little better every time.", "Nobody gets it right the first time."], ["Practice made it better!", "One more try did it!"]],
  'mistakes help us learn': [["I made a mistake. That's okay.", "Oops is how we learn.", "Now we know what not to do!"], ["My mistake taught me something.", "Oops was useful today."]],
  'sticking with a chore': [["Let's finish it, then play.", "Halfway there!", "A song makes chores go faster."], ["Done! That feels good.", "We finished, together."]],
  'fixing what you broke': [["I broke it. I'll help fix it.", "Let's fix it together.", "Say sorry, then fix it."], ["Good as new. Almost.", "Fixed with love. And tape."]],
  'seasons in Ottawa': [["Look outside! The season is changing.", "Every season has something nice.", "What should we wear for this weather?"], ["I love this time of year.", "Each season, a new kind of fun."]],
  'how bread becomes toast': [["Heat makes bread turn brown and crunchy.", "Toast is bread that got warm.", "It takes a little time to turn golden."], ["Science you can eat!", "Bread, plus heat, plus waiting. Toast!"]],
  'patterns and shapes': [["Look! Red, white, red, white.", "Squares everywhere!", "What comes next in the pattern?"], ["Patterns are everywhere.", "Even toast has squares."]],
  'our neighbourhood helpers': [["Who helps us every day?", "Let's say thank you to them.", "The mail carrier walks so far!"], ["Thank you, helpers!", "A thank-you card can make a day."]],
  'Canadian celebrations': [["Let's celebrate together!", "Red and white decorations!", "Everyone's invited."], ["Happy celebrating, everyone!", "Best party in the flat."]],
  'sharing the last one': [["Let's split it in half.", "You have it. No, you have it!", "Sharing the last one is extra nice."], ["Half each. Perfect.", "The last cookie tastes better shared."]],
  'cheering up a friend': [["Want to talk about it?", "I can just sit with you.", "What would make you smile?"], ["Thanks for cheering me up.", "That's what friends are for."]],
  'patience with little ones': [["Little ones need a little more time.", "Let's go at their speed.", "We all started small."], ["Slow and steady. We did it.", "Being patient was worth it."]],
  'being brave in the dark': [["It's only dark. It's still our flat.", "Let's hold hands.", "Brave means scared, but trying."], ["We were brave together.", "The dark isn't so bad with a friend."]],
  'missing someone': [["It's okay to miss someone.", "Missing someone means you love them.", "Let's draw a picture to send them."], ["I feel closer to her now.", "Love goes a long way."]],
  'sharing and taking turns': [["What if we take turns? You first, then me.", "There's enough for both of us if we share.", "Let's split it right down the middle."], ["Sharing made it twice as fun.", "Your turn was the best turn."]],
  'saying sorry': [["I think I owe you a sorry.", "I'm sorry. I didn't think about how you'd feel."], ["Thank you for saying sorry.", "Sorry fixed more than {E} did."]],
  'asking first': [["Next time, maybe ask first?", "Can I ask now? Is it too late to ask?", "May I? See? I'm asking!"], ["Asking first is a lot less sticky.", "Ask first. Then jam."]],
  'patience': [["Maybe we just need to wait a little.", "Good things take time. Like toast.", "Let's count to ten and see what happens."], ["Waiting was hard. But it worked!", "Patience. Who knew?"]],
  'trying new things': [["What if I just... tried it once?", "You never know until you try."], ["New things can be good things.", "I might even try it again."]],
  'empathy and noticing feelings': [["You look a bit sad. Want to talk?", "I think you're feeling grumpy. That's okay."], ["Thanks for noticing how I felt.", "Feelings are easier with a friend."]],
  'weather science': [["Rain comes from clouds full of tiny drops.", "Clouds are made of tiny drops of water.", "Snow is rain that got cold on the way down."], ["The sky is very busy today.", "I like weather better now that I get it."]],
  'how plants grow': [["Plants need water, sun and a little time.", "Seeds grow roots down before they grow up."], ["Grow, little seed. Take your time.", "Even flowers start small."]],
  'water and bubbles': [["Bubbles are just air wearing a soap coat.", "Too much soap makes too many bubbles!"], ["Bubbles: fun, in the right amount.", "That was exactly the right number of bubbles."]],
  'heat and cooking': [["Heat turns bread into toast. Science!", "Hot things need careful hands."], ["Cooking is science you can eat.", "Careful hands make happy snacks."]],
  'counting and sorting': [["Let's count them. One, two, three...", "Big ones here, small ones there."], ["Everything in order. Lovely.", "Sorting is a puzzle with a happy ending."]],
  'telling time': [["The little hand says it's almost time.", "When the big hand reaches twelve, we start."], ["Right on time!", "Clocks are bossy, but helpful."]],
  'new words and rhymes': [["That word means very, very big.", "Toast, most, coast... they rhyme!"], ["New word of the day: splendid.", "Words are snacks for your brain."]],
  'music: fast and slow, loud and soft': [["Let's try it slow... and now fast!", "Shh. Soft music needs soft ears."], ["Loud and soft can live together.", "A fast-slow masterpiece."]],
  'places around the world': [["This postcard came from across the ocean.", "Some people are eating breakfast while we sleep!"], ["The world is big, and full of toast.", "One day, we'll visit. Maybe."]],
  'healthy habits': [["A carrot first, then maybe a cookie.", "Brush your teeth, top and bottom."], ["Healthy and happy. Good combo.", "My teeth feel sparkly."]],
  'caring for pets': [["Pets need food, clean water and kindness.", "Gently. He's small."], ["Mr. Fennimore looks very cared for.", "Taking care of someone feels good."]],
  'kindness to small creatures': [["Careful. Small things need gentle hands.", "Let's help them, not scare them."], ["Small friends count too.", "Kindness fits every size."]],
  'tidying up together': [["If we both tidy, it's half the work.", "You do that side, I'll do this side."], ["Tidy and done. Teamwork!", "Even {P} looks happier now."]],
  'being flexible': [["Maybe there's more than one right way.", "Plans can bend a little. Like spaghetti."], ["Bending is better than breaking.", "A new plan. I rather like it."]],
  'considering others': [["Maybe we keep it down. Someone's reading.", "How would you feel if it were you?"], ["Thanks for thinking of me.", "Quiet can be a kind of present."]],
  'kindness': [["Let's do something nice, just because.", "A surprise is a hug you can unwrap."], ["Kindness was the best part.", "That made my whole day."]],
  'helping each other': [["Can I help? Two hands are better than one.", "Let's do it together."], ["Teamwork!", "We make a good team."]]
};
const IMPROV = {
  setup: { Gus: ["Wendell! I have a brilliant idea about {E}!", "Okay. Me, {E}, and a big plan.", "Guess what I want to do with {P}?", "I've been thinking. Mostly about {E}."],
           Wendell: ["I'd like a calm, sensible day with {E}.", "Has anyone seen {P}? It belongs right here.", "Today, everything goes exactly to plan.", "Gus, may I have a word about {E}?"] },
  reply: { Gus: ["Ooh, a plan! I love plans!", "Sure! What could go wrong?", "Can I help? Please?", "I'm listening. Mostly."],
           Wendell: ["Oh dear. What sort of idea?", "Is it a sensible idea?", "Please tell me it doesn't involve jam.", "Go on. Slowly."] },
  try: { Gus: ["Watch this! Ready?", "Here goes nothing! Or something!", "Step one: {E}!", "Stand back. I'm a professional."],
         Wendell: ["First, we do it properly.", "Step one, carefully.", "Observe. The sensible way.", "Gently does it."] },
  complication: { Gus: ["That's not what I meant to happen.", "Whoa! Why is it doing that?"],
                  Wendell: ["That is not supposed to happen.", "I'm sure that's fine. Is that fine?"] },
  escalate: { Gus: ["Don't worry, I'll fix it!", "I can fix it! I just need {P}!", "Okay, plan B. And maybe plan C."],
              Wendell: ["Please don't fix it.", "Every fix is making it bigger, Gus.", "Let's stop and think for a moment."] },
  growth: { Gus: ["I'm still learning. But I did better today!", "Next time I'll remember. Probably!", "I'm getting better at this, aren't I?"],
                Wendell: ["I'm still working on it. A little at a time.", "That was a small step. A good one.", "I'll do even better next time. I've made a note."] },
  resolution: { Gus: ["I'm sorry, Wendell. I got too excited.", "Thanks for helping me, buddy.", "We did it! Together!"],
                Wendell: ["Thank you, Gus. Truly.", "I'm sorry I was grumpy about it.", "Shall we do it together this time?"] },
  button: { Gus: ["That's so silly. I love it!", "Can we do it again tomorrow?", "Best day. Top three, easy.", "Sprocket says that was ten out of ten."],
            Wendell: ["Next time, we'll make a list.", "That was... almost fun.", "I'll write this in my diary. In pen."] },
  yesand: { Gus: ["Ooh! What if {P} could talk?", "Then we'd need a tiny hat for {P}.", "Wait, what if {E} was a spaceship?", "It could have a theme song!", "We could charge one cookie for tickets.", "Then the Thimblewhistles would want one too!"],
            Wendell: ["Well, it would need a label.", "And a schedule. A very small schedule.", "We'd keep the instructions in alphabetical order, naturally.", "I suppose {P} would need a little chair.", "That gives me an idea. A quiet section. For thinking.", "I'll write it all down in my notebook."] },
  riff: { Gus: ["Ooh, then we could add jam!", "{P} could help!", "A song! A small one."],
          Wendell: ["We'd tidy up after, of course.", "I would label everything.", "And then a nice cup of tea."] }
};
// visible, specific mishaps: what goes wrong is always seen and heard, and named in the line
const GAGS = {
  toaster: { Gus: ["Whoa! The toast jumped right out!", "The toaster is launching toast!"], Wendell: ["Gus, the toast is flying.", "The toast should not be airborne."] },
  fridge: { Gus: ["The fridge door just swung open by itself!", "The fridge is saying hello!"], Wendell: ["Why is the fridge door wide open?", "The fridge door opened all by itself."] },
  tv: { Gus: ["The TV just went KABOOM!", "Whoa! The TV is all wobbly!"], Wendell: ["The TV is making a terrible racket.", "Why is the TV shouting?"] },
  records: { Gus: ["The record went scritch-scratch!", "The record is going super fast!"], Wendell: ["My record! It's skipping!", "That is not how Mozart sounds."] },
  tub: { Gus: ["Bubbles! Bubbles everywhere!", "The bubbles are escaping!"], Wendell: ["The bath is overflowing with bubbles!", "Too many bubbles, Gus."] },
  fish: { Gus: ["Mr. Fennimore just splashed me!", "Splash! He's making waves!"], Wendell: ["Mr. Fennimore splashed water everywhere.", "Mr. Fennimore is not amused."] },
  planter: { Gus: ["The flowers are all wobbling!", "Whoa! The flower box is shaking!"], Wendell: ["Why are the flowers wobbling?", "Something is rattling the flower box."] },
  alarm: { Gus: ["The alarm clock is ringing for no reason!", "Brrring! The clock is going bonkers!"], Wendell: ["The alarm is ringing in the middle of the day!", "Why is my alarm ringing?"] }
};
function playGag(el) {
  switch (el) {
    case 'toaster': REF.toastSlices.visible = true; REF.toastPop = 1; toasterClip('pop'); setTimeout(() => { REF.toastSlices.visible = false; }, 1800); break;
    case 'fridge': REF.fridgeTarget = 1; setTimeout(() => { REF.fridgeTarget = 0; }, 4000); break;
    case 'tv': TVS.show = 'kaboom'; TVS.t0 = clock.elapsedTime; SFX.boom(); break;
    case 'records': SFX.scratch(); REF.platterBoost = 3; break;
    case 'tub': REF.tubTarget = 1; REF.bubbleTarget = 200; BUB.escape = .6; REF.tapOn = 3; for (let i = 0; i < 6; i++) setTimeout(SFX.bubble, i * 180); break;
    case 'fish': SFX.splash(); REF.fishFed = 1.5; break;
    case 'planter': REF.flowerWobble = 2.5; SFX.drum(); break;
    case 'alarm': REF.alarmRing = 3.5; SFX.alarm(); break;
  }
}
const ELEMENT_ACT = { fridge: 'open_fridge', toaster: 'make_toast', tv: 'tv_news', records: 'play_classical', tub: 'bath_bubbles', fish: 'feed_fish', planter: 'visit_planter', alarm: 'go_nightstand', laptop: 'use_laptop' };
function improvBeat(st, bi) {
  FLOW.fallback++;
  const role = st.beats[bi] && st.beats[bi].improv ? 'improv' : (st.roles || [])[bi] || ['setup', 'try', 'complication', 'turn', 'resolution', 'button'][Math.min(bi, 5)];
  const lead = (st.beats[bi] && st.beats[bi].lead) || (bi % 2 ? 'Wendell' : 'Gus'), oth = lead === 'Gus' ? 'Wendell' : 'Gus';
  const fill = s => s.replace(/\{E\}/g, 'the ' + (ELEMENTS[st.element] || st.element)).replace(/\{P\}/g, ITEMS[st.prop] ? ITEMS[st.prop].label : 'the ' + st.prop);
  const said = MEM.said, fresh = (who, list) => { const opts = list.map(fill).filter(s => timesSaid(s, said[who] || []) < 1); return opts.length ? pickR(opts) : null; };
  const JOKEY = { complication: 'maybe', escalate: 'maybe', riff: 'maybe', try: 'maybe', reply: 'maybe', button: 'joke' };
  const L = (who, kind, extra = {}) => { const s = fresh(who, (IMPROV[kind] || {})[who] || []); return s ? { who, say: s, joke: JOKEY[kind] === 'joke', maybe: JOKEY[kind] === 'maybe', ...extra } : null; };
  const out = [];
  if (role === 'setup') out.push(L(lead, 'setup'), L(oth, 'reply'), L(lead, 'riff'), L(oth, 'riff'));
  else if (role === 'try') out.push(L(lead, 'try', { a: ELEMENT_ACT[st.element] }), L(oth, 'reply'), L(lead, 'riff'), L(oth, 'complication'));
  else if (role === 'complication') { const gl = GAGS[st.element]; const g1 = gl ? { who: lead, say: pickR(gl[lead]), a: 'gag', e: 'surprised', g: 'double_take' } : L(lead, 'complication'); out.push(g1, L(oth, 'escalate'), L(lead, 'escalate'), gl ? { who: oth, say: pickR(gl[oth]), e: 'worried' } : L(oth, 'complication')); }
  else if (role === 'turn') { const [turn] = LESSON_LINES[st.lesson] || LESSON_LINES['helping each other']; const t = turn.filter(s => timesSaid(fill(s), said[oth] || []) < 1); const first = fill(pickR(t.length ? t : turn)), rest = turn.map(fill).filter(x => x !== first); out.push({ who: oth, say: first, e: 'thinking', lesson: true }, L(lead, 'riff'), rest.length ? { who: lead, say: pickR(rest), e: 'happy', lesson: true } : null); }
  else if (role === 'improv') { const a = L(lead, 'yesand'), b = L(oth, 'yesand'), c = L(lead, 'riff'), d = L(oth, 'yesand'); out.push(a, b, c, d); }
  else if (role === 'resolution') out.push(L(lead, 'resolution', { e: 'sorry' }), L(oth, 'resolution', { e: 'happy' }), L(lead, 'growth', { e: 'happy' }));
  else { const [, wrap] = LESSON_LINES[st.lesson] || LESSON_LINES['helping each other']; out.push({ who: oth, say: fill(pickR(wrap)), e: 'happy' }, L(lead, 'button', { g: 'cheer' }), L(oth, 'button', { g: 'nod' })); }
  const lines = out.filter(Boolean);
  diag(`Beat ${bi + 1} (${role}) improvised offline: ${lines.length} lines`);
  return lines;
}
function fallbackBeat(st, bi) { return improvBeat(st, bi); }
async function writeBeatLocal(st, bi, prev) {
  const beat = st.beats[bi], lead = beat.lead || (bi % 2 ? 'Wendell' : 'Gus'), fam = !!beat.planter;
  const sys = `You write a few lines for a gentle, funny puppet show for little kids. ${MINI.Wendell} ${MINI.Gus}${fam ? ' ' + MINI.family : ''} Lines are short, kind and silly. Every line answers the line before it, and they stay on one subject. Never mention AI or a show.\nWrite only lines like:\nW: words Wendell says\nG: words Gus says${fam ? '\nC: words Clover says (also F, S, H, N for the family)' : ''}`;
  const user = `Story: ${st.premise}. Lesson to show, not say: ${st.lesson}.\nNow: ${beat.goal || 'the story goes on'}\n${prev.length ? 'Last lines:\n' + prev.slice(-4).join('\n') + '\n' : ''}Write 4 short lines. Start with ${lead[0]}:`;
  const txt = await localChat(lead, [{ role: 'system', content: sys }, { role: 'user', content: user }], 150, .9);
  const lines = parseLines(txt).filter(l => l.say.split(/\s+/).length <= 20).slice(0, 5);
  if (lines.length < 2) { diag(`On-phone beat ${bi + 1} came back unusable, so they improvised`); return null; }
  // small minds don't stage things, so the engine does: use the storyline's thing and prop at the right moments
  const role = (st.roles || [])[bi];
  if ((role === 'try' || bi === 1) && ELEMENT_ACT[st.element]) lines[0].a = lines[0].a || ELEMENT_ACT[st.element];
  if ((role === 'complication' || bi === 2) && ITEMS[st.prop] && !ITEMS[st.prop].gone) lines[0].a = lines[0].a || 'take_' + st.prop;
  if (fam && lines[0].who === 'Gus') lines[0].a = 'visit_planter';
  FLOW.aiLines += lines.length;
  return lines;
}

// ============================================================================
// ACTIONS — what the puppets can actually do in the flat
// ============================================================================
const PLACE_NODE = { sofa: 'sofa2', window: 'windowStool', planter: 'windowStool', kitchen: 'kMid', fridge: 'fridge', toaster: 'toaster', stove: 'stove', sink: 'sink', stools: 'stoolsBack', tv: 'tvFront', bookcase: 'shelf', fish: 'shelf', records: 'records', record_player: 'records', bedroom: 'bMid', nightstand: 'night', dresser: 'dresser', bathroom: 'aMid', bath: 'tub', tub: 'tub', closet: 'closet', portrait: 'portrait', door: 'doorIn', living: 'hub', corkboard: 'sofa2', map: 'kIn', whiteboard: 'fridge' };
const other = p => p === WEN ? GUS : WEN;
// ---- personal space: the two never stand inside each other ----
const PERSONAL = .62;
// (only in the same room: a spot that's near as the crow flies but through a wall, in the closet next door, say, is no good)
function freeSpotNear(x, y, avoid, minD = PERSONAL, maxR = .9) {
  const room = roomOf(x, y);
  for (let d = 0; d <= maxR; d += .1) for (let i = 0; i < (d ? 16 : 1); i++) {
    const a = i * Math.PI / 8, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    if ((!avoid || Math.hypot(px - avoid.x, py - avoid.y) >= minD) && clearAt(px, py, .16) && roomOf(px, py) === room) return [px, py];
  }
  return null;
}
function onFloor(p) { return p.posture === 'stand' && p.root.position.z < .05 && !p.hop && !p.scriptedHold; }   // (up on a stool or step doesn't count)
// the big solid things a standing puppet must never walk into: [x0, x1, y0, y1]
const SOLIDS = [[3.55, 4.35, 5.72, 6.44], [.06, .52, .12, .98], [.06, 2.95, 4.2, 4.95, .07],   // fridge, record console, kitchen peninsula (Gus's big round head needs a little more room there)
  [.06, 3.3, 5.82, 6.44],        // the kitchen counter with the sink, and the stove beside it (no-go: nobody walks into a countertop)
  [1.07, 1.6, .9, 3.12], [1.07, 1.92, .9, 1.1], [1.07, 1.92, 2.9, 3.12],   // the sofa's back and its two arms (the seats stay open:
                                 // standing in front of a cushion to sit down must not be pushed away; a seated puppet is placed, not walked)
  [-.5, 8.6, -.5, .085]];        // the low front wall under the big windows
function keepOutOfSolids(p) {
  if (!p || p.posture !== 'stand' || FANT.on || p.root.position.z > .05 || p.scriptedHold) return;     // (up on a stool, or placed by a scene: leave be)
  if (p.root.position.x > W + 1) return;                                                                // (down in the lair)
  const c = p.root.position, R0 = (p === GUS ? .22 : .15) + .02;
  for (const [x0, x1, y0, y1, gx] of SOLIDS) {
    const R = R0 + (p === GUS ? gx || 0 : 0);
    const nx = clamp(c.x, x0, x1), ny = clamp(c.y, y0, y1), dx = c.x - nx, dy = c.y - ny, d = Math.hypot(dx, dy);
    if (d >= R) continue;
    if (d > 1e-4) { c.x = nx + dx / d * R; c.y = ny + dy / d * R; }
    else { const m = [[c.x - x0, -1, 0], [x1 - c.x, 1, 0], [c.y - y0, 0, -1], [y1 - c.y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; if (m[1]) c.x = (m[1] < 0 ? x0 : x1) + m[1] * R; else c.y = (m[2] < 0 ? y0 : y1) + m[2] * R; }
  }
}
// WALK CHECK: notices (and notes in Settings > diagnostics) whenever Wendell or Gus is standing deep inside something solid,
// using the floor map built from the real 3D shapes. It changes nothing; it just keeps a list of where and when.
const WALKCHECK = { log: (() => { try { return JSON.parse(localStorage.getItem('wg_walkcheck') || '[]'); } catch { return []; } })(), seen: new Map(), t: 0 };
function walkCheck(dt) {
  if (!OCC.g || FANT.on) return; WALKCHECK.t += dt; if (WALKCHECK.t < .25) return; WALKCHECK.t = 0;
  for (const p of [WEN, GUS]) {
    if (!p || !onFloor(p)) continue;
    const c = p.root.position; if (c.x < .05 || c.y < .05 || c.x > W - .05 || c.y > D - .05) continue;
    let n = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (occAt(c.x + Math.cos(a) * .07, c.y + Math.sin(a) * .07)) n++; }
    if (!occAt(c.x, c.y) || n < 5) continue;                        // deep inside something, not just brushing past
    if (c.x < .7 && c.y > 3.27 && c.y < 3.73) continue;               // (the window stepladder: Gus climbs it on purpose)
    const key = p.name + Math.round(c.x * 4) + ',' + Math.round(c.y * 4), now = performance.now();
    if (now - (WALKCHECK.seen.get(key) || -1e9) < 60000) continue; WALKCHECK.seen.set(key, now);
    const last = [...diagLines].reverse().find(l => !/Walk check/.test(l)) || '';
    const e = { who: p.name, x: +c.x.toFixed(2), y: +c.y.toFixed(2), room: roomOf(c.x, c.y), walking: !!p.move, during: last.replace(/^\S+\s+(?:[AP]M\s+)?/, '').slice(0, 90), t: Date.now() };
    WALKCHECK.log.push(e); if (WALKCHECK.log.length > 150) WALKCHECK.log.shift();
    try { localStorage.setItem('wg_walkcheck', JSON.stringify(WALKCHECK.log)); } catch {}
    diag(`Walk check: ${e.who} is inside something in the ${e.room} at (${e.x}, ${e.y})${e.walking ? ', walking' : ''}. Last thing logged: ${e.during}`);
  }
}
// BUMP CHECK (Settings > Bump check): while it's on, every few moments each standing puppet's head, body, elbows, hands,
// knees and feet are checked against the floor map (which knows how high each piece of furniture reaches, so a head over
// a low table is fine). Anything more than 4 cm into something gets a red puff right there, and a line in the bump list:
// when, who, which part, how deep, where, and what was being said, so it can be found and fixed.
const BUMP = { log: (() => { try { return JSON.parse(localStorage.getItem('wg_bumps') || '[]'); } catch { return []; } })(), seen: new Map(), t: 0, puffs: [] };
const _bv = new THREE.Vector3();
function bumpHit(x, y, z0, z1) { const i = Math.floor((x - OCC.x0) / OCC.cell), j = Math.floor((y - OCC.y0) / OCC.cell); if (i < 0 || j < 0 || i >= OCC.nx || j >= OCC.ny) return false; const k = j * OCC.nx + i; return !!OCC.g[k] && OCC.zlo[k] <= z1 && OCC.zhi[k] >= z0; }
function bumpParts(p) {
  const out = [], at = (o, r, n) => { o.getWorldPosition(_bv); const v = root.worldToLocal(_bv.clone()); out.push([v, r, n]); };
  at(p.head, p.s.headR * (p === GUS ? 1.25 : 1), 'head'); at(p.torso, p === GUS ? .17 : .11, 'body');
  for (const s of [-1, 1]) { const A = p.arm[s], L = p.leg[s], w = s > 0 ? 'left' : 'right';
    at(A.el, .035, w + ' elbow'); if (A.hand) at(A.hand, .035, w + ' hand'); at(L.knee, .04, w + ' knee'); at(L.ankle, .04, w + ' foot'); }
  return out;
}
function bumpCheck(dt) {
  if (store.get('bumpOn', 'off') !== 'on' || !OCC.zlo || FANT.on) { for (const q of BUMP.puffs) q.m.visible = false; return; }
  for (const q of BUMP.puffs) { q.life -= dt; q.m.visible = q.life > 0; if (q.life > 0) { q.m.material.opacity = Math.min(.7, q.life); q.m.scale.setScalar(1 + (1.2 - q.life) * .4); } }
  BUMP.t += dt; if (BUMP.t < .15) return; BUMP.t = 0;
  for (const p of [WEN, GUS]) {
    if (!p || p.posture !== 'stand' || p.root.position.z > .05 || p.root.position.x > W + .5) continue;
    for (const [c, r, part] of bumpParts(p)) {
      if (c.z < .12 - r || c.z > 1.05 + r) continue; const z0 = c.z - r * .6, z1 = c.z + r * .6;
      let pen = bumpHit(c.x, c.y, z0, z1) ? r + .02 : 0;
      for (let k = 0; k < 16 && pen < r; k++) { const a = k * Math.PI / 8; for (const f of [.35, .7, 1]) if (bumpHit(c.x + Math.cos(a) * r * f, c.y + Math.sin(a) * r * f, z0, z1)) pen = Math.max(pen, r * (1 - f) + .02); }
      if (pen < .04) continue;
      const key = p.name + part + Math.round(c.x * 5) + ',' + Math.round(c.y * 5), now = performance.now();
      if (now - (BUMP.seen.get(key) || -1e9) < 4000) continue; BUMP.seen.set(key, now);
      // the red puff
      let q = BUMP.puffs.find(q => q.life <= 0);
      if (!q) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, depthTest: false })); m.renderOrder = 999; root.add(m); q = { m, life: 0 }; BUMP.puffs.push(q); }
      q.m.position.copy(c); q.m.scale.setScalar(1); q.m.geometry.dispose(); q.m.geometry = new THREE.SphereGeometry(Math.max(.04, r), 12, 8); q.life = 1.2;
      const L = SHOW.lastLine, e = { t: Date.now(), who: p.name, part, cm: Math.round(pen * 100), at: [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2)], room: roomOf(c.x, c.y),
        walking: !!p.move, line: L && SHOW.inLine ? `${L.who}: ${String(L.say).slice(0, 70)}` : '', scene: (SHOW.story && SHOW.story.title) || '' };
      BUMP.log.push(e); if (BUMP.log.length > 300) BUMP.log.shift();
      try { localStorage.setItem('wg_bumps', JSON.stringify(BUMP.log)); } catch {}
      bumpShow();
    }
  }
}
function bumpText(e) { return `${new Date(e.t).toLocaleTimeString()}  ${e.who}'s ${e.part}, ${e.cm} cm in, ${e.room} (${e.at.join(', ')})${e.walking ? ', walking' : ''}${e.scene ? ' | ' + e.scene : ''}${e.line ? ' | ' + e.line : ''}`; }
function bumpShow() { const el = $('#bumpList'); if (el && !$('#settings').classList.contains('hidden')) el.textContent = BUMP.log.length ? BUMP.log.slice(-40).map(bumpText).join('\n') : 'No bumps noted yet.'; }

// a walk target nudged out of the big solids, so nobody aims for a spot inside the fridge and walks on the spot forever

// things held in a hand must not pass through furniture either: if a held thing would poke into a bed, the puppet eases back
// [x0, x1, y0, y1, top]: the two beds (mattress, footboard and headboard, posts included)
const HOLD_SOLIDS = [];
for (const by of [1.05, 2.75]) HOLD_SOLIDS.push([6.42, 8.38, by - .5, by + .5, .55], [6.33, 6.47, by - .6, by + .6, .69], [8.33, 8.47, by - .6, by + .6, 1.07]);
const _hbox = new THREE.Box3();
function keepHeldClear(p, dt) {
  if (!p || p.posture !== 'stand' || p.move || FANT.on || p.scriptedHold) return;
  const c = p.root.position;
  for (const side of [-1, 1]) {
    const key = p.holding[side]; if (!key) continue; const it = ITEMS[key]; if (!it || it.gone || !it.obj) continue;
    _hbox.setFromObject(it.obj); const mn = root.worldToLocal(_hbox.min.clone()), mx = root.worldToLocal(_hbox.max.clone());
    const bx0 = Math.min(mn.x, mx.x), bx1 = Math.max(mn.x, mx.x), by0 = Math.min(mn.y, mx.y), by1 = Math.max(mn.y, mx.y), bz0 = Math.min(mn.z, mx.z);
    for (const [x0, x1, y0, y1, top] of HOLD_SOLIDS) {
      if (bz0 > top || bx1 < x0 || bx0 > x1 || by1 < y0 || by0 > y1) continue;
      // how far the held thing pokes in along each side; step back along the shallowest one
      const opts = [[bx1 - x0, -1, 0], [x1 - bx0, 1, 0], [by1 - y0, 0, -1], [y1 - by0, 0, 1]].sort((a, b) => a[0] - b[0]);
      const [pen, ux, uy] = opts[0], step = Math.min(pen + .01, dt * .8);
      c.x += ux * step; c.y += uy * step;
    }
  }
}
function freeSpot(p, t) {
  const R0 = (p === GUS ? .22 : .15) + .06; let [x, y] = t;
  for (const [x0, x1, y0, y1, gx] of SOLIDS) {
    const R = R0 + (p === GUS ? gx || 0 : 0);
    const nx = clamp(x, x0, x1), ny = clamp(y, y0, y1), dx = x - nx, dy = y - ny, d = Math.hypot(dx, dy);
    if (d >= R) continue;
    if (d > 1e-4) { x = nx + dx / d * R; y = ny + dy / d * R; }
    else { const m = [[x - x0, -1, 0], [x1 - x, 1, 0], [y - y0, 0, -1], [y1 - y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; if (m[1]) x = (m[1] < 0 ? x0 : x1) + m[1] * R; else y = (m[2] < 0 ? y0 : y1) + m[2] * R; }
  }
  return [x, y];
}
function keepApart() {
  if (!WEN || !GUS || !onFloor(WEN) || !onFloor(GUS) || REC.busy || FANT.on || (typeof LAIR !== 'undefined' && (LAIR.ride || LAIR.pie)) || SHOW.handshake) return;
  const a = WEN.pos(), b = GUS.pos(), d = Math.hypot(a.x - b.x, a.y - b.y), now = performance.now();
  if (d >= PERSONAL) return;
  if (WEN.move && GUS.move) {                                  // both walking: Wendell politely waits a moment
    const ahead = (p, o) => { const m = p.move, t = m.pts[m.i]; return Math.hypot(t[0] - o.pos().x, t[1] - o.pos().y) < Math.hypot(t[0] - p.pos().x, t[1] - p.pos().y); };
    if (ahead(WEN, GUS)) WEN.waitUntil = now + 900; else if (ahead(GUS, WEN)) GUS.waitUntil = now + 900;
    return;
  }
  if (typeof TREE !== 'undefined' && TREE.busy) return;           // (working together on the tree, they stand where the skit puts them; their walks go round each other)
  const mover = !WEN.move && GUS.move ? WEN : !GUS.move && WEN.move ? GUS : (WEN.arrivedAt || 0) > (GUS.arrivedAt || 0) ? WEN : GUS;
  if (mover.move || now < (mover.asideUntil || 0)) return;
  const o = other(mover), m = mover.pos(), op = o.pos();
  let ax = m.x - op.x, ay = m.y - op.y, L = Math.hypot(ax, ay) || 1; ax /= L; ay /= L;
  if (o.move) { const t = o.move.pts[o.move.i]; const tx = t[0] - op.x, ty = t[1] - op.y, tl = Math.hypot(tx, ty) || 1; const side = (ax * -ty + ay * tx) >= 0 ? 1 : -1; ax = -ty / tl * side; ay = tx / tl * side; }
  let spot = null;
  for (const step of [.45, .6, .8]) { for (const da of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const c = Math.cos(da), sn = Math.sin(da), dx = ax * c - ay * sn, dy = ax * sn + ay * c, px = m.x + dx * step, py = m.y + dy * step; if (clearAt(px, py, .16) && roomOf(px, py) === roomOf(m.x, m.y) && Math.hypot(px - op.x, py - op.y) >= PERSONAL) { spot = [px, py]; break; } } if (spot) break; }
  if (!spot) spot = freeSpotNear(m.x, m.y, op);
  mover.asideUntil = now + 1500;
  if (spot) mover.walkPath([spot]).then(() => { mover.faceToward(o.pos().x, o.pos().y); });
}
async function goTo(p, nodeKey) {
  if (!NODES[nodeKey]) return;
  if (typeof BATH !== 'undefined' && BATH.door && !BATH.doorOpen) await bathDoor(true, roomOf(p.pos().x, p.pos().y) === 'bath' ? p : null);   // out of the bathroom (or in): the door opens first
  if (p.posture !== 'stand') p.stand();
  if (p.root.position.z > .3 && Math.hypot(p.pos().x - NODES.windowStool[0], p.pos().y - NODES.windowStool[1]) < .3) { if (p === GUS) SHOW.planter = false; await stepLadder(p, false); }   // down the stepladder, step by step
  p.root.position.z = 0;
  const from = nearestNode(p.pos().x, p.pos().y), path = route(from, nodeKey).map(k => [...NODES[k]]);
  const end = path[path.length - 1], o = other(p);
  // if the other one is standing (or heading) there, stand beside them instead of inside them
  const oEnd = o && o.move ? o.move.pts[o.move.pts.length - 1] : null, oAt = o ? (oEnd ? { x: oEnd[0], y: oEnd[1] } : o.pos()) : null;
  if (oAt && Math.hypot(oAt.x - end[0], oAt.y - end[1]) < PERSONAL) { const f = freeSpotNear(end[0], end[1], oAt); if (f) { end[0] = f[0]; end[1] = f[1]; } }
  if (Math.hypot(p.pos().x - path[0][0], p.pos().y - path[0][1]) < .25) path.shift();
  if (path.length) await p.walkPath(path);
  p.arrivedAt = performance.now();
}
const sitSpots = { sofa: [[1.62, 1.6], [1.62, 2.4]], stool: [[1.0, 3.95], [2.0, 3.95]] };
async function sitDown(p) {
  const room = roomOf(p.pos().x, p.pos().y);
  if (room === 'kitchen' || (room === 'living' && p.pos().y > 3.2)) {
    await goTo(p, 'stoolsBack'); const sp = sitSpots.stool[p === WEN ? 0 : 1]; await p.walkPath([[sp[0], sp[1] - .45]]); p.faceToward(sp[0], 5); await sleep(350); p.sit(sp[0], sp[1], Math.PI, .53, [sp[0], sp[1] - .45]);
  } else if (room === 'bedroom') {
    const y = p === GUS ? 1.05 : 2.75; await goTo(p, p === GUS ? 'bFoot1' : 'bFoot2'); p.sit(6.5, y, -Math.PI / 2, .55);
  } else {
    await goTo(p, p === WEN ? 'sofa1' : 'sofa2'); const sp = sitSpots.sofa[p === WEN ? 0 : 1]; p.sit(sp[0], sp[1], Math.PI / 2, .55);
  }
}
function itemNode(key) {
  const it = ITEMS[key]; if (!it) return null;
  if (['milk', 'milk_jug', 'carrot', 'cheese', 'apple', 'leftovers', 'jam', 'milk_bag'].includes(key)) return 'fridge';
  const v = V(); it.obj.getWorldPosition(v); const a = root.worldToLocal(v); return nearestNode(a.x, a.y);
}
const EDIBLE = { toast: 4, apple: 2, apple_half: 2, bowl_g: 99, bowl_w: 99, milk_glass: 99, carrot: 2, cheese: 2, leftovers: 2, cookie: 99, milk: 99 };
const bites = {};
async function doAction(p, act) {
  if (!act || !p) return;
  const [verb, ...rest] = act.split('_'), arg = rest.join('_');
  const story = SHOW.story;
  // Gus is up on the step at the window: he climbs down before going anywhere else
  if (p === GUS && SHOW.planter && !['visit', 'beanie', 'hum', 'gag', 'sb', 'letter', 'hat', 'whistle'].includes(verb) && !(verb === 'go' && (arg === 'window' || arg === 'planter'))) await leavePlanter();
  const used = el => { if (story && story.element === el) story.usedElement = true; };
  const usedProp = it => { if (story && story.prop === it) story.usedProp = true; };
  switch (verb) {
    case 'go': {
      if (arg === 'bed') { await goTo(p, p === GUS ? 'bFoot1' : 'bFoot2'); return; }
      if (arg === 'window' || arg === 'planter') return doAction(p, 'visit_planter');
      const n = PLACE_NODE[arg]; if (n) await goTo(p, n); return;
    }
    case 'sb': await sallyStep(p, arg); return;
    case 'tea': await teaStep(p, arg); return;
    case 'jam': await jamStep(p, arg); return;
    case 'apple': if (arg === 'cut') await appleCut(p); return;
    case 'fish': if (arg === 'scoop') await fishScoop(p); return;             // the little net, for the extra flakes (food.js)
    case 'whistle': await whistleAct(p, arg); return;
    case 'hat': await hatStep(arg); return;                                   // Hazel's hat: hat_tulip, hat_find (food.js)
    case 'thunder': if (arg === 'count') { lightning(true, 6.3); await sleep(300); return; } lightning(true); await sleep(400); return;   // thunder_count: the flash, then the boom six seconds later (while Gus counts)                         // whistle_squeak, whistle_tiny, whistle_two
    case 'parade': if (arg === 'drum') await paradeDrum(p); else if (arg === 'march') await paradeMarch(p); return;
    case 'milk': if (arg === 'glass') await milkGlass(p); return;     // a glass of milk, poured from the jug (food.js)
    case 'cheese': if (arg === 'toast') await cheeseToast(p); return;
    case 'stew': if (arg === 'warm') await stewWarm(p); else if (arg === 'serve') await serveBowls(p, false); return;   // the saucepan on the stove (food.js)
    case 'pie': if (arg === 'boil') await pieBoil(p); else if (arg === 'drain') await pieDrain(p); else if (arg === 'oven') await pieOven(p); else if (arg === 'serve') await pieServe(p); return;  // slices of cheese on the warm toast, melting (food.js)      // cut in half on the chopping board (food.js)        // jam on the toast, done properly (food.js): jam_dot, jam_smear, jam_leaf
    case 'italian': await italianDemo(arg); return;
    case 'rocks': await rockStep(arg); return;            // Wendell's rock book, open in the lounge chair       // The Italian Game: Wendell shows it on the real chessboard              // Gus Makes a Cup of Tea, step by step      // Sally's Bigger Bowl, step by step
    case 'beanie': if (GUS.beanie) { GUS.beanie.visible = arg !== 'off'; if (arg !== 'off') SFX.click(); } return;   // the missing-toque story
    case 'map': if (arg.startsWith('point:')) await mapPointAt(p, arg.slice(6)); return;   // point at a place on the map of Canada
    case 'chart': await chartAction(p, arg); return;
    case 'lair': if (arg === 'go') await lairTrip(); else if (arg === 'preload') lairPreload(); else if (arg === 'basket') await basketFetch(); else if (arg === 'basketdown') await basketDown(); else if (arg === 'piefill') await pieFill(); else if (arg === 'piepass') await piePass(); else if (arg === 'piemash') await pieMash(); return;   // the secret lair (lair.js)
    case 'holst': if (arg.startsWith('go:')) await holstGo(arg.slice(3)); else if (arg === 'away') await holstAway(); return;   // The Planets record and the trip into space   // the pull-down chart: change it, or point with the pointer
    case 'board': {   // the fridge whiteboard: board_write:words, board_draw:shape, board_erase
      if (REF.fridgeTarget) { REF.fridgeTarget = 0; await sleep(500); }
      const [k, ...t] = arg.split(':'), txt = t.join(':');
      if (k === 'erase') return wbErase(p);
      if (k === 'draw') return wbDraw(p, txt);
      if (k === 'write') { const g = guardLine({ who: p.name, say: txt + '.', scripted: true }, SHOW.story); if (g) return wbWrite(p, txt); }
      return;
    }
    case 'sit': await sitDown(p); return;
    case 'nap': await sitDown(p); p.emotion = 'sleepy'; return;
    case 'open': if (arg === 'fridge') { await goTo(p, 'fridge'); p.faceToward(3.95, 6.0); await fridgeDoor(p, true); REF.fridgeOpener = p; REF.fridgeAt = performance.now(); used('fridge'); await sleep(600); } return;
    case 'close': if (arg === 'laptop') { await goTo(p, 'stoolsBack'); p.faceToward(LAPTOP.x, LAPTOP.y); p.play('reach'); await sleep(400); closeLaptop(); await sleep(400); return; }
      if (arg === 'fridge') { REF.fridgeAt = 0; await goTo(p, 'fridge'); p.faceToward(3.95, 6.0); await fridgeDoor(p, false); } return;
    case 'take': {
      const key0 = ITEM_LIST.includes(arg) ? arg : arg === 'flakes' ? 'fish_flakes' : arg === 'cookies' ? 'cookie' : null; if (!key0) return;
      const key = key0 === 'milk' && ITEMS.milk_jug ? 'milk_jug' : key0;      // (the milk is bagged milk, in its jug: there is no carton)
      const it = ITEMS[key]; if (!it || it.gone) return;
      if (it.holder === p) return;
      if (it.holder) { await goTo(p, nearestNode(it.holder.pos().x, it.holder.pos().y)); it.holder.giveTo(p, key); usedProp(key); return; }
      const n = itemNode(key); if (n) await goTo(p, n);
      if (n === 'fridge') { p.faceToward(3.95, 6.0); await fridgeDoor(p, true); used('fridge'); }
      p.faceToward(...(() => { const v = V(); it.obj.getWorldPosition(v); const a = root.worldToLocal(v); return [a.x, a.y]; })());
      await takeWithHand(p, key); usedProp(key);
      if (key === 'watering_can' && p === GUS && !WATER.full) { p.toRight('watering_can'); await fetchStool(GUS); await stoolUp(GUS); await fillCanAtSink(GUS); WATER.full = true; await stoolDown(GUS); await returnStool(GUS); }   // a watering can is filled at the sink, from his footstool
      if (n === 'fridge') { await sleep(200); await fridgeDoor(p, false); }
      return;
    }
    case 'eat': {
      let key = [p.holding[1], p.holding[-1]].find(k => k && k in EDIBLE);
      if (!key) {     // nothing to eat in hand: if the other one has the food, they hand it over first
        const o = other(p), ok = o && [o.holding[1], o.holding[-1]].find(k => k && k in EDIBLE);
        if (ok) { o.toRight(ok); await doAction(o, 'give'); if (ITEMS[ok].holder === p) key = ok; }
      }
      if (!key) return;
      if (key.startsWith('bowl_')) { await eatBowl(p, key); usedProp(key); return; }     // a spoonful from the bowl (the bowl stays)
      if (key === 'milk_glass') { await drinkMilk(p); return; }
      p.toRight(key); p.play('eat'); if (['toast', 'apple', 'carrot', 'cookie'].includes(key)) SFX.bite(); else SFX.crunch(); await sleep(1400);
      bites[key] = (bites[key] || 0) + 1; usedProp(key);
      if (key === 'toast') { const tm = ITEMS.toast.obj.children.find(m => m.material === M.Toast); if (tm) tm.scale.setScalar(Math.max(.01, 1 - bites.toast / EDIBLE.toast)); if (bites.toast >= 4 && tm) tm.visible = false; }
      else if (bites[key] >= EDIBLE[key]) { ITEMS[key].obj.visible = false; ITEMS[key].gone = true; p.dropRef(key); ITEMS[key].holder = null; }
      else ITEMS[key].obj.scale.multiplyScalar(.75);
      return;
    }
    case 'give': { const key = p.held(), o = other(p); if (!key || !o) return; await goTo(p, nearestNode(o.pos().x, o.pos().y)); p.faceToward(o.pos().x, o.pos().y); p.play('reach'); await sleep(500); p.giveTo(o, key); usedProp(key); return; }
    case 'put': {   // walk it home (the fridge things go back in the fridge), and the hand sets it in its place
      const key = p.held(); if (!key || !ITEMS[key].home.parent || ITEMS[key].gone) return;
      const hp = homeLocal(key), fr = itemNode(key) === 'fridge';
      if (fr && !p.holding[1]) p.toRight(key);
      await goTo(p, fr ? 'fridge' : nearestNode(hp.x, hp.y));
      if (fr) await fridgeDoor(p, true);
      else { const here = p.pos(), dx = here.x - hp.x, dy = here.y - hp.y, dl = Math.hypot(dx, dy) || 1; if (dl > .55) await p.walkPath([[hp.x + dx / dl * .45, hp.y + dy / dl * .45]]); }
      p.faceToward(hp.x, hp.y); await sleep(200);
      if (ITEMS[key].holder === p) await putWithHand(p, key, hp, () => p.putBack(key));
      if (fr) { await sleep(200); await fridgeDoor(p, false); }
      return;
    }
    case 'make': {
      if (arg !== 'toast') return;
      await goTo(p, 'toaster'); if (p.holding[1]) await setDownHeld(p); await p.walkPath([[1.22, 5.68]]); p.faceToward(1.19, 6.2); used('toaster');
      // the right hand finds the lever on the toaster's side and pushes it down
      const lv = V(1.205, 6.2, 1.03); await touchOn(p, 1, lv, { ms: 650, grip: .7, lean: .45 }); p.reach.target = RW(lv.clone().add(V(0, 0, -.045))); await sleep(220);
      REF.toastSlices.visible = true; REF.toastSlices.position.z = REF.toastZ - .05; toasterLever(); await sleep(250); touchOff(p, 1);
      setTimeout(() => { toasterClip('pop'); REF.toastPop = 1; }, 3500);
      setTimeout(() => { REF.toastSlices.visible = false; const tm = ITEMS.toast.obj.children.find(m => m.material === M.Toast); if (tm) { tm.visible = true; tm.scale.setScalar(1); } bites.toast = 0; clearToastJam(); }, 6500);
      await sleep(800); return;
    }
    case 'tv': { const show = ['plinth', 'kaboom', 'news', 'off'].includes(arg) ? arg : 'plinth'; p.play('point'); SFX.click(); if (show !== 'off' && MUSIC.playing && MUSIC.playing.kind === 'jazz') stopMusic(); TVS.show = show; TVS.t0 = clock.elapsedTime; used('tv'); if (show === 'kaboom') setTimeout(SFX.boom, 1500); await sleep(400); return; }
    case 'stage': return stageGo(arg);   // a setup made in staging mode (stage.js): "stage_record-corner"
    case 'dance': {                 // the dance floor (dance.js): "dance_floor" walks them there, "dance_go" dances until the record ends
      if (arg === 'floor') return danceFloor();
      return danceToTheEnd();
    }
    case 'play': {
      // the careful way, every time: from the shelf, out of the sleeves, onto the platter, start, cue, needle down
      if (REC.brushJob) await REC.brushJob;
      await putAwayHeld(p); await goTo(p, 'records'); used('records');
      const skipping = /skip$/.test(arg || ''), ag = skipping ? arg.slice(0, -4) : arg;       // "play_j3skip": that record, with a dusty groove that makes it skip
      const kind = ['rock', 'jazz', 'classical'].includes(ag) ? ag : (REC.byKey[ag] ? REC.byKey[ag].kind : 'classical');
      // the album they actually named ("some Mozart", "my Lightning Biscuit record"), if they named one
      let al = REC.byKey[ag] || albumNamed(SHOW.recentSay, kind) || (kind === 'jazz' ? (Math.random() < .4 ? REC.byKey.j0 : pickR(REC.albums.filter(a => a.kind === 'jazz' && !a.src && (!a.xmas || (ottawaNow().month === 'December' && xmasAlbumOwned())) && (!a.seasonal || ottawaNow().month === 'December')))) : pickR(REC.albums.filter(a => a.kind === kind)));
      if (al.xmas && !xmasAlbumOwned()) al = REC.byKey.j0;         // (Gus's present: not his to play until Christmas morning)
      recDust(al, skipping && !!al.skipAt);
      await playRecordCareful(p, al.key, { quick: p === WEN ? .55 : .7 }); await sleep(500);
      startAlbumMusic(al, skipping && al.skipAt ? { skip: al.skipAt } : {}); diag(`${p.name} put on "${al.title}" by ${al.artist}`);
      return;
    }
    case 'play_old': {
      await goTo(p, 'records'); p.faceToward(.27, .52); p.play('reach'); await sleep(600); used('records');
      if (arg === 'rock') { const a = playRock(); diag(`Playing "${a.title}" by ${a.band}`); } else if (arg === 'jazz') { const j = playJazz(); SHOW.lastJazz = Date.now(); diag(`Wendell put on "${j.title}" by ${j.band}`); } else { const c = playClassical(); diag(`Playing ${c.composer}: ${c.title}`); }
      return;
    }
    case 'rec': {   // the dusty record in The Secret Message
      if (arg === 'gather') return recGather();
      if (arg === 'dustlift') return recDustLift(WEN);
      if (arg === 'dustpoint') return recDustPoint();
      if (arg === 'dustbrush') return recDustBrush(WEN);
      if (arg === 'dustdone') return recDustDone();
      return;
    }
    case 'stop': if (REC.needle) await stopRecordCareful(p, { quick: .6 }); else stopMusic(); p.play('point'); return;
    case 'feed': {
      await goTo(p, 'shelf'); p.faceToward(...REF.fishCenter.slice(0, 2)); if (!p.held() || p.held() !== 'fish_flakes') { p.play('reach'); await sleep(400); p.take('fish_flakes', 1); }
      let at = null; if (arg === 'finger') at = await fishFinger(p);
      p.play('reach'); await sleep(300); feedFish(at); used('fish'); usedProp('fish_flakes');
      if (arg === 'bigpinch') { extraFlakes(18); setTimeout(() => { for (let k = 1; k <= 10; k++) setTimeout(() => fishCloud(k / 10 * .8), k * 250); }, 2500); }
      // a close-up of Mr. Fennimore coming up to eat
      if (store.get('cam', 'director') === 'director' && !SHOW.planter) {
        const c = V(...REF.fishCenter), toP = V(p.pos().x - c.x, p.pos().y - c.y, 0).normalize(), a = .75, side = Math.random() < .5 ? 1 : -1;
        const d = V(toP.x * Math.cos(a * side) - toP.y * Math.sin(a * side), toP.x * Math.sin(a * side) + toP.y * Math.cos(a * side), 0);
        const lock = SHOW.camLock; SHOW.camLock = true; DIRECTOR.set(c.clone().addScaledVector(d, .36).add(V(0, 0, .05)), c.clone().add(V(0, 0, .015)), true);
        await sleep(5200); SHOW.camLock = lock; DIRECTOR.lastTypes = [];
        const sh = DIRECTOR.single(p); if (sh && !lock) DIRECTOR.set(sh[0], sh[1], true);
      } else await sleep(1500);
      if (p.reach2) p.reach2.on = false; p.look = null;
      p.putBack('fish_flakes'); markDone('fish'); return;
    }
    case 'wind': {
      if (p.held() !== 'sprocket') await doAction(p, 'take_sprocket');
      p.play('wind'); SFX.wind(); usedProp('sprocket'); await sleep(2100);
      SFX.sprocketBeeps(); sprocketWiggle(p, 2.4); await sleep(600); return;   // wound up, Sprocket beeps and jiggles in Gus's hand
    }
    case 'read': {
      if (p.held() !== 'book') await doAction(p, 'take_book');
      await sitDown(p); p.play('read', 6); return;
    }
    case 'bath': {
      used('tub');
      if (arg === 'fill') { await turnTaps(p, true); REF.tubTarget = Math.max(REF.tubTarget || 0, .35); await sleep(3500); await turnTaps(p, false); REF.tubTarget = Math.max(REF.tubTarget || 0, .8); }
      else if (arg === 'on') { await turnTaps(p, true); REF.tubTarget = 1; }
      else if (arg === 'off') { await turnTaps(p, false); }
      else if (arg === 'bubbles') { REF.tubTarget = Math.max(REF.tubTarget || 0, .8); await pourBubbleBath(p, 1); }
      else if (arg === 'lots') { REF.tubTarget = Math.max(REF.tubTarget || 0, .8); await pourBubbleBath(p, 3); REF.bubbleTarget = BUB.max; BUB.escape = 1; }
      else if (arg === 'privacy') { await bathPrivacy(); await wendellWhileGusBathes(); }      // (then Wendell's own quiet time with his rock book, until Gus comes out)
      else if (arg === 'some') {   // pull the plug for a moment: some of the water (and the extra bubbles) goes, then the plug goes back in
        await goTo(p, 'tub'); p.faceToward(BATH.c.x, BATH.c.y); p.look = V(BATH.c.x - .3, BATH.c.y, .3);
        p.reach = { side: 1, on: true, grip: 1, target: RW(V(BATH.c.x - .32, BATH.c.y - .22, .62)), lean: .5 }; await sleep(800); SFX.splash && SFX.splash();
        REF.tubTarget = Math.min(REF.tubLevel || .8, .5); REF.bubbleTarget = Math.min(REF.bubbleTarget || 0, 90); BUB.escape = 0;
        p.reach.on = false; await sleep(3200);                                   // gurgle, gurgle: the level drops
        p.reach = { side: 1, on: true, grip: 1, target: RW(V(BATH.c.x - .32, BATH.c.y - .22, .62)), lean: .5 }; await sleep(700); SFX.click && SFX.click(); p.reach.on = false; await sleep(300);
      }
      else if (arg === 'drain') { await goTo(p, 'tub'); p.faceToward(BATH.c.x, BATH.c.y); p.reach = { side: 1, on: true, grip: 1, target: RW(V(BATH.c.x - .32, BATH.c.y - .22, .62)), lean: .5 }; await sleep(900); SFX.splash && SFX.splash(); REF.tubTarget = 0; REF.bubbleTarget = 0; p.reach.on = false; await sleep(400); }
      setTimeout(camFree, 1500); return;
    }
    case 'brush': {
      const tb = p === GUS ? 'toothbrush_gus' : 'toothbrush', B = ITEMS[tb];
      await goTo(p, 'aSink'); p.faceToward(4.6, 5.0); if (p.holding[1] || p.holding[-1]) await putAwayHeld(p);
      const tapOn = async (ms, under) => {       // left hand on the tap handle (and the brush under the spout, when wetting or rinsing it)
        if (REF.sinkTap) await touchOn(p, -1, REF.sinkTap, { ms: 500, grip: .8 });
        if (under && REF.sinkSpout) touchOn(p, 1, REF.sinkSpout.clone().add(V(0, 0, -.05)), { ms: 300, grip: 1, lean: .25 });
        faucetSet('sink', true); await sleep(ms); faucetSet('sink', false); touchOff(p, -1); if (under) touchOff(p, 1);
      };
      // toothpaste first: one at a time at the tube. The first one takes the cap off and sets it on the ledge
      while (PASTE.busy) await sleep(250); PASTE.busy = true;
      try {
        await pasteTake(p);
        if (!PASTE.capOff) await pasteCap(p, false);
        if (REF.sinkBrushAt) { await touchOn(p, 1, REF.sinkBrushAt, { ms: 650 }); touchOff(p, 1); }
        p.take(tb, 1); p.toRight(tb); usedProp('toothbrush');
        // squeeze a dab onto the bristles: the tube's nozzle comes over the brush head
        const head = () => root.worldToLocal(B.obj.localToWorld(V(0, -.02, .19)));
        p.reach2 = { side: -1, on: true, grip: 1, target: RW(head()), lean: .2 }; await sleep(700);
        SFX.squish ? SFX.squish() : noise(.18, .03, 0, 900, 'lowpass'); if (B.paste) { B.paste.visible = true; B.paste.scale.set(.0065, .006, .004); const t0 = performance.now(); while (performance.now() - t0 < 600) { B.paste.scale.z = .004 + .012 * (performance.now() - t0) / 600; await sleep(30); } }
        touchOff(p, -1); p.putBack('toothpaste'); if (ITEMS.toothpaste.cap) ITEMS.toothpaste.cap.visible = !PASTE.capOff;
        PASTE.users++;
      } finally { PASTE.busy = false; }
      // wet the brush under the tap (the tap's own sound: faucetSet in tapOn), then a good brush;
      // each brother's brushing comes from a different part of the recording, so two at the sink never sound the same
      await tapOn(2100, true);
      const bt = 6.5; p.play('brush', bt); sndClip('brush-scrub', { vol: .9, dur: bt + .2, rate: p === GUS ? 1.06 : .96 }).then(ok => ok || SFX.brush());
      setTimeout(() => { if (B.paste) B.paste.visible = false; }, 1500); await sleep(bt * 1000);
      // rinse and spit: a little water from the tap, a swish, and into the sink it goes
      await tapOn(600); p.play('rinse', 1.8); await sleep(1900);
      p.play('spit', 1.2); await sleep(250); sndClip('brush-spit', { vol: .75, rate: p === GUS ? 1.08 : .95 }); await sleep(1300);
      // rinse the toothbrush under the tap, then a splash round the sink to rinse it clean
      p.play('brush', 1.2); await tapOn(1500, true); await tapOn(1500);
      if (REF.sinkBrushAt) { await touchOn(p, 1, REF.sinkBrushAt, { ms: 600 }); touchOff(p, 1); }
      p.putBack(tb);                                           // back in the glass, bristles up
      // the last one done puts the cap back on the toothpaste
      PASTE.users = Math.max(0, PASTE.users - 1);
      if (PASTE.users === 0 && PASTE.capOff) { while (PASTE.busy) await sleep(250); PASTE.busy = true; try { if (PASTE.capOff) { await pasteTake(p); await pasteCap(p, true); p.putBack('toothpaste'); } } finally { PASTE.busy = false; } }
      return;
    }
    case 'gag': { playGag((SHOW.story && SHOW.story.element) || pickR(Object.keys(GAGS))); await sleep(500); return; }
    case 'straighten': { await goTo(p, 'portrait'); p.faceToward(4.45, 2.0); p.play('reach'); await sleep(500); REF.portraitTilt = 0; return; }
    case 'visit': {
      await goTo(p, 'window');
      if (p === WEN && GUS.pos().z > .3) { p.faceToward(0, 3.5); MEM.gags.nearMiss++; saveMem(); return; }
      if (Math.hypot(p.pos().x - NODES.window[0], p.pos().y - NODES.window[1]) > .4) return;   // never climb the step unless actually at it
      await stepLadder(p, true); p.play('wave');
      if (p === GUS) { SHOW.planter = true; used('planter'); }
      else { MEM.gags.nearMiss++; saveMem(); }
      await sleep(500); return;
    }
    case 'use': if (arg === 'laptop') { await useLaptop(p); used('laptop'); const o = other(p); if (o && o.posture !== 'sit') useLaptop(o, LAPTOP.page); await sleep(600); } return;
    case 'magic': { await goTo(p, 'bMid'); await p.walkPath([[5.3, 1.15]]); await pressMagicButton(p); used('art'); WEN.look = GUS.look = V(...ART.frame); await sleep(800); return; }
    case 'paint': { await goTo(p, 'bMid'); await p.walkPath([ART.painter]); p.faceToward(...ART.easel); used('art'); const S = ART_SUBJECTS(), k = pickR(Object.keys(S).filter(x => x !== 'frame')), st2 = S[k].make(mulberry32(Date.now() % 9999), p === WEN ? 4 : 14, null, p === WEN ? 'Wendell' : 'Gus');
      blankPaper(); p.take('marker', 1); await drawOut(p, st2.filter(s => s.t !== 'dab'), .3, p === WEN); signArt(p === WEN ? 'Wendell' : 'Gus'); p.putBack('marker'); return; }
    case 'water': if (p === GUS) await waterFlowers(); else { await goTo(p, 'window'); p.faceToward(0, 3.5); p.play('point'); } return;
    case 'hum': p.play('nod'); if (p !== GUS) SFX.hum && SFX.hum(); return;      // Gus's hum is his line itself, from a real recording
    case 'letter': await letterStep(p, arg); used('planter'); return;
  }
}

// ============================================================================
// WATERING THE FLOWER BOX — Gus fills his green watering can at the kitchen sink, climbs the stepladder,
// slides the window up and waters the flowers. The Thimblewhistles pop open their cocktail umbrellas.
// ============================================================================
const WATER = { pour: 0, sill: false, tilt: 0, drops: null, umb: 0, umbUntil: 0, sloshT: 0 };
const isRainy = () => /rain|drizzle|storm/.test(WX.kind || '');
function flowerHealth() { if (isRainy()) return 1; const hrs = (Date.now() - (MEM.lastWatered || 0)) / 36e5; return Math.max(.55, Math.min(1, 1 - (hrs - 30) / 60)); }
function initWater() {
  const n = 160, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfe9ff', size: .022, map: (() => { const { ctx, tex } = canvasTex(32, 32), g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(220,240,255,.8)'); g.addColorStop(1, 'rgba(200,230,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 32); tex.needsUpdate = true; return tex; })(), transparent: true, opacity: .9, depthWrite: false }));
  pts.frustumCulled = false; root.add(pts);
  WATER.drops = { pts, n, d: Array.from({ length: n }, () => ({ on: false, p: V(), v: V(), life: 0 })), next: 0 };
}
function canTip() { const it = ITEMS.watering_can; if (!it) return null; it.obj.updateWorldMatrix(true, false); return { tip: root.worldToLocal(it.obj.localToWorld(V(0, -.18, .126))), base: root.worldToLocal(it.obj.localToWorld(V(0, -.06, .04))) }; }
function updateWater(dt) {
  if (!WATER.drops) initWater();
  const it = ITEMS.watering_can;
  // at the window, Gus lifts the can up onto the sill so the spout pokes out over the flower box, then tips it
  if (it && it.holder === GUS && WATER.sill) { WATER.tilt += ((WATER.pour > .01 ? .26 : 0) - WATER.tilt) * (1 - Math.exp(-dt * 6)); it.obj.position.set(.03, 3.44, 1.638); it.obj.quaternion.setFromAxisAngle(V(0, 0, 1), -Math.PI / 2); it.obj.rotateOnAxis(V(1, 0, 0), WATER.tilt); }
  else if (it && it.holder && WATER.pour > .01) it.obj.rotateOnAxis(V(1, 0, 0), WATER.pour * .75);      // tip the can forward
  const D = WATER.drops, pa = D.pts.geometry.attributes.position.array, soil = PLANTER.zt - .03;
  if (WATER.pour > .5 && it && it.holder) {
    const T = canTip(), dir = T.tip.clone().sub(T.base).normalize();
    for (let k = 0; k < 4; k++) { const d = D.d[D.next]; D.next = (D.next + 1) % D.n; d.on = true; d.life = 1.4; d.p.copy(T.tip).add(V((Math.random() - .5) * .02, (Math.random() - .5) * .02, 0)); d.v.copy(dir).multiplyScalar(1.1 + Math.random() * .4).add(V((Math.random() - .5) * .15, (Math.random() - .5) * .25, 0)); }
  }
  let any = false;
  D.d.forEach((d, i) => {
    if (d.on) { d.v.z -= 9.8 * dt; d.p.addScaledVector(d.v, dt); d.life -= dt; if (d.life <= 0 || d.p.z < (d.p.x < -.06 ? soil : .02)) d.on = false; }
    if (d.on) { any = true; pa[i * 3] = d.p.x; pa[i * 3 + 1] = d.p.y; pa[i * 3 + 2] = d.p.z; } else { pa[i * 3 + 2] = -50; }
  });
  D.pts.visible = any; D.pts.geometry.attributes.position.needsUpdate = true;
  // the sash slides up and down
  // the window stays pushed up the whole time Gus is up at the flower box
  if (REF.sash) {
    // only a puppet who is awake, standing up and right at the window can slide it; asleep or elsewhere, it stays put
    const atWin = q => q.posture === 'stand' && !q.asleep && Math.hypot(q.root.position.x - NODES.windowStool[0], q.root.position.y - NODES.windowStool[1]) < .9;
    const S = REF.sash, someone = atWin(GUS) || atWin(WEN);
    const want = Math.max(S.target, SHOW.planter && GUS.root.position.z > .5 && atWin(GUS) ? 1 : 0);
    const tgt = someone ? want : S.k;                                       // nobody there: it stays exactly where it is
 S.k += (tgt - S.k) * (1 - Math.exp(-dt * 3)); S.g.position.z = S.k * S.lift; }
  // the flowers droop a little when they're thirsty, and perk up when watered
  if (REF.flowers) { const h = flowerHealth(); REF.flowers.scale.z += ((.82 + .18 * h) - REF.flowers.scale.z) * (1 - Math.exp(-dt * .8)); }
  // cocktail umbrellas: up when it rains, or when Big Gus waters
  const want = (performance.now() < WATER.umbUntil || (isRainy() && SHOW.mode === 'day')) ? 1 : 0;
  for (const f of FAMILY) { const U = f.umb; if (!U) continue; const lag = FAMILY.indexOf(f) * .12;
    U.k += ((want ? 1 : 0) - U.k) * (1 - Math.exp(-dt * (want ? 5 - lag * 8 : 3)));
    U.u.visible = U.k > .02; const o = .12 + .88 * U.k; U.cg.scale.set(o, o, 1 + (1 - U.k) * 1.6); U.spin += dt * (.4 + U.k); U.cg.rotation.z = U.spin; U.u.rotation.x = .12 + Math.sin(U.spin * .7) * .05 * U.k;
    famArmPose(f, dt, U.k);
    // the umbrella's toothpick sits in the tip of the raised pipe-cleaner arm, held a little way up the stick
    if (U.u.visible && f.arms) { f.g.updateMatrixWorld(true); const tip = f.g.worldToLocal(f.arms[1].tip.getWorldPosition(V())); U.u.position.copy(tip).sub(V(0, 0, f.h * .5).applyEuler(U.u.rotation)); } }
  if (REF.kTap) { REF.kTap.visible = (REF.kTapOn || 0) > 0; REF.kTapOn = Math.max(0, (REF.kTapOn || 0) - dt);
    const top = 1.085, bot = REF.kTapBottom != null ? Math.min(top - .02, REF.kTapBottom) : .785; REF.kTap.scale.z = (top - bot) / .3; REF.kTap.position.z = (top + bot) / 2; }   // the stream ends on whatever is under it
}
// the pipe-cleaner arms: hanging easy and swaying a little; the left one waves about while that one talks;
// the right one comes up, bent at the elbow, to hold the umbrella (k: how far the umbrella is up)
function famArmPose(f, dt, k) {
  const A = f.arms; if (!A) return; const t = performance.now() / 1000, i = FAMILY.indexOf(f), talking = TALK.active && TALK.active.fam === f, e = 1 - Math.exp(-dt * 8);
  const want = {
    1: { raise: .14 + .05 * Math.sin(t * 1.3 + i) + k * 1.0, out: .3 * (1 - k) + .14 * k, bend: .45 + .08 * Math.sin(t * 1.1 + i) + k * 1.55 },
    [-1]: talking ? { raise: .95 + .38 * Math.sin(t * 6.5 + i), out: .42, bend: 1.25 + .45 * Math.sin(t * 6.5 + 1.2) } : { raise: .12 + .05 * Math.sin(t * 1.25 + i * 2), out: .3, bend: .45 + .08 * Math.sin(t * 1.05 + i) }
  };
  for (const sd of [1, -1]) { const a = A[sd], w = want[sd];
    a.raise += (w.raise - a.raise) * e; a.out += (w.out - a.out) * e; a.bend += (w.bend - a.bend) * e;
    a.sh.rotation.set(sd * a.out, a.raise, 0); a.el.rotation.y = a.bend; }
}
async function famSay(who, say) { const i = FAMILY.findIndex(f => f.key === who), L = guardLine({ who, say }, null); if (!L || i < 0) return; caption(L); rememberLine(L); TALK.active = null; await speak(L.say, who, null, i); }
const WATER_LINES = {
  start: ["The flowers look thirsty! Time for my watering can.", "Flower time! I'm the gardener today.", "Plants need water, sunshine and someone who remembers them. That's me!", "Watering time! The flower box is counting on me."],
  wendell: ["Fill it at the kitchen sink, please. Not the bathtub.", "Remember, Gus: a gentle sprinkle, not a flood.", "Mind the floor. Water and socks do not mix."],
  sink: ["Not too full, or it sloshes on my feet.", "Glug, glug, glug... that's enough!", "Halfway is plenty. Plants don't like puddles."],
  fam: [['Hazel', 'Rain from Big Gus! Umbrellas up!'], ['Fennel', 'Not on the roof, Big Gus! Not on the roof!'], ['Clover', 'Lovely and fresh. Thank you, Big Gus.'], ['Nub', 'Wheee! Splishy!'], ['Sprig', 'Do it again! Do it again!']],
  gus: ["Just the soil, everybody. Not your hats.", "Little sprinkle for the roots. That's where flowers drink.", "Ooh, look at your umbrellas! So fancy!"],
  after: ["See? They're standing up taller already.", "Happy flowers, happy Thimblewhistles.", "All done! Same time tomorrow, flowers."]
};
async function waterFlowers() {
  await settleActs();
  const S = SHOW, L = (who, say, e = 'happy', extra = {}) => performLine({ who, say, e, ...extra });
  try {
    if (S.planter) await leavePlanter();
    await L('Gus', pickR(WATER_LINES.start), 'excited');
    if (Math.random() < .6) await L('Wendell', pickR(WATER_LINES.wendell), 'prim');
    // fetch the can from the counter and fill it at the sink
    await goTo(GUS, 'sink'); GUS.faceToward(2.3, 6.12); GUS.play('reach'); await sleep(450); GUS.take('watering_can', 1); GUS.toRight('watering_can');
    if (!WATER.full) { await fetchStool(GUS); await stoolUp(GUS);                          // he needs his footstool to reach the tap
    await fillCanAtSink(GUS);
    await L('Gus', pickR(WATER_LINES.sink), 'thinking'); await stoolDown(GUS); await returnStool(GUS); await sleep(300); }
    WATER.full = false;
    // up the stepladder, window up
    await goTo(GUS, 'window'); await stepLadder(GUS, true); S.planter = true; if (S.story && S.story.element === 'planter') S.story.usedElement = true;
    if (store.get('cam', 'director') === 'director') DIRECTOR.shot('planter');
    GUS.play('reach'); if (REF.sash) REF.sash.target = 1; SFX.hinge('sash'); await sleep(900); WATER.sill = true; GUS.play('reach');
    // pour: the Thimblewhistles pop their umbrellas open
    WATER.pour = 1; GUS.play('reach', 4); WATER.umbUntil = performance.now() + 9000; SFX.pour ? SFX.pour() : SFX.splash && SFX.splash();
    await sleep(700);
    const fam = [...WATER_LINES.fam].sort(() => Math.random() - .5).slice(0, 2 + (Math.random() < .5 ? 1 : 0));
    await famSay(...fam[0]); WATER.pour = 0; await sleep(300);
    await L('Gus', pickR(WATER_LINES.gus), 'happy'); WATER.pour = 1; GUS.play('reach', 4); WATER.umbUntil = performance.now() + 8000; SFX.splash && SFX.splash();
    for (const f of fam.slice(1)) await famSay(...f);
    WATER.pour = 0; MEM.lastWatered = Date.now(); saveMem();
    // Wendell's doubt: he turns to look, and they are gone (umbrellas and all)
    if (Math.random() < .5) {
      await L('Wendell', pickR(['Who are you talking to over there, Gus?', 'Gus, are you chatting with the petunias again?']), 'thinking');
      await L('Gus', 'The Thimblewhistles! They have little umbrellas! Look!', 'excited', { g: 'point' });
      const lk = WEN.look; WEN.look = V(-.25, 3.5, 1.9); await sleep(1500);
      await L('Wendell', pickR(['I see flowers. Wet flowers.', 'Hmm. Very realistic flowers. No umbrellas.', 'Nothing there but a damp flower box, Gus.', 'Just wet flowers. And, for some reason, an old yogurt cup.']), 'prim'); WEN.look = lk;
    }
    await L('Gus', pickR(WATER_LINES.after), 'happy');
    WATER.sill = false; if (REF.sash) { REF.sash.target = 0; SFX.hinge('sash'); } await sleep(700);
    // the can goes back where it lives
    await leavePlanter(); await goTo(GUS, 'sink'); GUS.faceToward(2.3, 6.12); GUS.play('reach'); await sleep(450); GUS.putBack('watering_can');
    MEM.journal.push({ t: Date.now(), note: 'Big Gus watered the flowers. We put our umbrellas up.' }); saveMem();
  } catch (e) { diag('Watering: ' + e.message); }
  WATER.pour = 0; WATER.sill = false; if (REF.sash) REF.sash.target = 0; if (GUS.held() === 'watering_can' || GUS.holding[-1] === 'watering_can') GUS.putBack('watering_can');
}
// once a day or so, between stories, Gus remembers the flowers (the rain does it for him on rainy days)
async function maybeWater() {
  const hf = ottawaNow().hf; if (SHOW.mode !== 'day' || hf < 8.5 || hf > 19.5) return;
  if (isRainy()) { MEM.lastWatered = Date.now(); return; }
  const hrs = (Date.now() - (MEM.lastWatered || 0)) / 36e5; if (hrs < 20 || Math.random() > .6) return;
  diag('Gus waters the flower box'); await waterFlowers();
}

function updateSally(dt, t, duck) {
  const S = REF.sally, day = SHOW.mode === 'day';
  S.t += dt;
  if (S.phase === 'roam') { fnSallyTick(S, dt, t); return; }      // her night wriggle round the flower box (famnight.js)
  if (S.phase === 'idle') { S.next -= dt; if (S.next <= 0 && !duck && day) { S.phase = 'out'; S.t = 0; } }
  else if (duck && S.phase !== 'in') { S.phase = 'in'; S.t = 0; S.fast = true; }
  if (S.phase === 'out') { S.k = Math.min(1, S.k + dt / 1.6); if (S.k >= 1) { S.phase = 'drink'; S.t = 0; } }
  else if (S.phase === 'drink') { if (Math.floor(S.t / .55) !== S.sip) { S.sip = Math.floor(S.t / .55); if (S.sip % 2 && (SHOW.planter || DIRECTOR.look.x < .5)) SFX.bubble(); } if (S.t > 3.2) { S.phase = 'in'; S.t = 0; S.fast = false; } }
  else if (S.phase === 'in') { S.k = Math.max(0, S.k - dt / (S.fast ? .25 : 1.3)); if (S.k <= 0) { S.phase = 'idle'; S.next = 25 + Math.random() * 35; } }
  const vis = S.k > .01; S.segs.forEach(m => m.visible = vis); S.eyes.forEach(e => e.visible = vis); if (!vis) return;
  const [hx, hy, zs] = S.hole, [bx, by, bz] = S.bowl, dx = bx - hx, dy = by - hy, dl = Math.hypot(dx, dy);
  const dip = S.phase === 'drink' ? Math.max(0, Math.sin(S.t * 5.7)) * .006 : 0;
  const P0 = V(hx, hy, zs - .03), P1 = V(hx + dx * .35, hy + dy * .35, zs + .055), P2 = V(bx - dx / dl * .006, by - dy / dl * .006, bz + .004 - dip);
  const at = s => { const a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, c = s * s; return V(P0.x * a + P1.x * b + P2.x * c, P0.y * a + P1.y * b + P2.y * c, P0.z * a + P1.z * b + P2.z * c); };
  const n = S.segs.length;
  S.segs.forEach((m, i) => { const s = S.k * (i / (n - 1)), p = at(s); p.z += Math.sin(t * 3 + i * .7) * .0008; m.position.copy(p); const r = .0042 * (i === n - 1 ? 1.05 : .75 + .3 * Math.sin(Math.PI * Math.min(1, (i + 1) / n))); m.scale.setScalar(r); });
  const head = S.segs[n - 1].position, prev = S.segs[n - 2].position, fw = head.clone().sub(prev).normalize(), side = fw.clone().cross(V(0, 0, 1)).normalize();
  S.eyes.forEach((e, j) => e.position.copy(head).addScaledVector(fw, .0028).addScaledVector(side, (j ? 1 : -1) * .0022).add(V(0, 0, .0025)));
}
function withTimeout(promise, ms) { return Promise.race([promise, sleep(ms)]); }
// every action that is still going (one that ran past its line's time limit keeps going in the background):
// nothing new starts (a skit, a meal, Puttering Time, the song, bedtime) until it has been finished in full
const PENDING = new Set();
function trackAct(pr) { const q = Promise.resolve(pr).catch(e => diag('Action: ' + e.message)); PENDING.add(q); q.finally(() => PENDING.delete(q)); return q; }
async function settleActs(maxMs = 300000) {
  const busy = () => PENDING.size || (typeof REC !== 'undefined' && (REC.busy || REC.manual));
  if (!busy()) return; diag('Finishing what they were doing before starting something new');
  const t0 = performance.now(); while (busy() && performance.now() - t0 < maxMs) await sleep(250);
}


// ============================================================================
// FLOOR MAP — where a puppet's body can stand without passing through furniture or walls
// (built once from the actual furniture, so it stays right when the set changes)
// ============================================================================
const OCC = { cell: .05, x0: -.2, y0: -.2, nx: 0, ny: 0, g: null };
function buildOccupancy() {
  const c = OCC.cell; OCC.nx = Math.ceil((W + .4) / c); OCC.ny = Math.ceil((D + .4) / c); OCC.g = new Uint8Array(OCC.nx * OCC.ny);
  const skip = new Set(Object.values(ITEMS).map(it => it.obj));
  root.updateMatrixWorld(true);       // (first: before this, the house's own turn wasn't counted yet, and nearly nothing landed on the floor map)
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), M4 = new THREE.Matrix4(), a = V(), b = V(), d = V(), p = V();
  // and how high the solid stuff in each square reaches, bottom and top (a coffee table is solid from .41 to .44; a wall
  // from the floor up): a puppet's head can pass over a low table, his legs can't
  OCC.zlo = new Float32Array(OCC.nx * OCC.ny).fill(9); OCC.zhi = new Float32Array(OCC.nx * OCC.ny).fill(-9);
  const mark = (x, y, z) => { const i = Math.floor((x - OCC.x0) / c), j = Math.floor((y - OCC.y0) / c); if (i >= 0 && j >= 0 && i < OCC.nx && j < OCC.ny) { const k = j * OCC.nx + i; OCC.g[k] = 1; if (z < OCC.zlo[k]) OCC.zlo[k] = z; if (z > OCC.zhi[k]) OCC.zhi[k] = z; } };
  for (const k of ['arch', 'living', 'kitchen', 'bedroom', 'bath', 'props']) COLL[k].traverse(o => {
    if (!o.isMesh) return;
    for (let q = o; q; q = q.parent) if (skip.has(q)) return;
    if (o.material && (o.material.transparent || o.material === M.Sky)) return;
    const pos = o.geometry.attributes.position; if (!pos) return;
    const idx = o.geometry.index, tris = idx ? idx.count : pos.count, vi = k => idx ? idx.getX(k) : k;
    // (most furniture is built as instanced pieces: every instance counts, each with its own placement)
    const mats = o.isInstancedMesh ? Array.from({ length: o.count }, (_, i) => { const im = new THREE.Matrix4(); o.getMatrixAt(i, im); return new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).multiply(im); }) : [new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)];
    for (const MM of mats) for (let t = 0; t + 2 < tris; t += 3) {
      a.fromBufferAttribute(pos, vi(t)).applyMatrix4(MM); b.fromBufferAttribute(pos, vi(t + 1)).applyMatrix4(MM); d.fromBufferAttribute(pos, vi(t + 2)).applyMatrix4(MM);
      const zmin = Math.min(a.z, b.z, d.z), zmax = Math.max(a.z, b.z, d.z);
      if (zmax < .12 || zmin > 1.05) continue;                    // floor, rugs and things above head height don't block feet or bodies
      const e = Math.max(a.distanceTo(b), b.distanceTo(d), d.distanceTo(a)), n = Math.max(1, Math.ceil(e / (c * .7)));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
        const u = i / n, v = j / n; p.set(0, 0, 0).addScaledVector(a, 1 - u - v).addScaledVector(b, u).addScaledVector(d, v);
        if (p.z >= .12 && p.z <= 1.05) mark(p.x, p.y, p.z);
      }
    }
  });
}
// nudge any standing spot that sits inside furniture out to the nearest clear floor
function settleNodes(dryRun) {      // (dry run: just note which spots are inside furniture; they stay where they are hand-placed)
  const moved = [];
  for (const k in NODES) {
    if (k === 'windowStool') continue;                                 // that one is meant to be on the stepladder
    const [x, y] = NODES[k]; if (clearAt(x, y, .16)) continue;
    let best = null;
    for (let d = .05; d <= .45 && !best; d += .05) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (clearAt(px, py, .16)) { best = [px, py]; break; } }
    if (best) { if (!dryRun) { NODES[k][0] = best[0]; NODES[k][1] = best[1]; } moved.push(k + (dryRun ? ` (${best.map(v => v.toFixed(2)).join(', ')})` : '')); }
  }
  if (moved.length) diag((dryRun ? 'Walk check: standing spots close to furniture (left as they are): ' : 'Moved standing spots clear of furniture: ') + moved.join(', '));
}
// ============================================================================
// WALKING ROUND THINGS. From the floor map: how far each spot is from the nearest solid thing. A walk that would pass
// through furniture is replaced by a route around it (the shortest one on the map, then straightened out so it looks like
// a person choosing a way, not a zig-zag). A walk that is already clear is left exactly as it was. The start and the end
// of a walk may be close to furniture (sitting down, reaching a shelf): only the middle has to keep clear.
// ============================================================================
const WALKPLAN = { on: true, r: { Wendell: .13, Gus: .14 } };     // (the old single sizes; BODY above is what planning uses now)
function distField(solid) {
  const { nx, ny, cell } = OCC, d = new Float32Array(nx * ny), INF = 1e9, s2 = cell * Math.SQRT2;
  for (let i = 0; i < d.length; i++) d[i] = solid(i) ? 0 : INF;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; let v = d[k];
    if (i > 0) v = Math.min(v, d[k - 1] + cell); if (j > 0) { v = Math.min(v, d[k - nx] + cell); if (i > 0) v = Math.min(v, d[k - nx - 1] + s2); if (i < nx - 1) v = Math.min(v, d[k - nx + 1] + s2); } d[k] = v; }
  for (let j = ny - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const k = j * nx + i; let v = d[k];
    if (i < nx - 1) v = Math.min(v, d[k + 1] + cell); if (j < ny - 1) { v = Math.min(v, d[k + nx] + cell); if (i < nx - 1) v = Math.min(v, d[k + nx + 1] + s2); if (i > 0) v = Math.min(v, d[k + nx - 1] + s2); } d[k] = v; }
  return d;
}
// BODY SIZES for walking, in height bands: how wide each is down low (legs, Gus's round tummy) and up high (Wendell's
// swinging arms, Gus's big head and toque), and where those bands are. Each gets a room map of his own: for every square, the
// room left over in his tightest band. A walk is planned so that stays above zero all the way (lo is the size it's measured in).
const BODY = { Wendell: { lo: .13, bands: [[0, .6, .13], [.6, 1.05, .2]] }, Gus: { lo: .18, bands: [[0, .62, .18], [.62, 1.15, .26]] } };
const solidIn = (k, z0, z1) => OCC.g[k] && OCC.zlo[k] <= z1 && OCC.zhi[k] >= z0;
function buildClearance() {
  OCC.dist = distField(k => OCC.g[k]); OCC.fit = {};
  for (const n in BODY) {
    const b = BODY[n], f = new Float32Array(OCC.dist.length).fill(1e9);
    for (const [z0, z1, r] of b.bands) { const d = distField(k => solidIn(k, z0, z1)); for (let i = 0; i < f.length; i++) f[i] = Math.min(f[i], d[i] - r + b.lo); }
    OCC.fit[n] = f;
  }
}
function clearance(x, y) { const i = Math.floor((x - OCC.x0) / OCC.cell), j = Math.floor((y - OCC.y0) / OCC.cell); if (i < 0 || j < 0 || i >= OCC.nx || j >= OCC.ny) return 0; return (OCC.cur || OCC.dist)[j * OCC.nx + i]; }
// enough room here? (near the two ends of a walk, only "not inside something")
function rawClear(x, y) { const i = Math.floor((x - OCC.x0) / OCC.cell), j = Math.floor((y - OCC.y0) / OCC.cell); if (i < 0 || j < 0 || i >= OCC.nx || j >= OCC.ny) return 0; return OCC.dist[j * OCC.nx + i]; }
function roomFor(x, y, r, a, b) { const c = clearance(x, y); if (c >= r) return true; const near = Math.min(Math.hypot(x - a[0], y - a[1]), Math.hypot(x - b[0], y - b[1])); return near < .3 && rawClear(x, y) >= .03; }
function lineClear(a, b, r, ea = a, eb = b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / .025)); for (let s = 0; s <= n; s++) { const t = s / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (!roomFor(x, y, r, ea, eb)) return false; } return true; }
function planRoute(a, b, r) {
  const { nx, ny, cell, x0, y0 } = OCC, ci = x => Math.floor((x - x0) / cell), cj = y => Math.floor((y - y0) / cell), cx = i => x0 + (i + .5) * cell, cy = j => y0 + (j + .5) * cell;
  const si = ci(a[0]), sj = cj(a[1]), gi = ci(b[0]), gj = cj(b[1]); if (si < 0 || sj < 0 || gi < 0 || gj < 0 || si >= nx || gi >= nx || sj >= ny || gj >= ny) return null;
  const N = nx * ny, gs = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), heap = [];
  const h = (i, j) => { const dx = Math.abs(i - gi), dy = Math.abs(j - gj); return (dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy)) * cell; };
  const push = (k, f) => { heap.push([f, k]); let q = heap.length - 1; while (q > 0) { const pq = (q - 1) >> 1; if (heap[pq][0] <= heap[q][0]) break; [heap[pq], heap[q]] = [heap[q], heap[pq]]; q = pq; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let q = 0; for (;;) { const l = 2 * q + 1, rr = l + 1; let m = q; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (rr < heap.length && heap[rr][0] < heap[m][0]) m = rr; if (m === q) break; [heap[m], heap[q]] = [heap[q], heap[m]]; q = m; } } return top; };
  const s = sj * nx + si, goal = gj * nx + gi; gs[s] = 0; push(s, h(si, sj)); let n = 0;
  while (heap.length && n++ < 40000) {
    const [, k] = pop(); if (done[k]) continue; done[k] = 1; if (k === goal) break;
    const i = k % nx, j = (k / nx) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
      const kk = jj * nx + ii; if (done[kk] || !roomFor(cx(ii), cy(jj), r, a, b)) continue;
      const ng = gs[k] + (di && dj ? cell * Math.SQRT2 : cell) * (1 + .6 * Math.max(0, .35 - clearance(cx(ii), cy(jj))));   // (a little extra cost hugging furniture: walk down the middle)
      if (ng < gs[kk]) { gs[kk] = ng; from[kk] = k; push(kk, ng + h(ii, jj)); } }
  }
  if (from[goal] < 0) return null;
  const cells = []; for (let k = goal; k !== s && k >= 0; k = from[k]) cells.push([cx(k % nx), cy((k / nx) | 0)]); cells.reverse();
  // straighten: from each point, go straight to the furthest point still in clear view
  const out = []; let cur = a, i = 0;
  while (i < cells.length) { let far = i; for (let q = cells.length - 1; q > i; q--) if (lineClear(cur, cells[q], r, a, b)) { far = q; break; } cur = far === cells.length - 1 ? b : cells[far]; out.push(cur); i = far + 1; }
  if (!out.length || out[out.length - 1] !== b) out.push(b);
  return out;
}
function openNear(q, r) {
  if (clearance(q[0], q[1]) >= r) return q;
  for (let d = .05; d <= .5; d += .05) { let best = null, bc = 0; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, x = q[0] + Math.cos(a) * d, y = q[1] + Math.sin(a) * d, c = clearance(x, y); if (c >= r && c > bc) { bc = c; best = [x, y]; } } if (best) return best; }
  return null;
}
function planWalk(p, pts) {
  if (!WALKPLAN.on || !OCC.dist || p.root.position.z > .05 || p.scriptedHold) return pts;
  // plan in his own room map at his true size; where the flat is simply too tight for that (a gap narrower than Gus),
  // squeeze: plan again a little smaller, then with the old small size, so he still gets there
  const fit = OCC.fit && OCC.fit[p.name], b = BODY[p.name];
  if (fit && b) for (const k of [1, .85, .7]) { OCC.cur = fit; try { const r = planWalkR(p, pts, b.lo * k, k === 1); if (r) return r; } finally { OCC.cur = null; } }
  return planWalkR(p, pts, WALKPLAN.r[p.name] || .13, false) || pts;
}
function planWalkR(p, pts, r, strict) {
  const out = []; let cur = [p.pos().x, p.pos().y];
  for (let t of pts) {
    if (t[0] > 0 && t[1] > 0 && t[0] < W && t[1] < D && rawClear(t[0], t[1]) < .02) { const c0 = OCC.cur; OCC.cur = null; t = openNear(t, .1) || t; OCC.cur = c0; }     // a spot right inside furniture (the old spot by the TV was inside the pouffe): the nearest floor instead
    const inHouse = q => q[0] > 0 && q[1] > 0 && q[0] < W && q[1] < D;
    if (!inHouse(cur) || !inHouse(t) || lineClear(cur, t, r)) { out.push(t); cur = t; continue; }
    let route = planRoute(cur, t, r);
    if (!route) {                       // an end tucked right in against something: plan from (or to) the nearest open floor, then step straight in
      const a2 = openNear(cur, r), b2 = openNear(t, r), mid = a2 && b2 ? planRoute(a2, b2, r) : null;
      if (mid) route = [...(a2 === cur ? [] : [a2]), ...mid.slice(0, -1), b2, t];
    }
    if (route) { out.push(...route); if (route.length > 1) diag(`Walk: ${p.name} goes round something (${route.length - 1} turn${route.length > 2 ? 's' : ''})`); }
    else if (strict !== undefined && r !== (WALKPLAN.r[p.name] || .13)) return null;   // no way through at this size: try smaller
    else out.push(t);
    cur = t;
  }
  return out;
}
function occAt(x, y) { const i = Math.floor((x - OCC.x0) / OCC.cell), j = Math.floor((y - OCC.y0) / OCC.cell); if (i < 0 || j < 0 || i >= OCC.nx || j >= OCC.ny) return 1; return OCC.g[j * OCC.nx + i]; }
// is there room for a puppet's body (radius r) here?
// (the floor map only feeds the walk check, unless OCC.steer is turned on: steering walks by it made them look stuck)
function clearAt(x, y, r = .17) { if (!OCC.g || !OCC.steer) return true; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; if (occAt(x + Math.cos(a) * r, y + Math.sin(a) * r)) return false; } return !occAt(x, y); }
// ============================================================================
// BUSINESS — believable little things to do while waiting (never stall)
// ============================================================================
const BIZ = {
  Wendell: [p => { p.play(p.holding[1] ? 'thinking' : 'adjust_glasses'); }, p => { if (Math.random() < .25 && roomOf(p.pos().x, p.pos().y) === 'living') { p.look = V(-.25, 3.5, 1.68); p.play('thinking'); } else p.play('nod'); }, p => { p.play('thinking'); }, p => { SFX.sigh(); p.emotion = 'prim'; p.play('nod'); }, p => { p.play('hand_on_hip'); }, p => { p.look = V(4.4, 2.0, 1.8); p.play('thinking'); }],
  Gus: [p => { p.play('fidget'); }, p => { p.play('thinking'); }, p => { SFX.drum(); p.play('clap'); }, p => { p.play('air_guitar', 2); }, p => { p.look = V(0, 3.5, 1.9); p.play('wave'); }]
};
let lastBiz = '';
function business() {
  const p = Math.random() < .5 ? WEN : GUS, list = BIZ[p.name];
  let i = Math.floor(Math.random() * list.length); if (`${p.name}${i}` === lastBiz) i = (i + 1) % list.length; lastBiz = `${p.name}${i}`;
  if (p.posture === 'lie') { SFX.snore(); return; }
  list[i](p); setTimeout(() => { if (p.look && p.look.isVector3) p.look = other(p); }, 2500);
}
const THINKING = { Wendell: ['Well, now.', 'Now then...', 'Let me think.', 'Ah, yes.'], Gus: ['Ooh...', 'Ooh, let me think.', 'Thinking, thinking...', 'Okay, okay!'] };
async function waitWithBusiness(promise, maxMs = 25000) {
  let settled = false, value = null;
  promise.then(v => { settled = true; value = v; }, () => { settled = true; value = null; });
  const t0 = performance.now(); let filler = 0, lastFill = t0;
  while (!settled) {
    await sleep(350);
    const el = performance.now() - t0;
    if (!settled && el > 1500 && Math.floor(el / 3500) !== Math.floor((el - 350) / 3500)) business();
    if (!settled && filler < 4 && performance.now() - lastFill > 13000 && SHOW.mode === 'day') {          // say something so the room is never silent for long
      // only a little thinking noise: it fits any moment, and never says something that isn't happening
      filler++; lastFill = performance.now(); const who = Math.random() < .5 ? 'Wendell' : 'Gus', s = pickR(THINKING[who]);
      if (filler <= 2) { FLOW.fallback++; await performLine({ who, say: s, fallback: true, scripted: true }); }
    }
    if (el > maxMs) { diag(`A writer took over ${maxMs / 1000} s, so the show moved on`); return null; }
  }
  return value;
}

// ============================================================================
// PERFORMING A LINE
// ============================================================================
function caption(L) {
  if (store.get('caps', 'on') !== 'on') return;
  if (L.reading && SBR.pov) { $('#cap').classList.remove('on'); return; }     // Wendell reading aloud: the words are right there on the page
  const c = $('#cap'), col = { Wendell: '#E8B8DD', Gus: '#A9DAF7' }[L.who] || '#F6E9A8';
  c.innerHTML = `<b style="color:${col}">${L.who}</b>${L.say.replace(/</g, '&lt;')}`; c.classList.add('on');
}
// now and then, a name said to the other becomes "little brother" / "big brother" (Wendell's lone, exasperated "Gus." stays)
function brotherly(who, s) {
  if (Math.random() > .14) return s;
  const [name, as] = who === 'Wendell' ? ['Gus', 'little brother'] : who === 'Gus' ? ['Wendell', 'big brother'] : [];
  if (!name || new RegExp('^\\s*' + name + '[.!?]\\s*$').test(s)) return s;
  const a = s.replace(new RegExp('^' + name + '([,!])'), (m, p) => as[0].toUpperCase() + as.slice(1) + p);
  if (a !== s) return a;
  return s.replace(new RegExp(', ' + name + '([.!?])'), ', ' + as + '$1');
}
// ---- time words that fit the real time of day (Ottawa). Any skit or chat can play at almost any hour, so a line
// written as "Good morning" becomes "Good afternoon" or "Good evening" when that's what it is, "all morning" is
// "all day" after noon, a "cozy afternoon" is whatever part of the day it really is, and "this morning" just after
// getting up (when there hasn't been a morning yet to do things in) is "yesterday". "Lunch" in a passing line
// becomes the next meal that is really coming.
function partOfDay(h = ottawaNow().hf) { return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; }
function nextMeal(h = ottawaNow().hf) { return h < 8.5 ? 'breakfast' : h < 12.5 ? 'lunch' : h < 18 ? 'supper' : 'a bedtime snack'; }
function timeFit(s) {
  if (!s || SHOW.mode === 'night' || SHOW.ritual) return s;              // (the wake-up and bedtime are written for their own times)
  const h = ottawaNow().hf, part = partOfDay(h), cap = w => w[0].toUpperCase() + w.slice(1);
  return s
    .replace(/\b([Gg])ood morning\b/g, (m, g) => (g === 'G' ? 'Good ' : 'good ') + part)
    .replace(/^Morning, /, cap(part) + ', ').replace(/([.!?] )Morning, /g, (m, a) => a + cap(part) + ', ')
    .replace(/\ball morning\b/g, h < 12 ? 'all morning' : 'all day')
    .replace(/\b(cozy|quiet|lovely|lazy) (morning|afternoon|evening)\b/g, (m, a) => a + ' ' + part)
    .replace(/\bthis morning\b/g, h < 8.75 ? 'yesterday' : 'this morning')
    .replace(/\bthinking about lunch\b/g, 'thinking about ' + nextMeal(h));
}
// whether a chat's time of day is right now: the light changing as the sun goes down is only said in the last hour
// and a half before sunset, in the daytime; "dark earlier in winter" only from November to February
function chatFitsNow(c) {
  if (!Array.isArray(c)) return true;
  const txt = c.map(l => l[1]).join(' '), h = ottawaNow().hf, ss = WX.sunset || 17;
  if (/light is changing|sun is going lower/i.test(txt) && !(h > ss - 1.5 && h < ss && SHOW.mode === 'day')) return false;
  if (/dark earlier in winter/i.test(txt) && ![10, 11, 0, 1].includes(new Date().getMonth())) return false;
  if (/does not have a name/i.test(txt) && MEM.plantNamed) return false;            // the plant on the dresser is named once; after that he's Captain Gerald Leafy
  if (/Good morning, Captain Gerald Leafy/i.test(txt) && !MEM.plantNamed) return false;
  if (/frost on the window/i.test(txt) && !(WX.temp != null ? WX.temp <= -3 : [11, 0, 1].includes(new Date().getMonth()))) return false;   // only on a freezing day
  if (/rain on the window/i.test(txt) && !isRainy()) return false;                                                              // only when it's raining
  if (/radiator is ticking/i.test(txt) && !(WX.temp != null ? WX.temp < 8 : [9, 10, 11, 0, 1, 2, 3].includes(new Date().getMonth()))) return false;  // the heat is on

  return true;
}
// what a chat line says is shown too (each chat line can carry a third part, its staging): where both of them look,
// a gesture, a little sound, an action
const STAGE_LOOK = { window: () => V(.02, 3.5, 1.45), planter: () => V(-.2, 3.5, 1.72), fish: () => V(...REF.fishCenter), plant: () => V(4.85, .6, 1.0),
  gusShirt: () => GUS.headWorld().add(V(0, 0, -.2)), gusToque: () => GUS.headWorld().add(V(0, 0, .1)) };
function applyStage(L) {
  const st = L.stage; if (!st) return;
  if (st.look && STAGE_LOOK[st.look]) L.lookAt = STAGE_LOOK[st.look]();
  if (st.g && !L.g) L.g = st.g; if (st.a && !L.a) L.a = st.a;
  if (st.sfx === 'radiator') for (let k = 0; k < 5; k++) setTimeout(() => tone(2400 + Math.random() * 900, .03, 'square', .018), 200 + k * (380 + Math.random() * 260));
  if (st.sfx === 'snapfail') setTimeout(() => { noise(.05, .04, 0, 2500, 'bandpass'); setTimeout(() => noise(.05, .03, 0, 2500, 'bandpass'), 420); }, 350);
  if (st.sfx === 'jamspot') jamSpot(true);
}
// a little jam spot on Gus's shirt (Wendell notices it with his clean glasses); gone again in a minute
function jamSpot(on) {
  if (!FOOD.jamSpot) { FOOD.jamSpot = new THREE.Mesh(new THREE.CircleGeometry(.009, 12), FOOD.jamMat || new THREE.MeshStandardMaterial({ color: '#A3122A' })); }
  const m = FOOD.jamSpot; if (!on) { m.parent && m.parent.remove(m); return; }
  // find the front of his shirt: a ray from in front of him, back towards his middle, to where it meets his body
  const h = GUS.headWorld(), f = GUS.forward(), from = root.localToWorld(h.clone().add(V(f.x * .6, f.y * .6, -.2))), to = root.localToWorld(h.clone().add(V(0, 0, -.2)));
  const rc = new THREE.Raycaster(from, to.clone().sub(from).normalize(), 0, 1); GUS.root.updateWorldMatrix(true, true);
  const hit = rc.intersectObject(GUS.torso, true).find(x => x.object !== m && x.object.visible); if (!hit) return;
  const n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : from.clone().sub(to).normalize();
  GUS.torso.add(m); GUS.torso.updateWorldMatrix(true, false); m.position.copy(GUS.torso.worldToLocal(hit.point.clone().add(n.clone().multiplyScalar(.0015))));
  m.lookAt(hit.point.clone().add(n));
  clearTimeout(FOOD.jamSpotT); FOOD.jamSpotT = setTimeout(() => jamSpot(false), 60000);
}
async function performLine(L) {
  if (ABORT.on) throw new Error('stopped by the watchdog');
  applyStage(L);
  if (!L || !L.say) return;
  L.say = tidySay(brotherly(L.who, timeFit(String(L.say).replace(/\{now\}/g, clockNow())))); if (!L.say) return;     // {now}: the clock time in Ottawa as the line is said
  const p = L.who === 'Wendell' ? WEN : L.who === 'Gus' ? GUS : null, famIdx = FAMILY.findIndex(f => f.key === L.who);
  // Gus only says what Sprocket "says" when Sprocket is with him: written skit lines fetch him first, passing remarks are skipped
  if (L.who === 'Gus' && L.say && SPROCKET_SAYS.test(L.say) && !sprocketNear(GUS)) {
    if (!L.scripted) return;
    try { await withTimeout(doAction(GUS, 'take_sprocket'), 15000); } catch {}
    if (!sprocketNear(GUS)) return;
  }
  if (L.who === 'Gus' && L.say && SPROCKET_SAYS.test(L.say)) setTimeout(() => { SFX.sprocketBeeps(1.4, .35); }, 150);   // and Sprocket chimes in
  SHOW.recentSay = [...(SHOW.recentSay || []).slice(-3), L.say || ''];
  KOKO.prefetch([L]);                 // start making the voice now, while any walking or action before the line happens
  const actor = p || (famIdx >= 0 && L.a ? GUS : null);      // a Thimblewhistle's line can move a prop too (Gus does the walking)
  if (L.a && actor) { try { await withTimeout(trackAct(doAction(actor, L.a)), /^(holst|lair)_|^bath_privacy$/.test(L.a) ? 900000 : /^(play|stop|rec|sb|tea|jam|apple|milk|cheese|stew|pie|fish|parade|bath|letter|chart|map|dance|stage|italian|rocks)_/.test(L.a) ? 300000 : 25000); } catch (e) { diag(`Action ${L.a} failed: ${e.message}`); } }
  if (famIdx >= 0 && !SHOW.planter) { SHOW.planter = true; if (GUS.pos().z < .3) await withTimeout(doAction(GUS, 'visit_planter'), 15000); }
  const listener = p ? other(p) : GUS;
  if (p) {
    p.emotion = L.e || emoFor(L.say);
    const atWork = typeof REC !== 'undefined' && (REC.atWork.has(p) || REC.hands.some(h => h.p === p) || (p.reach && p.reach.on) || (p.reach2 && p.reach2.on));   // hands busy with a prop: keep facing the work
    if (!atWork && !p.move && p.posture === 'stand' && !L.a && p.root.position.z < .3 && !(typeof TREE !== 'undefined' && TREE.busy)) {      // (not while they're busy with the tree: they stay facing their work)
      const tgt = roomOf(listener.pos().x, listener.pos().y) === roomOf(p.pos().x, p.pos().y) && listener !== p ? listener.pos() : V(...(ANCH[roomOf(p.pos().x, p.pos().y)] || ANCH.living)[0]);
      const A = V(...(ANCH[roomOf(p.pos().x, p.pos().y)] || ANCH.living)[0]), tx = tgt.x * .7 + A.x * .3, ty = tgt.y * .7 + A.y * .3;
      if (Math.hypot(tx - p.pos().x, ty - p.pos().y) > .2) p.faceToward(tx, ty);
    }
    const camLook = L.toViewer || L.g === 'turn_to_camera';
    p.look = camLook ? root.worldToLocal(camera.position.clone()) : (typeof REC !== 'undefined' && REC.atWork.has(p) && typeof recWorkFocus === 'function') ? recWorkFocus(p) : (roomOf(listener.pos().x, listener.pos().y) === roomOf(p.pos().x, p.pos().y) ? listener : null);
    if (p.planterLook && SHOW.planter && p === GUS) p.look = V(-.27, 3.5, 1.66);
    if (L.g && GEST[L.g] && !atWork) p.play(L.g);
  }
  if (SHOW.planter && p === GUS) GUS.look = V(-.27, famIdx >= 0 ? FAMILY[famIdx].y : 3.5, 1.68);
  if (listener && p) { listener.look = p; if (Math.random() < .3) setTimeout(() => listener.play(Math.random() < .5 ? 'nod' : 'thinking', 1), 600); }
  if (L.lookAt) { if (p) p.look = L.lookAt; if (listener) listener.look = L.lookAt; }      // both looking at the same thing (a page of a book)
  DIRECTOR.onLine(L, p, famIdx);
  const now = performance.now(), gap = (now - SHOW.lastLineEnd) / 1000;
  if (SHOW.mode === 'day' && gap > 0) { FLOW.maxGap = Math.max(FLOW.maxGap, gap); if (gap > 6) FLOW.gaps6++; }
  FLOW.lines++; FLOW.recent.push(Date.now()); FLOW.recent = FLOW.recent.filter(t => Date.now() - t < 5 * 60e3);
  if (L.joke && p) { p.look = listener && roomOf(listener.pos().x, listener.pos().y) === roomOf(p.pos().x, p.pos().y) ? listener : p.look; await sleep(120 + Math.random() * 120); }   // a tiny beat before the punchline
  caption(L); SHOW.inLine = true; SHOW.lastLine = L;
  rememberLine(L);
  LAUGH.duck();
  if (noiseLine(L.who, L.say)) await speakWithNoises(L.say, L.who, p, famIdx >= 0 ? famIdx : null); else await speak(L.say, L.who, p, famIdx >= 0 ? famIdx : null);
  SHOW.inLine = false; SHOW.lastLineEnd = performance.now();
  setTimeout(() => { if (!SHOW.inLine) $('#cap').classList.remove('on'); }, 900);
  // the studio audience: laugh after a punchline, then hold for it before the next line
  let hold = 0;
  if (SHOW.mode === 'day' && !L.toViewer && Math.random() < LAUGH.chance(L)) {
    await sleep(120 + Math.random() * 180);
    hold = LAUGH.play(L.joke && Math.random() < .12);
    if (hold && listener && p && Math.random() < .5) setTimeout(() => (Math.random() < .5 ? p : listener).play(Math.random() < .5 ? 'shrug' : 'nod', 1), 300);
  }
  if ((hold || L.joke) && p && listener && listener !== p && Math.random() < .35) doTake(listener, p);
  await sleep(hold ? hold * 330 : 50 + Math.random() * 120 + (L.joke ? 160 : 0));
}
// a reaction "take" after a funny line, in each character's own style
let lastTake = '';
function doTake(r, speaker) {
  const W = r === WEN, opts = W ? ['slow_burn', 'slow_burn', 'double_take', 'adjust_glasses', 'facepalm'] : ['double_take', 'clap', 'fidget', 'shrug'];
  let g = pickR(opts); if (g === lastTake) g = pickR(opts); lastTake = g;
  if ((g === 'adjust_glasses' || g === 'facepalm') && r.holding[1]) g = 'double_take';
  if (g === 'slow_burn') {                                       // the patient stare out at the viewer, then back
    setTimeout(() => { r.look = root.worldToLocal(camera.position.clone()); r.emotion = 'prim'; r.play('slow_burn'); }, 250);
    setTimeout(() => { r.look = speaker; }, 2300);
  } else setTimeout(() => r.play(g), 200);
}

// ============================================================================
// THE CONTINUOUS SHOW
// ============================================================================
SHOW.history = [];
let nextPlan = null;
// Wendell often puts his favourite jazz record on, softly, in the background
const JAZZ_XMAS = ["It is December. Time for A Teaspoon Christmas.", "The Teaspoon Trio's Christmas record, I think."];      // (only once Gus's present is opened)
const JAZZ_LINES = ["A little Teaspoon Trio, I think.", "Some Library Cats. Nice and quiet.", "A little bossa nova. Canal Skates, I think.", "The Maple Leaf Five. Something cheerful.", "Some quiet jazz. Just right for a sensible afternoon.", "Rainy Typewriter. My very favourite record.", "Ah. A bit of jazz makes everything tidier.", "Just something soft in the background.", "Every room needs a little jazz, Gus."];
async function maybeJazz() {
  const hf = ottawaNow().hf;
  if (SHOW.mode !== 'day' || MUSIC.playing || TVS.show !== 'off' || hf < 8 || hf >= 20.5) return;
  if (Date.now() - (SHOW.lastJazz || 0) < 6 * 60e3 || Math.random() > .55) return;
  SHOW.lastJazz = Date.now();
  const lines = [...JAZZ_LINES, ...(ottawaNow().month === 'December' && xmasAlbumOwned() ? JAZZ_XMAS : []), ...(ottawaNow().month === 'December' ? ['Some Evergreen and Earl Grey, I think. Just the thing for December.'] : [])];
  const said = MEM.said.Wendell || [], fresh = lines.filter(s => timesSaid(s, said) < 1);
  const say = Math.random() < .6 ? pickR(fresh.length ? fresh : lines) : null;
  try {
    if (say) await performLine({ who: 'Wendell', say, a: 'play_jazz', e: 'happy' });
    else await withTimeout(trackAct(doAction(WEN, 'play_jazz')), 300000);
    await settleActs();                    // the record is on and put right before anything else starts
  } catch (e) { diag('Jazz: ' + e.message); }
}
// ============================================================================
// THE RECAP SONG — a little rhyming song at the end of each storyline, then straight on with the day
// ============================================================================
const lastWord = l => (String(l).toLowerCase().replace(/[^a-z' ]/g, ' ').trim().split(/\s+/).pop() || '').replace(/'/g, '');
function rhymes(a, b) {
  a = lastWord(a); b = lastWord(b); if (!a || !b) return false; if (a === b) return true;
  const snd = w => w.replace(/(ue|ew|oo|ou)$/, 'U').replace(/^(do|to|two|who|you)$/, 'U').replace(/(ee|ea|ie)$/, 'E').replace(/^(me|be|he|she|we|the|see|three|tree|free)$/, 'E')
    .replace(/ead$/, 'ed').replace(/(ay|ey|eigh)$/, 'A').replace(/igh(t?)$/, 'I$1').replace(/ite$/, 'It').replace(/y$/, 'I');
  const tail = w => { w = snd(w); const m = w.match(/[aeiouyAEIOU]+[^aeiouyAEIOU]*e?$/); return m ? m[0] : w.slice(-2); };
  return tail(a) === tail(b) || a.slice(-3) === b.slice(-3) || (a.slice(-2) === b.slice(-2) && /[aeiouy]/.test(a.slice(-2)));
}
// (for a story with no written recap: no nouns plugged into the rhymes, only things true of any story they told)
const SONG_OPEN = [
  ['We told a story, "{T}", you see,', 'a story for you, and a story for me!'],
  ['We had a story, "{T}" by name,', 'and we told it together, and played it like a game!'],
  ['Then came a story, "{T}", hooray,', 'we told it together in our own little way!']
];
const SONG_FEEL = [
  ["We talked and we listened, we thought it all through,", "and now we feel happy, and I hope you do too!"],
  ["We giggled a little, we wondered a lot,", "and we worked it out with the friends that we've got!"]
];
const SONG_LEARN = [["What did we learn? Let's sing it with glee:", "{L}, for you and for me!"], ["And here is the thing that we learned today:", "{L}, hip hip hooray!"]];
const SONG_CLOSE = ["So on we go, to see what's next!", "And now, let's see what happens next!", "The day's not done, so on we go. This is the Gus and Wendell show!"];
function templateSong(st) {
  const E = ELEMENTS[st.element] || st.element || 'flat', P = ITEMS[st.prop] ? ITEMS[st.prop].label : (st.prop || 'the toast');
  const Lw = String(st.lesson || 'helping each other'); const L = Lw[0].toUpperCase() + Lw.slice(1);
  const T = String(st.title || 'A Little Story').replace(/"/g, ''), f = x => x.replace(/\{T\}/g, T).replace(/\{E\}/g, E).replace(/\{P\}/g, P).replace(/\{L\}/g, L);
  const [o1, o2] = pickR(SONG_OPEN), [f1, f2] = pickR(SONG_FEEL), [l1, l2] = pickR(SONG_LEARN);
  const first = Math.random() < .5 ? 'Gus' : 'Wendell', second = first === 'Gus' ? 'Wendell' : 'Gus';
  return [{ who: first, say: f(o1) }, { who: second, say: f(o2) }, { who: second, say: f(f1) }, { who: first, say: f(f2) }, { who: 'Both', say: f(l1) }, { who: 'Both', say: f(l2) }, (c => ({ who: /Gus and Wendell show/.test(c) ? 'Gus' : 'Both', say: c }))(pickR(SONG_CLOSE))];
}
function checkSong(lines, max = 8) {
  const ok = lines.filter(l => l.say && l.say.split(/\s+/).length <= 13 && !BANNED.test(l.say) && !NEVER_SAY.test(l.say) && !/\bthe end\b|goodbye|bye[- ]bye|see you next time/i.test(l.say));
  if (ok.length < 4) return null;
  let pairs = 0; for (let i = 0; i + 1 < ok.length; i += 2) if (rhymes(ok[i].say, ok[i + 1].say)) pairs++;
  return pairs >= Math.min(2, Math.floor(ok.length / 2)) ? ok.slice(0, max) : null;
}
function parseSong(text) {
  return String(text).split(/\n+/).map(r => {
    const m = /^\s*\**\s*(W|G|B|Wendell|Gus|Both)\s*\**\s*[:\-–]\s*(.+)$/i.exec(r.replace(/^[\s\-*\d.)]+/, '')); if (!m) return null;
    const k = m[1][0].toUpperCase(); return { who: k === 'W' ? 'Wendell' : k === 'G' ? 'Gus' : 'Both', say: m[2].replace(/\([^)]*\)|\[[^\]]*\]|[*#@]\S*/g, '').replace(/^["“'\s]+|["”\s]+$/g, '').trim() };
  }).filter(l => l && l.say.length > 2);
}
async function writeSong(st) {
  const ask = `Write the little rhyming song Wendell and Gus sing together to wrap up this storyline of their gentle puppet show for children aged 4 to 9.
STORYLINE: "${st.title}": ${st.premise}. They used the ${ELEMENTS[st.element] || st.element} and ${ITEMS[st.prop] ? ITEMS[st.prop].label : st.prop}. Lesson: ${st.lesson}.
WHAT HAPPENED (last lines): ${SHOW.history.slice(-8).join(' / ')}
Write 6 or 7 lines in rhyming couplets (lines 1-2 rhyme, 3-4 rhyme, 5-6 rhyme):
lines 1-2 recap what they did today in this storyline; lines 3-4 how they feel about it now; lines 5-6 what they learned, said simply and warmly; an optional line 7 that bounces on into the rest of their day.
5 to 10 short words per line, simple words, a bouncy beat. Completely original words (never an existing song). Only about this storyline. No "the end", no goodbyes, no mention of a show, episode or audience.
FORMAT: one line per row: W: (Wendell sings), G: (Gus sings) or B: (both sing together). Nothing else.`;
  try {
    if (aiReady()) {
      const t = await ai(MIND.writers, [{ role: 'system', content: `${SHEET.Wendell}\n${SHEET.Gus}\nYou write short, original, rhyming songs for little kids.` }, { role: 'user', content: ask }], 260, .9);
      const song = t && checkSong(parseSong(t)); if (song) { diag(`Recap song written (${song.length} lines)`); return song; }
      diag('Recap song from the writers did not rhyme or fit, so they sang a stock one');
    } else if (localReady('Gus')) {
      const t = await localChat('Gus', [{ role: 'system', content: 'You write tiny, original, rhyming songs for little kids. Lines start with W: or G: or B:.' }, { role: 'user', content: `A 6-line rhyming song (rhyming pairs) about: ${st.premise}. Recap, then feelings, then the lesson: ${st.lesson}. Start with G:` }], 150, .9);
      const song = t && checkSong(parseSong(t)); if (song) { diag('Recap song written on the device'); return song; }
    }
  } catch (e) { diag('Recap song: ' + e.message); }
  return templateSong(st);
}
// the little things that make a song look alive: never stiff, never staring
function songLife(cam) {
  const S = { who: null, on: true, next: { Wendell: 0, Gus: 0 } }; MIC.leanS = -.3; let lean = -.3;
  for (const p of [WEN, GUS]) p.relax = 0;
  const spot = () => V(.8 + Math.random() * 3.2, .4 + Math.random() * 3.2, .8 + Math.random() * .7);     // somewhere round the living room
  const iv = setInterval(() => {
    if (!S.on) return; const now = performance.now();
    for (const p of [WEN, GUS]) p.relax = Math.min(1, (p.relax || 0) + .02);
    // the mic leans a little toward the singer (Gus moves it, so his arm moves)
    const want = S.who === 'Wendell' ? -1 : -.3;     // toward Wendell when he sings; back to the middle for Gus (never up against Gus's own face) lean += (want - lean) * .06; MIC.leanS = lean;
    { const R = [GUS.reach, GUS.reach2].find(r => r && r.on && GUS.holding[r.side] === 'pocket_mic'); if (R) R.lean = .25 + .3 * Math.max(0, -(lean + .3)) / .7; }   // he leans over to Wendell, and sits back up for the middle
    for (const p of [WEN, GUS]) {
      if (now < S.next[p.name]) continue;
      const other = p === WEN ? GUS : WEN, singing = S.who === p.name || S.who === 'Both', otherSings = S.who === other.name, r = Math.random();
      let look, hold;
      if (otherSings) { look = r < .45 ? other : r < .8 ? cam.clone() : spot(); hold = 1400 + Math.random() * 2200; }
      else if (singing) { look = r < .7 ? cam.clone() : r < .85 ? other : spot(); hold = 1800 + Math.random() * 2500; }
      else { look = r < .5 ? cam.clone() : r < .75 ? other : spot(); hold = 1500 + Math.random() * 2500; }
      p.look = look; S.next[p.name] = now + hold;
      if (Math.random() < .45) { p.blink = .15; p.blinkT = 2.5 + Math.random() * 3; }     // eyes often blink as they move
    }
  }, 50);
  return { singer(w) { S.who = w; S.next.Wendell = Math.min(S.next.Wendell, performance.now() + 300); S.next.Gus = Math.min(S.next.Gus, performance.now() + 500); },
    stop() { S.on = false; clearInterval(iv); MIC.leanS = null; for (const p of [WEN, GUS]) { p.relax = 0; p.look = cam.clone(); } } };
}
async function singSong(song) {
  // the song is always sung seated on the couch, side by side and facing forward: Wendell on the left, Gus on the right
  if (!(WEN.posture === 'sit' && GUS.posture === 'sit' && WEN.pos().y < GUS.pos().y && Math.abs(WEN.pos().x - 1.62) < .15 && Math.abs(GUS.pos().x - 1.62) < .15)) await emptyHandsToCouch().catch(() => {});
  if (WEN.posture !== 'sit' || GUS.posture !== 'sit') { couchStand(); WEN.sit(1.62, 1.6, Math.PI / 2, .55); GUS.sit(1.62, 2.4, Math.PI / 2, .55); }
  SHOW.singing = true; try { return await singSongInner(...arguments); } finally { SHOW.singing = false; }
}
async function singSongInner(song) {
  if (!song || !song.length || SHOW.mode !== 'day') return;
  if (MUSIC.playing && MUSIC.playing.kind === 'jazz') stopMusic();
  if (SHOW.planter) await leavePlanter();
  // close together for the song (one microphone between them)
  if (WEN.posture === 'stand' && GUS.posture === 'stand' && !WEN.move && !GUS.move) { const w = WEN.pos(), g = GUS.pos(), d = Math.hypot(g.x - w.x, g.y - w.y);
    // side by side as seen from the room's camera (never one behind the other), on Gus's side of his brother
    const A0 = V(...(ANCH[roomOf(w.x, w.y)] || ANCH.living)[0]), fx = A0.x - w.x, fy = A0.y - w.y, fl = Math.hypot(fx, fy) || 1, sx = -fy / fl, sy = fx / fl, sd = ((g.x - w.x) * sx + (g.y - w.y) * sy) >= 0 ? 1 : -1;
    const want = [w.x + sx * sd * .62, w.y + sy * sd * .62];
    if (Math.hypot(g.x - want[0], g.y - want[1]) > .2) { try { await Promise.race([GUS.walkPath([want]), sleep(6000)]); } catch {} } }
  // they sing out to the viewer: a front-on two-shot from the room's main camera, both turned toward it
  const hw = WEN.headWorld(), hg = GUS.headWorld(), mid = hw.clone().add(hg).multiplyScalar(.5), room = roomOf(mid.x, mid.y);
  const onCouch = WEN.posture === 'sit' && GUS.posture === 'sit' && Math.abs(mid.x - 1.62) < .6 && Math.abs(mid.y - 2.0) < .8;
  const A = V(...(ANCH[room] || ANCH.living)[0]), kz = clamp(1 - (1.9 + hw.distanceTo(hg)) / A.distanceTo(mid), 0, .55);
  const cam = onCouch ? V(4.12, 2.0, 1.5) : A.clone().lerp(mid, kz);        // on the couch: straight on from the front, both of them in the shot
  for (const p of [WEN, GUS]) { p.emotion = 'happy'; p.look = cam.clone(); if (p.posture === 'stand' && !p.move) p.faceToward(cam.x, cam.y); }
  if (store.get('cam', 'director') === 'director') { DIRECTOR.set(cam, mid.clone().add(V(0, 0, -.15)), false); SHOW.songCam = true; }
  // every line made into singing up front, word by word, on its own little tune (sing.js)
  { const solo = soloWho(song.map(L => L.who)); song = song.map((L, i) => ({ ...L, who: solo[i] })); }     // one singer at a time
  // the singing: the voices loaded first (if Kokoro is still getting ready, it is given time), then every line made into
  // singing; a line that fails is tried once more. The microphone's light only comes on when every line is ready
  const E8 = 60 / 96 / 2, sung = song.map(() => undefined);
  const make = async (L, k) => {
    const t0 = performance.now(); while (!KOKO.use() && ['kokoro', 'local'].includes(KOKO.engine()) && performance.now() - t0 < 180000) await sleep(500);
    for (let tries = 0; tries < 2; tries++) {
      try { const r = await renderSung(L.who === 'Wendell' ? 'Wendell' : 'Gus', L.say, lineSlots(L.say, k), E8); if (r) return r; } catch (e) { diag('Singing: ' + e.message); }
      if (!KOKO.use()) break;
    }
    return null;
  };
  const sungP = song.map((L, k) => make(L, k).then(r => { sung[k] = r; return r; }));
  const singState = () => sung.some(x => x === undefined) ? 'pending' : sung.every(Boolean) ? 'ready' : 'failed';
  const lk = SHOW.camLock; if (store.get('cam', 'director') === 'director') SHOW.camLock = true;
  if (store.get('cam', 'director') === 'director' && onCouch) DIRECTOR.set(cam, mid.clone().add(V(0, 0, -.22)), false);
  const micSays = await micInHand(singState, cam); SHOW.camLock = lk;      // Gus's pocket autotune microphone, while every line is made
  if (micSays === 'spoken') { micPocket(); for (const p of [WEN, GUS]) p.look = cam.clone(); return spokenWord(song, cam, mid); }
  for (const p of [WEN, GUS]) { p.look = cam.clone(); if (p.posture === 'stand' && !p.move) p.faceToward(cam.x, cam.y); }      // back to the front-on two-shot
  if (store.get('cam', 'director') === 'director') { DIRECTOR.set(cam, mid.clone().add(V(0, 0, -.15)), false); SHOW.songCam = true; }
  // while they sing: relaxed, the mic drifting toward the singer, eyes going to the viewer, to each other, round the room
  const life = songLife(cam);
  try {
  songBacking(true); await sleep(2500);                          // a short intro on the strum
  let k = 0;
  for (const L of song) {
    if (SHOW.mode !== 'day') break;
    const both = L.who === 'Both', p = L.who === 'Wendell' ? WEN : L.who === 'Gus' ? GUS : GUS; life.singer(both ? 'Both' : L.who);
    const c = $('#cap'); if (store.get('caps', 'on') === 'on') { const col = both ? '#F6E9A8' : { Wendell: '#E8B8DD', Gus: '#A9DAF7' }[L.who]; c.innerHTML = `<b style="color:${col}">♪ ${both ? 'Wendell & Gus' : L.who}</b>${L.say.replace(/</g, '&lt;')} ♪`; c.classList.add('on'); }
    for (const q of [WEN, GUS]) if (both || q === p) q.play(k % 2 ? 'nod' : (q === GUS ? 'clap' : 'conduct'), 1.4);
    let mirror = null; if (both) { WEN.speaking = true; mirror = setInterval(() => { WEN.jawOpen = GUS.jawOpen; }, 30); }
    rememberLine({ who: both ? 'Gus' : L.who, say: L.say });
    const sg = sung[k] || await Promise.race([sungP[k], sleep(8000).then(() => null)]);
    if (sg) {     // start on the next pair of bars of the backing band, so the tune lines up with the chords
      const B = SONGBAND.bar * 1000, n = Math.ceil((performance.now() + 60 - SONGBAND.t0) / B), start = SONGBAND.t0 + (n + (n % 2)) * B;
      await singAlong(sg, both ? 'Gus' : L.who, p, start);
    } else await speak(L.say, both ? 'Gus' : L.who, p, null, { pitchMul: (k % 2 ? 1.08 : 1.16) * (both ? 1 : 1), rateMul: .86, keepMusic: true, sing: singTuneFor(L.say, k), singStretch: 1.3 });
    if (mirror) { clearInterval(mirror); WEN.speaking = false; WEN.jawOpen = 0; }
    k++; await sleep(260);
  }
    life.singer(null);
  } finally { life.stop(); micPocket(); }
  await sleep(900); songBacking(false);
  for (const q of [WEN, GUS]) q.play('cheer', 1.6);
  setTimeout(() => $('#cap').classList.remove('on'), 800);
  await sleep(1400);
}
// the spoken-word version: the same lyrics, said cool and slow over finger snaps and a walking bass
async function spokenWord(song, cam, mid) {
  if (store.get('cam', 'director') === 'director') { DIRECTOR.set(cam, mid.clone().add(V(0, 0, -.15)), false); SHOW.songCam = true; }
  beatnikBacking(true); await sleep(2800);
  try {
    let k = 0;
    for (const L of song) {
      if (SHOW.mode !== 'day') break;
      const both = L.who === 'Both', p = L.who === 'Wendell' ? WEN : GUS;
      const c = $('#cap'); if (store.get('caps', 'on') === 'on') { const col = both ? '#F6E9A8' : { Wendell: '#E8B8DD', Gus: '#A9DAF7' }[L.who]; c.innerHTML = `<b style="color:${col}">${both ? 'Wendell & Gus' : L.who}</b>${L.say.replace(/</g, '&lt;')}`; c.classList.add('on'); }
      for (const q of [WEN, GUS]) if (both || q === p) q.play('nod', 1.2);
      let mirror = null; if (both) { WEN.speaking = true; mirror = setInterval(() => { WEN.jawOpen = GUS.jawOpen; }, 30); }
      rememberLine({ who: both ? 'Gus' : L.who, say: L.say });
      await speak(L.say.replace(/-/g, ''), both ? 'Gus' : L.who, p, null, { rateMul: .84, keepMusic: true });
      if (mirror) { clearInterval(mirror); WEN.speaking = false; WEN.jawOpen = 0; }
      k++; await sleep(k % 2 ? 700 : 1100);
    }
  } finally { await sleep(1200); beatnikBacking(false); }
  for (const q of [WEN, GUS]) q.play('clap', 1.4);
  await performLine({ who: 'Wendell', say: pickR(['Groovy.', 'Far out, little brother.', 'Dig it.']), e: 'happy' });
  setTimeout(() => $('#cap').classList.remove('on'), 800);
  await sleep(900);
}
// a kind way to set a story aside when the writers go quiet mid-story, then do something real together
const STORY_BRIDGES = [
  [{ who: 'Wendell', say: 'You know, I think this one can wait until later.', e: 'thinking' }, { who: 'Gus', say: 'Okay! Can we do something fun instead?', e: 'excited' }],
  [{ who: 'Gus', say: 'Wendell, my brain has gone all quiet.', e: 'thinking' }, { who: 'Wendell', say: 'Mine too. Let us do something with our hands for a while.', e: 'happy' }],
  [{ who: 'Wendell', say: 'Shall we finish this another day? I fancy doing something together.', e: 'happy' }, { who: 'Gus', say: 'Yes! I know just the thing.', e: 'excited' }]
];
async function runStoryline(st) {
  await settleActs();
  try { stopAllDancing(); } catch {}      // (nobody still dancing from the skit before)
  SHOW.story = st; st.usedElement = false; st.usedProp = false;
  if (!PREVIEW) MEM.log.push({ t: Date.now(), title: st.title, premise: st.premise, lesson: st.lesson, element: st.element, prop: st.prop, script: st.script || null, score: 0, src: st.src });
  if (MEM.log.length > 200) MEM.log.splice(0, MEM.log.length - 200); saveMem();
  diag(`Storyline: "${st.title}" (${st.src}; ${st.lesson})`);
  await tidyHandsFor(st);                           // nothing in their hands that this skit won't use
  if (st.run) { await st.run(st); return; }        // a skit with its own staging (the record and the biscuit)
  if (!SHOW.noWarmup) { await maybeJazz(); await maybeWater(); }
  let next = writeBeat(st, 0, SHOW.history.slice());
  let extras = 0;
  for (let b = 0; b < st.beats.length; b++) {
    if (SHOW.mode !== 'day') break;
    // (no growing an episode toward a set length any more: timings come later)
    if (false) {
      const xb = { ...EXTRA_BEATS[(extras + (st.title || '').length) % EXTRA_BEATS.length], improv: true }; xb.lead = xb.lead || (extras % 2 ? 'Wendell' : 'Gus');
      st.beats.splice(b, 0, xb); if (st.roles) st.roles.splice(b, 0, 'extra'); extras++;
      next = writeBeat(st, b, SHOW.history.slice()).catch(() => null);
    }
    let lines = await waitWithBusiness(next.catch ? next.catch(() => null) : next, aiReady() ? 25000 : 80000);
    // a side beat with no writer is left out (stock lines there only confused the story); a plot beat falls back
    if ((!lines || !lines.length) && st.beats[b] && st.beats[b].improv) { diag(`Beat ${b + 1} skipped: no writer to make it fit`); continue; }
    if ((!lines || !lines.length) && st.src !== 'script' && aiReady()) { diag(`Beat ${b + 1}: the writer missed it; asking once more`); lines = await waitWithBusiness(writeBeat(st, b, SHOW.history.slice()).catch(() => null), 25000); }
    if (!lines || !lines.length) {
      // never patch a written-by-AI story with stock lines: they don't fit, and the story stops making sense.
      // Instead the story is set aside kindly, and they do something real together (art, chess or ukuleles)
      diag(`Beat ${b + 1}: no writer, so this story is set aside and they do an activity instead`);
      st.cut = true;
      const bridge = pickR(STORY_BRIDGES); for (const L of bridge) { const g = guardLine({ ...L, scripted: true }, st); if (g) await performLine(g); }
      break;
    }
    const prevForNext = SHOW.history.concat(lines.map(l => `${l.who}: ${l.say}`));
    if (b + 1 < st.beats.length) next = writeBeat(st, b + 1, prevForNext).catch(() => null);
    if (b === st.beats.length - 1 && !st.songP && st.withSong && !st.song) st.songP = writeSong(st).catch(() => templateSong(st));
    KOKO.prefetch(lines);                     // Kokoro makes the beat's lines ahead, so there is no pause between them
    for (const raw of lines) {
      await handleChat();
      if (REF.fridgeTarget === 1 && REF.fridgeAt && performance.now() - REF.fridgeAt > 14000 && SHOW.mode === 'day') await fridgeReminder();
      if (SHOW.mode !== 'day') break;
      const L = guardLine(raw, st);
      if (!L) continue;
      await performLine(L);
    }
    if (SHOW.planter && !(st.beats[b + 1] && st.beats[b + 1].planter)) await leavePlanter();
  }
  // every storyline must use its interactive thing and its prop
  if (SHOW.mode === 'day' && st.src !== 'script' && !st.cut) {
    const p = Math.random() < .5 ? WEN : GUS;
    if (!st.usedElement) { const a = { art: 'magic_frame', fridge: 'open_fridge', toaster: 'make_toast', tv: 'tv_news', records: 'play_classical', tub: 'bath_bubbles', fish: 'feed_fish', planter: 'visit_planter', alarm: 'go_nightstand', laptop: 'use_laptop' }[st.element]; if (a) await withTimeout(doAction(p, a), 20000); }
    if (!st.usedProp && ITEMS[st.prop] && !ITEMS[st.prop].gone) await withTimeout(doAction(p, 'take_' + st.prop), 20000);
    if (SHOW.planter) await leavePlanter();
  }
  if (REF.fridgeTarget) REF.fridgeTarget = 0; SHOW.sceneCam = null; try { refCleanup(); } catch {}
  if (SHOW.mode === 'day' && !st.cut && KDIRTY.size) { try { await withTimeout(washUp(), 600000); } catch (e) { diag('Washing-up: ' + e.message); } }     // used dishes: washed, dried and put away, unhurried
  if (SHOW.mode === 'day' && !st.cut && st.withSong && store.get('song', 'on') === 'on') {   // (stories and skits never end in a song of their own: only a whole episode does)
     try { const song = st.song ? st.song : await waitWithBusiness(st.songP || writeSong(st), 20000); await singSong(song || templateSong(st)); } catch (e) { diag('Song skipped: ' + e.message); songBacking(false); } }
  if (st.planterUsed || st.element === 'planter') MEM.journal.push({ t: Date.now(), note: `Big Gus visited about "${st.title}".` });
  saveMem();
}
// is Sprocket with Gus right now: in his hand, or close by in the same room?
function sprocketNear(p) {
  const it = ITEMS.sprocket; if (!it || it.gone) return false; if (it.holder === p) return true;
  const w = it.obj.getWorldPosition(new THREE.Vector3()), q = root.worldToLocal(w), g = p.pos();
  return roomOf(q.x, q.y) === roomOf(g.x, g.y) && Math.hypot(q.x - g.x, q.y - g.y) < 2.2;
}
const SPROCKET_SAYS = /\bSprocket(?:'s)?\s+(?:says|said|thinks|agrees|wants|likes|loves|votes|beeps|beeped|squeaks|squeaked|is (?:beeping|squeaking|saying)|told|vote|idea)\b/i;
// a wound-up Sprocket buzzes in Gus's hand for a moment: small quick jiggles, then still again
function sprocketWiggle(p, secs) { const it = ITEMS.sprocket; if (it && it.holder === p) it.wiggle = { t0: performance.now(), secs }; }
async function leavePlanter() { SHOW.planter = false; if (GUS.root.position.z > .3) await stepLadder(GUS, false); else GUS.root.position.z = 0; await GUS.walkPath([NODES.window]); GUS.look = WEN; }
// the window stepladder: from the floor in front of it, up one step and then the top, facing the window (and back down the same way)
// ONE STEP UP OR DOWN, one leg at a time: the leading leg lifts and goes onto the step, the body rises over it as that leg
// straightens, and the other leg comes up after it. Going down, the leading leg reaches down while the standing knee
// bends, then takes the weight, and the other leg follows. to: [x, y, z] where the feet end up.
async function climbStep(p, to, up = true, lead = 1, speed = 1) {
  const R = p.root.position, from = R.clone(), T = V(...to), held = p.scriptedHold; p.scriptedHold = true;
  const pose = (a, b) => { p.legPose = { [lead]: a, [-lead]: b }; };
  if (up) {
    const mid = from.clone().lerp(T, .3); mid.z = from.z;
    pose([-1.15, 1.55], [0, 0]); await sbTw(340 / speed, e => R.copy(from.clone().lerp(mid, e)));
    pose([-.05, .05], [-.95, 1.5]); await sbTw(460 / speed, e => R.copy(mid.clone().lerp(T, e)));
    pose([0, 0], [-.3, .5]); await sleep(160 / speed);
  } else {
    const mid = from.clone().lerp(T, .45); mid.z = from.z - Math.min(.08, (from.z - T.z) * .3);
    pose([-.55, .25], [-.55, 1.05]); await sbTw(360 / speed, e => R.copy(from.clone().lerp(mid, e)));
    pose([-.05, .05], [-.9, 1.45]); await sbTw(420 / speed, e => R.copy(mid.clone().lerp(T, e)));
    pose([0, 0], [-.3, .5]); await sleep(160 / speed);
  }
  p.legPose = null; await sleep(120 / speed); p.scriptedHold = held;
}
// up the stepladder under the window (two steps) to see the Thimblewhistles, and back down: one foot at a time
async function stepLadder(p, up = true) {
  p.heading = p.headingTarget = -Math.PI / 2;
  if (up) { await p.walkPath([NODES.window]); p.heading = p.headingTarget = -Math.PI / 2; p.root.position.y = 3.5;
    await climbStep(p, [.62, 3.5, .47], true, 1); await sleep(150); await climbStep(p, [.34, 3.5, .98], true, -1); p.scriptedHold = false; }
  else { await climbStep(p, [.62, 3.5, .47], false, 1); await sleep(120); await climbStep(p, [.92, 3.5, 0], false, -1); p.scriptedHold = false; }
}
// premade replies to the chat box, picked by what kind of message it is (never the same reply twice in a row)
const CHAT_REPLIES = {
  hello: { Wendell: ['Oh! Hello, {v}. How lovely of you to stop by.', 'Good day to you, {v}. Do make yourself comfortable.', 'Ah, {v}! A visitor. I shall put the kettle on.', 'Hello, {v}. You have caught us at a splendid moment.'],
           Gus: ['Hi, {v}! Want to hang out with us?', 'Hey, {v}! Hi hi hi!', '{v}! You came! This is the best day!', 'Hi, {v}! Wendell, look, it is {v}!'] },
  question: { Wendell: ['A very good question, {v}. I shall have to think about that over a cup of tea.', 'Let me consult my encyclopedia on that one, {v}. Later. Quietly.', 'Excellent question, {v}. The answer is probably in a book somewhere.'],
              Gus: ['Ooh, good question, {v}! I do not know. But I like it!', 'I think the answer is... yes? Or maybe banana.', 'Wendell knows everything. Wendell? {v} has a question!'] },
  kind: { Wendell: ['Why, thank you, {v}. That is very kind.', 'How thoughtful of you, {v}. You have made my afternoon.', 'Thank you, {v}. I am quite touched. Do not tell Gus.'],
          Gus: ['Thank you, {v}! You are super nice!', 'Aw, {v}! That made my buttons happy!', 'You are my favourite, {v}! Do not tell Wendell.'] },
  idea: { Wendell: ['What an interesting idea, {v}. I shall write it down in my notebook.', 'Hmm. That is a splendid idea, {v}. Perhaps another day.', 'Noted, {v}. Gus will certainly want to try that.'],
          Gus: ['That is so silly. I love it!', 'Ooh! Can we, Wendell? Can we, can we?', 'Best idea ever, {v}! Let us do it someday!'] },
  bye: { Wendell: ['Goodbye, {v}. Do come again.', 'Cheerio, {v}! Mind how you go.', 'Farewell, {v}. The door is always open. Well, the window.'],
         Gus: ['Bye, {v}! Come back soon!', 'Bye bye, {v}! See you later, alligator!', 'Aw, already? Bye, {v}!'] },
  any: { Wendell: ['Thank you for saying so, {v}.', 'Quite right, {v}. Quite right.', 'How interesting, {v}. Tell me more another time.', 'I see, {v}. Well, well.'],
         Gus: ['Cool, {v}!', 'Wow! Really, {v}?', 'Ha! {v}, you are funny!', 'I like talking to you, {v}!'] }
};
function chatReply(whoList, text) {
  const t = String(text || '').toLowerCase();
  const kind = /\b(bye|goodbye|good night|goodnight|see you|later)\b/.test(t) ? 'bye' : /\b(hi|hello|hey|howdy|bonjour|good morning|good afternoon)\b/.test(t) ? 'hello'
    : /\b(love|thank|thanks|great|awesome|cool|best|nice|cute)\b/.test(t) ? 'kind' : /\b(idea|what if|could you|can you|let's|lets|maybe|you should)\b/.test(t) ? 'idea' : /\?\s*$/.test(t) ? 'question' : 'any';
  return whoList.map(n => { const pool = CHAT_REPLIES[kind][n], last = CHAT.last && CHAT.last[n]; let say = pickR(pool.filter(x => x !== last).length ? pool.filter(x => x !== last) : pool);
    CHAT.last = CHAT.last || {}; CHAT.last[n] = say; say = say.replace(/\{v\}/g, vname()); return { who: n, say: say[0].toUpperCase() + say.slice(1) }; });
}
// the toaster: the lever pushed down (quatricise) and the toast popping up (jawbutch), both CC0, old synth sounds as fallback
const TOASTER_BUF = {};
function toasterClip(which) {
  const fall = () => which === 'pop' ? SFX.pop() : SFX.click();
  if (!AC) return fall();
  (TOASTER_BUF[which] = TOASTER_BUF[which] || fetch(`sounds/toaster-${which}.m4a`).then(r => r.arrayBuffer()).then(a => AC.decodeAudioData(a)).catch(() => null))
    .then(b => { if (!b) return fall(); const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = 1; s.connect(g); g.connect(sfxGain); s.start(); });
}
const toasterLever = () => toasterClip('lever');
// a hand onto a real thing in the room (side 1 = right hand, -1 = left), gripping when it gets there; handOff lets go
// ---- the toothpaste tube and its cap (the cap comes off before brushing and goes back on after) ----
const PASTE = { busy: false, capOff: false, users: 0 };
async function pasteTake(p) {
  const T = ITEMS.toothpaste; if (!T) return;
  await touchOn(p, -1, root.worldToLocal(T.obj.getWorldPosition(V())).add(V(0, 0, .07)), { ms: 600 }); touchOff(p, -1);
  p.take('toothpaste', -1); if (T.cap) T.cap.visible = !PASTE.capOff;
}
// the right hand twists the cap off (and sets it down on the ledge), or picks it up and screws it back on
async function pasteCap(p, on) {
  const T = ITEMS.toothpaste, cap = T && T.cap; if (!cap) { PASTE.capOff = !on; return; }
  const capW = () => root.worldToLocal(T.obj.localToWorld(V(0, 0, .006)));
  if (!on) {
    await touchOn(p, 1, capW(), { ms: 600, grip: .9, lean: .2 }); SFX.click && SFX.click(); for (let k = 0; k < 3; k++) { p.reach.target = RW(capW().add(V(0, 0, -.01 * k))); await sleep(160); }
    cap.visible = false; PASTE.capOff = true;
    if (REF.pasteCapSpot) { if (!PASTE.ledgeCap) { PASTE.ledgeCap = cap.clone(); root.add(PASTE.ledgeCap); }
      PASTE.ledgeCap.visible = false; p.reach.target = RW(REF.pasteCapSpot.clone().add(V(0, 0, .03))); await sleep(500);
      PASTE.ledgeCap.position.copy(REF.pasteCapSpot); PASTE.ledgeCap.visible = true; }
    touchOff(p, 1);
  } else {
    if (PASTE.ledgeCap) { await touchOn(p, 1, REF.pasteCapSpot.clone().add(V(0, 0, .01)), { ms: 600, grip: .9 }); PASTE.ledgeCap.visible = false; }
    await touchOn(p, 1, capW(), { ms: 550, grip: .9, lean: .2 }); for (let k = 0; k < 3; k++) { p.reach.target = RW(capW().add(V(0, 0, .01 * k))); await sleep(160); }
    cap.visible = true; PASTE.capOff = false; SFX.click && SFX.click(); touchOff(p, 1);
  }
}
// the doors' sounds follow the doors themselves, however they were opened or shut: the seal as a door starts to open,
// and the thump as it actually swings home (not when it's told to close: the door takes a moment to get there)
const FRSND = {};
function fridgeSounds(k, target, open) {
  const S = FRSND[k] = FRSND[k] || { t: 0, shut: true };
  if (target > .5 && S.t <= .5) { SFX.fridgeDoor(true, k === 'freezer'); S.shut = false; }
  if (target <= .5 && !S.shut && open < .1) { SFX.fridgeDoor(false, k === 'freezer'); S.shut = true; }
  S.t = target;
}
// opening or closing the fridge (lower door) or the foil cupboard: the left hand takes the handle and goes with the door as it swings
async function swingWithHand(p, ptFn, set, followMs) {
  await touchOn(p, -1, ptFn(), { ms: 550, grip: .85, lean: .35 }); set();
  const t0 = performance.now(); while (performance.now() - t0 < followMs) { if (p.reach2) p.reach2.target = RW(ptFn()); await sleep(30); }
  touchOff(p, -1);
}
async function fridgeDoor(p, open) {
  const piv = REF.fridgeDoors && REF.fridgeDoors[1]; if (!piv) { REF.fridgeTarget = open ? 1 : 0; return; }
  const z = p === GUS ? .62 : .8;
  // stand on the handle side, just clear of the door's swing, so the door opens past him rather than through him
  const spot = [3.6, 5.24]; if (Math.hypot(p.pos().x - spot[0], p.pos().y - spot[1]) > .08) await p.walkPath([spot]);
  p.faceToward(3.85, 5.95);
  await swingWithHand(p, () => root.worldToLocal(piv.localToWorld(V(-.7, -.07, z))), () => { REF.fridgeTarget = open ? 1 : 0; }, open ? 420 : 650);
  await sleep(open ? 250 : 150);
}
async function cupboardDoor(p, open) {
  const piv = KX.doorPiv; if (!piv || !KX.doorHandle) { KX.doorTarget = open ? 1 : 0; return; }
  await swingWithHand(p, () => root.worldToLocal(piv.localToWorld(KX.doorHandle.clone())), () => { KX.doorTarget = open ? 1 : 0; SFX.hinge('door'); }, open ? 500 : 600);
  await sleep(200);
}
// picking something up: the right hand goes to the thing itself, closes on it, and only then is it taken
// turn to face a spot (in the room) before reaching for it, and wait until the turn is done
async function faceFirst(p, x, y) {
  if (p.posture !== 'stand' || Math.hypot(x - p.pos().x, y - p.pos().y) < .08) return;
  p.faceToward(x, y); const t0 = performance.now();
  while (performance.now() - t0 < 900 && Math.abs(Math.atan2(Math.sin(p.heading - p.headingTarget), Math.cos(p.heading - p.headingTarget))) > .06) await sleep(50);
}
async function takeWithHand(p, key) {
  const it = ITEMS[key]; if (!it) return;
  if (it.obj.visible !== false && !it.holder) { const v = root.worldToLocal(it.obj.getWorldPosition(V())); await faceFirst(p, v.x, v.y); }
  if (it.obj.visible !== false) { const v = root.worldToLocal(it.obj.getWorldPosition(V())); const box = new THREE.Box3().setFromObject(it.obj), h = Math.min(.25, box.max.y - box.min.y);
    await touchOn(p, 1, v.add(V(0, 0, h * (GRIP_AT[key] != null ? GRIP_AT[key] : .5))), { ms: 650, grip: .8 }); touchOff(p, 1); }
  p.take(key, 1); SFX.click();
}
// putting something down: the hand carries it to the very spot and lets go there (place() does the letting go)
function homeLocal(key) { const it = ITEMS[key], hp = it.home.pos.clone(); if (it.home.parent) { it.home.parent.updateWorldMatrix(true, false); hp.applyMatrix4(it.home.parent.matrixWorld); } return root.worldToLocal(hp); }
async function putWithHand(p, key, pt, place) {
  const sd = p.holding[1] === key ? 1 : p.holding[-1] === key ? -1 : 0, here = p.pos();
  await faceFirst(p, pt.x, pt.y);
  if (!sd || Math.hypot(pt.x - here.x, pt.y - here.y) > .95) { p.play('reach'); await sleep(450); place(); return; }
  const box = new THREE.Box3().setFromObject(ITEMS[key].obj), h = Math.min(.25, box.max.y - box.min.y);
  await touchOn(p, sd, pt.clone().add(V(0, 0, h * (GRIP_AT[key] != null ? GRIP_AT[key] : .5) + .01)), { ms: 650, grip: .8 });
  place(); SFX.click(); await sleep(180); touchOff(p, sd); await sleep(200);
}
async function touchOn(p, side, pt, { grip = .7, ms = 600, lean = .3 } = {}) {
  const k = side === 1 ? 'reach' : 'reach2'; p[k] = { side, on: true, grip: 0, target: RW(pt.clone()), lean }; await sleep(ms); if (p[k]) p[k].grip = grip;
}
function touchOff(p, side) { const k = side === 1 ? 'reach' : 'reach2'; if (p[k]) { p[k].grip = 0; p[k].on = false; } }
async function handleChat() {
  if (!CHAT.q.length) return;
  const m = CHAT.q.shift(), whoList = m.to === 'both' ? ['Gus', 'Wendell'] : [m.to];
  if (/\b(story|idea|what if|could you|can you|let's|maybe)\b/i.test(m.text)) { MEM.suggestions.push(m.text.slice(0, 200)); saveMem(); }
  let lines = null;
  if (!aiReady() && localReady(whoList[0])) {
    try { lines = parseLines(await localChat(whoList[0], [{ role: 'system', content: `You voice puppets in a gentle kids' show. ${MINI.Wendell} ${MINI.Gus} Answer the viewer, ${vname()}, warmly and briefly. Write only lines like:\nW: words\nG: words` }, { role: 'user', content: `${vname()} says to ${m.to === 'both' ? 'both of you' : m.to}: "${m.text}"\nWrite 1 to 3 short lines, ${whoList.join(' first, then ')}.` }], 110, .8)); } catch {}
  }
  if (!lines && aiReady()) {
    try {
      const lead = whoList[0];
      const t = await ai(MIND[lead], [{ role: 'system', content: `You voice ${whoList.join(' and ')} in a gentle puppet show for kids, answering the viewer, ${vname()}, who just spoke to you from the other side of the TV. They are your friend.\n${SHEET.Wendell}\n${SHEET.Gus}\n${RULES}\n${FORMAT(false)}` },
        { role: 'user', content: `${stateLine()}\nCurrent storyline: ${SHOW.story ? SHOW.story.title : 'a quiet moment'}.\nRecent lines:\n${SHOW.history.slice(-5).join('\n')}\n${vname()} says to ${m.to === 'both' ? 'both of you' : m.to}: "${m.text}"\nWrite 1 to 4 lines answering ${vname()} warmly and in character (${whoList.join(' first, then ')}). If it is a suggestion, say you'll try it.` }], 200, .8);
      lines = parseLines(t);
    } catch {}
  }
  if (!lines || !lines.length) lines = chatReply(whoList, m.text);
  for (const raw of lines.slice(0, 4)) { const L = guardLine({ ...raw, toViewer: true, asked: /again|repeat/i.test(m.text) }, SHOW.story); if (L) { await performLine(L); addChat(L.who, L.say); } }
}
// ---- night ----
// ============================================================================
// FREE TIME — after every three storylines they get some time to themselves.
// Usually a real, complete game of chess (legal moves, check, castling, promotion),
// with chat across the board. Wendell plays white carefully; Gus plays black boldly.
// ============================================================================
const CH = {
  N: { n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], k: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] },
  VAL: { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 },
  NAME: { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' },
  start() {
    const B = Array.from({ length: 8 }, () => Array(8).fill(null)), back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let f = 0; f < 8; f++) { B[0][f] = { c: 'w', t: back[f] }; B[1][f] = { c: 'w', t: 'p' }; B[7][f] = { c: 'b', t: back[f] }; B[6][f] = { c: 'b', t: 'p' }; }
    return { B, turn: 'w', castle: { wK: 1, wQ: 1, bK: 1, bQ: 1 }, ep: null, ply: 0, quiet: 0 };
  },
  inB: (r, f) => r >= 0 && r < 8 && f >= 0 && f < 8,
  attacked(S, r, f, by) {
    const B = S.B, dir = by === 'w' ? 1 : -1;
    for (const df of [-1, 1]) { const rr = r - dir, ff = f + df; if (this.inB(rr, ff) && B[rr][ff] && B[rr][ff].c === by && B[rr][ff].t === 'p') return true; }
    for (const [a, b] of this.N.n) { const rr = r + a, ff = f + b; if (this.inB(rr, ff) && B[rr][ff] && B[rr][ff].c === by && B[rr][ff].t === 'n') return true; }
    for (const [a, b] of this.N.k) { const rr = r + a, ff = f + b; if (this.inB(rr, ff) && B[rr][ff] && B[rr][ff].c === by && B[rr][ff].t === 'k') return true; }
    for (const [a, b] of this.N.k) {
      let rr = r + a, ff = f + b;
      while (this.inB(rr, ff)) { const q = B[rr][ff]; if (q) { if (q.c === by && (q.t === 'q' || (a && b ? q.t === 'b' : q.t === 'r'))) return true; break; } rr += a; ff += b; }
    }
    return false;
  },
  king(S, c) { for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const q = S.B[r][f]; if (q && q.c === c && q.t === 'k') return [r, f]; } return null; },
  inCheck(S, c) { const k = this.king(S, c); return k ? this.attacked(S, k[0], k[1], c === 'w' ? 'b' : 'w') : false; },
  pseudo(S) {
    const out = [], B = S.B, c = S.turn, o = c === 'w' ? 'b' : 'w', dir = c === 'w' ? 1 : -1;
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const q = B[r][f]; if (!q || q.c !== c) continue;
      const add = (rr, ff, extra = {}) => out.push({ fr: r, ff: f, tr: rr, tf: ff, t: q.t, cap: B[rr][ff] ? B[rr][ff].t : extra.ep ? 'p' : null, ...extra });
      if (q.t === 'p') {
        const r1 = r + dir;
        if (this.inB(r1, f) && !B[r1][f]) { add(r1, f, r1 === 0 || r1 === 7 ? { promo: 'q' } : {}); const r2 = r + 2 * dir; if ((c === 'w' ? r === 1 : r === 6) && !B[r2][f]) add(r2, f, { dbl: true }); }
        for (const df of [-1, 1]) { const ff = f + df; if (!this.inB(r1, ff)) continue; if (B[r1][ff] && B[r1][ff].c === o) add(r1, ff, r1 === 0 || r1 === 7 ? { promo: 'q' } : {}); else if (S.ep && S.ep[0] === r1 && S.ep[1] === ff) add(r1, ff, { ep: true }); }
      } else if (q.t === 'n' || q.t === 'k') {
        for (const [a, b] of this.N[q.t]) { const rr = r + a, ff = f + b; if (this.inB(rr, ff) && (!B[rr][ff] || B[rr][ff].c === o)) add(rr, ff); }
        if (q.t === 'k') {
          const home = c === 'w' ? 0 : 7;
          if (r === home && f === 4 && !this.inCheck(S, c)) {
            if (S.castle[c + 'K'] && !B[home][5] && !B[home][6] && B[home][7] && B[home][7].t === 'r' && !this.attacked(S, home, 5, o)) add(home, 6, { castle: 'K' });
            if (S.castle[c + 'Q'] && !B[home][3] && !B[home][2] && !B[home][1] && B[home][0] && B[home][0].t === 'r' && !this.attacked(S, home, 3, o)) add(home, 2, { castle: 'Q' });
          }
        }
      } else {
        const dirs = q.t === 'b' ? this.N.k.slice(4) : q.t === 'r' ? this.N.k.slice(0, 4) : this.N.k;
        for (const [a, b] of dirs) { let rr = r + a, ff = f + b; while (this.inB(rr, ff)) { if (B[rr][ff]) { if (B[rr][ff].c === o) add(rr, ff); break; } add(rr, ff); rr += a; ff += b; } }
      }
    }
    return out;
  },
  apply(S, m) {
    const B = S.B.map(row => row.slice()), c = S.turn, q = B[m.fr][m.ff];
    B[m.tr][m.tf] = m.promo ? { c, t: m.promo } : q; B[m.fr][m.ff] = null;
    if (m.ep) B[m.fr][m.tf] = null;
    if (m.castle) { const home = m.fr; if (m.castle === 'K') { B[home][5] = B[home][7]; B[home][7] = null; } else { B[home][3] = B[home][0]; B[home][0] = null; } }
    const castle = { ...S.castle };
    if (q.t === 'k') { castle[c + 'K'] = 0; castle[c + 'Q'] = 0; }
    for (const [r, f, k] of [[0, 0, 'wQ'], [0, 7, 'wK'], [7, 0, 'bQ'], [7, 7, 'bK']]) if ((m.fr === r && m.ff === f) || (m.tr === r && m.tf === f)) castle[k] = 0;
    return { B, turn: c === 'w' ? 'b' : 'w', castle, ep: m.dbl ? [(m.fr + m.tr) / 2, m.ff] : null, ply: S.ply + 1, quiet: m.cap || q.t === 'p' ? 0 : S.quiet + 1 };
  },
  legal(S) { return this.pseudo(S).filter(m => !this.inCheck(this.apply(S, m), S.turn)); },
  evalFor(S, c) {
    let s = 0;
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const q = S.B[r][f]; if (!q) continue;
      let v = this.VAL[q.t]; const adv = q.c === 'w' ? r : 7 - r, centre = 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - f));
      if (q.t === 'p') v += adv * 8 + (f > 1 && f < 6 ? centre * 3 : 0);
      if (q.t === 'n' || q.t === 'b') v += centre * 10 - (adv === 0 ? 15 : 0);
      if (q.t === 'q') v += centre * 3;
      s += q.c === c ? v : -v;
    }
    return s;
  },
  // Wendell thinks two moves ahead; Gus grabs what looks exciting (with the odd blunder)
  choose(S, style) {
    const moves = this.legal(S), c = S.turn; if (!moves.length) return null;
    const score = m => {
      const S1 = this.apply(S, m); let v = this.evalFor(S1, c);
      if (style === 'careful') { const rep = this.legal(S1); if (!rep.length) return this.inCheck(S1, S1.turn) ? 1e5 : 0; let worst = 1e9; for (const r of rep) { const e = this.evalFor(this.apply(S1, r), c); if (e < worst) worst = e; } v = worst; }
      else { if (m.cap) v += 40; if (this.inCheck(S1, S1.turn)) v += 30; if (!this.legal(S1).length && this.inCheck(S1, S1.turn)) v += 1e5; }
      return v + Math.random() * (style === 'careful' ? 18 : 70);
    };
    let best = null, bs = -1e9; for (const m of moves) { const v = score(m); if (v > bs) { bs = v; best = m; } }
    return best;
  }
};
const FILES = 'abcdefgh';
const sqName = (r, f) => FILES[f] + (r + 1);
const CHESS_CHAT = {
  Wendell: ["Your move, Gus. Take your time.", "Hmm. A bold choice.", "I'm thinking. Quietly.", "Chess is like toast. Patience makes it better.", "Did you see that coming? I didn't.", "Every piece has a job, you know.",
    "This is a very sensible game so far.", "I like the clicky sound the pieces make.", "Gus, are you humming? It's helping, actually.", "People have played this game for over a thousand years.",
    "The knight is the only piece that can jump over the others.", "A good player looks at the whole board, not just one piece.", "I do enjoy a quiet game on a quiet afternoon.",
    "Mm. Interesting. Very interesting.", "Pawns may be small, but they are very brave.", "Tea would go nicely with this game.", "Look at all these little soldiers, standing so politely.",
    "If you're stuck, try to think what I want to do next.", "Win or lose, a game with a friend is a good game.", "The bishops always stay on their own colour. Loyal fellows.",
    "I promise I'm not trying to trick you. Well. Not very much.", "Sit up straight, Wendell. Good posture, good moves.", "Shall we keep score? No, let's just enjoy it."],
  Gus: ["Ooh, my horse is going on an adventure!", "Is the castle allowed to jump? No? Okay.", "I'm going to do a sneaky move. Don't look.", "Sprocket says go left. I'm going right.", "Your turn! Hurry! No, take your time!",
    "Chess is just very slow tag.", "I love this game. Even when I'm losing.", "Wendell, why does the bishop walk sideways?", "That's so silly. I love it!", "Is it my turn?", "Is it my turn yet? Is it now?",
    "My pawns are a marching band. Hup, two, three!", "The queen is the best. She goes everywhere!", "I'm doing my thinking face. See?", "Shh. My brain is busy.", "If I squint, the board looks like a waffle.",
    "Do the little kings ever get tired of standing?", "Wendell, do horses really move like that? Two and one sideways?", "I name this pawn... Gerald.", "I'm not nervous. Okay, a little nervous.",
    "Let me see, let me see, let me see...", "Nobody touch anything! I'm counting squares.", "Can the castle go on holiday? Just one square?", "Eeny, meeny, miny... that one!"]
};
// a capture: who took what. {mine} is the capturing piece, {theirs} the piece taken
const CAPTURE = {
  Gus: ["Ha! My {mine} takes your {theirs}!", "Gotcha, {theirs}!", "Boop! Your {theirs} goes off the board!", "Sorry, {theirs}! Off you hop!", "Yes! I got your {theirs}!", "Bye-bye, {theirs}! Thanks for playing!", "Ooh, I'll take that {theirs}, thank you very much!", "Whoosh! Your {theirs} is mine now!", "My {mine} sneaks up and... got it!",
    "I'm adding your {theirs} to my collection!"],
  Wendell: ["My {mine} takes your {theirs}. Sorry.", "I'll take that {theirs}, thank you.", "Pardon me. Your {theirs}, please.", "Ah. The {theirs} comes off the board.", "My {mine} captures your {theirs}.",
    "I'm afraid your {theirs} was left unguarded.", "One {theirs}, off the board it goes.", "Forgive me, Gus. That {theirs} was too tempting.", "And the {theirs} leaves the game.", "A quiet capture. Your {theirs}."]
};
// what the other one says after losing a piece (sometimes)
const LOST_PIECE = {
  Gus: ["Aww, not my {theirs}!", "Hey! I liked that {theirs}!", "Oh no! Goodbye, {theirs}. You were very brave.", "Wait, I wasn't ready!", "Just you wait. I'll get you back.", "My poor {theirs}!", "That's okay. I have more pieces. I think."],
  Wendell: ["Oh dear. I didn't see that.", "Well done, Gus. Well done indeed.", "Hmm. I should have guarded that.", "Ah. Fair enough.", "Goodness. You're getting good at this.", "A very clever move, Gus."]
};
// before a move: a little thinking out loud
const BEFORE_MOVE = {
  Gus: ["Is it my turn?", "My turn? My turn!", "Okay, okay, okay...", "Ooh, ooh, ooh!", "Here I go!", "Which one, which one...", "Ready, set..."],
  Wendell: ["Let me see...", "Now then.", "Hmm. Let me think.", "Patience, Wendell.", "One moment.", "Ah. Yes, I think so."]
};
// after an ordinary move
const AFTER_MOVE = {
  Gus: ["There! Your go!", "Ta-da!", "Your turn, Wendell!", "I think that's a good one.", "Did I do it right?", "Hee hee. Your go."],
  Wendell: ["Your move, Gus.", "There we are.", "Over to you.", "A small step.", "Your turn."]
};

const FREE = { since: 0 };
// a player gets up, steps to the table, leans in and moves the piece with their own hand, then sits back down
const CHESS_SPOT = { Wendell: { stand: [2.1, 2.0], seat: [1.62, 2.0, Math.PI / 2, .55], off: [2.07, 2.0] }, Gus: { stand: [3.0, 2.0], seat: [3.38, 2.0, -Math.PI / 2, .42], off: [3.2, 2.3] } };
async function chessStand(p) {
  const c = CHESS_SPOT[p.name]; p.standAt = c.off; p.stand(); p.look = V(2.55, 2.0, .46);
  await p.walkPath([c.stand]); p.faceToward(2.55, 2.0); await sleep(250);
}
async function chessSit(p) {
  const c = CHESS_SPOT[p.name];
  if (p.name === 'Gus') await p.walkPath([c.off]);
  p.faceToward(p.name === 'Gus' ? 2 : 3, 2.0); await sleep(300); p.sit(c.seat[0], c.seat[1], c.seat[2], c.seat[3], c.off); p.look = V(2.55, 2.0, .5);
}
async function handMove(p, mover, from, to, cam, quick = 1) {
  const side = p.holding[-1] ? 1 : -1;
  const top = new THREE.Box3().setFromObject(mover.g), hgt = Math.max(.03, top.max.y - top.min.y);   // root is Z-up; Box3 is in world (Y-up)
  const tgt = (x, y, z) => root.localToWorld(V(x, y, z + hgt * .82));
  // reach out over the piece
  p.reach = { side, on: true, grip: 0, target: tgt(...from).add(new THREE.Vector3(0, .06, 0)) };
  await sleep(500 * quick); p.reach.target = tgt(...from); await sleep(450 * quick);
  p.reach.grip = 1; await sleep(250 * quick);
  // carry it: lift, glide, set down, with the hand holding it the whole way
  const t0 = performance.now(), dur = (cam ? 1100 : 850) * (quick < 1 ? .8 : 1);
  await new Promise(res => { const step = () => {
    const k = Math.min(1, (performance.now() - t0) / dur), e = k * k * (3 - 2 * k), lift = Math.sin(k * Math.PI) * .06;
    const x = from[0] + (to[0] - from[0]) * e, y = from[1] + (to[1] - from[1]) * e, z = from[2] + lift;
    mover.g.position.set(x, y, z); p.reach.target = tgt(x, y, z);
    if (cam) DIRECTOR.goalLook.set(x, y, z + .03);
    k < 1 ? requestAnimationFrame(step) : res(); }; step(); });
  SFX.chessPiece(quick < 1 ? .8 : 1);
  await sleep(150 * quick); p.reach.grip = 0; await sleep(200 * quick);
  p.reach.target = tgt(...to).add(new THREE.Vector3(0, .07, 0)); await sleep(300 * quick);
  if (quick < 1) return;                                   // straight on to the next piece, hand still out
  p.reach.on = false; await sleep(450);
}
async function chessMoveAnim(m, S, side, close, who) {
  const P = CHESS3D.pieces, find = (r, f) => P.find(p => p.alive && p.r === r && p.f === f);
  const mover = find(m.fr, m.ff); if (!mover) return;
  // captured piece goes off to the side of the board
  const capR = m.ep ? m.fr : m.tr, cap = m.cap ? find(capR, m.tf) : null;
  if (cap) { cap.alive = false; const n = P.filter(p => !p.alive && p.col === cap.col).length - 1, side2 = cap.col === 'w' ? -1 : 1; const [x, y] = sqWorld(cap.col === 'w' ? 7 - (n % 8) : n % 8, 0); cap.g.position.set(x, 2.0 + side2 * (.24 + Math.floor(n / 8) * .035), CHESS3D.board.z - .016); }
  const [x0, y0, z0] = sqWorld(m.fr, m.ff), [x1, y1] = sqWorld(m.tr, m.tf);
  // a close-up of the board as the piece moves: low and near, from the front or a front corner, the camera following the piece
  const cam = close && store.get('cam', 'director') === 'director';
  if (cam) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, o = pickR([[0, -.42, .2], [-.3, -.34, .22], [.3, -.34, .22], [0, -.3, .34], [side === 'w' ? -.36 : .36, -.12, .24]]);
    DIRECTOR.set(V(mx + o[0], my + o[1], z0 + o[2]), V(x0, y0, z0 + .03), true); }
  if (who) { await handMove(who, mover, [x0, y0, z0], [x1, y1, z0], cam); }
  else {
  const t0 = performance.now(), dur = cam ? 950 : 650;
  await new Promise(res => { const step = () => { const k = Math.min(1, (performance.now() - t0) / dur), e = k * k * (3 - 2 * k); mover.g.position.set(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, z0 + Math.sin(k * Math.PI) * .05); if (cam) DIRECTOR.goalLook.set(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, z0 + .03); if (k < 1) requestAnimationFrame(step); else res(); }; step(); });
  }
  mover.r = m.tr; mover.f = m.tf; if (!who) SFX.chessPiece();
  if (m.castle) { const home = m.fr, rook = find(home, m.castle === 'K' ? 7 : 0); if (rook) { rook.f = m.castle === 'K' ? 5 : 3; const [rx, ry, rz] = sqWorld(home, rook.f); rook.g.position.set(rx, ry, rz); setTimeout(() => SFX.chessPiece(.9), 180); } }
  if (m.promo) { mover.g.visible = false; const q = chessPiecePart('q', mover.col === 'w' ? M.Ivory : M.Ebony).build('props', { loc: sqWorld(m.tr, m.tf) }); P.push({ g: q, col: mover.col, t: 'q', r: m.tr, f: m.tf, alive: true, promoted: true }); mover.alive = false; mover.g.position.z = -5; }
}
function resetChess() {
  CHESS3D.pieces = CHESS3D.pieces.filter(p => { if (p.promoted) { p.g.parent && p.g.parent.remove(p.g); return false; } return true; });
  for (const p of CHESS3D.pieces) { [p.r, p.f, p.t] = p.home; p.alive = true; p.g.visible = true; const [x, y, z] = sqWorld(p.r, p.f); p.g.position.set(x, y, z); }
}
// lots of ways to say "check", so nobody says the same thing twice in a row
const CHECK_GUS = ['Check! Your king has to run!', 'Check! Watch out, Mr. King!', 'Ooh, check! Your king is in trouble!', 'Check! Better move that king!', 'Check! Run, little king, run!',
  'Check! I see your king!', 'Ha! Check! Where will he go?', 'Check, Wendell! Your king needs a new spot!', 'Check! Knock knock, king!', 'Check! Your king had better scoot!'];
const CHECK_WEN = ['Check, Gus.', 'Check. Your king is under attack.', 'Check, I believe.', 'That is check. Your king must move.', 'Check. Mind your king, Gus.', 'Check. Have a good think.'];
const lastPick = {};
function pickFresh(list, key) { const recent = lastPick[key] || [], fresh = list.filter(s => !recent.includes(s)), s = pickR(fresh.length ? fresh : list); lastPick[key] = [s, ...recent].slice(0, Math.min(Math.ceil(list.length * .6), list.length - 1)); return s; }
function moveWords(m, S, who) {
  const S1 = CH.apply(S, m), chk = CH.inCheck(S1, S1.turn), mate = chk && !CH.legal(S1).length;
  if (mate) return who === 'Gus' ? 'Checkmate! I did it! Wait, really? Checkmate!' : 'And... I believe that is checkmate. Good game, Gus.';
  if (m.castle) return who === 'Gus' ? 'I\'m hiding my king in the castle! Castling!' : 'I shall castle. Safety first.';
  if (m.promo) return who === 'Gus' ? 'My little pawn made it all the way! It\'s a queen now!' : 'The pawn reaches the end, and becomes a queen.';
  if (m.cap) return pickFresh(CAPTURE[who], 'cap' + who).replace('{mine}', CH.NAME[m.t]).replace('{theirs}', CH.NAME[m.cap]);
  if (chk) return pickFresh(who === 'Gus' ? CHECK_GUS : CHECK_WEN, 'check' + who);
  return null;
}
async function chessChat(S, say = performLine) {
  if (aiReady() && Math.random() < .35) {
    try {
      const t = await ai(MIND.writers, [{ role: 'system', content: `${SHEET.Wendell}\n${SHEET.Gus}\n${RULES}\nThey are playing chess on the coffee table in their free time (Wendell has white, Gus black). Write 2 short lines of easy, friendly chat while they play: about the game, their day or something they wonder about. Format: W: ... / G: ... Nothing else.` }, { role: 'user', content: `Move ${Math.ceil(S.ply / 2)}. Earlier today: ${MEM.log.slice(-3).map(x => x.title).join('; ') || 'a quiet day'}.` }], 120, .9);
      const lines = parseLines(t).slice(0, 2).map(l => guardLine(l, null)).filter(Boolean); if (lines.length) { for (const L of lines) await say(L); return; }
    } catch {}
  }
  const who = Math.random() < .5 ? 'Wendell' : 'Gus', line = freshFrom(CHESS_CHAT[who], who); if (line) { const L = guardLine({ who, say: line }, null); if (L) await say(L); }
}
function freshFrom(list, who) { const said = MEM.said[who] || [], ok = list.filter(x => timesSaid(x, said) < 1); return pickR(ok.length ? ok : list); }
// put away whatever is in their hands, each thing back where it lives, before a game
// before a skit starts: anything held that the skit never mentions goes back to its proper place
async function tidyHandsFor(st) {
  const txt = JSON.stringify([st.prop, st.element, st.premise, st.title, (st.beats || []).map(b => b.lines || b.goal)]).toLowerCase();
  const unused = p => [1, -1].some(sd => { const k = p.holding[sd]; return k && !new RegExp('\\b' + k.toLowerCase().replace(/[^a-z0-9_]/g, '') + '\\b').test(txt); });
  await Promise.all([unused(WEN) ? putAwayHeld(WEN) : null, sleep(400).then(() => unused(GUS) ? putAwayHeld(GUS) : null)]);
}
async function putAwayHeld(p) {
  for (const sd of [1, -1]) {
    const key = p.holding[sd]; if (!key) continue; const it = ITEMS[key];
    const hp = new THREE.Vector3().copy(it.home.pos); if (it.home.parent) { it.home.parent.updateWorldMatrix(true, false); hp.applyMatrix4(it.home.parent.matrixWorld); } root.worldToLocal(hp);
    let best = null, bd = 1e9; for (const [k, n] of Object.entries(NODES)) { const d = Math.hypot(n[0] - hp.x, n[1] - hp.y); if (d < bd) { bd = d; best = k; } }
    await goTo(p, best);
    const here = p.pos(), dx = here.x - hp.x, dy = here.y - hp.y, dl = Math.hypot(dx, dy) || 1;
    if (dl > .5) await p.walkPath([[hp.x + dx / dl * .45, hp.y + dy / dl * .45]]);
    p.faceToward(hp.x, hp.y); await sleep(250); await putWithHand(p, key, hp, () => p.putBack(key)); await sleep(150);
  }
}
// Wendell sets up the board by hand: every piece that is not on its starting square gets picked up and put there
const CHESS_SIDE = { w: { path: [[2.1, 1.45], [2.1, 2.0]], at: [2.1, 2.0] }, b: { path: [[2.1, 1.45], [3.0, 1.45], [3.0, 2.0]], at: [3.0, 2.0] } };
async function setUpBoard() {
  const P = CHESS3D.pieces, B = CHESS3D.board, here = (x, y) => (x < B.x0 + 3.5 * B.sq ? 'w' : 'b');
  // a queen made from a promoted pawn goes back in the box; the pawn comes back out
  for (const q of P.filter(q => q.promoted)) { q.g.parent && q.g.parent.remove(q.g); }
  CHESS3D.pieces = P.filter(q => !q.promoted);
  const todo = CHESS3D.pieces.filter(q => { const [x, y] = sqWorld(...q.home.slice(0, 2)); return Math.hypot(q.g.position.x - x, q.g.position.y - y) > .004 || !q.g.visible; });
  if (!todo.length) { await performLine({ who: 'Wendell', say: pickR(['All the pieces are already in their right places. Splendid.', 'The board is all set. Every piece where it belongs.']), e: 'happy' }); return; }
  for (const q of todo) if (!q.g.visible) { const [x, y, z] = sqWorld(q.home[0] < 4 ? -1.3 : 8.3, 3.5); q.g.position.set(x, y, z); q.g.visible = true; }   // out of the box, beside the board
  await performLine({ who: 'Wendell', say: pickR(['First, the board. Every piece goes back to its starting square.', 'Let me set up the pieces. Everything in its right place.']), e: 'prim' });
  if (store.get('cam', 'director') === 'director') { SHOW.camLock = true; DIRECTOR.set(V(2.55, 1.0, 1.3), V(2.55, 2.0, .45), true); }
  let side = null, n = 0;
  for (const s of ['w', 'b']) {
    // each side of the board from its own side of the table, so he can reach
    const list = todo.filter(q => here(...sqWorld(...q.home.slice(0, 2))) === s); if (!list.length) continue;
    if (side !== s) { WEN.standAt = null; if (WEN.posture !== 'stand') WEN.stand(); await WEN.walkPath(CHESS_SIDE[s].path); WEN.faceToward(2.55, 2.0); await sleep(250); side = s; }
    list.sort((a, b) => a.home[1] - b.home[1] || a.home[0] - b.home[0]);
    for (const q of list) {
      const [x1, y1, z1] = sqWorld(q.home[0], q.home[1]), from = [q.g.position.x, q.g.position.y, q.g.position.z];
      WEN.look = V(from[0], from[1], .46);
      await handMove(WEN, q, from, [x1, y1, z1], false, .5);
      [q.r, q.f, q.t] = q.home; q.alive = true;
      if (++n === 4) performLine({ who: 'Gus', say: pickR(['Can I help?', 'You make it look so easy.', 'The knights go next to the castles, right?']), e: 'happy' });
      if (n === 8) performLine({ who: 'Wendell', say: pickR(['Queen on her own colour. White queen, white square.', 'Rooks in the corners, then knights, then bishops.', 'Pawns all in a row, like a little fence.']), e: 'thinking' });
    }
  }
  if (WEN.reach) WEN.reach.on = false; resetChess();   // snap every piece dead-centre
  await performLine({ who: 'Wendell', say: pickR(['There. Everything in its right place.', 'Ready. Every piece exactly where it should be.']), e: 'happy' });
  await WEN.walkPath(side === 'b' ? [[3.0, 1.45], [2.1, 1.45]] : [[2.1, 1.45]]);
}
// THE ITALIAN GAME, shown on the coffee-table chessboard as Wendell explains it (1. e4 e5 2. Nf3 Nc6 3. Bc4)
const ITALIAN = { e4: [{ fr: 1, ff: 4, tr: 3, tf: 4 }, { fr: 6, ff: 4, tr: 4, tf: 4 }], nf3: [{ fr: 0, ff: 6, tr: 2, tf: 5 }, { fr: 7, ff: 1, tr: 5, tf: 2 }], bc4: [{ fr: 0, ff: 5, tr: 3, tf: 2 }] };
async function italianDemo(step) {
  if (step === 'start') {          // over to the chessboard, Gus too, and every piece on its starting square
    await Promise.all([(async () => { await goTo(WEN, 'sofa2'); await setUpBoard(); await chessStand(WEN); })(),
      (async () => { await sleep(700); await goTo(GUS, 'tvFront'); await GUS.walkPath([CHESS_SPOT.Gus.stand]); GUS.faceToward(2.55, 2.0); GUS.look = V(2.55, 2.0, .46); })()]);
    WEN.look = V(2.55, 2.0, .46); return;
  }
  if (step === 'done') { if (WEN.reach) WEN.reach.on = false; SHOW.camLock = false; GUS.look = null; WEN.look = null; return; }
  const moves = ITALIAN[step]; if (!moves) return; let S = CH.start();
  for (const [i, m] of moves.entries()) { await chessMoveAnim(m, S, i ? 'b' : 'w', true, WEN); await sleep(500); }
  if (store.get('cam', 'director') === 'director') { SHOW.camLock = true; DIRECTOR.set(V(2.55, 1.05, 1.25), V(2.55, 2.0, .45), true); }
}
async function playChess() {
  diag('Puttering Time: a game of chess');
  await performLine({ who: 'Gus', say: pickR(["Puttering Time! Chess? Please, chess?", "Wendell, want to play chess?", "Chess time! I call black!"]), e: 'excited' });
  await performLine({ who: 'Wendell', say: pickR(["I'd be delighted. I'll set up the board.", "Very well. One game. A proper one.", "Chess it is. Mind the bishops."]), e: 'happy' });
  // hands free first: everything back in its right place
  if (WEN.held() || GUS.held()) {
    await performLine({ who: 'Wendell', say: 'But first, everything in its right place. No holding things while we play.', e: 'prim' });
    if (GUS.held()) await performLine({ who: 'Gus', say: pickR(['Everything in its right place! Got it.', 'Putting it back. Where it lives.']), e: 'happy' });
    await Promise.all([putAwayHeld(WEN), sleep(500).then(() => putAwayHeld(GUS))]);
  }
  // Gus takes his seat while Wendell sets up the board by hand
  await Promise.all([(async () => { await goTo(WEN, 'sofa2'); await setUpBoard(); await WEN.walkPath([[2.05, 2.0]]); WEN.faceToward(3, 2.0); await sleep(350); WEN.sit(1.62, 2.0, Math.PI / 2, .55); })(),
    (async () => { await sleep(600); await goTo(GUS, 'tvFront'); await GUS.walkPath([[3.6, 2.0]]); GUS.sit(3.38, 2.0, -Math.PI / 2, .42, [3.6, 2.0]); GUS.look = V(2.55, 2.0, .5); })()]);
  WEN.look = V(2.55, 2.0, .5); GUS.look = V(2.55, 2.0, .5);
  let S = CH.start(), result = null; const gusSharp = .45 + Math.random() * .35;   // some days Gus is on fire
  const boardShot = () => { if (store.get('cam', 'director') === 'director') DIRECTOR.set(V(2.55 + (Math.random() < .5 ? -.15 : .15), 1.05, 1.25), V(2.55, 2.0, .45), true); };
  const tableShot = () => { if (store.get('cam', 'director') === 'director') DIRECTOR.set(V(2.5, .55, 1.3), V(2.5, 2.0, .75), true); };
  // a speaker is shot from across the table, over the other player's shoulder, so we see their face
  const faceShot = p => { if (store.get('cam', 'director') !== 'director') return; const h = p.headWorld(), across = p === WEN ? V(3.05, 1.45, h.z + .12) : V(2.05, 1.45, h.z + .12); DIRECTOR.set(across, h.clone().add(V(0, 0, -.05)), true); };
  const say = async L => { if (!L) return; const p = L.who === 'Wendell' ? WEN : GUS; if (Math.random() < .7) faceShot(p); else tableShot(); await performLine(L); };
  // straight down from the ceiling: the board between the two of them
  const overShot = () => { if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(2.44, 2.001, 2.5), V(2.44, 2.0, .45), true); DIRECTOR.overhead = true; } };
  const overAt = 3 + Math.floor(Math.random() * 6); let overN = 0;
  SHOW.camLock = true; tableShot();
  while (SHOW.mode === 'day' && !result) {
    if (S.ply === overAt || (S.ply > overAt + 8 && Math.random() < .07 && overN < 3)) { overShot(); overN++; }
    await handleChat();
    const who = S.turn === 'w' ? WEN : GUS, m = CH.choose(S, who === WEN ? (Math.random() < .25 ? 'bold' : 'careful') : (Math.random() < gusSharp ? 'careful' : 'bold'));
    if (!m) { result = CH.inCheck(S, S.turn) ? (S.turn === 'w' ? 'Gus' : 'Wendell') : 'stalemate'; break; }
    who.look = V(2.55, 2.0, .45); who.emotion = 'thinking';
    if (Math.random() < .14) await say({ who: who.name, say: pickFresh(BEFORE_MOVE[who.name], 'pre' + who.name), e: 'thinking' });
    await sleep(700 + Math.random() * (who === WEN ? 1300 : 500));
    const big = !!(m.cap || m.castle || m.promo || CH.inCheck(CH.apply(S, m), S.turn === 'w' ? 'b' : 'w'));
    const close = !DIRECTOR.overhead && (big || Math.random() < .6);      // from overhead, the move is watched from above
    await chessStand(who);
    await chessMoveAnim(m, S, S.turn, close, who);
    if (close) await sleep(big ? 900 : 550);                                   // hold on the piece where it landed
    await chessSit(who);
    const words = moveWords(m, S, who.name);
    S = CH.apply(S, m); who.emotion = 'neutral';
    if (words) { const L = guardLine({ who: who.name, say: words, e: m.cap || /mate|queen/i.test(words) ? 'excited' : 'happy' }, null) || { who: who.name, say: words }; await say(L);
      // the other player sometimes reacts to losing a piece
      if (m.cap && Math.random() < .45 && !CH.inCheck(S, S.turn)) { const o = who === WEN ? 'Gus' : 'Wendell'; await say({ who: o, say: pickFresh(LOST_PIECE[o], 'lost' + o).replace('{theirs}', CH.NAME[m.cap]), e: o === 'Gus' ? 'sad' : 'surprised' }); } }
    else if (S.ply % 6 === 0) await chessChat(S, say);
    else if (Math.random() < .12) await say({ who: who.name, say: pickFresh(AFTER_MOVE[who.name], 'post' + who.name), e: 'happy' });
    else await sleep(300);
    if (!CH.legal(S).length) { result = CH.inCheck(S, S.turn) ? who.name : 'stalemate'; break; }
    const pieces = S.B.flat().filter(Boolean); if (pieces.length === 2) { result = 'draw'; break; }
    if (S.ply >= 150 || S.quiet >= 60) { result = 'agreed'; break; }
    if (S.ply % 2 === 0 && Math.random() < .4) tableShot();
  }
  tableShot();
  SHOW.putterNote = { chess: result };
  if (result === 'Wendell' || result === 'Gus') {
    const loser = result === 'Wendell' ? 'Gus' : 'Wendell';
    await say({ who: loser, say: loser === 'Gus' ? pickR(["Aww. Good game, Wendell! Rematch tomorrow?", "You got me! That was so fun anyway."]) : pickR(["Well played, Gus. Very well played.", "Goodness. You beat me fair and square."]), e: 'happy' });
    await say({ who: result, say: result === 'Gus' ? 'Good game! You were really good too.' : 'Thank you for a lovely game, Gus.', e: 'happy' });
  } else {
    await say({ who: 'Wendell', say: result === 'stalemate' ? "Stalemate. Nobody can move, so nobody wins." : "Shall we call it a draw? It's been a long, lovely game.", e: 'thinking' });
    await say({ who: 'Gus', say: result === 'stalemate' ? 'A tie! Everybody wins a little.' : 'A draw! We both win a little bit.', e: 'happy' });
  }
  MEM.log.push({ t: Date.now(), title: 'Puttering Time: chess', premise: 'They played a game of chess', lesson: 'being a good sport', element: 'none', prop: 'none', script: 'chess', score: 0, src: 'free' }); saveMem();
  await sleep(1500); WEN.stand(); GUS.stand();
  await chessHandshake(); SHOW.camLock = false;
}
// good sports: straight after the game they both get up and shake hands in front of the table
async function chessHandshake() {
  SHOW.handshake = true; try { await chessHandshakeInner(); } finally { SHOW.handshake = false; }
}
async function chessHandshakeInner() {
  await sleep(500);
  await Promise.all([WEN.walkPath([[2.2, 1.38]]), sleep(300).then(() => GUS.walkPath([[2.92, 1.38]]))]);
  WEN.faceToward(...GUS.pos().toArray().slice(0, 2)); GUS.faceToward(...WEN.pos().toArray().slice(0, 2)); WEN.look = GUS; GUS.look = WEN; await sleep(450);
  const mid = WEN.pos().clone().add(GUS.pos()).multiplyScalar(.5);
  if (store.get('cam', 'director') === 'director') { DIRECTOR.set(V(mid.x, mid.y + 1.95, 1.6), V(mid.x, mid.y, .78), true); SHOW.camLock = true; }
  // each one's right hand (the arm on the clockwise side of the way they face)
  const rightSide = p => { const b = p.pos(), f = V(p.root.position.x, p.root.position.y, 0); const h = p.root.rotation.z, fx = Math.sin(h), fy = -Math.cos(h);
    const cr = s => { const g = root.worldToLocal(p.arm[s].grip.getWorldPosition(V())); return fx * (g.y - b.y) - fy * (g.x - b.x); }; return cr(1) < cr(-1) ? 1 : -1; };
  const z = Math.min(WEN.headWorld().z, GUS.headWorld().z) * .66, hand = V(mid.x, mid.y, z);
  const ws = rightSide(WEN), gs = rightSide(GUS);
  WEN.reach = { side: ws, on: true, grip: 0, target: RW(hand.clone().add(V(-.02, 0, 0))), lean: .12 };
  GUS.reach = { side: gs, on: true, grip: 0, target: RW(hand.clone().add(V(.02, 0, 0))), lean: .12 };
  await sleep(700); WEN.reach.grip = GUS.reach.grip = .8;
  for (let k = 0; k < 6; k++) { const dz = k % 2 ? -.035 : .035; WEN.reach.target = RW(hand.clone().add(V(-.02, 0, dz))); GUS.reach.target = RW(hand.clone().add(V(.02, 0, dz))); await sleep(180); }
  WEN.reach.target = RW(hand.clone().add(V(-.02, 0, 0))); GUS.reach.target = RW(hand.clone().add(V(.02, 0, 0))); await sleep(250);
  WEN.reach.grip = GUS.reach.grip = 0; await sleep(200); WEN.reach.on = GUS.reach.on = false;
  await performLine({ who: 'Gus', say: pickR(['Good game!', 'Shake on it! Good game.', 'Good game, big brother!']), e: 'happy' });
  await performLine({ who: 'Wendell', say: pickR(['Good game, little brother.', 'Good game. Well played.', 'A pleasure, as always.']), e: 'happy' });
  WEN.look = GUS.look = null;
}
// ---- free time, option two: the ukuleles from the star trunk ----
const TWINKLE = { notes: [60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0, 67, 67, 65, 65, 64, 64, 62, 0, 67, 67, 65, 65, 64, 64, 62, 0, 60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0],
  chords: ['C', 'C', 'F', 'C', 'F', 'C', 'G7', 'C', 'C', 'F', 'C', 'G7', 'C', 'F', 'C', 'G7', 'C', 'C', 'F', 'C', 'F', 'C', 'G7', 'C'] };   // traditional, public domain
// "Early One Morning", traditional English folk song (public domain), in F. One slot = an eighth note, 0 = let it ring.
const EARLY = {
  notes: [65, 0, 65, 65, 65, 69, 72, 72, 74, 70, 67, 65, 64, 67, 60, 64, 65, 0, 65, 65, 65, 69, 72, 72, 74, 70, 67, 64, 65, 0, 0, 0,
          67, 0, 69, 70, 72, 69, 65, 0, 67, 0, 69, 70, 72, 69, 65, 0, 65, 69, 72, 77, 76, 74, 72, 70, 69, 67, 65, 64, 65, 0, 0, 0],
  // one chord per quarter note
  chords: ['F', 'F', 'F', 'F', 'Gm', 'Gm', 'C7', 'C7', 'F', 'F', 'F', 'F', 'Bb', 'C7', 'F', 'F', 'C7', 'C7', 'F', 'F', 'C7', 'C7', 'F', 'F', 'F', 'F', 'C7', 'C7', 'C7', 'C7', 'F', 'F'] };
async function playEarly(slots = EARLY.notes.length, slip = false) {
  const eighth = 60 / 96 / 2;
  for (let i = 0; i < slots; i++) {
    if (i % 2 === 0) { GUS.strumK = 1; UKE.strum('uke_g', EARLY.chords[i / 2], true, .18); }
    let n = EARLY.notes[i]; if (slip && n === 70) n = 71;   // a B natural where the B-flat should be
    if (n) { WEN.strumK = 1; UKE.note('uke_w', n, .42); }
    await sleep(eighth * 1000);
  }
}
// ---- improvising and making up their own songs ----
const CHORD_TONES = { C: [60, 64, 67, 72, 76], Am: [60, 64, 69, 72, 76], F: [60, 65, 69, 72, 77], G: [62, 67, 71, 74, 79], G7: [62, 65, 67, 71, 74], Dm: [62, 65, 69, 74, 77], Em: [64, 67, 71, 76, 79] };
const PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79];
const PROGS = [['C', 'Am', 'F', 'G'], ['C', 'F', 'G7', 'C'], ['F', 'C', 'G', 'Am'], ['C', 'Em', 'F', 'G'], ['Am', 'F', 'C', 'G'], ['C', 'Dm', 'G7', 'C']];
// a made-up tune over a chord loop: one slot per eighth note, 8 per bar. 'careful' plays fewer, steadier notes; 'bold' bounces around
function improvise(prog, bars, style = 'careful', rnd = Math.random) {
  const out = []; let cur = 67;
  const near = (list, x) => list.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
  for (let b = 0; b < bars; b++) {
    const ch = prog[b % prog.length], tones = CHORD_TONES[ch] || CHORD_TONES.C;
    for (let s = 0; s < 8; s++) {
      const last = b === bars - 1 && s >= 4;
      if (last) { out.push(s === 4 ? near([60, 72], cur) : 0); continue; }
      if (s === 0) { cur = near(tones, cur + (rnd() - .5) * 6); out.push(cur); continue; }
      const play = style === 'bold' ? rnd() < .75 : (s % 2 === 0 ? rnd() < .8 : rnd() < .2);
      if (!play) { out.push(0); continue; }
      let i = PENTA.indexOf(near(PENTA, cur)); i += style === 'bold' ? Math.round((rnd() - .5) * 5) : (rnd() < .5 ? -1 : 1);
      if (i < 0) i = 1 + Math.floor(rnd() * 2); if (i > PENTA.length - 1) i = PENTA.length - 2 - Math.floor(rnd() * 2); cur = PENTA[i]; if (s % 2 === 0 && rnd() < .5) cur = near(tones, cur); out.push(cur);
    }
  }
  return out;
}
// a musical question: two bars that rise at the end and finish on the highest note of the whole phrase, held
function askingPhrase(prog) {
  const q = improvise(prog, 2, 'careful'); q[13] = q[14] = q[15] = 0;
  const hi = Math.max(...q.slice(0, 12).filter(Boolean), 67);
  const top = PENTA.find(n => n > hi) || PENTA[PENTA.length - 1];
  for (let i = 0; i < 12; i++) if (q[i] >= top) q[i] = PENTA[PENTA.indexOf(top) - 1];          // (nothing before it as high)
  // the last few notes step up to it: three rising notes leading to the top one
  const ti = PENTA.indexOf(top); q[8] = PENTA[Math.max(0, ti - 3)]; q[9] = 0; q[10] = PENTA[Math.max(0, ti - 2)]; q[11] = PENTA[Math.max(0, ti - 1)]; q[12] = top;
  return q;
}
// play a tune with chords underneath: melody on one ukulele, chords strummed on the other
// (solo: only the one playing the tune plays: a soft chord of his own on the first beat of each bar, and the other one listens)
async function playTune(melody, prog, melodyBy = 'Wendell', bpm = 96, oops = -1, solo = false) {
  const eighth = 60 / bpm / 2, mel = melodyBy === 'Wendell' ? WEN : GUS, str = melodyBy === 'Wendell' ? GUS : WEN, mu = melodyBy === 'Wendell' ? 'uke_w' : 'uke_g', su = melodyBy === 'Wendell' ? 'uke_g' : 'uke_w';
  if (solo) { str.look = mel; mel.look = null; }
  for (let i = 0; i < melody.length; i++) {
    if (solo) { if (i % 8 === 0) UKE.strum(mu, prog[Math.floor(i / 8) % prog.length], true, .09); }
    else if (i % 2 === 0) { str.strumK = 1; UKE.strum(su, prog[Math.floor(i / 8) % prog.length], i % 4 === 0, .16); }
    let n = melody[i]; if (i === oops && n) n += 1;   // one wrong, crunchy note
    if (n) { mel.strumK = 1; UKE.note(mu, n, .42); }
    await sleep(eighth * 1000);
  }
}
const SONG_TOPICS = () => [`Mr. Fennimore the goldfish`, `Sprocket, Gus's felt robot`, `jam on toast`, `the Thimblewhistles in the flowerbox`, `today's weather in Ottawa: ${weatherWords()}`, `tidying up together`, `the star projector at bedtime`, `the ukuleles in the star trunk`, `Wendell's jazz records`, ...(isWet() ? ['a rainy afternoon'] : []), `the first snow`, `being best friends`, `making mistakes and trying again`];
const OWN_SONGS = [
  { title: 'Fennimore Swims', lines: [['Gus', 'Round and round goes Fennimore,'], ['Wendell', 'he swims a lap, then swims some more.'], ['Gus', 'He blows a bubble, pop, pop, pop,'], ['Both', 'and round he goes, he will not stop!']] },
  { title: 'Jam Jam Toast', lines: [['Gus', 'Jam on toast, jam on toast,'], ['Wendell', 'cut in squares, I like it most.'], ['Gus', 'Strawberry, raspberry, sticky and red,'], ['Both', 'a little bit of jam on a little bit of bread!']] },
  { title: 'Wobbly Notes', lines: [['Wendell', 'I played a note that went all wrong,'], ['Gus', 'so we just put it in the song!'], ['Wendell', 'A wobbly note can still sound sweet,'], ['Both', 'when friends keep playing to the beat.']] },
  { title: 'Snowy Window', lines: [['Gus', 'Snow is falling on the street,'], ['Wendell', 'little flakes on little feet.'], ['Gus', 'We will wear our scarves and hats,'], ['Both', 'and build a snowman, fancy that!']] },
  { title: 'Sprocket Says Beep', lines: [['Gus', 'Sprocket goes beep, Sprocket goes boop,'], ['Wendell', 'he rolls round the rug in a little loop.'], ['Gus', 'Wind him up and watch him glow,'], ['Both', 'beep beep boop, and off we go!']] },
  { title: 'Tidy Up Time', lines: [['Wendell', 'A place for the books, a place for the cup,'], ['Gus', 'a place for my toque when I tidy up.'], ['Wendell', 'Everything home where it likes to be,'], ['Both', 'tidy for you and tidy for me!']] },
  { title: 'Mismatched Socks', lines: [['Gus', 'One sock red and one sock blue,'], ['Wendell', 'one has a hole where my toe pokes through.'], ['Gus', 'They do not match, but that is fine,'], ['Both', 'my feet are happy, and so is mine!']] },
  { title: 'Rideau Skates', lines: [['Wendell', 'Down the canal on a winter day,'], ['Gus', 'swoosh go the skates as we glide away.'], ['Wendell', 'Cold red cheeks and a toque on my head,'], ['Both', 'then a hot chocolate, and off to bed!']] },
  { title: 'Sugar Shack', lines: [['Gus', 'Maple syrup, sweet and slow,'], ['Wendell', 'poured on snow in a golden row.'], ['Gus', 'Roll it up on a little stick,'], ['Both', 'maple taffy, quick quick quick!']] },
  { title: 'The Star Trunk', lines: [['Wendell', 'Open the lid of the old star trunk,'], ['Gus', 'out come the ukes with a plinkety plunk.'], ['Wendell', 'Music books and a music stand,'], ['Both', 'the smallest, happiest, two-friend band!']] },
  { title: 'Rainy Day Rug', lines: [['Gus', 'Rain on the window, drip drop drip,'], ['Wendell', 'tea in a teacup, sip sip sip.'], ['Gus', 'Blankets and books on a rainy day,'], ['Both', 'the cosiest way to pass the day away!']] },
  { title: 'Biscuit Crumbs', lines: [['Gus', 'A biscuit is round and a biscuit is sweet,'], ['Wendell', 'but please, little brother, mind the crumbs on the seat.'], ['Gus', 'Crumble crumble, munch munch munch,'], ['Both', 'a biscuit is not quite enough for lunch!']] },
  { title: 'Bubble Bath Boat', lines: [['Gus', 'Bubbles up high and bubbles down low,'], ['Wendell', 'a little toy boat where the bubbles go.'], ['Gus', 'Splish and splash, but not on the floor,'], ['Both', 'one more bubble, then just one more!']] },
  { title: 'Knight Moves', lines: [['Wendell', 'The knight on the chessboard hops like a horse,'], ['Gus', 'two steps and a turn, of course, of course!'], ['Wendell', 'Over the pawns he leaps with a bound,'], ['Both', 'the only piece that can jump around!']] }
];
async function writeOwnSong() {
  const topic = pickR(SONG_TOPICS());
  const ask = `Wendell and Gus, two felt puppets in a gentle show for children aged 4 to 9, are making up their very own little song on their ukuleles. Topic: ${topic}.
Give a short, fun title, then exactly 4 lines in two rhyming couplets (lines 1-2 rhyme, lines 3-4 rhyme). 4 to 8 simple words per line, a bouncy beat, completely original words (never an existing song).
FORMAT: first row TITLE: the title. Then one line per row: W: (Wendell), G: (Gus) or B: (both). Nothing else.`;
  try {
    let t = null;
    if (aiReady()) t = await ai(MIND.writers, [{ role: 'system', content: `${SHEET.Wendell}\n${SHEET.Gus}\nYou write tiny, original, rhyming songs for little kids.` }, { role: 'user', content: ask }], 160, .95);
    else if (localReady('Gus')) t = await localChat('Gus', [{ role: 'system', content: 'You write tiny, original, rhyming songs for little kids. First row TITLE:, then lines starting with W: or G: or B:.' }, { role: 'user', content: `A 4-line rhyming song about ${topic}. Start with TITLE:` }], 110, .9);
    if (t) {
      const title = ((/TITLE\s*[:\-–]\s*(.+)/i.exec(t) || [])[1] || '').replace(/["“”*]/g, '').trim().slice(0, 40);
      const lines = checkSong(parseSong(t));
      if (title && !BANNED.test(title) && !NEVER_SAY.test(title) && lines && lines.length >= 4) { diag('Their own song, written by the AI: ' + title); return { title, lines: lines.slice(0, 4).map(l => [l.who, l.say]), topic }; }
    }
  } catch (e) { diag('Own song: ' + e.message); }
  const s = pickR(OWN_SONGS); return { title: s.title, lines: s.lines, topic: null };
}
// writing the new song down on the sheet music, line by line (a pencil in the hand, the pencil sound, the page filling
// in from the top), and Gus's smiley face in the corner afterwards
function sheetPencil(p, on) {
  if (!FOOD.sheetPen) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.0035, .0035, .09, 6), mat('PencilYellow', '#E8B630', .6)); b.rotation.x = Math.PI / 2; g.add(b); const tip = new THREE.Mesh(new THREE.ConeGeometry(.0035, .012, 6), mat('PencilWood', '#E3C9A0', .8)); tip.rotation.x = -Math.PI / 2; tip.position.z = -.051; g.add(tip); FOOD.sheetPen = g; }
  const g = FOOD.sheetPen; if (!on) { g.parent && g.parent.remove(g); return; } p.arm[1].grip.add(g); g.position.set(0, -.01, -.02); g.rotation.set(0, 0, 0);
}
function sheetPoint(u, v) { const o = ITEMS.sheet_music && ITEMS.sheet_music.obj; if (!o) return null; o.updateWorldMatrix(true, true); const bb = new THREE.Box3().setFromObject(o), c = bb.getCenter(V()), sz = bb.getSize(V()); return root.worldToLocal(V(c.x + (u - .5) * sz.x, c.y + (u - .5) * sz.y, c.z + (.5 - v) * sz.z)); }
async function writeOwnSheet(p, song) {
  if (!REF.sheet) return; const full = ownSheet(song), blank = canvasTex(256, 340); blank.ctx.fillStyle = '#FBF8EE'; blank.ctx.fillRect(0, 0, 256, 340);
  REF.sheet.mat.map = blank.tex; REF.sheet.mat.needsUpdate = true;
  const at = sheetPoint(.5, .5); if (at) { p.faceToward(at.x, at.y); p.look = at; }
  sheetPencil(p, true); const stop = SFX.pencil ? SFX.pencil(3.4, .6) : null;
  for (let k = 1; k <= 24; k++) {
    const y = Math.round(340 * k / 24); blank.ctx.drawImage(full.image, 0, 0, 256, y, 0, 0, 256, y); blank.tex.needsUpdate = true;
    const q = sheetPoint(.2 + (k % 6) * .12, k / 24); if (q) p.reach = { side: 1, on: true, grip: 1, target: RW(q.add(V(0, 0, 0))), lean: .3 };
    await sleep(140);
  }
  if (stop) stop(); REF.sheet.mat.map = full; REF.sheet.mat.needsUpdate = true; REF.sheet.own = full;
  if (p.reach) p.reach.on = false; sheetPencil(p, false); p.look = null; await sleep(200);
}
async function smileyOnSheet(p) {
  const T = REF.sheet && REF.sheet.own; if (!T || !T.image) return; const c = T.image.getContext('2d');
  const at = sheetPoint(.85, .85); if (at) { p.faceToward(at.x, at.y); p.look = at; }
  sheetPencil(p, true); const stop = SFX.pencil ? SFX.pencil(1.5, .6) : null;
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 2.5; c.lineCap = 'round';
  const cx = 222, cy = 310, r = 16, parts = [() => { c.beginPath(); c.arc(cx, cy, r, 0, 6.29); c.stroke(); }, () => { c.beginPath(); c.arc(cx - 6, cy - 5, 1.6, 0, 6.29); c.arc(cx + 6, cy - 5, 1.6, 0, 6.29); c.fillStyle = '#2B2B2B'; c.fill(); }, () => { c.beginPath(); c.arc(cx, cy + 1, 9, .3, Math.PI - .3); c.stroke(); }];
  for (let k = 0; k < parts.length; k++) { const q = sheetPoint(.84 + Math.cos(k * 2) * .04, .88 + Math.sin(k * 2) * .03); if (q) p.reach = { side: 1, on: true, grip: 1, target: RW(q), lean: .3 }; await sleep(420); parts[k](); T.needsUpdate = true; }
  if (stop) stop(); if (p.reach) p.reach.on = false; sheetPencil(p, false); p.look = null; await sleep(200);
}
function ownSheet(song) {
  const { ctx: c, tex } = canvasTex(256, 340);
  c.fillStyle = '#FBF8EE'; c.fillRect(0, 0, 256, 340); c.fillStyle = '#222'; c.textAlign = 'center'; c.font = '700 18px Georgia,serif'; c.fillText(song.title, 128, 30);
  c.font = 'italic 12px Georgia,serif'; c.fillText('by Wendell & Gus', 128, 48);
  const m0 = song.melody.filter(Boolean), mel = [...m0, ...m0, ...m0];
  for (let row = 0; row < 3; row++) { const y0 = 80 + row * 85; c.strokeStyle = '#444'; c.lineWidth = 1; for (let l = 0; l < 5; l++) { c.beginPath(); c.moveTo(16, y0 + l * 8); c.lineTo(240, y0 + l * 8); c.stroke(); }
    c.font = '700 12px system-ui'; song.prog.forEach((ch, i) => c.fillText(ch, 40 + i * 56, y0 - 10));
    const ns = mel.slice(row * 12, row * 12 + 12); ns.forEach((n, i) => { const x = 28 + i * 17.5, y = y0 + 44 - (n - 60) * 2; c.beginPath(); c.ellipse(x, y, 4.5, 3.4, -.4, 0, 7); c.fill(); c.fillRect(x + 3.5, y - 22, 1.2, 22); });
    // Gus's doodle in the corner, and Wendell's neat lyrics
    c.font = 'italic 10px Georgia,serif'; const ls = row < 2 ? [song.lines[row]] : song.lines.slice(2); ls.forEach((l, k) => l && c.fillText(l[1].slice(0, 44), 128, y0 + 60 + k * 12)); }
  c.strokeStyle = '#c33'; c.fillStyle = '#c33'; c.lineWidth = 2; c.beginPath(); c.arc(232, 24, 10, 0, 7); c.stroke(); for (const ex of [228, 236]) { c.beginPath(); c.arc(ex, 21, 1.6, 0, 7); c.fill(); } c.beginPath(); c.arc(232, 25, 5.5, .25, Math.PI - .25); c.stroke();
  tex.needsUpdate = true; return tex;
}
// sing it: each line spoken-sung while the tune plays a bar or two underneath
async function singOwn(song, inUke = true) {
  const bars = song.melody.length / 8;
  { const solo = soloWho(song.lines.map(l => l[0])); song = { ...song, lines: song.lines.map((l, i) => [solo[i], l[1]]) }; }     // one singer at a time
  const segOf = i => song.melody.slice((i * 2 % bars) * 8, (i * 2 % bars) * 8 + 16);
  // every line made into singing up front, word by word (sing.js), while the first one plays
  const sungP = song.lines.map(([who, words], i) => renderSung(who === 'Wendell' ? 'Wendell' : 'Gus', words, segOf(i), 60 / 104 / 2).catch(e => { diag('Singing: ' + e.message); return null; }));
  const ready = inUke ? await micUp(sungP) : true;      // the autotune microphone: fetched while the singing is made
  for (let i = 0; i < song.lines.length; i++) {
    const [who, words] = song.lines[i], both = who === 'Both', p = who === 'Wendell' ? WEN : GUS;
    const seg = segOf(i), prog = [song.prog[(i * 2) % 4], song.prog[(i * 2 + 1) % 4]];
    const sung = await Promise.race([sungP[i], sleep(i ? 12000 : 25000).then(() => null)]);
    caption({ who, say: words }); WEN.emotion = GUS.emotion = 'happy';
    if (sung) { const t = performance.now(); await Promise.all([playTune(seg, prog, 'Wendell', 104), singAlong(sung, both ? 'Gus' : who, p, t)]); }
    else if (!ready) await playTune(seg, prog, 'Wendell', 104);     // the mic's batteries were flat: just the ukuleles
    else await Promise.all([playTune(seg, prog, 'Wendell', 104), speak(words, both ? 'Gus' : who, p, null, { pitchMul: i % 2 ? 1.08 : 1.14, rateMul: .88, keepMusic: true })]);
  }
  UKE.strum('uke_g', song.prog[0], true, .25); UKE.note('uke_w', 72, .4); await sleep(1500);
}
// jam sessions: a different way to make music up each time (not the same as last time)
const JAMS = {
  // a careful tune, a bold one with a crunchy note, then both together
  async crunchy(sayC, two, prog, short) {
    await sayC('Gus', pickR(["Let's just make something up! No sheet music.", "Can we play around for a bit? Just make up notes?", "Jam time! I'll pick some chords, you play whatever you feel."]), { e: 'excited' });
    await sayC('Wendell', pickR(['No sheet music at all? That is a bit... untidy. But all right.', 'Whatever I feel. Hmm. I will try.']), { e: 'thinking' });
    two(); await playTune(improvise(prog, 4, 'careful'), prog, 'Wendell', 92);
    await sayC('Gus', 'Ooh, careful and nice! Now me. You do the chords!', { e: 'happy' });
    two(); const oops = 10 + Math.floor(Math.random() * 12); await playTune(improvise(prog, 4, 'bold'), prog, 'Gus', 108, oops);
    await sayC('Gus', 'Oops. One note went crunchy.', { e: 'silly', joke: true });
    await sayC('Wendell', pickR(['Actually... I rather liked that crunchy note.', 'In jazz, a wrong note is just a surprise you meant.', 'Keep it! It sounded brave.']), { e: 'happy' });
    if (!short) { await sayC('Gus', 'Ooh, I know! Let\'s both play at once!', { e: 'excited' }); two(); await playTune(improvise(prog, 4, 'careful'), prog, 'Wendell', 100); }
  },
  // question and answer: Wendell plays a little phrase that ends up in the air, Gus answers it and brings it home
  async answer(sayC, two, prog) {
    await sayC('Wendell', 'Let us try a musical conversation. I play a question, and you play an answer.', { e: 'happy' });
    await sayC('Gus', 'How does music ask a question?', { e: 'thinking' });
    await sayC('Wendell', 'A question ends up high, like your voice does when you ask something. An answer comes back down home.', { e: 'prim' });
    for (let k = 0; k < 2; k++) {
      // Wendell's question, on his own: it climbs at the end and finishes on its highest note, left hanging in the air
      const q = askingPhrase(prog.slice(0, 2)); two(); await playTune(q, prog.slice(0, 2), 'Wendell', 96, -1, true);
      await sleep(500);          // (a breath: the question hangs there, then Gus answers it)
      // Gus's answer, on his own: it comes back down and lands home, on the low C
      const ans = improvise(prog.slice(2), 2, 'bold'); ans[12] = 60; ans[13] = ans[14] = ans[15] = 0; if (ans[11] && ans[11] < 62) ans[11] = 64;
      two(); await playTune(ans, prog.slice(2), 'Gus', 96, -1, true);
      if (!k) await sayC('Gus', 'Ooh, ask me another one!', { e: 'excited' });
    }
    await sayC('Wendell', 'Lots of songs do that. One part asks, the next part answers. Like a chat, but with notes.', { e: 'happy' });
  },
  // happy chords and sad chords: the same idea, in major and then in minor
  async moods(sayC, two) {
    const happy = ['C', 'F', 'G', 'C'], sad = ['Am', 'Dm', 'Em', 'Am'];
    await sayC('Gus', 'Can we make up a happy one AND a sad one?', { e: 'excited' });
    await sayC('Wendell', 'Good idea. Happy first. These chords are called major chords.', { e: 'happy' });
    two(); await playTune(improvise(happy, 4, 'careful'), happy, 'Wendell', 104);
    await sayC('Gus', 'That sounds like a sunny day!', { e: 'happy' });
    await sayC('Wendell', 'Now these chords. They are called minor chords.', { e: 'thinking' });
    two(); await playTune(improvise(sad, 4, 'careful'), sad, 'Wendell', 76);
    await sayC('Gus', 'Aww. That one sounds like a rainy window. Kind of sad, but kind of nice.', { e: 'thinking' });
    await sayC('Wendell', 'Major chords often sound bright, and minor chords often sound a bit sad, or mysterious. Music can tell you how to feel, without any words at all.', { e: 'happy' });
    return happy;
  },
  // music that paints a picture: a rainstorm
  async storm(sayC) {
    await sayC('Gus', 'Wendell, let\'s play a rainstorm!', { e: 'excited' });
    await sayC('Wendell', 'A rainstorm? With ukuleles? Very well. First, a few little drops.', { e: 'thinking' });
    for (let k = 0; k < 10; k++) { const p = k % 2 ? GUS : WEN; p.strumK = 1; UKE.note(k % 2 ? 'uke_g' : 'uke_w', pickR([72, 74, 76, 79, 81]), .22); await sleep(260 + Math.random() * 380); }
    await sayC('Gus', 'Now heavier rain!', { e: 'excited' });
    for (let k = 0; k < 18; k++) { const p = k % 2 ? GUS : WEN; p.strumK = 1; UKE.note(k % 2 ? 'uke_g' : 'uke_w', pickR([67, 69, 72, 74, 76, 79]), .3); await sleep(110 + Math.random() * 120); }
    await sayC('Gus', 'And THUNDER!', { e: 'excited' });
    for (let k = 0; k < 3; k++) { WEN.strumK = GUS.strumK = 1; UKE.strum('uke_w', 'Am', true, .5); UKE.strum('uke_g', 'Am', true, .5); await sleep(700); }
    await sayC('Wendell', 'And then... the storm goes away, and the sun comes out.', { e: 'happy' });
    for (const ch of ['C', 'F', 'C']) { WEN.strumK = GUS.strumK = 1; UKE.strum('uke_w', ch, true, .22); UKE.strum('uke_g', ch, true, .22); await sleep(1000); }
    await sayC('Gus', 'We made a whole storm, and nobody got wet!', { e: 'excited', g: 'cheer' });
    await sayC('Wendell', 'Music can paint pictures, Gus. Little drops, big drops, thunder and sunshine. All with four strings.', { e: 'happy' });
  },
  // follow the leader: Gus plays a note, Wendell has to find the same one
  async copycat(sayC) {
    await sayC('Gus', 'Let\'s play copycat! I play a note, and you find the same one.', { e: 'excited' });
    for (let k = 0; k < 3; k++) {
      const n = pickR([64, 67, 69, 72, 74]); GUS.strumK = 1; UKE.note('uke_g', n, .42); await sleep(900);
      if (k === 1) { WEN.strumK = 1; UKE.note('uke_w', n + 2, .42); await sleep(700); await sayC('Wendell', 'Hmm. Mine is a little higher. Let me go down.', { e: 'thinking' }); }
      WEN.strumK = 1; UKE.note('uke_w', n, .42); await sleep(900);
    }
    await sayC('Gus', 'You found them all!', { e: 'excited', g: 'cheer' });
    await sayC('Wendell', 'Finding a note just by listening is called playing by ear. It takes lots of practice.', { e: 'happy' });
  }
};
async function jamTogether(sayC, two, short = false) {
  const prog = pickR(PROGS), keys = Object.keys(JAMS).filter(k => k !== MEM.lastJam), k = short ? (Math.random() < .6 ? 'crunchy' : 'answer') : pickR(keys);
  MEM.lastJam = k; const used = await JAMS[k](sayC, two, prog, short);
  return used || prog;
}
async function makeOwnSong(sayC, two) {
  // sometimes they play an old favourite of their own first
  const book = MEM.songbook || [];
  if (book.length && Math.random() < .5) {
    const old = pickR(book); await sayC('Gus', `Wait! First, let's play our song, ${old.title}!`, { e: 'excited' });
    await sayC('Wendell', 'Oh yes. I still have it written down.', { e: 'happy' });
    if (REF.sheet) { REF.sheet.mat.map = ownSheet(old); REF.sheet.mat.needsUpdate = true; }
    two(); await singOwn(old);
    await sayC('Gus', 'Still a good one!', { e: 'happy', g: 'cheer' });
  }
  const prog = await jamTogether(sayC, two, true);
  await sayC('Gus', 'Wendell, can we make up our very own song? With words and everything?', { e: 'excited' });
  await sayC('Wendell', 'Our own song. Well, we do have the chords. Let\'s find a tune first.', { e: 'happy' });
  // try a few tunes, keep the favourite
  let pick = null; for (let k = 0; k < 2; k++) { const m = improvise(prog, 4, k ? 'bold' : 'careful'); two(); await playTune(m, prog, 'Wendell', 100); pick = m;
    if (k === 0) await sayC('Gus', pickR(['Hmm. Nice, but a bit sleepy. Try another!', 'That one is okay. Can it bounce more?']), { e: 'thinking' }); }
  await sayC('Gus', 'That one! That is our tune!', { e: 'excited', g: 'cheer' });
  await sayC('Wendell', 'Now some words. What should it be about?', { e: 'thinking' });
  const s = await writeOwnSong(); const lines = s.lines.map(([who, say]) => { const L = guardLine({ who: who === 'Both' ? 'Gus' : who, say }, null); return L ? [who, L.say] : null; }).filter(Boolean);
  if (lines.length < 4) lines.splice(0, lines.length, ...pickR(OWN_SONGS).lines);
  const song = { title: s.title, prog, melody: pick, lines, t: Date.now() };
  await sayC('Gus', s.topic ? `A song about ${s.topic.split(':')[0]}! And it's called... ${song.title}!` : `I know! It's called... ${song.title}!`, { e: 'excited' });
  await sayC('Wendell', 'I will write it down neatly, so we never forget it.', { e: 'prim' });
  await writeOwnSheet(WEN, song);
  await sayC('Gus', 'And I will draw a smiley face on it.', { e: 'silly' });
  await smileyOnSheet(GUS);
  await sayC('Wendell', 'Ready? One, two, three...', { e: 'happy' });
  two(); await singOwn(song);
  await sayC('Gus', 'We made a real song! Out of nothing!', { e: 'excited', g: 'cheer' });
  await sayC('Wendell', 'Out of listening to each other. And one crunchy note.', { e: 'happy' });
  MEM.songbook = [song, ...book].slice(0, 10); saveMem();
  return song;
}
async function trunkLid(open) { const T = REF.trunk; if ((T.target > .5) === open) return; T.target = open ? 1 : 0; SFX.trunkCreak(open); await sleep(open ? 1400 : 1000); }   // (already open, or shut: no creak)
// ---- using the star trunk: always facing it, bending over to reach down into its dark inside ----
const trunkLean = p => p === GUS ? 1.2 : 1.12;
async function trunkOpen(p, open = true) { const T = REF.trunk; await faceFirst(p, T.x, T.y); if ((T.target > .5) === open) return; p.play('reach'); await trunkLid(open); }
// a hand down in the dark, feeling about, until stop() says so
async function trunkFeel(p, side, stop, maxMs = 120000) {
  const T = REF.trunk, k = side === 1 ? 'reach' : 'reach2', t0 = performance.now(); await faceFirst(p, T.x, T.y);
  p[k] = { side, on: true, grip: .1, target: RW(V(T.x, T.y, .22)), lean: trunkLean(p) };
  while (!stop() && performance.now() - t0 < maxMs) {
    if (!p[k]) break; p[k].target.copy(RW(V(T.x + (Math.random() - .5) * .55, T.y + (Math.random() - .5) * .26, .16 + Math.random() * .12))); p[k].grip = Math.random() * .45;
    if (Math.random() < .3 && typeof sbRustle === 'function') sbRustle();
    await sleep(450 + Math.random() * 450);
  }
}
const _tb = new THREE.Box3();
// wait (a little) until the hand has really got there
async function handThere(p, k, ms = 1500, near = .03) { const t0 = performance.now(); await sleep(250); while (performance.now() - t0 < ms && !((p[k + 'Err'] ?? 1) < near && (p[k + 'K'] || 0) > .9)) await sleep(80); }
// reach down into the trunk, find the thing, and lift it right up out of the dark
async function trunkTake(p, key, side = 1) {
  const it = ITEMS[key]; if (!it) return; const T = REF.trunk, k = side === 1 ? 'reach' : 'reach2';
  _tb.setFromObject(it.obj); const c = root.worldToLocal(_tb.getCenter(V()));
  // step along the front of the trunk until it's in front of the reaching hand
  { const want = clamp(c.x + side * .1, T.x - .38, T.x + .38), here = p.pos(); if (Math.abs(here.x - want) > .1) await p.walkPath([[want, here.y]]); }
  await faceFirst(p, T.x + (c.x - T.x) * .5, T.y);
  p[k] = { side, on: true, grip: 0, target: RW(c.clone().add(V(0, -.08, .14))), lean: trunkLean(p) }; await handThere(p, k, 1600, .05);
  p[k].target.copy(RW(c.clone().add(V(.05, .03, .03)))); await handThere(p, k, 900);            // feeling for it in the dark
  p[k].target.copy(RW(c)); await handThere(p, k, 1200); p[k].grip = .8; await sleep(250);
  if (it.obj.userData.deep) it.obj.visible = true;      // (things kept down in the trunk's magic depths come up into the light)
  p.take(key, side); SFX.click && SFX.click();
  const up = c.clone().add(V(0, -.28, .55)), from = c.clone();
  await sbTw(800, e => { if (p[k]) p[k].target.copy(RW(from.clone().lerp(up, e))); });
  if (p[k]) p[k].on = false; await sleep(250);
}
// lower a held thing back down into its place in the trunk, let go, and come back out
async function trunkPut(p, key, release) {
  const it = ITEMS[key]; if (!it) return; const T = REF.trunk, side = p.holding[1] === key ? 1 : p.holding[-1] === key ? -1 : 1, k = side === 1 ? 'reach' : 'reach2';
  await faceFirst(p, T.x, T.y);
  const home = root.worldToLocal(it.home.parent.localToWorld(it.home.pos.clone())), above = home.clone().add(V(0, -.2, .45));
  p[k] = { side, on: true, grip: .8, target: RW(above), lean: trunkLean(p) }; await handThere(p, k, 1400, .06);
  await sbTw(700, e => { if (p[k]) p[k].target.copy(RW(above.clone().lerp(home.clone().add(V(0, 0, .04)), e))); });
  await sleep(150); if (release) release(); else p.putBack(key); if (it.obj.userData.deep && !it.holder) it.obj.visible = false; if (p[k]) p[k].grip = 0; SFX.click && SFX.click(); await sleep(250);
  await sbTw(600, e => { if (p[k]) p[k].target.copy(RW(home.clone().lerp(above, e))); });
  if (p[k]) p[k].on = false; await sleep(200);
}
function fretCam(p, uke) {
  const it = ITEMS[uke]; if (!it) return; const u = it.obj; u.updateWorldMatrix(true, false);
  const at = V(.3, 0, .04).applyMatrix4(u.matrixWorld), from = V(.3, 0, .5).applyMatrix4(u.matrixWorld);
  root.worldToLocal(at); root.worldToLocal(from); from.z += .12; DIRECTOR.set(from, at, true);
}
async function strumBar(p, uke, chord, pattern = 'DDUD', bpm = 92, buzz = false) {
  const beat = 60 / bpm; p.fretShape = buzz ? { chord, buzz: true } : chord;
  // the first time each chord comes up, the camera looks straight at the fretting hand, so children can copy it
  p.shown = p.shown || new Set();
  if (!p.shown.has(chord) && SHOW.camLock && store.get('cam', 'director') === 'director') { p.shown.add(chord); fretCam(p, uke); }
  for (const ch of pattern) { p.strumK = 1; UKE.strum(uke, chord, ch === 'D', ch === 'D' ? .3 : .22, buzz); await sleep(beat * 1000 * (pattern.length === 4 ? 1 : 4 / pattern.length)); }
}
async function tuneUke(p, uke, talker) {
  const tn = UKE.tune[uke];
  for (let s = 0; s < 4; s++) {
    p.strumK = 1; UKE.pluck(UKE.OPEN[s], 0, .32, tn[s]); await sleep(650);
    if (Math.abs(tn[s]) > 4) { const from = tn[s]; for (let k = 1; k <= 3; k++) { tn[s] = from * (1 - k / 3); p.strumK = 1; UKE.pluck(UKE.OPEN[s], 0, .3, tn[s]); await sleep(420); } }
  }
}
// ---- music stands and putting things down ----
// put a book (or sheet music) on a music stand; it then travels with the stand
function bookOnStand(p, bookKey, standKey) {
  const b = ITEMS[bookKey], st = ITEMS[standKey]; if (!b || !st) return;
  if (b.holder) b.holder.dropRef(bookKey); b.holder = null; b.onStand = standKey;
  const H = st.obj.userData.deskH, nY = -Math.cos(STAND_TILT), nZ = Math.sin(STAND_TILT);
  st.obj.add(b.obj); b.obj.scale.set(1, 1, 1);
  b.obj.rotation.set(Math.PI / 2 - STAND_TILT, 0, 0);
  const c = b.box, cz = (c.min.z + c.max.z) / 2;                                   // the middle of the book's thickness
  b.obj.position.set(0, nY * (.012 - cz), H + nZ * (.012 - cz) + .01);
}
// set a carried thing down at a spot (on the floor or a surface), standing up, turned to face `yaw`
function setItemAt(p, key, x, y, z, yaw = 0) {
  const it = ITEMS[key]; if (!it) return; if (p) p.dropRef(key); it.holder = null;
  COLL.props.add(it.obj); it.obj.scale.set(1, 1, 1); it.obj.rotation.set(0, 0, yaw);
  it.obj.position.set(x, y, z - it.box.min.z);
}
// nearby surfaces where a puppet can set down whatever is in their hands
const SURFACES = [
  { node: 'sofa1', at: [2.62, 1.55, .44] }, { node: 'sofa2', at: [2.62, 2.45, .44] },
  { node: 'stoolsBack', step: [1.2, 3.72], at: [1.2, 4.32, .8] }, { node: 'stoolsBack', step: [2.42, 3.72], at: [2.42, 4.32, .8] },
  { node: 'dresser', at: [4.92, 1.22, .85] }, { node: 'dresser', at: [4.92, 1.42, .85] }
];
const SURF_USED = new Set();
async function setDownHeld(p, keep = []) {
  const held = [p.holding[1], p.holding[-1]].filter(k => k && !keep.includes(k)); if (!held.length) return;
  const here = p.pos();
  const spots = SURFACES.map((s, i) => ({ s, i, d: Math.hypot(NODES[s.node][0] - here.x, NODES[s.node][1] - here.y) })).filter(o => !SURF_USED.has(o.i)).sort((a, b) => a.d - b.d);
  const o = spots[0]; if (!o) { for (const k of held) p.putBack(k); return; }
  SURF_USED.add(o.i);
  try {
    await goTo(p, o.s.node); if (o.s.step) await p.walkPath([o.s.step]);
    p.faceToward(o.s.at[0], o.s.at[1]); await sleep(300);
    for (let j = 0; j < held.length; j++) { const k = held[j], y = o.s.at[1] + (j ? .14 : 0), yaw = p.heading + (Math.random() - .5) * .6;
      await putWithHand(p, k, V(o.s.at[0], y, o.s.at[2]), () => { setItemAt(null, k, o.s.at[0], y, o.s.at[2], yaw); p.dropRef(k); }); }
  } finally { SURF_USED.delete(o.i); }
}
// whatever happens, the stands go home folded and the books go back in the trunk
function standsHome() {
  for (const k of ['uke_book', 'sheet_music']) { const b = ITEMS[k]; if (b && b.onStand) { b.onStand = null; if (!b.holder) b.holder = null; WEN.putBack(k); } }
  for (const k of ['stand_w', 'stand_g']) { const it = ITEMS[k]; if (!it) continue; if (it.holder) it.holder.putBack(k); else WEN.putBack(k); }
}
const songTitle = k => k === 'own' ? 'making up their own song' : k === 'early' ? 'Early One Morning' : k === 'twinkle' ? 'Twinkle, Twinkle, Little Star' : (SONGBOOK[k] || {}).title || k;
// play one or more parts at once. Each part: who plays, melody or chords, when they come in, and how many times through
async function playParts(S, parts) {
  const len = S.notes.length, total = Math.max(...parts.map(q => q.start + len * q.times));
  for (let i = 0; i < total; i++) {
    for (const q of parts) {
      const k = i - q.start; if (k < 0 || k >= len * q.times) continue; const j = k % len, uk = q.p === WEN ? 'uke_w' : 'uke_g';
      if (q.mode === 'chords') { if (j % S.strum === 0) { q.p.strumK = 1; UKE.strum(uk, S.chords[Math.floor(j / S.strum)] || 'C', j % (S.strum * 2) === 0, .17); } }
      else if (S.notes[j]) { q.p.strumK = 1; UKE.note(uk, S.notes[j], .42); }
    }
    await sleep(S.eighth * 1000);
  }
}
// the book's songs, sung as well as played (when the words are in SUNG and the voices are ready)
function singBookP(key, who) { return SUNG[key] && KOKO.use() ? renderSung(who, SUNG[key], SONGBOOK[key].notes, SONGBOOK[key].eighth).catch(e => { diag('Singing: ' + e.message); return null; }) : Promise.resolve(null); }
async function playSung(S, parts, sungP, who, p) {
  const sung = sungP ? await Promise.race([sungP, sleep(60000).then(() => null)]) : null, t = performance.now();
  await Promise.all([playParts(S, parts), sung ? singAlong(sung, who, p, t) : Promise.resolve()]);
}
// a song from the book: what it is, where it comes from, then play it. Rounds get explained, tried together, then played as a round
async function playBookSong(key, sayC, two, close) {
  const S = SONGBOOK[key], plain = S.round || S.instrumental, sungP = plain ? null : singBookP(key, 'Gus');      // the singing is made while they talk (a round is played, not sung)
  await sayC('Gus', pickR(['What song is in the book today?', 'Which page are we on today?', 'Ooh, what song is next in the book?']), { e: 'excited' });
  await sayC('Wendell', `${S.title}! ${S.fact}`, { e: 'happy', g: 'read' });
  if (!plain) await micUp(sungP);      // the autotune microphone, fetched while the singing is made
  if (S.instrumental) await sayC('Wendell', pickR(['We will just play this one, no singing. Let the ukuleles do the talking.', 'This one we play without words. Listen to the tune.']), { e: 'happy' });
  if (S.round) {
    await sayC('Wendell', 'And this one is special. It is a round.', { e: 'happy' });
    await sayC('Gus', 'A round? Like a circle?', { e: 'thinking' });
    await sayC('Wendell', 'A bit like a circle, yes. In a round, everybody plays the very same tune, but we start at different times.', { e: 'happy' });
    await sayC('Wendell', `I start first. When I finish the first line, ${key === 'row' ? '"Row, row, row your boat,"' : '"Frère Jacques, frère Jacques,"'} you start again from the very beginning.`, { e: 'happy' });
    await sayC('Gus', "But won't we bump into each other?", { e: 'worried' });
    await sayC('Wendell', 'That is the clever part. The tune is written so it fits on top of itself, like stacking cups. Two parts at once make harmony.', { e: 'happy' });
    await sayC('Gus', 'And the song chases its own tail, round and round. That is why it is called a round!', { e: 'excited' });
    await sayC('Wendell', 'Exactly. First, let us both learn the tune. Together, the same notes.', { e: 'prim' });
    two(); await playParts(S, [{ p: WEN, mode: 'melody', start: 0, times: 1 }, { p: GUS, mode: 'melody', start: 0, times: 1 }]);      // (rounds are just the ukuleles: no singing)
    await sayC('Gus', 'Got it! I think. Mostly.', { e: 'happy' });
    await sayC('Wendell', 'Now, as a round. I go first. Listen, and come in when I finish the first line. One, two, three...', { e: 'happy' });
    close(WEN);
    const run = playParts(S, [{ p: WEN, mode: 'melody', start: 0, times: 2 }, { p: GUS, mode: 'melody', start: S.round, times: 2 }]);
    await sleep(S.round * S.eighth * 1000 - 200); two();       // Gus comes in: both in the shot
    await run;
    await sleep(600);
    await sayC('Gus', 'We were playing different parts of the song at the same time, and it still fit together!', { e: 'excited', g: 'cheer' });
    await sayC('Wendell', 'And did you notice? I finished first, so you got to play the very last line all by yourself.', { e: 'happy' });
    await sayC('Gus', 'Can we do it with MORE friends? Three parts? Four?', { e: 'excited' });
    await sayC('Wendell', 'Yes! With more friends, each one starts a line later. Try it at school, or with your family at home.', { e: 'happy' });
    return;
  }
  await sayC('Wendell', pickR(["I'll play the tune, you strum the chords.", 'Tune on my ukulele, chords on yours. Ready?']), { e: 'happy' });
  await sayC('Gus', pickR(['Ready! One, two, three...', 'Strummy fingers ready!']), { e: 'excited' });
  two(); await playSung(S, [{ p: WEN, mode: 'melody', start: 0, times: 1 }, { p: GUS, mode: 'chords', start: 0, times: 1 }], sungP, 'Gus', GUS);
  await sleep(400);
  if (Math.random() < .5) {
    await sayC('Gus', 'Can I play the tune this time? You do the chords!', { e: 'excited' });
    const sungW = plain ? null : singBookP(key, 'Wendell');
    await sayC('Wendell', plain ? 'A swap! Good idea. Taking turns is how we both learn.' : 'A swap! Good idea. Taking turns is how we both learn. And this time, I will sing.', { e: 'happy' });
    if (!plain) await micUp(sungW);
    two(); await playSung(S, [{ p: GUS, mode: 'melody', start: 0, times: 1 }, { p: WEN, mode: 'chords', start: 0, times: 1 }], sungW, 'Wendell', WEN);
  }
  // what playing it taught them
  if (S.learn) { await sleep(300); for (const [who, t] of S.learn) await sayC(who, t, { e: who === 'Gus' ? 'excited' : 'happy' }); }
}
// ---- the start of Ukulele Time: ways to tune up, and warm-ups ----
const UKE_TUNINGS = {
  // the classic
  async strings(sayC) {
    await sayC('Gus', 'Hmm. Mine sounds a bit wobbly.', { e: 'thinking' });
    await sayC('Wendell', 'They go out of tune in the trunk. So we tune each string to its own note. G, then C, then E, then A.', { e: 'prim' });
    await Promise.all([tuneUke(WEN, 'uke_w'), sleep(300).then(() => tuneUke(GUS, 'uke_g'))]);
    await sayC('Gus', 'Ooh! Now it sounds happy!', { e: 'happy' });
  },
  // "My dog has fleas": the old way to remember how a ukulele's four strings should sound
  async fleas(sayC) {
    await sayC('Wendell', 'Before we tune, here is an old ukulele trick. The four strings sound like the words: my, dog, has, fleas.', { e: 'prim' });
    for (const [s, w] of [[0, 'My...'], [1, 'dog...'], [2, 'has...'], [3, 'fleas!']]) { WEN.strumK = 1; UKE.pluck(UKE.OPEN[s], 0, .34, 0); await sayC('Wendell', w, { e: 'happy' }); }
    await sayC('Gus', 'But we don\'t even have a dog!', { e: 'silly', joke: true });
    await sayC('Wendell', 'It is only to help you remember how the strings should sound. Now, let us make ours match.', { e: 'happy' });
    await Promise.all([tuneUke(WEN, 'uke_w'), sleep(300).then(() => tuneUke(GUS, 'uke_g'))]);
    await sayC('Gus', 'My dog has fleas! Mine sounds right now!', { e: 'excited' });
  },
  // tuning by ear: the "wobble" (beats) between two notes that are nearly the same
  async wobble(sayC) {
    await sayC('Gus', 'Wendell, when I play my string with yours, it goes wah-wah-wah.', { e: 'thinking' });
    await sayC('Wendell', 'That wobble means the two notes are almost the same, but not quite. Turn your peg, slowly, and listen.', { e: 'prim' });
    GUS.play('wind', 5.4);        // his fingers turning the tuning peg
    const tn = UKE.tune.uke_g, from = tn[2] || 30; for (let k = 0; k <= 3; k++) { tn[2] = from * (1 - k / 3); WEN.strumK = 1; UKE.pluck(64, 0, .3, 0); GUS.strumK = 1; UKE.pluck(64, .01, .3, tn[2]); await sleep(1300); }
    await sayC('Gus', 'The wobble went slower and slower... and stopped!', { e: 'excited' });
    await sayC('Wendell', 'When the wobble stops, the notes match. That is how you can tune just by listening.', { e: 'happy' });
    await Promise.all([tuneUke(WEN, 'uke_w'), sleep(300).then(() => tuneUke(GUS, 'uke_g'))]);
  },
  // Gus tunes it himself: too low, too high, just right
  async goldilocks(sayC) {
    await sayC('Gus', 'Let me tune mine all by myself. Hmm. This string is too low.', { e: 'thinking' });
    const tn = UKE.tune.uke_g; tn[1] = -45; GUS.strumK = 1; UKE.pluck(60, 0, .32, tn[1]); await sleep(900);
    tn[1] = 40; GUS.strumK = 1; UKE.pluck(60, 0, .32, tn[1]); await sayC('Gus', 'Oops. Now it is too high!', { e: 'silly', joke: true });
    tn[1] = 0; GUS.strumK = 1; UKE.pluck(60, 0, .32, 0); await sayC('Gus', 'And now... just right! Like Goldilocks.', { e: 'excited' });
    await sayC('Wendell', 'Turning the peg tightens the string, and a tighter string sounds higher. Well done. Now the other three.', { e: 'happy' });
    await Promise.all([tuneUke(WEN, 'uke_w'), sleep(300).then(() => tuneUke(GUS, 'uke_g'))]);
  }
};
const UKE_WARMUPS = {
  // the C chord from the booklet, Gus's strumming pattern, then F and G7
  async chords(sayC) {
    await sayC('Wendell', 'The book says the C chord is one finger, third fret, on the A string.', { e: 'thinking', g: 'read' });
    await strumBar(WEN, 'uke_w', 'C');
    await sayC('Gus', 'Let me try! One finger... here?', { e: 'excited' });
    await strumBar(GUS, 'uke_g', 'C', 'DDUD', 92, true);
    await sayC('Gus', 'That sounded like a sleepy duck.', { e: 'silly', joke: true });
    await sayC('Wendell', 'Press a little harder, right behind the fret. Try again.', { e: 'happy' });
    await strumBar(GUS, 'uke_g', 'C');
    await sayC('Gus', 'I did it! A real C!', { e: 'excited', g: 'cheer' });
    await sayC('Gus', 'Now I teach you. Down, down, up, down. Like a bouncy walk.', { e: 'happy' });
    await strumBar(WEN, 'uke_w', 'C', 'DDDD', 70);
    await sayC('Wendell', 'That was more of a march than a bounce.', { e: 'prim', joke: true });
    await sayC('Gus', 'Wiggle your wrist! Like waving hello.', { e: 'happy' });
    await strumBar(WEN, 'uke_w', 'C', 'DDUD', 96);
    await sayC('Wendell', 'Oh. Oh, that is rather nice.', { e: 'happy' });
    await sayC('Wendell', 'The book says practise a little every day. Shall we try F, then G7?', { e: 'thinking' });
    for (const [ch, tries] of [['F', 2], ['G7', 3]]) for (let k = 0; k < tries; k++) { await strumBar(GUS, 'uke_g', ch, 'DDUD', 88, k < tries - 1); if (k === 0) await sayC('Gus', ch === 'G7' ? 'G7 is a finger twister!' : 'Almost...', { e: 'thinking' }); }
    await sayC('Wendell', 'Every try was better than the one before. That is practice.', { e: 'happy' });
  },
  // the echo game: Wendell strums a rhythm, Gus copies it
  async echo(sayC) {
    await sayC('Wendell', 'A warm-up game. I strum a rhythm, and you copy it, like an echo.', { e: 'happy' });
    const pats = [['DDDD', 84], ['DDUD', 92], ['DUDU', 100], ['DDUDUDUD', 92]];
    for (const [i, [pt, bpm]] of pats.entries()) {
      await strumBar(WEN, 'uke_w', 'C', pt, bpm); await sleep(250);
      if (i === 2) { await strumBar(GUS, 'uke_g', 'C', 'DDDD', bpm); await sayC('Gus', 'Hmm. That did not sound the same.', { e: 'thinking' }); await sayC('Wendell', 'Listen again. Down, up, down, up.', { e: 'happy' }); await strumBar(WEN, 'uke_w', 'C', pt, bpm); await sleep(250); }
      await strumBar(GUS, 'uke_g', 'C', pt, bpm); await sleep(350);
    }
    await sayC('Gus', 'I copied every one!', { e: 'excited', g: 'cheer' });
    await sayC('Wendell', 'Because you listened carefully first. Listening is half of playing music.', { e: 'happy' });
  },
  // loud and soft
  async loudsoft(sayC) {
    await sayC('Gus', 'Can I play REALLY loud?', { e: 'excited' });
    await sayC('Wendell', 'Let us try loud, and then soft.', { e: 'happy' });
    for (let k = 0; k < 4; k++) { GUS.strumK = 1; UKE.strum('uke_g', 'C', true, .55); await sleep(450); }
    await sayC('Wendell', 'In music, loud is called forte. Now, as soft as a whisper.', { e: 'prim' });
    for (let k = 0; k < 4; k++) { GUS.strumK = 1; UKE.strum('uke_g', 'C', true, .08); await sleep(600); }
    await sayC('Gus', 'Shhh. Tiptoe music.', { e: 'happy' });
    await sayC('Wendell', 'And soft is called piano. Loud bits and soft bits can make a song feel exciting, or calm.', { e: 'happy' });
  },
  // high and low
  async highlow(sayC) {
    await sayC('Wendell', 'A listening game. Is this note high, or low?', { e: 'happy' });
    WEN.strumK = 1; UKE.note('uke_w', 81, .45); await sleep(900);
    await sayC('Gus', 'High! Like a little bird.', { e: 'excited' });
    WEN.strumK = 1; UKE.note('uke_w', 60, .45); await sleep(900);
    await sayC('Gus', 'Low! Like a sleepy bear.', { e: 'silly' });
    await sayC('Wendell', 'Now watch. When I press a string closer to the body of the ukulele, the part that wiggles gets shorter.', { e: 'prim' });
    for (const n of [69, 71, 72, 74, 76]) { WEN.strumK = 1; UKE.note('uke_w', n, .42); await sleep(500); }
    await sayC('Gus', 'It went up like stairs! Shorter string, higher note!', { e: 'excited', g: 'cheer' });
    await sayC('Wendell', 'Exactly. That is how every note on a ukulele is made.', { e: 'happy' });
  },
  // fast and slow
  async tempo(sayC) {
    await sayC('Gus', 'How fast can we strum? Let\'s go super fast!', { e: 'excited' });
    await strumBar(GUS, 'uke_g', 'C', 'DUDUDUDU', 170);
    await sayC('Wendell', 'Zoom! Now let us try very slowly.', { e: 'happy' });
    await strumBar(WEN, 'uke_w', 'C', 'DDDD', 48);
    await sayC('Gus', 'That one sounds like a snail going home.', { e: 'silly', joke: true });
    await sayC('Wendell', 'How fast or slow music goes is called the tempo. A fast tempo feels lively. A slow one feels calm.', { e: 'prim' });
  }
};
async function ukuleleTime() {
  // the two songs on the sheet music take turns
  // every other time they make up their own song; in between, the next song in the book (rounds come up most often)
  const songN = +store.get('ukeSongN', 0); store.set('ukeSongN', songN + 1);
  const BOOK_ORDER = ['row', 'hotcross', 'early', 'alouette', 'baa', 'frere', 'mary', 'oldman', 'twinkle', 'row', 'clair', 'london', 'ode', 'frere', 'oldmac'];
  const song = songN % 2 ? 'own' : BOOK_ORDER[Math.floor(songN / 2) % BOOK_ORDER.length];
  if (REF.sheet && song !== 'own' && REF.sheet.tex[song]) { REF.sheet.mat.map = REF.sheet.tex[song]; REF.sheet.mat.needsUpdate = true; }
  diag('Puttering Time: ukuleles from the star trunk (' + songTitle(song) + ')'); SHOW.putterNote = { own: song === 'own', song: song === 'own' ? '' : songTitle(song) };
  const S = SHOW; SHOW.camLock = false;
  // a little out of tune after a week in the trunk
  for (const u of ['uke_w', 'uke_g']) UKE.tune[u] = [0, 1, 2, 3].map(() => (Math.random() - .5) * 60);
  const say = async (who, text, extra = {}) => { const L = guardLine({ who, say: text, ...extra }, null); if (L) await performLine(L); };
  await say('Gus', pickR(["Puttering Time! Can we go and open the star trunk?", "Wendell! The star trunk! Ukuleles!"]), { e: 'excited' });
  await say('Wendell', "Yes, let's. Carefully, please.", { e: 'happy' });
  // a record on? Wendell stops it and puts it away properly first (sleeve, cover, shelf); Gus waits for his pal
  if (typeof REC !== 'undefined' && (REC.onPlatter || REC.needle)) {
    await say('Wendell', pickR(['One moment, Gus. First the record goes back where it lives.', 'Hold on. The record player first. Everything in its right place.']), { e: 'prim' });
    await say('Gus', pickR(["Okay! I'll wait for you.", "I'm not starting without you, Wendell!"]), { e: 'happy' });
    GUS.look = WEN; SHOW.camLock = false;
    await goTo(WEN, 'records'); await WEN.walkPath([RC.gusAt.shelf]); WEN.faceToward(.3, RC.gusAt.shelf[1]);
    if (typeof recShot === 'function') recShot('hands');
    REC.atWork.add(WEN); try { await putRecordAway(WEN, { quick: .8 }); } catch (e) { diag('Record away: ' + e.message); } REC.atWork.delete(WEN);
    if (typeof recResetCam === 'function') recResetCam(); SHOW.camLock = false;
    await say('Wendell', pickR(['There. All tidy. Now, ukuleles.', 'Done. Now we can play.']), { e: 'happy' });
  }
  // hands free first: whatever they are holding gets set down somewhere sensible
  if (WEN.held() || GUS.held()) {
    // "this" or "these", and only about things really in someone's hands
    const inHand = p => [p.holding[1], p.holding[-1]].filter(k => k && (!ITEMS[k] || !ITEMS[k].obj || ITEMS[k].obj.visible !== false)), wn = inHand(WEN).length, gn = inHand(GUS).length;
    if (wn + gn >= 2) await say('Wendell', wn && gn ? 'Hands free first. Let\'s put these down somewhere sensible.' : wn ? 'Hands free first. Let me put these down somewhere sensible.' : 'Hands free first, Gus. Put those down somewhere sensible.', { e: 'prim' });
    else if (wn) await say('Wendell', 'Hands free first. Let me put this down somewhere sensible.', { e: 'prim' });
    else if (gn) await say('Wendell', 'Hands free first, Gus. Put that down somewhere sensible.', { e: 'prim' });
    await Promise.all([setDownHeld(WEN), sleep(500).then(() => setDownHeld(GUS))]);
  }
  // to the closet: open the lid, take the ukuleles and books
  await Promise.all([goTo(WEN, 'closet'), sleep(700).then(() => goTo(GUS, 'closetIn'))]);
  const T = REF.trunk; await WEN.walkPath([[T.x - .17, T.y - .43]]); await trunkOpen(WEN);
  await say('Gus', 'Ooh. It always smells like adventure in there.', { e: 'happy' });
  await trunkTake(WEN, 'uke_w', 1); await trunkTake(WEN, 'uke_book', -1);
  await WEN.walkPath([[T.x - .55, T.y - .75]]);                    // (out of Gus's way)
  await GUS.walkPath([[T.x + .2, T.y - .47]]);
  await trunkTake(GUS, 'uke_g', 1); await trunkTake(GUS, 'sheet_music', -1);
  // each to their own music stand: book on the desk, then pick the stand up
  const SW = ITEMS.stand_w.home.pos, SG = ITEMS.stand_g.home.pos;
  const prep = async (p, book, stand, at) => {
    await p.walkPath([[at.x + (p === WEN ? .1 : -.1), at.y - .5]]); p.faceToward(at.x, at.y); await sleep(300);
    p.play('reach'); await sleep(450); bookOnStand(p, book, stand); await sleep(450);
    p.play('reach'); await sleep(400); p.take(stand, -1);
  };
  await Promise.all([prep(WEN, 'uke_book', 'stand_w', SW), sleep(600).then(() => prep(GUS, 'sheet_music', 'stand_g', SG))]);
  await say('Gus', pickR(['Book on the stand, stand in my hand!', 'My music is riding on my stand!']), { e: 'happy' });
  await say('Wendell', 'Ukulele in one hand, music stand in the other. Off to the living room.', { e: 'prim' });
  // to the sofa: set the stands up in front, music facing the seats, then sit down to play
  const setUp = async (p, stand, y, node) => { await goTo(p, node); p.faceToward(3, y); await sleep(300); p.play('reach'); await sleep(450); setItemAt(p, stand, 2.27, y, 0, -Math.PI / 2); await sleep(400); p.faceToward(1, y); await sleep(350); p.sit(1.62, y, Math.PI / 2, .55); };
  await Promise.all([setUp(WEN, 'stand_w', 1.6, 'sofa1'), sleep(900).then(() => setUp(GUS, 'stand_g', 2.4, 'sofa2'))]);
  await say('Wendell', 'There. Now we can see the music and keep both hands for playing.', { e: 'happy' });
  WEN.ukePlay = 'uke_w'; GUS.ukePlay = 'uke_g'; WEN.shown = GUS.shown = null;
  SHOW.camLock = true;
  const two = () => { if (store.get('cam', 'director') === 'director') DIRECTOR.set(V(2.95, 2.0, 1.15), V(1.65, 2.0, .9), true); };
  const close = p => { if (store.get('cam', 'director') === 'director') { const h = p.headWorld(); DIRECTOR.set(V(2.45, h.y + (p === WEN ? -.25 : .25), h.z - .05), h.clone().add(V(0, 0, -.25)), true); } };
  const sayC = async (who, text, extra) => { if (Math.random() < .5) close(who === 'Wendell' ? WEN : GUS); else two(); await say(who, text, extra); };
  two();
  // getting ready: one of several ways to tune up, then one warm-up (never the same as last time)
  const freshPick = (list, key) => { const last = MEM[key]; const ok = list.filter(x => x !== last); const k = pickR(ok.length ? ok : list); MEM[key] = k; return k; };
  await UKE_TUNINGS[freshPick(Object.keys(UKE_TUNINGS), 'lastTuning')](sayC);
  await UKE_WARMUPS[freshPick(Object.keys(UKE_WARMUPS), 'lastWarmup')](sayC, two);
  // together: Gus strums the chords, Wendell picks the melody from the sheet music
  let made = null;
  if (song === 'own') {
    made = await makeOwnSong(sayC, two);
  } else if (song === 'early') {
    await sayC('Gus', 'What song is on the sheet music today?', { e: 'excited' });
    await sayC('Wendell', 'Early One Morning. A very old English folk song. People have been singing it for more than two hundred years.', { e: 'happy', g: 'read' });
    await sayC('Wendell', 'It starts: Early one morning, just as the sun was rising, I heard a maid sing in the valley below.', { e: 'happy', g: 'read' });
    await sayC('Gus', 'A morning song! We could play it for the sun tomorrow.', { e: 'excited' });
    await sayC('Gus', 'It has two new chords for me. G minor, and B flat.', { e: 'thinking' });
    await strumBar(GUS, 'uke_g', 'Gm', 'DDUD', 84, true);
    await sayC('Gus', 'G minor sounds a little bit sad. In a nice way.', { e: 'thinking' });
    await strumBar(GUS, 'uke_g', 'Bb', 'DDUD', 84, true); await strumBar(GUS, 'uke_g', 'Bb', 'DDUD', 84, true);
    await sayC('Gus', 'B flat is a big stretch! My fingers are doing yoga.', { e: 'silly', joke: true });
    await sayC('Wendell', 'Flatten your first finger across all four strings. Like a little bridge.', { e: 'happy' });
    await strumBar(GUS, 'uke_g', 'Bb', 'DDUD', 84);
    await sayC('Gus', 'There it is!', { e: 'excited', g: 'cheer' });
    await sayC('Wendell', 'Let\'s try just the first line, slowly. I play the tune, you play the chords.', { e: 'happy' });
    two(); await playEarly(16, true);
    await sayC('Gus', 'Ooh. One of your notes sounded surprised.', { e: 'thinking' });
    await sayC('Wendell', 'You\'re right. There is a little flat sign here. That note is B flat, not B. I missed it.', { e: 'prim', g: 'read' });
    await sayC('Gus', 'Nobody\'s perfect. Again!', { e: 'happy' });
    two(); await playEarly(16);
    await sayC('Wendell', 'Better! Now the whole song. Ready? One, two, three...', { e: 'happy' });
    two(); await playEarly();
    UKE.strum('uke_g', 'F', true, .25); UKE.note('uke_w', 65, .4); await sleep(1800);
  } else if (SONGBOOK[song]) {
    await playBookSong(song, sayC, two, close);
  } else {
    const twP = KOKO.use() ? renderSung('Gus', SUNG.twinkle, TWINKLE.notes, 60 / 100).catch(() => null) : null;
    await sayC('Gus', 'Let\'s play the song on the sheet music! I\'ll strum, you play the tune.', { e: 'excited' });
    await sayC('Wendell', 'Harmony. Two parts that fit together. Ready? One, two, three...', { e: 'happy' });
    await micUp(twP);
    const tw = await Promise.race([twP, sleep(30000).then(() => null)]);
    two();
    const beat = 60 / 100; if (tw) singAlong(tw, 'Gus', GUS, performance.now()).catch(() => {});
    for (let i = 0; i < TWINKLE.notes.length; i++) {
      if (i % 2 === 0) { GUS.strumK = 1; UKE.strum('uke_g', TWINKLE.chords[Math.floor(i / 2) % TWINKLE.chords.length], true, .2); }
      const n = TWINKLE.notes[i]; if (n) { WEN.strumK = 1; UKE.note('uke_w', n, .42); }
      await sleep(beat * 1000);
    }
    UKE.strum('uke_g', 'C', true, .25); UKE.note('uke_w', 60, .4); await sleep(1600);
  }
  if (!made) {
    await sayC('Gus', 'We sounded like ONE big ukulele!', { e: 'excited', g: 'cheer' });
    await sayC('Wendell', 'Because we listened to each other. That is the secret.', { e: 'happy' });
    if (Math.random() < .6) await jamTogether(sayC, two);
  }
  // the autotune microphone folds up into Gus's pocket
  if (MIC.out) { SHOW.camLock = false; await say('Gus', pickR(['Thank you, autotune microphone. Into my pocket you go.', 'Autotune microphone: folded up, and into my pocket.']), { e: 'happy' }); await micAway(); }
  // put everything back where it belongs, and close the lid
  WEN.ukePlay = GUS.ukePlay = null; SHOW.camLock = false;
  await say('Wendell', 'Now, everything back in the trunk. Lid closed.', { e: 'prim' });
  WEN.stand(); GUS.stand();
  // pick the stands back up (the music rides along) and carry everything to the closet
  for (const [p, st] of [[WEN, 'stand_w'], [GUS, 'stand_g']]) { p.faceToward(3, p.pos().y); }
  await sleep(300); WEN.play('reach'); GUS.play('reach'); await sleep(450); WEN.take('stand_w', -1); GUS.take('stand_g', -1);
  await Promise.all([goTo(WEN, 'closet'), sleep(900).then(() => goTo(GUS, 'closetIn'))]);
  const unprep = async (p, book, stand, at) => {
    await p.walkPath([[at.x + (p === WEN ? .1 : -.1), at.y - .5]]); p.faceToward(at.x, at.y); await sleep(300);
    p.play('reach'); await sleep(450); p.putBack(stand); await sleep(300);
    p.play('reach'); await sleep(400); ITEMS[book].onStand = null; p.take(book, -1);
  };
  await Promise.all([unprep(WEN, 'uke_book', 'stand_w', SW), sleep(600).then(() => unprep(GUS, 'sheet_music', 'stand_g', SG))]);
  await WEN.walkPath([[T.x - .17, T.y - .43]]);
  for (const k of ['uke_w', 'uke_book']) await trunkPut(WEN, k);
  await WEN.walkPath([[T.x - .55, T.y - .75]]);
  await GUS.walkPath([[T.x + .2, T.y - .47]]);
  for (const k of ['uke_g', 'sheet_music']) await trunkPut(GUS, k);
  if (MIC.pocket) await micFromPocket();      // out of his trouser pocket first, then into the trunk
  if (MIC.pocket || MIC.out) await trunkPut(GUS, 'autotune_mic', () => micHome());
  await GUS.walkPath([[T.x + .6, T.y - .8]]);
  await WEN.walkPath([[T.x - .17, T.y - .43]]); await trunkOpen(WEN, false);
  await say('Gus', 'Goodnight, ukuleles. See you next practice!', { e: 'happy', g: 'wave' });
  MEM.log.push({ t: Date.now(), title: 'Puttering Time: ukuleles', premise: made ? `They made up their own song on the ukuleles, "${made.title}"` : 'They played ' + songTitle(song) + (SONGBOOK[song] && SONGBOOK[song].round ? ' as a round' : '') + ' on the ukuleles from the star trunk', lesson: 'practice makes progress', element: 'none', prop: 'none', script: 'ukulele', score: 0, src: 'free' }); saveMem();
}
async function freeTime() {
  FREE.since = 0;
  FREE.count = (FREE.count || 0) + 1;
  try { const k = FREE.count % 4; if (k === 0) await playChess(); else if (k === 1) await ukuleleTime(); else if (k === 2) await artTime(); else await readingTime(); }
  catch (e) { diag('Free time: ' + e.message); }
  // whatever happens, nothing is left out of the trunk
  if (MIC.out || MIC.pocket) micHome();
  for (const p of [WEN, GUS]) { p.ukePlay = null; for (const k of ['uke_w', 'uke_g', 'uke_book', 'sheet_music', 'pencil', 'marker', 'brush_big', 'brush_small', 'palette', 'art_book', 'binder']) if (ITEMS[k] && ITEMS[k].holder === p) p.putBack(k); }
  if (REF.trunk) REF.trunk.target = 0;
  SHOW.camLock = false;
  for (const p of [WEN, GUS]) if (p.posture === 'sit') p.stand();
}
// ============================================================================
// BEDTIME AND MORNING RITUALS
// ============================================================================
const BEDS = { Gus: { name: 'Bed_Gus', y: 1.05, edgeY: 1.45, sitX: 6.95, standY: 1.78, face: Math.PI }, Wendell: { name: 'Bed_Wendell', y: 2.75, edgeY: 2.35, sitX: 7.55, standY: 2.02, face: 0 } };
const LIE_X = 7.02, LIE_Z = .72;

// ---- covers that drape over whoever is in bed: the quilt follows the shape of the body underneath ----
// Every part of a lying puppet (not the head) is measured as a box; the quilt sits just above every box and
// slopes down around it, so nothing can poke through, then hangs down over the sides of the mattress.
const _qbox = new THREE.Box3(), _qinv = new THREE.Matrix4(), _qv = new THREE.Vector3();
function bodyBoxesIn(q, p) {
  const out = []; q.pivot.updateMatrixWorld(true); _qinv.copy(q.pivot.matrixWorld).invert();
  p.root.updateMatrixWorld(true);
  p.root.traverse(o => {
    if (!o.isMesh || !o.visible) return; let n = o; while (n && n !== p.root) { if (n === p.neck) return; n = n.parent; }
    _qbox.setFromObject(o); if (_qbox.isEmpty()) return;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z1 = -1e9;
    for (const cx of [_qbox.min.x, _qbox.max.x]) for (const cy of [_qbox.min.y, _qbox.max.y]) for (const cz of [_qbox.min.z, _qbox.max.z]) {
      _qv.set(cx, cy, cz).applyMatrix4(_qinv); x0 = Math.min(x0, _qv.x); x1 = Math.max(x1, _qv.x); y0 = Math.min(y0, _qv.y); y1 = Math.max(y1, _qv.y); z1 = Math.max(z1, _qv.z); }
    out.push([x0, x1, y0, y1, z1]);
  });
  return out;
}
function drapeQuilt(q, dt) {
  if (!q.geo) return;
  q.t = (q.t || 0) - dt;
  if (q.t <= 0) {
    q.t = .15; const boxes = [];
    for (const p of [WEN, GUS]) { const pp = p.pos(); if (Math.abs(pp.y - q.loc[1]) < .55 && pp.x > q.loc[0] - 1.1 && pp.x < q.loc[0] + 1.1 && (p.posture === 'lie' || p.trans)) boxes.push(...bodyBoxesIn(q, p)); }
    // heights: the body's own top where it is, a soft slope around it, then smoothed so it looks like cloth
    const n = q.n, base = q.base, k = Math.max(.05, q.k), drape = .17, raw = q.raw || (q.raw = new Float32Array(n)), core = q.core || (q.core = new Float32Array(n));
    for (let i = 0; i < n; i++) {
      const x = q.x0[i], y = q.y0[i] * k + q.pivotY * (1 - k) - (q.slide || 0); let h = base, c = base;
      for (const [bx0, bx1, by0, by1, bz] of boxes) { const dx = Math.max(bx0 - x, 0, x - bx1), dy = Math.max(by0 - y, 0, y - by1), d = Math.hypot(dx, dy), top = bz + .035;
        if (d === 0) c = Math.max(c, top); if (d < drape) { const f = d / drape; h = Math.max(h, top - (top - base) * f * f * (3 - 2 * f)); } }
      raw[i] = h; core[i] = c;
    }
    const W = q.cols + 1, H = q.rows + 1, tg = q.tg || (q.tg = new Float32Array(n)), tmp = new Float32Array(n); tg.set(raw);
    for (let pass = 0; pass < 2; pass++) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let s = 0, m = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const ii = i + a, jj = j + b; if (ii >= 0 && ii < W && jj >= 0 && jj < H) { s += tg[jj * W + ii]; m++; } } tmp[j * W + i] = s / m; } tg.set(tmp); }
    for (let i = 0; i < n; i++) { let h = Math.max(tg[i], core[i]); const over = Math.abs(q.x0[i]) - q.halfW; if (over > 0) h = Math.max(.33, h - over * 3.2);
      // covers pushed down toward the foot: the part past the end of the mattress hangs down over it
      const overF = (q.footY ?? -.975) - (q.y0[i] * k + q.pivotY * (1 - k) - (q.slide || 0)); if (overF > 0) h = Math.max(.3, h - overF * 3.2); tg[i] = h; }
  }
  if (!q.tg) return;
  const pos = q.geo.attributes.position.array, a = Math.min(1, dt * 8); let changed = false;
  for (let i = 0; i < q.n; i++) { const z = pos[i * 3 + 2], t = q.tg[i]; if (Math.abs(t - z) > 1e-5) { pos[i * 3 + 2] = t > z ? Math.max(z + (t - z) * a, t - .004) : z + (t - z) * a; changed = true; } }
  if (changed) { q.geo.attributes.position.needsUpdate = true; q.geo.computeVertexNormals(); }
}
// the covers: target is how much of the bed they cover (1 all of it, .82 up to the chin, .32 thrown back). Thrown back, they go
// toward the FOOT of the bed, the way you push covers off to get out (or in): the quilt gathers there, its foot end staying put
function quilt(who, target, lift) {
  const q = REF.quilts && REF.quilts[BEDS[who].name]; if (!q) return;
  q.target = target; q.before = null; if (lift != null) q.liftT = lift;
  q.slideT = target < .6 ? (q.pivotY - (q.footY ?? -.975)) * (1 - target) : 0;      // (the quilt scales about the head end: slide it down by as much, and its foot end stays at the foot)
}
function capsOn(p, on) {
  p.cap.visible = on;
  if (p === GUS) { p.beanie.visible = !on; REF.standBeanie.visible = on; REF.standCapG.visible = !on; }
  else REF.standCapW.visible = !on;
}
const camStars = () => DIRECTOR.set(V(6.05, 1.9, 1.8), V(8.0, 1.9, 1.05), false);
const camBeds = () => DIRECTOR.set(V(5.3, .35, 1.35), V(7.5, 2.0, .75), false);
async function hatSwap(p, on) {
  const [hx, hy] = REF.hatStand, spot = freeSpotNear(hx + .55, hy - .05, other(p).move ? null : other(p).pos(), .62, .8) || [hx + .55, hy - .05];
  await p.walkPath([spot]); p.faceToward(hx, hy);
  if (p === GUS) { p.play('hat'); await sleep(650); p.beanie.visible = !on; await sleep(500); p.play('reach'); await sleep(550); if (on) REF.standBeanie.visible = true; else REF.standBeanie.visible = false; REF.standCapG.visible = !on; await sleep(300); }
  else { p.play('reach'); await sleep(550); REF.standCapW.visible = !on; await sleep(300); }
  p.play('hat'); await sleep(650); p.cap.visible = on; if (p === GUS && !on) p.beanie.visible = true; await sleep(500);
}
async function intoBed(p) {
  const B = BEDS[p.name];
  await p.walkPath([[B.sitX, B.standY]]); p.faceToward(B.sitX, B.y);
  p.play('reach'); await sleep(400); quilt(p.name, .32, 0); SFX.sheets(true); await sleep(900);    // pull back the covers
  p.sit(B.sitX, B.edgeY, B.face, .58); await sleep(1100);                                         // sit on the edge
  await p.toLie(LIE_X, B.y, LIE_Z, 2.4);                                                          // swing round and lie down
  quilt(p.name, .82, .2); SFX.sheets(false); await sleep(600);                                    // covers up to the chin
}
async function outOfBed(p) {
  const B = BEDS[p.name];
  quilt(p.name, .32, 0); SFX.sheets(true); await sleep(700);
  await p.fromLie(B.sitX, B.edgeY, B.face, .58, 2.4); await sleep(700);
  p.stand(); p.setPlace(B.sitX, B.standY, B.face); p.posture = 'stand';
}
const STAR_TALKS = [
  [['Gus', "Wendell? Let's count the stars."], ['Wendell', 'One... two... three...'], ['Gus', 'That one looks like a sheep.'], ['Wendell', 'Stars are not sheep, Gus.'], ['Gus', 'A sleepy sheep. Four... five...'], ['Wendell', 'Six... seven...'], ['Gus', 'Eight... nine... ten-ish...']],
  [['Wendell', "Let's count the stars until we're sleepy."], ['Gus', "I'll start! One, two, three, nine!"], ['Wendell', 'Four comes after three, Gus.'], ['Gus', 'Oh. Four... five... six...'], ['Wendell', 'Seven... eight...'], ['Gus', "That purple cloud is my favourite."], ['Wendell', 'Mine too. Nine... ten...']],
  [['Gus', 'Which star is the brightest?'], ['Wendell', 'That one, I think. Shall we count the rest?'], ['Gus', 'One for every good thing today!'], ['Wendell', 'One... two... three...'], ['Gus', 'Four... five...'], ['Wendell', 'Six...'], ['Gus', 'Sev... en...']],
  [['Wendell', 'Gus, are you counting the stars?'], ['Gus', "Yep. I'm up to... um... lots."], ['Wendell', "Let's start again. Slowly. One..."], ['Gus', 'Two...'], ['Wendell', 'Three...'], ['Gus', 'Four... the sleepy one...'], ['Wendell', 'Five...']]
];
// ---- the bedtime star tour: real constellations in tonight's Ottawa sky, pointed out with Wendell's laser ----
// Each line: [who, words, what happens]. 'L' traces the figure with the laser, 'L:Star' points at one star,
// 'P' follows the Big Dipper's pointer stars to Polaris. All facts are real and kept simple for kids.
const CTALK = {
  ursamajor: [['Wendell', "That's the Big Dipper. Seven stars, like a giant soup ladle.", 'L'], ['Gus', 'Soup! Is it tomato?'], ['Wendell', 'The two stars at the end of the cup point to the North Star. Travellers use them to find north.', 'P'], ['Wendell', 'The Anishinaabe people call these stars Ojiig, the fisher.', 'L'], ['Gus', 'And from Ottawa, it never sets! It just goes round and round all night.']],
  ursaminor: [['Wendell', "See the star at the end of the Little Dipper's handle? That's Polaris, the North Star.", 'L:Polaris'], ['Gus', 'Is it the brightest star?'], ['Wendell', 'Not even close! But it hardly moves. All the other stars circle around it.', 'L'], ['Gus', 'Like us going round and round the kitchen looking for snacks.']],
  cassiopeia: [['Wendell', "That's Cassiopeia. Five stars in a W.", 'L'], ['Gus', 'W for Wendell!'], ['Wendell', 'Later tonight she turns over and makes an M. From Ottawa, she never sets.'], ['Gus', 'M for... more jam.']],
  cepheus: [['Wendell', 'That little house shape is Cepheus, the king.', 'L'], ['Gus', 'A star house! Does it have a kitchen?'], ['Wendell', 'One of its stars slowly brightens and dims, about every five days. Stars like it help scientists measure how far away galaxies are.', 'L:del Cep'], ['Gus', 'A star that breathes in and out. Like me when I sleep.']],
  draco: [['Wendell', 'That long wiggly line is Draco, the dragon, curling round the Little Dipper.', 'L'], ['Gus', 'A dragon! Is it a friendly one?'], ['Wendell', 'Very. Its star Thuban was the North Star when the pyramids in Egypt were built.', 'L:Thuban'], ['Gus', 'So the North Star can change? Sneaky.']],
  orion: [['Wendell', "Look, Gus. Three stars in a row. That's Orion's belt.", 'L:Alnilam'], ['Gus', 'Orion wears a belt? Does he have suspenders too?'], ['Wendell', 'Just the belt. The orange star at his shoulder is Betelgeuse. It is so big it could swallow the whole path of Mars around the sun.', 'L:Betelgeuse'], ['Gus', 'And the blue one by his knee?'], ['Wendell', "That's Rigel. Blue stars are hotter than orange ones. A star's colour is like a thermometer.", 'L:Rigel']],
  taurus: [['Wendell', "That orange star is Aldebaran, the eye of Taurus the bull.", 'L'], ['Gus', 'And look, a tiny fuzzy bunch of stars!', 'L:Alcyone'], ['Wendell', 'The Pleiades. People call them the Seven Sisters. Most eyes see six or seven, but there are more than a thousand stars in there.'], ['Gus', 'A star sleepover!']],
  gemini: [['Wendell', 'Those two bright stars side by side are Castor and Pollux, the Gemini twins.', 'L'], ['Gus', 'Twins! Which one is older?'], ['Wendell', 'Funny thing. Castor is really six stars together. Pollux is just one big orange star.', 'L:Pollux'], ['Gus', 'Not very twin-like, then.'], ['Wendell', 'In December, shooting stars seem to fly out from here. That is the Geminid meteor shower.']],
  canismajor: [['Wendell', "That's Sirius, the brightest star in the whole night sky. It's in Canis Major, the big dog.", 'L:Sirius'], ['Gus', 'The dog star! Good boy, Sirius.'], ['Wendell', 'When it is low, it twinkles all different colours, because its light wobbles through our air.', 'L']],
  auriga: [['Wendell', "That yellow star is Capella, in Auriga.", 'L:Capella'], ['Gus', 'It looks like one star.'], ['Wendell', 'It is really a family of four stars, much too close together for our eyes to split.'], ['Gus', 'A tiny star family. Like the Thimblewhistles!'], ['Wendell', 'Hmm. Well, at least we know Capella is real.']],
  perseus: [['Wendell', "That's Perseus. And see that star? Algol. It winks.", 'L:Algol'], ['Gus', 'Stars can wink?'], ['Wendell', 'Every few days, a dimmer star passes in front of it, so it fades for a few hours. Then it brightens again.'], ['Gus', 'Wink. Wink. I can do that too.']],
  andromeda: [['Wendell', 'Follow these stars up from the square. There is a faint smudge there.', 'L'], ['Gus', 'A smudge? Should we wipe it?'], ['Wendell', "It's the Andromeda Galaxy. A whole other galaxy, full of stars, about two and a half million light-years away."], ['Wendell', 'It is the farthest thing you can see with just your eyes.'], ['Gus', 'Its light is even older than your jazz records!']],
  pegasus: [['Wendell', 'See the four stars making a big square? That is the Great Square of Pegasus, the flying horse.', 'L'], ['Gus', 'A horse with wings! Where is his tail?'], ['Wendell', 'You have to imagine some of him. Constellations are pictures people made by joining up the stars.'], ['Gus', 'Dot to dot! My favourite.']],
  aries: [['Wendell', 'Those three stars are Aries, the ram.', 'L'], ['Gus', 'Baa. A very small ram.'], ['Wendell', 'Small, but famous. It is one of the twelve zodiac constellations. Every spring, the sun passes in front of it.']],
  lyra: [['Wendell', 'That bright blue-white star is Vega, in Lyra, the little harp.', 'L:Vega'], ['Gus', 'Can it play a song?'], ['Wendell', 'Not really. But in about twelve thousand years, Vega will be our North Star.', 'L'], ['Gus', "I'll set an alarm."]],
  cygnus: [['Wendell', "That's Cygnus, the swan, flying along the Milky Way. Some people call it the Northern Cross.", 'L'], ['Gus', 'A swan made of stars. Fancy.'], ['Wendell', 'The star at its beak, Albireo, looks like one star. In a telescope it is two: one gold and one blue.', 'L:Albireo'], ['Gus', 'Gold and blue. Like my toque and my jam!']],
  aquila: [['Wendell', 'That bright star is Altair, in Aquila the eagle.', 'L:Altair'], ['Gus', 'Does it fly fast?'], ['Wendell', 'It spins fast! Altair turns all the way around in about nine hours. It spins so fast, it bulges in the middle.'], ['Gus', 'Like me after pancakes.']],
  bootes: [['Wendell', 'Follow the curve of the Big Dipper handle... arc to Arcturus!', 'L:Arcturus'], ['Gus', 'Arc to Arcturus! That is fun to say.'], ['Wendell', "Arcturus is an orange giant. In 1933, its starlight was used to switch on the lights at the World's Fair in Chicago.", 'L'], ['Gus', 'A star that turned on the lights. Show-off.']],
  coronaborealis: [['Wendell', 'That little half-circle is Corona Borealis, the northern crown.', 'L'], ['Gus', 'A crown! I would wear it over my toque.'], ['Wendell', 'Its brightest star is Alphecca. Some call it the pearl of the crown.', 'L:Alphecca']],
  leo: [['Wendell', 'See the stars like a backwards question mark? That is the mane of Leo, the lion.', 'L'], ['Gus', 'Roar! A very curious lion.'], ['Wendell', "The bright one at the bottom is Regulus, the lion's heart. Every November, the Leonid shooting stars seem to come from here.", 'L:Regulus']],
  scorpius: [['Wendell', 'Low in the south, that red star is Antares, the heart of Scorpius.', 'L:Antares'], ['Gus', 'It looks a bit like Mars.'], ['Wendell', 'That is what its name means: rival of Mars. It is a huge red star.', 'L']],
  sagittarius: [['Wendell', 'Those stars make a teapot. It is part of Sagittarius.', 'L'], ['Gus', 'Is the tea ready?'], ['Wendell', 'Above the spout is the middle of our own galaxy, the Milky Way. Like steam coming out of the pot.']]
};
// more talks for each constellation (CTALK holds the first one): the tour picks one he hasn't just given, so the same sky
// on a run of nights gets different stories. Each talk: Wendell points first (laser cue), and every fact is a real one.
const CTALK_MORE = {
  ursamajor: [
    [['Wendell', 'The Big Dipper again. See the middle star of the handle?', 'L:Mizar'], ['Gus', 'There are two! A big one and a tiny one.'], ['Wendell', 'Mizar and Alcor. People called them the horse and rider. Long ago, seeing the tiny one was an eye test.', 'L:Alcor'], ['Gus', 'I passed! Do I get a sticker?'], ['Wendell', 'You get a goodnight. Which is better.']],
    [['Wendell', 'In England, where I was born, we call these seven stars the Plough.', 'L'], ['Gus', 'A plough? It looks like a pot to me.'], ['Wendell', 'They are only part of a much bigger picture: Ursa Major, the Great Bear. The handle is her tail.', 'L:Alkaid'], ['Wendell', 'And five of these stars are travelling through space together, like a family on a walk.'], ['Gus', 'A bear with a very long tail. And a family walking in it.']],
  ],
  ursaminor: [
    [['Wendell', 'Polaris again, at the tip of the Little Dipper.', 'L:Polaris'], ['Wendell', 'Here is a trick. How high it sits tells you how far north you are. From Ottawa, it is about halfway up the sky.'], ['Gus', 'And at the North Pole?'], ['Wendell', 'Straight overhead. Right above Santa\'s workshop.'], ['Gus', 'He has the best view.']],
    [['Wendell', 'Those two stars at the end of the Little Dipper\'s cup are called the Guardians of the Pole.', 'L:Kochab'], ['Gus', 'Guardians! Do they have swords?'], ['Wendell', 'No. They just march around Polaris all night, like guards on duty.', 'L'], ['Wendell', 'Most of the Little Dipper is faint. City lights can hide all but a few of its stars.'], ['Gus', 'Turn off Ottawa! We are trying to see.']],
  ],
  cassiopeia: [
    [['Wendell', 'There is Cassiopeia, the queen, sitting on her throne.', 'L'], ['Gus', 'A queen! Does she have a crown?'], ['Wendell', 'In 1572, a brand-new star blazed up right here. It was so bright, people saw it in the daytime.', 'L'], ['Gus', 'In the daytime! Where did it go?'], ['Wendell', 'It was a star exploding. It faded away after about a year and a half.']],
    [['Wendell', 'Cassiopeia and the Big Dipper sit on opposite sides of the North Star.', 'L'], ['Gus', 'Like us at the dinner table.'], ['Wendell', 'Exactly. When one is high, the other is low. They take turns, all night, all year.'], ['Gus', 'They should share. Like we share the last cookie.'], ['Wendell', 'We do not share the last cookie, Gus.']],
  ],
  cepheus: [
    [['Wendell', 'Cepheus, the king, is married to Queen Cassiopeia, right next door.', 'L'], ['Gus', 'A royal star house.'], ['Wendell', 'Near the bottom is a very red star the astronomer William Herschel called the Garnet Star. It is one of the biggest stars we know.', 'L'], ['Gus', 'A giant red jewel. Can I keep it?']],
    [['Wendell', 'See the star at the top of the king\'s house? That is Errai.', 'L:Errai'], ['Gus', 'Errai. Sounds like a sneeze.'], ['Wendell', 'Earth wobbles slowly, like a spinning top. In about two thousand years, Errai will take a turn as the North Star.'], ['Gus', 'Then it gets to be the North Star for a while. Fair is fair.']],
  ],
  draco: [
    [['Wendell', 'Those two stars are the eyes of Draco the dragon.', 'L:Eltanin'], ['Gus', 'He is looking at us!'], ['Wendell', 'Every October, a little shower of shooting stars seems to come from his head. The Draconids.', 'L:Rastaban'], ['Gus', 'A dragon that breathes shooting stars. Best dragon ever.']],
    [['Wendell', 'Draco is long. He wriggles nearly halfway around the North Star.', 'L'], ['Gus', 'What is he doing up there?'], ['Wendell', 'In the old Greek story, a dragon guarded a tree of golden apples.'], ['Gus', 'I would guard a tree of golden jam.'], ['Wendell', 'Of course you would.']],
  ],
  orion: [
    [['Wendell', 'Hanging down from Orion\'s belt is his sword. See the fuzzy middle star?', 'L:Alnilam'], ['Gus', 'It is blurry!'], ['Wendell', 'That is the Orion Nebula. A huge glowing cloud where new stars are being born right now.'], ['Gus', 'A star nursery! Are they crying?'], ['Wendell', 'Very quietly. It is more than a thousand light-years away.']],
    [['Wendell', 'Orion\'s belt is a pointer. Follow it down and left...', 'L:Mintaka'], ['Wendell', '...and you land on Sirius, the brightest star of all.', 'L:Sirius'], ['Gus', 'And the other way?'], ['Wendell', 'Up and right, to Aldebaran, the orange eye of the bull.', 'L:Aldebaran'], ['Gus', 'A belt that points. Mine just holds up my trousers.']],
  ],
  taurus: [
    [['Wendell', 'See the V shape of stars around Aldebaran? That is the face of Taurus the bull.', 'L'], ['Gus', 'A bull with a V face. Very serious.'], ['Wendell', 'That V is the Hyades, a cluster of stars. Aldebaran only looks like part of it. It is much closer to us.', 'L:Aldebaran'], ['Gus', 'Aldebaran is photobombing!']],
    [['Wendell', 'This star marks the tip of the bull\'s horn.', 'L:zet Tau'], ['Wendell', 'Just beside it is a cloud left over from a star that exploded. People in China saw the explosion in the year 1054.'], ['Gus', 'Did they write it down?'], ['Wendell', 'They did. It was bright enough to see in the daytime for weeks.'], ['Gus', 'A thousand-year-old explosion. Cool.']],
  ],
  gemini: [
    [['Wendell', 'Here are the Gemini twins again. Castor and Pollux are their heads.', 'L'], ['Gus', 'Where are their feet?'], ['Wendell', 'Down here. And near their feet, in 1781, William Herschel discovered a new planet: Uranus.', 'L:Alhena'], ['Gus', 'Uranus! From our Holst record!'], ['Wendell', 'Exactly. The magician.']],
    [['Wendell', 'Pollux, the brighter twin, is an orange giant star.', 'L:Pollux'], ['Gus', 'Is it alone up there?'], ['Wendell', 'No. Astronomers found a giant planet going round it. Bigger than Jupiter.'], ['Gus', 'A planet for a star twin. I want a planet.'], ['Wendell', 'You have one. You are standing on it.']],
  ],
  canismajor: [
    [['Wendell', 'Sirius, the dog star, is one of our closest neighbours. Its light takes under nine years to get here.', 'L:Sirius'], ['Gus', 'So that light left when I was small!'], ['Wendell', 'And Sirius has a tiny partner, a white dwarf about the size of Earth. People call it the Pup.'], ['Gus', 'The dog star has a puppy! Best star family.']],
    [['Wendell', 'Long ago in Egypt, people watched for Sirius to rise just before sunrise.', 'L:Sirius'], ['Gus', 'Why? Were they early birds?'], ['Wendell', 'Because it meant the river Nile would soon flood and water their fields.', 'L'], ['Wendell', 'And because Sirius rises with the sun in summer, we still call the hottest days the dog days of summer.'], ['Gus', 'Hot dogs. Hot dog days.']],
  ],
  canisminor: [
    [['Wendell', 'That bright star is Procyon, in Canis Minor, the little dog.', 'L:Procyon'], ['Gus', 'Where is the rest of the dog?'], ['Wendell', 'There isn\'t much. Canis Minor is just two stars joined by a line.', 'L'], ['Gus', 'The simplest dog ever drawn. I could draw that.']],
    [['Wendell', 'Procyon\'s name means "before the dog".', 'L:Procyon'], ['Gus', 'Before which dog?'], ['Wendell', 'The big dog, Sirius. From here, Procyon rises a little earlier, like it\'s running ahead.'], ['Gus', 'The little dog always runs ahead. Little brothers do that too.']],
    [['Wendell', 'Join three bright stars. Procyon...', 'L:Procyon'], ['Wendell', '...Sirius...', 'L:Sirius'], ['Wendell', '...and Betelgeuse. That makes the Winter Triangle.', 'L:Betelgeuse'], ['Gus', 'A triangle in the sky! Like a slice of cosmic pie.']],
  ],
  auriga: [
    [['Wendell', 'Auriga is a charioteer, holding a little goat. Capella\'s name means the little she-goat.', 'L:Capella'], ['Gus', 'A goat star. Baa.'], ['Wendell', 'And this star beside her is very strange. Every 27 years, a huge dark cloud passes in front of it for almost two years.', 'L:eps Aur'], ['Gus', 'A two-year eclipse! That is a long blink.']],
    [['Wendell', 'On winter evenings in Ottawa, Capella is almost right over our heads.', 'L:Capella'], ['Gus', 'Right over the house?'], ['Wendell', 'Very nearly. It is one of the brightest stars, and it shines yellow, a lot like our sun.', 'L'], ['Gus', 'Our own overhead lamp. Thanks, Capella.']],
  ],
  perseus: [
    [['Wendell', 'Every August, the best shooting stars of summer seem to fly out of Perseus.', 'L'], ['Gus', 'The Perseids!'], ['Wendell', 'Good. They are bits of dust left behind by a comet. Earth drives through its trail every year.', 'L:Mirfak'], ['Gus', 'We drive through comet dust? Space windshield wipers, please.']],
    [['Wendell', 'In the old Greek story, Perseus was the hero who rescued Princess Andromeda.', 'L'], ['Gus', 'Andromeda is right over there!'], ['Wendell', 'Well spotted. Around his brightest star, Mirfak, is a little cluster of stars. Binoculars make it sparkle.', 'L:Mirfak'], ['Gus', 'Can we get binoculars? For science.']],
  ],
  andromeda: [
    [['Wendell', 'The Andromeda Galaxy is coming towards us.', 'L'], ['Gus', 'Coming here?! When?'], ['Wendell', 'In about four or five billion years, it will meet our Milky Way and they will slowly join into one giant galaxy.'], ['Gus', 'A galaxy hug. We have time to tidy up first.']],
    [['Wendell', 'This star, Almach, looks like one star.', 'L:Almach'], ['Gus', 'But it\'s not, is it?'], ['Wendell', 'Clever boy. In a telescope it is two: a golden one and a blue one.'], ['Wendell', 'And this corner star, Alpheratz, is shared with Pegasus. It belongs to both pictures.', 'L:Alpheratz'], ['Gus', 'A shared star. Like a shared jar of jam.']],
  ],
  pegasus: [
    [['Wendell', 'Here is a game. How many stars can you see inside the Great Square?', 'L'], ['Gus', 'Um... none?'], ['Wendell', 'Hardly any. People count them to tell how dark the sky is. More stars means a darker sky.'], ['Gus', 'So our ceiling has a very dark sky. Five stars for the projector.']],
    [['Wendell', 'This star at the end is Enif, the nose of Pegasus.', 'L:Enif'], ['Gus', 'A horse nose! Boop.'], ['Wendell', 'Somewhere in Pegasus, in 1995, astronomers found the first planet going round a star like our sun.'], ['Gus', 'In Pegasus! A horse that found a planet.']],
  ],
  aries: [
    [['Wendell', 'Hamal is the brightest star in Aries, the ram.', 'L:Hamal'], ['Gus', 'A ram with one shiny horn.'], ['Wendell', 'In the Greek story, this ram had a fleece made of gold.', 'L'], ['Gus', 'A golden sweater! That ram was fancy.']],
    [['Wendell', 'Two thousand years ago, the sun sat in Aries on the first day of spring.', 'L'], ['Gus', 'And now?'], ['Wendell', 'Now it is in the next constellation over, Pisces. Earth slowly wobbles, like a spinning top, so the stars seem to drift.'], ['Gus', 'Earth wobbles? I feel fine.']],
  ],
  lyra: [
    [['Wendell', 'Vega was the first star ever photographed, apart from the sun. That was in 1850.', 'L:Vega'], ['Gus', 'Did it smile for the camera?'], ['Wendell', 'It twinkled. And in Lyra there is a little smoke ring, the Ring Nebula, puffed out by a dying star.', 'L'], ['Gus', 'A star blowing smoke rings. Very jazzy.']],
    [['Wendell', 'This faint star next to Vega is called the Double Double.', 'L:eps Lyr'], ['Gus', 'Why double double?'], ['Wendell', 'Sharp eyes see two stars. A telescope shows each of those is two more. Four stars in one!'], ['Gus', 'Double double. Like when I take two cookies, twice.']],
  ],
  cygnus: [
    [['Wendell', 'The swan\'s tail is Deneb. It looks ordinary, but it is enormously bright.', 'L:Deneb'], ['Gus', 'It doesn\'t look so bright.'], ['Wendell', 'Because it is so far away. More than a thousand light-years. Up close, it would outshine our sun many thousands of times.'], ['Gus', 'Turn it down! People are sleeping.']],
    [['Wendell', 'Deneb, Vega and Altair make a big shape called the Summer Triangle.', 'L:Deneb'], ['Gus', 'Another triangle. The sky likes triangles.'], ['Wendell', 'And somewhere in Cygnus is one of the first black holes ever found.', 'L'], ['Gus', 'A black hole! Hold onto your toque.'], ['Wendell', 'It is very, very far away. Your toque is safe.']],
  ],
  aquila: [
    [['Wendell', 'Altair is one of the closest bright stars. Its light takes about seventeen years to reach us.', 'L:Altair'], ['Gus', 'Seventeen! That light is older than me.'], ['Wendell', 'The two stars beside it are the eagle\'s shoulders, as it flies along the Milky Way.', 'L']],
    [['Wendell', 'In an old story from China and Japan, Altair and Vega are two friends kept apart by a river of stars.', 'L:Altair'], ['Gus', 'The Milky Way is the river?'], ['Wendell', 'Yes. And once a year, birds make a bridge so they can meet. People celebrate it with a summer festival.', 'L:Vega'], ['Gus', 'A bird bridge. I hope the birds get snacks.']],
  ],
  bootes: [
    [['Wendell', 'Boötes, the herdsman, looks like a kite. Arcturus is where the string would be.', 'L'], ['Gus', 'A kite in the sky! Who is flying it?'], ['Wendell', 'This star, Izar, is two stars: orange and green-blue. Its old nickname means the most beautiful.', 'L:Izar'], ['Gus', 'Most beautiful star. Sorry, Sirius.']],
    [['Wendell', 'Arcturus is the brightest star in the northern half of the sky.', 'L:Arcturus'], ['Gus', 'Brighter than Vega?'], ['Wendell', 'Just a bit. And it is a speedy one. It moves across the sky faster than most bright stars, over thousands of years.'], ['Gus', 'A speedy star. Zoom.']],
  ],
  coronaborealis: [
    [['Wendell', 'The northern crown again. In the Greek story, it was a crown thrown up into the sky to become stars.', 'L'], ['Gus', 'Someone threw a crown? Butterfingers.'], ['Wendell', 'It was a wedding present for a princess called Ariadne.'], ['Gus', 'Nice present. Better than socks.']],
    [['Wendell', 'Count the stars in the crown. One, two, three...', 'L'], ['Gus', 'Four, five, six, seven!'], ['Wendell', 'Seven, in a half circle. The bright one\'s name comes from old Arabic words for a broken ring.', 'L:Alphecca'], ['Gus', 'A broken ring. Maybe I can glue it.']],
  ],
  leo: [
    [['Wendell', 'Leo\'s tail ends at this star, Denebola.', 'L:Denebola'], ['Gus', 'The lion has a tail star!'], ['Wendell', 'And Regulus, his heart, spins so fast it is squashed, wider round the middle than top to bottom.', 'L:Regulus'], ['Gus', 'A squashed star. Like my sandwich in my backpack.']],
    [['Wendell', 'Some people call the backwards question mark the Sickle.', 'L'], ['Gus', 'Like a farmer\'s sickle?'], ['Wendell', 'Yes. In 1833, so many Leonid shooting stars fell from here that people thought every star was falling.'], ['Gus', 'Were they?'], ['Wendell', 'No. All the stars were still there the next night. Just like tonight.']],
  ],
  scorpius: [
    [['Wendell', 'In the Greek story, Scorpius the scorpion chased Orion the hunter.', 'L'], ['Gus', 'Did he catch him?'], ['Wendell', 'Never. They were put on opposite sides of the sky. When Scorpius rises, Orion sets.', 'L:Antares'], ['Gus', 'Still running, after all this time. Go, Orion!']],
    [['Wendell', 'From Ottawa, the scorpion\'s tail scrapes along the ground in the south.', 'L:Shaula'], ['Gus', 'Can we see the stinger?'], ['Wendell', 'Only just. Farther south, the whole tail curls up high into the sky.'], ['Wendell', 'And Antares is so big, if it sat where our sun is, it would swallow Mars.', 'L:Antares'], ['Gus', 'Mars would not like that.']],
  ],
  sagittarius: [
    [['Wendell', 'Sagittarius is an archer, half person, half horse. His arrow points at the scorpion.', 'L'], ['Gus', 'Is he going to fire it?'], ['Wendell', 'He has been aiming for thousands of years.', 'L:Kaus Australis'], ['Gus', 'Very patient. I would have let go by now.']],
    [['Wendell', 'Look just above the teapot\'s spout. That is toward the very middle of our galaxy.', 'L:Alnasl'], ['Gus', 'What is in the middle?'], ['Wendell', 'A giant black hole. In 2022, astronomers made the first picture of it.'], ['Gus', 'A photo of a black hole! Was it dark?'], ['Wendell', 'It was a glowing ring around a dark middle. Like a doughnut.']],
  ],
};
// all the talks for a constellation (the first in CTALK, then the extras)
const CTALKS = Object.fromEntries([...new Set([...Object.keys(CTALK), ...Object.keys(CTALK_MORE)])].map(k => [k, [CTALK[k], ...(CTALK_MORE[k] || [])].filter(Boolean)]));
// pick a talk for a constellation, never the one he gave last time
function pickTalk(k) {
  const all = CTALKS[k]; if (!all || !all.length) return null;
  const seen = MEM.talkSeen || (MEM.talkSeen = {}); let i = Math.floor(Math.random() * all.length);
  if (all.length > 1 && i === seen[k]) i = (i + 1 + Math.floor(Math.random() * (all.length - 1))) % all.length;
  seen[k] = i; saveMem(); return all[i];
}
const PTALK = {
  Jupiter: [['Gus', "That bright one isn't twinkling!", 'L'], ['Wendell', 'Good noticing. That is Jupiter, a planet. Planets shine steady. Stars twinkle.'], ['Gus', 'Jupiter is so big, all the other planets could fit inside it.']],
  Saturn: [['Wendell', 'That steady golden dot is Saturn, a planet.', 'L'], ['Gus', 'The one with rings!'], ['Wendell', 'Yes. Rings made of ice and rock, billions of pieces, all going round and round.']],
  Mars: [['Wendell', "The reddish one that doesn't twinkle is Mars.", 'L'], ['Gus', 'Why is it red?'], ['Wendell', 'Rusty dust. The whole planet is covered in it.'], ['Gus', 'A rusty planet. Like my bike.']],
  Venus: [['Gus', 'Whoa, that one is super bright!', 'L'], ['Wendell', 'That is Venus, the brightest planet. People call it the evening star, but it is not a star at all.']]
};
function moonTalk(ph) {
  const k = ph.lit, w = ph.waxing;
  const name = k > .97 ? 'a full moon' : k < .45 ? (w ? 'a waxing crescent' : 'a waning crescent') : k < .55 ? (w ? 'a first quarter moon' : 'a last quarter moon') : (w ? 'a waxing gibbous moon' : 'a waning gibbous moon');
  const more = k > .97 ? 'The sun is lighting up the whole side we can see.' : w ? 'Each night, a little more of it gets lit up, until it is full.' : 'Each night a little less is lit, until it is a new moon.';
  return [['Gus', k > .97 ? 'The moon is all round tonight!' : 'Look, the moon!', 'MOON'], ['Wendell', `That is ${name}. ${more}`], ['Wendell', "The moon doesn't make its own light. It is sunlight, bouncing off it."], ['Gus', 'A giant space mirror. Night, moon.']];
}
const SHEEP_BITS = [
  [['Gus', 'I think I see a sheep.', 'SHEEP'], ['Wendell', 'Gus, there is no sheep constellation.'], ['Gus', 'Then where is that one going?'], ['Wendell', "I didn't see anything. I need to sleep."]],
  [['Gus', 'I think I see a sheep.', 'SHEEP'], ['Wendell', 'There are no sheep in the sky.'], ['Gus', 'It just jumped over the Milky Way.'], ['Wendell', 'Goodnight, Gus.']],
  [['Gus', 'I think I see a sheep.', 'SHEEP'], ['Wendell', 'Hmm. Probably a reflection.'], ['Gus', 'A reflection that goes baa?']]
];
const LASER_SAFE = [['Gus', 'Can I have a turn with the laser?'], ['Wendell', 'Tomorrow. And remember: only at the stars. Never at anyone, and never at eyes.'], ['Gus', 'Only at the stars. Got it.']];
const SKY_INTROS = [
  [['Wendell', "Let's see what's in the real Ottawa sky tonight."], ['Gus', 'Yes! Do the laser!']],
  [['Gus', 'Wendell, which stars are out tonight?'], ['Wendell', 'Let me show you. These are the real ones, right above our flat.']],
  [['Wendell', 'The projector shows the real sky over Ottawa, right now.'], ['Gus', 'Even the ones behind the clouds?'], ['Wendell', 'Even those.']]
];
function laserTip() { const it = ITEMS.laser; if (!it || it.holder !== WEN) return null; return V(it.obj.position.x, it.obj.position.y, it.obj.position.z + it.box.max.z); }
function chainTargets(k) { const c = SKY_CONST.find(c => c.k === k); if (!c) return []; const out = []; for (const ch of c.l.split('|')) for (const s of ch.split('>')) { const pr = SKY.starAt(s); if (pr && out[out.length - 1] !== pr) out.push(pr); } return out; }
function camSky(pr) {
  if (!pr) return; const [x, y, z] = pr.p;
  if (pr.s === 'w') DIRECTOR.set(V(6.2, 1.65 + (y - 1.65) * .35, 1.25), V(x, y, z), true);
  else DIRECTOR.set(V(Math.max(4.95, x - 1.6), 1.65 + (y - 1.65) * .3, 1.12), V(x, y, z), true);
}
async function skyLine(L, at) {
  const [who, say] = L, p = who === 'Wendell' ? WEN : GUS, aiming = ITEMS.laser && ITEMS.laser.holder === WEN;
  p.emotion = who === 'Gus' ? 'happy' : aiming ? 'neutral' : 'sleepy';   // eyes wide open while he aims the laser
  if (aiming) WEN.emotion = 'neutral';
  if (at) p.look = V(...at.p); const line = { who, say }; caption(line); rememberLine(line);
  await speak(say, who, p, null, { rateMul: .9 }); await sleep(380 + Math.random() * 380);
}
// Before the laser: Wendell pushes the top of his covers down to his waist, so his arms are free and nothing tents up
// under them; afterwards he puts the pointer away and pulls the covers back up to just where they were.
const COVERS_DOWN = .45;
function bedQuilt(who) { return REF.quilts && REF.quilts[BEDS[who].name]; }
async function laserGrab() {
  if (ITEMS.laser && ITEMS.laser.holder === WEN) return;
  const q = bedQuilt('Wendell');
  if (q && q.slideT < COVERS_DOWN) { q.before = q.target; WEN.play('reach'); await sleep(300); q.slideT = COVERS_DOWN; SFX.sigh && SFX.sigh(); await sleep(1300); }
  WEN.play('reach'); await sleep(450); WEN.take('laser', 1); SFX.click(); WEN.emotion = 'neutral'; await sleep(300);
}
async function laserDrop() {
  SKY.laserOff(); WEN.eyeLook = null;
  if (ITEMS.laser && ITEMS.laser.holder === WEN) { WEN.play('reach'); await sleep(400); WEN.putBack('laser'); SFX.click(); await sleep(500); }
  const q = bedQuilt('Wendell');
  if (q && q.slideT > 0) { WEN.play('reach'); await sleep(300); q.slideT = 0; if (q.before != null) q.target = q.before; q.before = null; SFX.sigh && SFX.sigh(); await sleep(1200); }
}
async function starTour() {
  try {
    const vis = SKY.visible().filter(c => CTALKS[c.k]);
    if (!vis.length) { for (const L of pickR(STAR_TALKS).slice(0, 4)) await skyLine(L); return; }
    const recent = MEM.lastStars || [], fresh = vis.filter(c => !recent.includes(c.k)), pool = fresh.length >= 2 ? fresh : vis;
    const picks = [pool[0]]; const second = pool.slice(1, 5); if (second.length) picks.push(pickR(second));
    MEM.lastStars = [...picks.map(c => c.k), ...recent].slice(0, 8); saveMem();
    for (const L of pickR(SKY_INTROS)) await skyLine(L, picks[0]);
    await laserGrab();
    let i = 0;
    for (const c of picks) {
      SKY.highlight(c.k); const where = SKY.centre(c.k) || c, talk = pickTalk(c.k) || CTALK[c.k];
      for (const L of talk) {
        const act = L[2] || '';
        if (act === 'L') SKY.laserTo(chainTargets(c.k), laserTip);
        else if (act === 'P') SKY.laserTo(['Merak', 'Dubhe', 'Polaris'].map(s => SKY.starAt(s)), laserTip);
        else if (act.startsWith('L:')) { const pr = SKY.starAt(act.slice(2)); if (pr) SKY.laserTo([pr], laserTip); }
        if (L === talk[0]) { SHOW.camLock = true; camSky(where); }
        else if (L === talk[2]) { SHOW.camLock = true; camStars(); }
        await skyLine(L, where);
      }
      SKY.laserOff(); SKY.highlight(null); i++;
      // a sheep, now and then, between constellations
      if (i === 1 && Math.random() < .5) { SHOW.camLock = true; camStars(); const bit = pickR(SHEEP_BITS); for (const L of bit) { if (L[2] === 'SHEEP') SKY.flySheep(); await skyLine(L); } }
    }
    // a planet, if a bright one is up
    const pl = ['Jupiter', 'Saturn', 'Venus', 'Mars'].map(n => SKY.planetsNow.find(p => p.name === n)).find(p => p && p.pr && p.alt > 8);
    if (pl && Math.random() < .8) { SKY.labelPlanet(pl.name); SHOW.camLock = true; camSky(pl.pr); for (const L of PTALK[pl.name]) { if (L[2] === 'L') SKY.laserTo([pl.pr], laserTip); await skyLine(L, pl.pr); } SKY.laserOff(); SKY.highlight(null); SHOW.camLock = true; camStars(); }
    // the moon, with its real phase
    const mn = SKY.moonNow; if (mn && mn.pr && mn.phase.lit > .04 && Math.random() < .7) { SHOW.camLock = true; camSky(mn.pr); for (const L of moonTalk(mn.phase)) { if (L[2] === 'MOON') SKY.laserTo([mn.pr], laserTip); await skyLine(L, mn.pr); } SKY.laserOff(); SHOW.camLock = true; camStars(); }
    if (Math.random() < .25) for (const L of LASER_SAFE) await skyLine(L);
    await laserDrop();
    // shooting stars: a real meteor shower if there is one, otherwise sometimes just one lucky one
    const sh = SKY.shower();
    if (sh) { await skyLine(['Wendell', `Tonight is the ${sh.name} meteor shower. The shooting stars seem to come from ${sh.from}.`]); SKY.shoot(true); await sleep(500); await skyLine(['Gus', 'There goes one! And another!']); SKY.shoot(true); }
    else if (Math.random() < .45) { SKY.shoot(true); await sleep(400); for (const L of [['Gus', 'A shooting star! Make a wish!'], ['Wendell', 'Shooting stars are tiny bits of space dust burning up, high in the sky. Most are smaller than a grain of sand.'], ['Gus', 'I wished for jam.'], ['Wendell', "You're not supposed to say it out loud."], ['Gus', '...Jam.']]) await skyLine(L); }
  } catch (e) { diag('Star tour: ' + e.message); }
  SKY.clear(); await laserDrop();
}
function gratitudeLines() {
  const today = MEM.log.filter(x => Date.now() - x.t < 16 * 3600e3), last = today.slice(-3);
  const things = last.map(x => ({ fridge: 'a full fridge', toaster: 'warm toast', tv: 'our funny TV shows', records: 'music', tub: 'bubbles', fish: 'Mr. Fennimore', planter: 'the flowers in our window', alarm: 'a cozy bed' }[x.element])).filter(Boolean);
  const w = pickR(things.length ? things : ['a sensible day', 'warm toast', 'my books']), g = pickR(things.filter(x => x !== w).concat(['jam', 'Sprocket', 'the stars']));
  return [{ who: 'Wendell', say: `Thank you for today. For ${w}, and for my good friend Gus.`, e: 'happy' }, { who: 'Gus', say: `And thank you for ${g}, and for Wendell. And Sprocket. Amen.`, e: 'happy' }];
}
// Wendell's glasses live on the night table overnight, next to the alarm clock
const GLASSES_SPOT = [8.07, 1.93, .6];      // in the middle of the night table, in front of the lamp (between the star projector and the alarm clock)
async function nightstandGlasses(p, on) {
  if (p !== WEN || !p.glasses) return;
  p.faceToward(8.2, 1.9); await sleep(300);
  if (on) { p.play('reach'); await sleep(450); p.putOnGlasses(); await sleep(300); p.play('adjust_glasses'); await sleep(900); }
  else { p.play('adjust_glasses'); await sleep(700); p.takeOffGlasses(COLL.bedroom, ...GLASSES_SPOT, -Math.PI / 2); await sleep(200); p.play('reach'); await sleep(600); }
}
async function bedtime() {
  await settleActs();
  markDone('bedtime'); SHOW.ritual = true;
  try {
    stopMusic(); TVS.show = 'off';
    for (const p of [WEN, GUS]) { for (const sd of [-1, 1]) { const h = p.holding[sd]; if (h) p.putBack(h); } if (p.posture !== 'stand') p.stand(); }
    await performLine({ who: 'Wendell', say: "Look at the time. Teeth, then bed.", g: 'point', e: 'prim' });
    await performLine({ who: 'Gus', say: 'Teeth time! Top, bottom, round and round.', g: 'nod', e: 'happy' });
    await Promise.all([doAction(WEN, 'brush_teeth'), sleep(900).then(() => doAction(GUS, 'brush_teeth'))]);
    await performLine({ who: 'Gus', say: 'Minty!', e: 'excited' });
    await performLine({ who: 'Wendell', say: 'Very minty. Now, nightcaps.', g: 'nod' });
    await goTo(GUS, 'bMid'); await hatSwap(GUS, true);
    await performLine({ who: 'Gus', say: 'Goodnight, toque. See you in the morning.', g: 'wave', e: 'happy' });
    await hatSwap(WEN, true);
    await performLine({ who: 'Wendell', say: 'And on goes the sensible hat.', g: 'adjust_glasses', e: 'prim' });
    // glasses off before bed, so they don't get bent in the night: sometimes Gus has to remind him
    if (Math.random() < .6) {
      const [g1, w1] = pickR([["Wendell! Your glasses! You'll squash them in your sleep.", 'Goodness, so I would. Thank you, Gus.'],
        ['Wait! Glasses off, Wendell. Remember last time?', 'We do not talk about last time. But yes. Thank you.'],
        ["Don't forget your glasses, buddy!", 'Quite right. Glasses sleep on the night table, not on my nose.']]);
      await performLine({ who: 'Gus', say: g1, g: 'point', e: 'surprised' });
      await performLine({ who: 'Wendell', say: w1, g: 'adjust_glasses', e: 'sorry' });
    } else await performLine({ who: 'Wendell', say: pickR(['Glasses off, so they don\'t get bent in the night.', 'And my glasses go to bed on the night table.']), g: 'adjust_glasses', e: 'prim' });
    await goTo(WEN, 'night'); await nightstandGlasses(WEN, false);
    await performLine({ who: 'Gus', say: pickR(['Goodnight, glasses!', 'Safe and sound.', 'Now they can rest too.']), e: 'happy' });
    WEN.faceToward(8.05, 2.08); await performLine({ who: 'Wendell', say: "Let's turn on the star projector!", e: 'happy' });
    // he turns to the projector and presses its top with his fingertip (whatever the line turned him toward)
    WEN.look = V(8.05, 2.08, .68); WEN.faceToward(8.05, 2.08); await sleep(550); WEN.faceToward(8.05, 2.08);
    await touchOn(WEN, 1, V(8.05, 2.08, .705), { ms: 600, grip: .3, lean: .3 }); REF.sky.target = 1; SFX.ding(); await sleep(350); touchOff(WEN, 1); await sleep(250);
    SHOW.camLock = true; camStars(); await sleep(900);
    await performLine({ who: 'Gus', say: 'Ooh. Still amazing. Every single night.', e: 'happy' });
    SHOW.camLock = true; camBeds();
    await Promise.all([intoBed(GUS), sleep(1500).then(() => intoBed(WEN))]);
    SHOW.mode = 'night'; applyLight();                                                              // lamps off, stars on
    SHOW.camLock = true; camStars();
    await starTour(); SHOW.camLock = true; camStars();
    for (const L of gratitudeLines()) { caption(L); rememberLine(L); const p = L.who === 'Wendell' ? WEN : GUS; p.emotion = 'happy'; await speak(L.say, L.who, p, null, { rateMul: .88 }); await sleep(700); }
    await performGoodnight();
  } catch (e) { diag('Bedtime: ' + e.message); }
  SHOW.ritual = false; tuckIn(true);
}
async function performGoodnight() {
  for (const [who, say] of [['Wendell', 'Goodnight, Gus.'], ['Gus', 'Night, Wendell...']]) { const p = who === 'Wendell' ? WEN : GUS; caption({ who, say }); await speak(say, who, p, null, { rateMul: .85 }); await sleep(600); }
  $('#cap').classList.remove('on');
}
// put everything straight into the sleeping state (also used when the show is opened at night)
function tuckIn(already) {
  SHOW.mode = 'night'; stopMusic(); TVS.show = 'off';
  WEN.endMove(); GUS.endMove();
  for (const p of [WEN, GUS]) { for (const sd of [-1, 1]) { const h = p.holding[sd]; if (h) p.putBack(h); } capsOn(p, true); }
  WEN.takeOffGlasses(COLL.bedroom, ...GLASSES_SPOT, -Math.PI / 2);
  if (!already || WEN.posture !== 'lie') WEN.lie(LIE_X, BEDS.Wendell.y, LIE_Z);
  if (!already || GUS.posture !== 'lie') GUS.lie(LIE_X, BEDS.Gus.y, LIE_Z);
  quilt('Gus', .82, .2); quilt('Wendell', .82, .2); REF.sky.target = 1;
  WEN.asleep = GUS.asleep = true; WEN.emotion = GUS.emotion = 'sleepy';
  REF.fridgeTarget = 0; SHOW.camLock = false; SHOW.justAsleep = true; DIRECTOR.night(); applyLight();
}
// ---- Mr. Fennimore's dinner: flakes drift on the water, he swims up and gulps each one ----
function feedFish(at) {
  REF.fishFed = 7; SFX.bubble(); setTimeout(SFX.bubble, 500);
  if (!REF.flakes) {
    REF.flakes = [];
    REF.bowlLight = new THREE.PointLight('#FFE9C2', 0, .9, 1.5); COLL.props.add(REF.bowlLight); REF.bowlLight.position.set(REF.fishCenter[0], REF.fishCenter[1], REF.fishCenter[2] + .22);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(.01 + Math.random() * .005, 7), new THREE.MeshStandardMaterial({ color: i % 2 ? '#F2A33A' : '#E8603C', roughness: .8, side: THREE.DoubleSide })); m.visible = false; COLL.props.add(m); REF.flakes.push(m); }
  }
  const c = REF.fishCenter;
  const cx = at ? at.x : c[0], cy = at ? at.y : c[1], sp = at ? .02 : .07;      // (held under a finger: the flakes land right there)
  REF.flakes.forEach((m, i) => { m.visible = at ? i === 0 : true; m.userData = { x: cx + (Math.random() - .5) * sp, y: cy + (Math.random() - .5) * sp, z: c[2] + .14 + Math.random() * .04, vz: 0, eaten: false, spin: Math.random() * 6 }; m.position.set(m.userData.x, m.userData.y, m.userData.z); });
  REF.fishTarget = 0;
}
// a fridge left open gets noticed: close it to keep the cold in (and the food fresh)
const FRIDGE_NOTICE = [
  [['Gus', 'Wendell! The fridge door! The cold is escaping!'], ['Wendell', 'Oh! Quite right. Close it quickly, keep the cold inside.']],
  [['Wendell', 'Gus, the fridge is wide open. The milk will get warm.'], ['Gus', 'Oops, sorry, milk! Closing it now.']],
  [['Gus', 'Brrr. Is the fridge open again?'], ['Wendell', 'Open, close, quick as you can. That keeps the food cold.']]
];
async function fridgeReminder() {
  REF.fridgeAt = 0;
  const opener = REF.fridgeOpener || (Math.random() < .5 ? WEN : GUS), pair = pickR(FRIDGE_NOTICE);
  for (const [who, say] of pair) {
    const L = guardLine({ who, say, e: who === opener.name ? 'sorry' : 'surprised' }, SHOW.story);
    if (L) await performLine(L);
  }
  await withTimeout(doAction(opener, 'close_fridge'), 15000).catch(() => { REF.fridgeTarget = 0; });
  REF.fridgeTarget = 0;
}
function gusSnore() { SFX.snore(); GUS.snoreT = performance.now(); }
async function nightLoop() {
  const r = SHOW.justAsleep ? 0 : Math.random(); SHOW.justAsleep = false;      // the first stretch of the night is always Gus snoring away
  if (r < .55) { DIRECTOR.shot(Math.random() < .5 ? 'bedroomWide' : 'stars'); for (let k = 0; k < 4 + Math.floor(Math.random() * 4); k++) { gusSnore(); await sleep(3200 + Math.random() * 1600); if (SHOW.mode !== 'night') break; } }
  else {
    SHOW.planter = true; DIRECTOR.shot('planter');
    // the Thimblewhistles never sleep: a little night bit of theirs (walking about, the house, Sally), or now and then just a few words
    if (Math.random() < .85) { try { await famNightBit(); } catch (e) { diag('Night bit: ' + e.message); } }
    else { const lines = [pickR(VOICE.family), pickR(VOICE.family)].map(([who, say]) => ({ who, say }));
      for (const raw of lines) { const L = guardLine(raw, null); if (L) { caption(L); rememberLine(L); await speak(L.say, L.who, null, FAMILY.findIndex(f => f.key === L.who)); } } }
    SHOW.planter = false; $('#cap').classList.remove('on');
  }
  // the rest of this stretch of night: Gus snores every few seconds while the camera is in the bedroom
  const until = performance.now() + 25000 + Math.random() * 30000;
  while (performance.now() < until && SHOW.mode === 'night' && !isWakeTime()) { if (!SHOW.planter) gusSnore(); await sleep(4200 + Math.random() * 2200); }
}
async function morningWake() {
  fnMorning();      // the Thimblewhistles back in their places, Sally back in her hole
  SHOW.ritual = true; REF.alarmRing = 3.5; SFX.alarm();
  for (const k of ['carrot', 'cheese', 'apple', 'leftovers']) { const it = ITEMS[k]; it.gone = false; it.obj.visible = true; it.obj.scale.set(1, 1, 1); if (it.holder) it.holder.dropRef(k); it.holder = null; it.home.parent.add(it.obj); it.obj.position.copy(it.home.pos); it.obj.quaternion.copy(it.home.quat); }
  for (const k in bites) bites[k] = 0;
  foodMorning();     // the apple whole again, no jam on the toast
  const tm = ITEMS.toast.obj.children.find(m => m.material === M.Toast); if (tm) { tm.visible = true; tm.scale.setScalar(1); }
  try {
    SHOW.camLock = true; camStars();
    WEN.asleep = false; WEN.emotion = 'sleepy'; await sleep(1500);
    await speakQuick('Wendell', 'Good morning, Gus.');
    gusSnore(); await sleep(1500);
    await speakQuick('Gus', 'Five more minutes...');
    SNORE.stop(); REF.sky.target = 0; SHOW.mode = 'day'; applyLight();
    camBeds(); await outOfBed(WEN);
    GUS.asleep = false; GUS.emotion = 'sleepy'; await sleep(800);
    await outOfBed(GUS);
    SHOW.camLock = false;
    await Promise.all([hatSwap(WEN, false), sleep(1800).then(() => hatSwap(GUS, false))]);
    await performLine({ who: 'Gus', say: 'Morning, toque! I missed you.', g: 'hat', e: 'happy' });
    await goTo(WEN, 'night'); await nightstandGlasses(WEN, true);
    await performLine({ who: 'Wendell', say: pickR(['Glasses on. Ah. There you are, morning.', 'Much better. Everything has edges again.', 'Good morning, glasses. Not a single bend.']), e: 'happy' });
    for (const p of [WEN, GUS]) { await p.walkPath([[BEDS[p.name].sitX, BEDS[p.name].standY]]); p.faceToward(BEDS[p.name].sitX, BEDS[p.name].y); p.play('reach'); quilt(p.name, 1, 0); SFX.sheets(false); await sleep(700); }
  } catch (e) { diag('Morning: ' + e.message); }
  for (const p of [WEN, GUS]) { if (p.posture !== 'stand') { p.trans = null; p.stand(); p.root.quaternion.identity(); p.setPlace(BEDS[p.name].sitX, BEDS[p.name].standY, BEDS[p.name].face); p.posture = 'stand'; } capsOn(p, false); p.asleep = false; }
  quilt('Gus', 1, 0); quilt('Wendell', 1, 0); REF.sky.target = 0; WEN.putOnGlasses();
  SHOW.mode = 'day'; SHOW.camLock = false; SHOW.ritual = false; applyLight();
  SNORE.stop(); WEN.emotion = 'prim'; GUS.emotion = 'sleepy'; REF.portraitTilt = .05 + Math.random() * .05;
  // Gus is groggy for a little while after getting up, then he's properly awake (eyes open, head up)
  setTimeout(() => { if (GUS.emotion === 'sleepy' && SHOW.mode === 'day') GUS.emotion = 'happy'; }, 20000);
}
async function speakQuick(who, say) { const p = who === 'Wendell' ? WEN : GUS; caption({ who, say }); rememberLine({ who, say }); await speak(say, who, p, null, { rateMul: .9 }); await sleep(500); $('#cap').classList.remove('on'); }
const isNightTime = () => { const h = ottawaNow().hf; return h >= 21.5 || h < 7; };      // opened this late: they're already asleep
const isWakeTime = () => { const h = ottawaNow().hf; return h >= 7 && h < 20.75; };       // the only time the morning routine may run

// ============================================================================
// EPISODES: one trip from the couch and back again (the full running order is set out above runEpisode):
// the title and a short couch chat, story A, one Puttering Time activity, story B, then the end-of-episode song
// sung seated on the couch (Wendell on the left, Gus on the right). Stories come from the premade pools, picked
// at random and never repeated in the same Ottawa day; when they run out, that story slot is skipped
// (an episode always has exactly one Puttering Time activity). Mealtime skits (8 am, noon, 5:30 pm) and Television Time (4 pm) slot in between the parts; they
// never get a song of their own. An episode lasts as long as its parts take: there is no set length for now
// (timings will be worked out later, once the show's other problems are ironed out).
// ============================================================================
const ottawaDay = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
function rosterAll() {
  const scripted = new Set(SCRIPTS.map(s => s.premise).filter(Boolean));
  return [...PREMISES.filter(p => !scripted.has(p[0])).map(p => ({ id: 'p:' + p[0], kind: 'premise', entry: p, title: p[0] })), ...SCRIPTS.filter(s => s.id !== 'bedtime' && !s.meal).map(s => ({ id: 's:' + s.id, kind: 'script', script: s.id, title: s.title }))];
}
function pickFromRoster() {
  const day = ottawaDay(); if (!MEM.epUsed || MEM.epUsed.day !== day) MEM.epUsed = { day, ids: [] };
  const canWrite = aiReady();     // the small on-phone mind can't hold a whole story together, so without the cloud writers: written scripts only
  const isCanadaDay = () => { const n = ottawaNow(); return n.month === 'July' && n.day === 1; };
  const NEEDS = { 's:canadaday': isCanadaDay, 's:thunder': isStorm, 'p:A picnic is planned, then it rains (check the real weather), so they picnic on the rug': isWet };
  const weatherOk = r => !NEEDS[r.id] || NEEDS[r.id]();
  let pool = rosterAll().filter(r => !MEM.epUsed.ids.includes(r.id) && (canWrite || r.kind === 'script') && weatherOk(r));
  if (pool.some(r => r.id === 's:canadaday')) { const r = pool.find(r => r.id === 's:canadaday'); MEM.epUsed.ids.push(r.id); saveMem(); return r; }   // on Canada Day, the parade comes first
  if (!pool.length) return null;   // nothing fresh left today: no repeats, so this slot becomes a Puttering activity instead
  const r = pickR(pool); MEM.epUsed.ids.push(r.id); saveMem(); return r;
}
async function planFromRoster(r) {
  if (r.kind === 'script') return scriptPlan(r.script, true);
  const [premise, element, prop, lesson] = r.entry;
  let st = null;
  if (aiReady()) { try { st = await aiPlan(`This episode MUST be based on this idea from our roster: "${premise}" (lesson: ${lesson}). Use the ${ELEMENTS[element] || element} and the ${prop}. Give it 6 or 7 beats with a clear want, a complication, a turn and a kind ending.`, element); } catch (e) { st = null; } }
  if (st) { st.premise = premise; st.lesson = st.lesson || lesson; if (ITEM_LIST.includes(prop)) st.prop = prop; st.element = element; }
  return st || templatePlan(r.entry);
}
async function couchSit() {
  for (const p of [WEN, GUS]) { if (SHOW.planter && p === GUS) await leavePlanter(); }
  await Promise.all([(async () => { await goTo(WEN, 'sofa1'); WEN.faceToward(3, 1.6); await sleep(350); WEN.sit(1.62, 1.6, Math.PI / 2, .55); })(),
    (async () => { await sleep(700); await goTo(GUS, 'sofa2'); GUS.faceToward(3, 2.4); await sleep(350); GUS.sit(1.62, 2.4, Math.PI / 2, .55); })()]);
  WEN.look = GUS; GUS.look = WEN;
}
function couchStand() { for (const p of [WEN, GUS]) if (p.posture === 'sit') p.stand(); }
const COUCH_OPENERS = [
  [['Gus', 'Wendell, do clouds ever get tired?'], ['Wendell', "I don't think so. They just float about."], ['Gus', 'Lucky clouds.'], ['Wendell', 'Very lucky clouds.']],
  [['SFX', 'kettleFar'], ['Wendell', 'Do you hear that? The kettle next door.'], ['Gus', 'It sounds like a tiny train!'], ['Wendell', 'A tiny train that makes tea.'], ['Gus', 'Best kind of train.']],
  [['Gus', 'I had a dream I was a pancake.'], ['Wendell', 'Were you a good pancake?'], ['Gus', 'Fluffy. Very fluffy.'], ['Wendell', 'Of course you were.']],
  [['Wendell', 'I counted the books on our shelf this morning.'], ['Gus', 'How many?'], ['Wendell', 'Forty-two. And one bookmark.'], ['Gus', 'The bookmark counts double.']],
  [['Gus', 'If you could be any vegetable, what would you be?'], ['Wendell', 'A carrot. Orderly. Pointy. Reliable.'], ['Gus', "I'd be a pea. A happy little pea."], ['Wendell', 'Hmm. That suits you.']],
  [['Wendell', 'I found a button under the couch this morning.'], ['Gus', 'Is it mine? I lose buttons all the time.'], ['Wendell', 'It is blue. So, probably yours.'], ['Gus', "I'll keep it safe. In my pocket. With the other buttons."]],
  [['Gus', 'Wendell, why do we yawn?'], ['Wendell', 'Hmm. When we are tired, I think, or bored.', { g: 'yawn' }], ['Gus', 'Hmmm... aaahh.', { g: 'yawn' }], ['Gus', 'Then why did I just yawn when you yawned?'], ['Wendell', 'Yawns are catching. Like giggles.'], ['Gus', 'I like catching giggles better.']],
  [['Wendell', 'I tidied the spice jars by size this morning.'], ['Gus', 'Big ones at the back?'], ['Wendell', 'Big ones at the back, small ones at the front.'], ['Gus', 'Like a class photo for spices!'], ['Wendell', 'Exactly like that.']],
  [['Gus', "I've been thinking about the Thimblewhistles."], ['Wendell', 'The what?'], ['Gus', 'Um. The... flowers. In the window box.'], ['Wendell', 'They do look happy today.', { look: 'planter' }], ['Gus', 'Very happy. And very, very small.']],
  [['Gus', 'Wendell, which way is up for a fish?'], ['Wendell', 'Towards the air, I suppose. Where the light comes from.'], ['Gus', 'Mr. Fennimore did a loop. So for a second, up was down.'], ['Wendell', 'That is a very deep thought for a Tuesday.'], ['Gus', "It's not Tuesday."], ['Wendell', 'Then it is a very deep thought for any day.']],
  [['Wendell', 'I polished my glasses this morning.'], ['Gus', 'Can you see better?'], ['Wendell', 'Much. I can see a jam spot on your shirt.', { look: 'gusShirt', g: 'point', sfx: 'jamspot' }], ['Gus', 'That is a snack for later.'], ['Wendell', 'Please do not eat your sleeve.']],
  [['Gus', 'If you had a tail, what kind would it be?'], ['Wendell', 'I would rather not have a tail.'], ['Gus', 'But if you HAD to.'], ['Wendell', 'Hmm. A neat one. A squirrel tail, brushed.'], ['Gus', "Mine would be a dog tail. So everyone knows when I'm happy."], ['Wendell', 'Gus, everyone already knows when you are happy.']],
  [['Wendell', 'The radiator is ticking again.', { sfx: 'radiator' }], ['Gus', 'Tick, tick, tink. It sounds like it wants to say something.', { sfx: 'radiator' }], ['Wendell', 'It is the metal getting warm. Warm metal grows a tiny bit bigger.'], ['Gus', 'So the radiator is growing?'], ['Wendell', 'Only a teeny bit. And it shrinks again when it cools.'], ['Gus', 'A breathing radiator. Cosy.']],
  [['Gus', 'I tried to count my freckles.'], ['Wendell', 'You do not have freckles.'], ['Gus', "That's why it was so quick!"], ['Wendell', 'An excellent use of a morning.']],
  [['Wendell', 'Did you know a snail can sleep for a very long time? Sometimes for months, if it is too dry.'], ['Gus', 'Months! What about breakfast?'], ['Wendell', 'It waits. Snails are very patient.'], ['Gus', 'I could never be a snail. I would miss toast.']],
  [['Gus', 'Wendell, what is your favourite letter?'], ['Wendell', 'W, naturally.'], ['Gus', 'Mine is O. Because it looks like a donut.'], ['Wendell', 'And a wheel. And the moon.'], ['Gus', 'O is the best. W is second best.'], ['Wendell', 'I will take second best.']],
  [['Wendell', 'I heard a woodpecker outside this morning.'], ['Gus', 'Knock knock!'], ['Wendell', "Who's there?"], ['Gus', 'A woodpecker. Looking for bugs in the tree.'], ['Wendell', 'Do you know, that is actually true. They tap the bark to find bugs.'], ['Gus', 'I was being funny AND true. Double win.']],
  [['Gus', 'My toque is the best toque in Ottawa.'], ['Wendell', 'It is certainly the greenest.'], ['Gus', 'Do you want to try it on?'], ['Wendell', 'Perhaps another time. It would not go with my cravat.'], ['Gus', 'Everything goes with a toque.']],
  [['Wendell', 'When I was small, in England, we called this a settee.'], ['Gus', 'A settee! That sounds like a little bird.'], ['Wendell', 'Some people say sofa. And here in Canada, most people say couch.'], ['Gus', 'Couch, sofa, settee. Three names for one comfy thing!'], ['Wendell', 'And it is comfy by any name.']],
  [['Gus', 'Wendell, do you think Sprocket dreams?'], ['Wendell', 'He does hum a little when his battery is charging.'], ['Gus', 'Maybe he dreams about gears.'], ['Wendell', 'Or about polishing.'], ['Gus', 'Polish dreams. Shiny ones.']],
  [['Wendell', 'Look at the frost on the window. Like little ferns.', { look: 'window', g: 'point' }], ['Gus', 'Who drew them?'], ['Wendell', 'The cold did. Water in the air freezes on the glass, a bit at a time, into those feathery shapes.'], ['Gus', 'The cold is an artist!'], ['Wendell', 'A very chilly one.']],
  [['Gus', "I'm thinking of a number."], ['Wendell', 'Is it seven?'], ['Gus', 'How did you know?!'], ['Wendell', 'It is always seven, Gus.'], ['Gus', 'Next time I will think of eight.']],
  [['Wendell', 'I like the sound of rain on the window.', { look: 'window' }], ['Gus', 'It sounds like tiny fingers drumming.'], ['Wendell', 'Pitter, patter.'], ['Gus', 'Pitter, patter, PLOP!'], ['Wendell', 'That was a big drop.'], ['Gus', 'That was me.']],
  [['Gus', 'Why do we have two eyes and only one nose?'], ['Wendell', 'Two eyes help us tell how far away things are.'], ['Gus', 'And one nose is enough to smell toast.'], ['Wendell', 'From anywhere in the flat, apparently.']],
  [['Wendell', 'I wrote a list of things to be grateful for.'], ['Gus', 'Am I on it?'], ['Wendell', 'Number one.'], ['Gus', 'What is number two?'], ['Wendell', 'Tea.'], ['Gus', "That's fair. Tea is very good."]],
  [['Gus', 'Wendell, how do birds know where to fly in the fall?'], ['Wendell', 'Some use the sun and the stars, and some can even feel which way is north.'], ['Gus', 'Like a compass inside them?'], ['Wendell', 'Something like that. Scientists are still finding out how it works.'], ['Gus', 'I need a compass inside me. I always get lost in the hallway.']],
  [['Wendell', 'Your toque is a bit crooked.', { look: 'gusToque', g: 'point' }], ['Gus', 'I know. It is having a rest.'], ['Wendell', 'Toques do not rest.'], ['Gus', 'This one does. It worked very hard yesterday.'], ['Wendell', 'Straighten it after its rest, then.'], ['Gus', 'Rest is over. There. Straight.', { g: 'hat' }]],
  [['Gus', 'I saw a cloud shaped like a teapot.'], ['Wendell', 'Was there a cloud shaped like a cup?'], ['Gus', 'No. Just the teapot.'], ['Wendell', 'Then where does the tea go?'], ['Gus', 'It rains! Tea rain!'], ['Wendell', 'I would bring a very big cup.']],
  [['Wendell', 'Did you know the Rideau Canal turns into a skateway in the winter?'], ['Gus', 'A whole canal for skating?'], ['Wendell', 'Nearly eight kilometres of it, right through Ottawa.'], ['Gus', 'I would skate all the way and get a hot chocolate at the end.'], ['Wendell', 'And I would wobble behind you, holding on to my hat.']],
  [['Gus', 'Wendell, what did you want to be when you were little?'], ['Wendell', 'A librarian. Everything in its place.'], ['Gus', 'I wanted to be a trampoline.'], ['Wendell', 'A trampoline?'], ['Gus', 'Everybody is happy on a trampoline.'], ['Wendell', 'Hmm. That is actually quite lovely.']],
  [['Wendell', 'The flower box needs watering today.'], ['Gus', 'I will do it! Gently. Not like last time.'], ['Wendell', 'Last time was a small flood.'], ['Gus', 'A small, happy flood.'], ['Wendell', 'Gently, Gus.'], ['Gus', 'Gently. Like a little rain cloud.', { a: 'water' }]],
  [['Gus', 'Do you think the moon is lonely?'], ['Wendell', 'I think the moon has lots of company. All the stars, and us looking up.'], ['Gus', 'I wave at it sometimes.'], ['Wendell', 'Then it is certainly not lonely.']],
  [['Wendell', 'I tried a new tea this morning. Peppermint.'], ['Gus', 'Was it nice?'], ['Wendell', 'It made my mouth feel cold and warm at the same time.'], ['Gus', 'Like winter and summer having a party!'], ['Wendell', 'In a cup. Yes.']],
  [['Gus', 'If you could talk to one animal, which one?'], ['Wendell', 'An owl. I expect they know a great deal.'], ['Gus', 'I would talk to a squirrel. To ask where they hide all the nuts.'], ['Wendell', 'Squirrels forget where they hide lots of them, you know. Some of those nuts grow into trees.'], ['Gus', 'Forgetting makes trees? I forget things all the time! Where are my trees?']],
  [['Wendell', 'I wound the clock this morning.'], ['Gus', 'Did it say thank you?'], ['Wendell', 'It said tick.'], ['Gus', "That's clock for thank you."], ['Wendell', 'I suspected as much.']],
  [['Gus', 'What is the biggest number?'], ['Wendell', 'There isn\'t one. You can always add one more.'], ['Gus', 'Even to a gazillion?'], ['Wendell', 'A gazillion and one.'], ['Gus', 'A gazillion and TWO!'], ['Wendell', 'You see? It never stops.']],
  [['Wendell', 'Do you smell that? Someone downstairs is baking bread.'], ['Gus', 'Can we go and smell closer?'], ['Wendell', 'We can smell from here. That is the nice thing about bread.'], ['Gus', 'Smelling is almost as good as eating.'], ['Wendell', 'Almost.']],
  [['Gus', 'I have a riddle! What has hands but cannot clap?'], ['Wendell', 'Hmm. A clock.'], ['Gus', 'You always get them!'], ['Wendell', 'My turn. What gets wetter the more it dries?'], ['Gus', 'Ummm... a fish?'], ['Wendell', 'A towel.'], ['Gus', 'Ohhh! Good one.']],
  [['Wendell', 'In the fall, the leaves on the maple outside turn red and orange.'], ['Gus', 'Why do they change colour?'], ['Wendell', 'The green fades away as the days get shorter, and the yellows and oranges that were hiding underneath show through. The reds are made new, every fall.'], ['Gus', 'The leaves had secret colours all along!'], ['Wendell', 'All summer long.']],
  [['Gus', 'Wendell, I learned to snap my fingers.'], ['Wendell', 'Show me.'], ['Gus', '...fff. Fff.', { g: 'snap', sfx: 'snapfail' }], ['Wendell', 'Very nearly.'], ['Gus', 'It works better when nobody is looking.']],
  [['Wendell', 'The Thimblewhistles... I mean, the flowers in the window box look very perky today.', { look: 'planter' }], ['Gus', 'Did you say Thimblewhistles?'], ['Wendell', 'Did I? Must be the tea.'], ['Gus', 'Must be the tea.']]
];
// relaxed little conversations for Puttering Time when no writer is online: each one goes somewhere and finishes
const PUTTER_CHATS = [
  'FAV',          // "what was your favourite part of today?": built from what really happened today (favouriteChat)
  [['Wendell', 'Tomorrow I would like to sort the bookshelf by colour.'], ['Gus', 'Can I help? I know all the colours.'], ['Wendell', 'You may do the blue ones.'], ['Gus', 'Blue is my best colour!'], ['Wendell', 'Then it is settled.']],
  [['Gus', 'If you could have any snack right now, what would it be?'], ['Wendell', 'A plain cracker. With a little cheese.'], ['Gus', 'I would have toast with jam. With more jam.'], ['Wendell', 'That is mostly jam, Gus.'], ['Gus', 'That is the best part!']],
  [['Wendell', 'Look out the window. The light is changing.', { look: 'window', g: 'point' }], ['Gus', 'The sun is going lower!', { look: 'window' }], ['Wendell', 'In Ottawa it gets dark earlier in winter.'], ['Gus', 'More time for stars, then.'], ['Wendell', 'I suppose that is one way to see it.']],
  [['Gus', 'Wendell, what is your favourite sound?'], ['Wendell', 'A record, just before the music starts. That little crackle.'], ['Gus', 'Mine is the toaster going pop!'], ['Wendell', 'That is a very cheerful sound.'], ['Gus', 'It means toast is ready. Best sound ever.']],
  [['Wendell', 'Do you remember when Sprocket first came to live here?'], ['Gus', 'He was so shiny!'], ['Wendell', 'And so squeaky.'], ['Gus', 'He is still squeaky. That is how I know he is happy.'], ['Wendell', 'A happy squeak. I can live with that.']],
  [['Wendell', 'Mr. Fennimore looks very content today.', { look: 'fish' }], ['Gus', 'He did three loops this morning. I counted.'], ['Wendell', 'Three loops is a good mood, for a fish.'], ['Gus', 'Maybe tomorrow he will do four.']],
  [['Gus', 'Wendell, the little plant on the dresser has lived here for ages, and it still does not have a name!', { look: 'plant', g: 'point' }], ['Wendell', 'Hmm. You are right. Something sensible. Like Gerald.'], ['Gus', 'Gerald? How about Captain Leafy?'], ['Wendell', 'Captain Gerald Leafy. A fair compromise.'], ['Gus', 'He looks like a captain already.']],
  // (only once he has his name)
  [['Gus', 'Good morning, Captain Gerald Leafy!', { look: 'plant', g: 'wave' }], ['Wendell', 'Are you saluting the plant?'], ['Gus', 'He is a captain. Captains get saluted.'], ['Wendell', 'Then... carry on, Captain.']],
  [['Wendell', 'I like it when the flat is quiet like this.'], ['Gus', 'I like it when it is noisy.'], ['Wendell', 'Then we take turns.'], ['Gus', 'Quiet now, noisy later?'], ['Wendell', 'Quiet now. Noisy... a little later.']]
];
// each episode's title: a written story's own title, or the one the writers' room gives an idea; a plain one otherwise
async function episodeTitle(r, plan) {
  if (!r) return 'A Quiet Afternoon';
  if (r.kind === 'script') return r.title;
  try { const p = await withTimeout(Promise.resolve(plan), 4000); if (p && p.title && p.title.length < 40) return p.title; } catch {}
  return 'Wendell & Gus';
}
async function openingChat(r) {
  const S = SHOW; if (!S.titleHold) S.camLock = false;
  let lines = null;
  if (aiReady()) {
    try {
      const t = await ai(MIND.writers, [{ role: 'system', content: `${CONTINUITY}\nYou write the opening couch chat of an episode of "Wendell & Gus", a gentle, funny puppet show for children aged 4 to 9. Wendell and Gus are sitting together on their orange couch in their Ottawa flat, chatting about whatever they like: something they noticed today, the weather, a funny thought, a question, something from a past day. It is their own idea, natural and relaxed, like two best friends.\n${SHEET.Wendell}\n${SHEET.Gus}\n${RULES}\n${IMPROV_CRAFT}\nFORMAT: one line per row, nothing else:\nW: what Wendell says\nG: what Gus says` },
        { role: 'user', content: `${stateLine()}\nIt is ${timeWords()}. Weather: ${weatherWords()}.\nThings from past days they might remember: ${MEM.log.slice(-4).map(x => x.title).join('; ') || 'nothing yet'}.\nWrite 6 to 8 short lines of their couch chat. The last line should gently lead into this episode's idea: "${r.title}" (without naming it like a title).` }], 240, .95);
      lines = parseLines(t);
    } catch (e) { lines = null; }
  }
  if ((!lines || lines.length < 3) && localReady('Gus')) { try { lines = parseLines(await localChat('Gus', [{ role: 'system', content: 'You write a relaxed couch chat between two gentle puppet best friends, Wendell (tidy) and Gus (playful). Lines like W: ... and G: ...' }, { role: 'user', content: `6 short lines of chat on the couch, leading into: ${r.title}` }], 140, .9)); } catch (e) { } }
  if (!lines || lines.length < 3) {
    const recent = MEM.recentOpeners || [], fits = COUCH_OPENERS.map((c, i) => i).filter(i => chatFitsNow(COUCH_OPENERS[i])), pool = fits.filter(i => !recent.includes(i)), i = pickR(pool.length ? pool : fits);
    MEM.recentOpeners = [...recent, i].slice(-25); lines = COUCH_OPENERS[i].map(([who, say, st]) => who === 'SFX' ? { sfx: say } : { who, say, scripted: true, stage: st });
  }
  for (const raw of lines.slice(0, 10)) { if (SHOW.mode !== 'day') break; if (raw.sfx) { if (raw.sfx === 'kettleFar') { try { teaSFX.farWhistle(); } catch {} await sleep(2400); } continue; } const L = guardLine(raw, null); if (L) await performLine(L); }
  lines = lines.filter(l => !l.sfx); S.couchChat = lines.map(l => `${l.who}: ${l.say}`).slice(0, 8);
}
async function closingChat(st) {
  const base = [['Wendell', pickR(['Well. That was quite a day.', 'What an adventure, without even leaving the flat.', 'I think we did rather well.'])], ['Gus', pickR(['The best kind of day!', 'Can we do it again tomorrow?', 'I learned something. I think.'])]];
  let lines = null;
  if (aiReady()) { try { lines = parseLines(await ai(MIND.writers, [{ role: 'system', content: `${CONTINUITY}\nWendell and Gus are back on their couch after an episode of their gentle puppet show. They sum up how it went in their own way, warmly and briefly, maybe with a callback.\n${SHEET.Wendell}\n${SHEET.Gus}\n${RULES}\nFORMAT:\nW: ...\nG: ...` }, { role: 'user', content: `The episode was: "${st.title}" (${st.lesson}). Recent lines:\n${SHOW.history.slice(-6).join('\n')}\nWrite 3 to 5 short lines.` }], 160, .9)); } catch (e) { } }
  if (!lines || lines.length < 2) {
    const wrap = (LESSON_LINES[st.lesson] || [])[1];
    const w = wrap ? pickR(wrap).replace(/\{[EP]\}/g, 'it') : null;
    lines = [{ who: 'Wendell', say: base[0][1] }, ...(w ? [{ who: /\bGus\b/.test(w) ? 'Wendell' : 'Gus', say: w }] : []), { who: 'Gus', say: base[1][1] }];
    lines.forEach(l => l.scripted = true);
  }
  for (const raw of lines.slice(0, 6)) { const L = guardLine(raw, null); if (L) await performLine(L); }
}
// with no writer online, the rest of an episode is a real activity (chess, ukuleles or art) that follows on from the story
const AFTER_ACT = {
  chess: ['a game of chess', 'A game of chess? Something calm and orderly.', 'Chess! I call the black pieces.'],
  ukuleles: ['some ukulele practice', 'Ukulele practice? It might help us unwind.', 'Ooh, yes! I will get the ukuleles.'],
  art: ['some painting', 'A bit of painting, perhaps? Something quiet.', 'Painting! I know exactly what I want to paint.'],
  reading: ['a story', 'A story, perhaps? From one of our picture books.', 'Yes! A story! With pictures!']
};
async function afterStoryActivity(st) {
  const fns = { chess: playChess, ukuleles: ukuleleTime, art: artTime, reading: readingTime }, last = MEM.lastPutter || [];
  const pickK = pickR(Object.keys(fns).filter(k => !last.includes(k)).concat(Object.keys(fns)).slice(0, 2));
  const [, w, g] = AFTER_ACT[pickK];
  await performLine({ who: 'Wendell', say: pickR(['After all that, I could use something calm.', 'Well. That was quite enough excitement for now.', 'I think we have earned a little rest.']), e: 'happy', scripted: true });
  await performLine({ who: 'Wendell', say: w, e: 'thinking', scripted: true });
  await performLine({ who: 'Gus', say: g, e: 'excited', scripted: true });
  try { await fns[pickK](); } catch (e) { diag('After the story: ' + e.message); }
  putterCleanup();
}
// ============================================================================
// AN EPISODE (Stephen's running order):
//  1. seated on the couch, with the title   2. a short chat   3. story A   4. Puttering Time (one activity)
//  5. story B   6. a rhyming song about everything so far, sung seated on the couch (the day's not done!)
//  Mealtime skits and Television Time slot in between parts when it is their time of day.
//  The song is the only recap song, and only after a whole episode: a story or a puttering, then the rest.
//  then: hands emptied (everything back in its place), back to the couch, sit down. The next episode starts from there.
// Stories are written by the AI writers inside the guardrails; with no writers, the premade scripts play exactly as written.
// No story or script repeats in the same Ottawa day: when they run out, that story slot is simply skipped.
// Every episode has exactly one Puttering Time activity.
// ============================================================================
const SEASONAL_ACTS = ['tree', 'treedown', 'decorate'];       // only when their day comes (tree.js), never picked at random
const ACTS = { tree: ['putting up the Christmas tree', () => treeSkit()], decorate: ['decorating the Christmas tree', () => decorateSkit()], treedown: ['packing away the Christmas tree', () => treePackSkit()], chess: ['a game of chess', () => playChess()], ukuleles: ['the ukuleles', () => ukuleleTime()], art: ['the Art Corner', () => artTime()], map: ['Map Time at the map of Canada', () => mapTime()], reading: ['Reading Time in the lounge chair', () => readingTime()] };
// Television Time: at four o'clock, when both favourite shows come on (started like a mealtime, see MEALS)
async function tvTime() {
  const s = SCRIPTS.find(x => x.id === 'swap'); if (!s) return;
  for (const L of s.lines) { if (SHOW.mode !== 'day') break; await performLine({ ...L }); }
  await doAction(WEN, 'tv_off');
}
async function puttering(avoid = []) {
  if (store.get('free', 'on') !== 'on' && !treeDue()) return null;          // (the Christmas tree goes up, and comes down, either way)
  await settleActs();
  const last = MEM.lastPutter || [], keys = Object.keys(ACTS).filter(k => !avoid.includes(k) && !SEASONAL_ACTS.includes(k));
  const fresh = keys.filter(k => !last.includes(k)), due = treeDue(), k = due === 'build' ? 'tree' : due === 'pack' ? 'treedown' : due === 'decorate' ? 'decorate' : pickR(fresh.length ? fresh : keys);
  if (!due) { MEM.lastPutter = [k, ...last.filter(x => x !== k)].slice(0, 2); saveMem(); }
  diag('Puttering Time: ' + ACTS[k][0]);
  if (k !== 'reading') {          // Reading Time has its own lead-in (Wendell suggests a story), so it isn't announced
    await performLine({ who: 'Gus', say: pickR(['Puttering Time!', "It's Puttering Time, Wendell!", 'Ahh. Puttering Time.']), e: 'excited' });
    await performLine({ who: 'Wendell', say: pickR(['My favourite time for puttering about.', 'Time to putter. Splendid.', 'What shall we putter at?']), e: 'happy' });
  }
  if (k !== 'tree') couchStand();          // (putting up the tree starts on the couch: Wendell gets up to put a record on)
  try { await ACTS[k][1](); } catch (e) { diag('Puttering: ' + e.message); }
  putterCleanup();
  if (SHOW.mode === 'day') await putterChat(1);
  return k;
}
async function getStory(r, planP) {
  let st = await waitWithBusiness(planP, 30000);
  if (!st) { if (r.kind !== 'script') diag('The writers could not plan this one, so a written script plays instead'); st = r.kind === 'script' ? scriptPlan(r.script, true) : scriptPlan(); }
  if (st) { st.rosterId = r.id; st.noSong = true; }
  return st;
}
// the end-of-episode song: story A, what they puttered at, story B, what they learned, and on with the day
// THE END-OF-EPISODE SONG: a rhyming recap of what they really did in this episode, in order, and nothing else. Each
// story and skit has its own couplets, written to what happens in it; Puttering Time's couplets are filled in with what
// actually happened (which province, which song, which book, what got painted, how the chess game ended). Then what they
// learned, then Gus's line for the show.
const RECAP = {
  biscuit: [["Gus played his Lightning Biscuits record, loud and bright,", "and Wendell showed him how to hold a record right!"]],
  beige: [["We made plain toast, four squares, a sensible treat,", "then Gus asked first, and one jam dot made it sweet!"]],
  swap: [["We shared the television, Sprocket was our clock,", "first Captain Kaboom, then Professor Plinth's rock!"]],
  fennimore: [["We fed Mr. Fennimore, a tiny pinch is right,", "and scooped the extra flakes to keep his water bright!"]],
  hat: [["Out at the flower box, the wind took Hazel's hat,", "but everyone helped find it, and that was that!"]],
  sleeve: [["Our records hid in the wrong sleeves, all mixed about,", "so we sorted them back and we figured it out!"]],
  apple: [["There was only one apple and two of us, oh dear,", "so we cut it in half and shared it, right here!"]],
  fasttoast: [["Gus popped the toaster up and down to make the toast go fast,", "but waiting made it golden and crunchy at last!"]],
  bubbles: [["Gus poured in the bubble bath, the whole bottle, whee!", "the bubbles climbed out, so a capful is the key!"]],
  glasses: [["Wendell looked for his glasses, high and low,", "they were on his nose the whole time! Oh no!"]],
  dynamo: [["We learned how Sprocket beeps without batteries in sight:", "a spring, a magnet, a dynamo, and a little light!"]],
  thunder: [["The thunder rumbled, so we counted, one, two, three,", "the storm was far away, as far as far can be!"]],
  carrot: [["Gus adopted a carrot, a very quiet pet,", "then helped feed Mr. Fennimore, the best practice yet!"]],
  quiet: [["Wendell wanted quiet, to read his favourite book,", "so Gus sat close beside him, with a quiet rock-book look!"]],
  whistle: [["Gus practised his whistle: squeak, squeak, fweet!", "with a little round O, it's getting very sweet!"]],
  fishtrick: [["Gus taught Mr. Fennimore a finger-up trick,", "no tapping the glass, and he'll learn it quick!"]],
  planets: [["We pulled down the planets chart, so big and so bright,", "and learned about {planet}, way out in the night!"]],
  leafletter: [["A letter on a leaf came for Gus, ever so small,", "so he wrote back to the Thimblewhistles, best neighbours of all!"]],
  skip: [["The record went bop, bop, bop, the very same bit,", "we brushed off the dust, and then we danced to it!"]],
  beanie: [["Gus lost his toque, and we looked here and there,", "it was in the fridge with the cheese, in the chilly air!"]],
  opening: [["Wendell read a chess book about the Italian Game:", "take the middle, bring pieces out, and keep your king safe, same!"]],
  sallybowl: [["Sally the worm wanted a bigger home,", "so Gus washed a jam-jar lid, a new bowl to roam!"]],
  tea: [["Wendell made his tea, with the kettle singing high,", "and Gus had a tea biscuit, his very own, oh my!"]],
  canadaday: [["We had a kitchen parade for Canada Day,", "with a pot-drum boom and maple-leaf toast on a tray!"]],
  regions: [["We learned Canada's regions, five big and wide,", "with a rhyme to help remember them, side by side!"]],
  capitals: [["We learned the thirteen capitals, from west to east,", "with a rhyme to remember them, a capital feast!"]],
  meal_toastsoldiers: [["For breakfast, toast soldiers stood all in a row,", "we marched them to our tummies, chew, chew, go!"]],
  meal_rainbow: [["For breakfast, Gus ate a rainbow, bright and new:", "a red apple, an orange carrot, and yellow cheese too!"]],
  meal_stew: [["For lunch, yesterday's stew, warmed up nice and hot,", "and not one bit got wasted from our cooking pot!"]],
  meal_picnic: [["For lunch, an indoor picnic, right there on the floor,", "we shared cheese and an apple, who could ask for more?"]],
  meal_carrots: [["At supper, crunchy carrots, crunch, crunch, crunch,", "we told the best part of our day, a happy bunch!"]],
  meal_potatoes: [["For supper, shepherd's pie, but the basket was bare,", "so down to the cellar for potatoes, there!"]],
  xmasgift: [["On Christmas morning, Gus gave Wendell a present from under the tree:", "A Teaspoon Christmas, with a bow for Gus, as happy as can be!"]],
  meal_cheesetoast: [["For supper, cheese on toast, all melty and new,", "Gus fetched the cheese, a very good helper too!"]]
};
// Puttering Time: filled in from what happened (SHOW.putterNote, set by each activity)
const ACT_RECAP = {
  tree: () => ['We built our little Christmas tree, row by row, with care,', 'black, blue, yellow, red, then white, and the spike up there!'],
  treedown: () => ['We packed away our Christmas tree, the white ones first, just so,', 'then black on top, the lid on tight, till next December\'s snow!'],
  chess: n => n && (n.chess === 'Gus' || n.chess === 'Wendell') ? [`We played a game of chess, and ${n.chess} won the game,`, 'then we shook hands and said "good game" just the same!']
    : [['We played a game of chess, a long and careful one,', 'and called it a draw when the game was done!']][0],
  ukuleles: n => n && n.own ? ['We took out our ukuleles and made up our own song,', 'with strums and hums and a tune to sing along!']
    : [`We took out our ukuleles and played ${n && n.song ? n.song : 'a song'},`, 'strum, strum, strum, and we sang along!'],
  map: n => n && n.place ? [`At Map Time, we visited ${n.place}, far and wide,`, `and found ${n.cap || 'its capital'}, with the pointer as our guide!`]
    : ['At Map Time, we travelled across the map of the land,', 'from coast to coast, with the pointer in hand!'],
  reading: n => n && n.book ? [`At Reading Time, Wendell read from ${n.book},`, 'and Gus snuggled close to have a look!']
    : ['At Reading Time, Wendell read us a book,', 'and Gus snuggled close to have a look!'],
  art: n => n && n.subj ? [`At the Art Corner, ${n.who} made ${/painting|picture|version|drawing|collage|print|still life|portrait|pop art|study/.test(n.subj) ? n.subj : 'a picture of ' + n.subj},`, n.frame ? 'after the Magic Frame showed us a painting, how rare!' : 'and we filed it in our binder with care!']
    : n && n.frame ? ['At the Art Corner, the Magic Frame showed us art,', 'and we looked very closely at every little part!']
    : n && n.binder ? ['We looked through our art binder, page after page,', 'every picture we made, like a show on a stage!']
    : ['We puttered at the Art Corner, just me and you,', 'with paper and colours, and lots to look through!']
};
// (a few lessons, as written in the scripts, said more simply for singing)
const LESSON_SUNG = { 'how a grown-up makes a cup of tea, safely': 'making tea safely', 'where shepherd\'s pie gets its name': "shepherd's pie", 'Canadian celebrations': 'Canada Day' };
function templateDaySong(parts) {
  const out = [], who = i => i % 2 ? 'Wendell' : 'Gus';
  const couplet = x => {
    if (x.st) {
      const r = x.st.script && RECAP[x.st.script];
      if (r) return pickR(r).map(l => l.replace('{planet}', x.st.planet || 'a planet'));
      const s = templateSong(x.st); return [s[0].say, s[1].say];        // (an unscripted story: the general opening couplet)
    }
    if (x.act && ACT_RECAP[x.act]) return ACT_RECAP[x.act](x.note);
    return null;
  };
  for (const x of parts) { const c = couplet(x); if (c) out.push({ who: who(out.length), say: c[0] }, { who: who(out.length + 1), say: c[1] }); }
  const L = parts.filter(x => x.st && !x.st.isMeal).map(x => { const l = String(x.st.lesson || ''); return LESSON_SUNG[l] || l; }).filter(Boolean);
  if (L.length >= 2) out.push({ who: 'Both', say: `We learned about ${L[0]} today,` }, { who: 'Both', say: `and ${L[1]} along the way!` });
  else if (L.length === 1) out.push({ who: 'Both', say: `We learned about ${L[0]} today,` }, { who: 'Both', say: 'and had some fun along the way!' });
  out.push({ who: 'Gus', say: pickR(['The day\'s not done, so on we go. This is the Gus and Wendell show!', 'There\'s more to come, so on we go! This is the Gus and Wendell show!']) });   // (the show's own line: always Gus)
  return out;
}
async function writeDaySong(parts) {
  const told = parts.map((x, i) => x.st ? `${i + 1}. a story, "${x.st.title}": ${x.st.premise} (lesson: ${x.st.lesson})` : `${i + 1}. Puttering Time: ${ACTS[x.act][0]}`).join('\n');
  if (aiReady()) {
    try {
      const t = await ai(MIND.writers, [{ role: 'system', content: `${SHEET.Wendell}\n${SHEET.Gus}\nYou write short, original, rhyming songs for little kids.` }, { role: 'user', content: `Write the little rhyming song Wendell and Gus sing on their couch to sum up what they have done and learned so far today, in their gentle puppet show for children aged 4 to 9.
WHAT THEY DID, IN ORDER:
${told}
SOME OF WHAT WAS SAID: ${SHOW.history.slice(-10).join(' / ')}
Write 8 or 9 lines in rhyming couplets: a couplet for each thing they did, in that order; then a couplet about what they learned, said simply and warmly; then one last line that bounces on, because the day is not done yet.
5 to 10 short words per line, simple words, a bouncy beat. Completely original words. No "the end", no goodbyes, no mention of a show, episode or audience.
FORMAT: one line per row: W: (Wendell sings), G: (Gus sings) or B: (both sing together). Nothing else.` }], 320, .9);
      const song = t && checkSong(parseSong(t), 10); if (song) { diag(`Episode song written (${song.length} lines)`); return song; }
      diag('The episode song from the writers did not rhyme or fit, so they sang one from the song book');
    } catch (e) { diag('Episode song: ' + e.message); }
  }
  return templateDaySong(parts);
}
async function emptyHandsToCouch() {
  await settleActs();
  if (WEN.held() || GUS.held()) await Promise.all([putAwayHeld(WEN), sleep(400).then(() => putAwayHeld(GUS))]);
  await couchSit();
}

// ---- mealtimes: whichever episode is on at 8 am, noon or 5:30 pm (Ottawa time) gets a Breakfast, Lunch or Supper Time skit ----
const MEALS = [{ key: 'breakfast', h: 8 }, { key: 'lunch', h: 12 }, { key: 'tv', h: 16 }, { key: 'supper', h: 17.5 }];   // (tv: Television Time, when Professor Plinth and Captain Kaboom are both on)
async function mealIfDue(parts) {
  if (SHOW.mode !== 'day') return false;
  await settleActs();
  const h = ottawaNow().hf, m = MEALS.find(m => h >= m.h - .05 && h < m.h + .75 && !doneToday('meal:' + m.key)); if (!m) return false;
  markDone('meal:' + m.key);
  const pool = SCRIPTS.filter(s => s.meal === m.key), last = (MEM.lastMeal || {})[m.key], pick = pickR(pool.filter(s => s.id !== last).length ? pool.filter(s => s.id !== last) : pool);
  MEM.lastMeal = { ...(MEM.lastMeal || {}), [m.key]: pick.id }; saveMem();
  const st = scriptPlan(pick.id, true); if (!st) return false; st.noSong = true; st.isMeal = true; diag(`Mealtime: "${pick.title}"`);
  await emptyHandsToCouch().catch(() => {}); couchStand(); await vcrPart(st.title, () => runStoryline(st)); if (!st.cut && parts) parts.push({ st }); return true;
}
async function runEpisode() {
  const t0 = Date.now(); SHOW.epStart = t0; treeSync();
  const late = () => SHOW.mode !== 'day' || ottawaNow().hf >= 20.6;
  const rA = pickFromRoster();
  diag(`Episode: ${rA ? `"${rA.title}" (${rA.kind})` : 'no fresh stories left today'}, ${MEM.epUsed.ids.length} of ${rosterAll().length} stories used today`);
  const planA = rA ? planFromRoster(rA).catch(() => null) : null;
  // 1, 2: on the couch, a short chat, with the episode's title hanging in the air at the bottom of the opening shot
  await couchSit();
  const epTitle = await episodeTitle(rA, planA);
  vcrAutoStart('episode', epTitle);
  titleShot(); showTitle(epTitle); SHOW.titleHold = true;
  if (rA && rA.id === 's:dynamo') { await sleep(2500); await titleGag(); }      // in this one, Gus notices the letters
  else {
    const lift = (async () => { await sleep(7500); await hideTitle(); SHOW.titleHold = false; SHOW.camLock = false; })();
    await openingChat(rA || { title: 'a quiet afternoon', kind: 'free' }); await lift;
  }
  SHOW.titleHold = false; SHOW.camLock = false;
  const parts = [];
  // Christmas morning: before anything else, Wendell opens Gus's present (tree.js)
  if (xmMorningDue() && !late()) { try { await vcrPart('Christmas Morning', () => xmasMorningSkit()); parts.push({ st: { title: 'Christmas Morning', script: 'xmasgift', lesson: 'giving', isGift: true } }); } catch (e) { diag('Christmas morning: ' + e.message); } }
  // 3: story A (and story B gets planned while A plays)
  const stA = rA ? await getStory(rA, planA) : null;
  const rB = pickFromRoster(); const planB = rB ? planFromRoster(rB).catch(() => null) : null;
  await mealIfDue(parts);
  if (stA && !late()) { stA.epStart = t0; couchStand(); await vcrPart(stA.title, () => runStoryline(stA)); if (!stA.cut) parts.push({ st: stA }); }
  // 4: Puttering Time
  await mealIfDue(parts);
  if (!late()) { SHOW.putterNote = null; const k = await vcrPart(treeDue() === 'build' ? 'Putting Up the Christmas Tree' : treeDue() === 'pack' ? 'Packing Away the Christmas Tree' : treeDue() === 'decorate' ? 'Decorating the Christmas Tree' : 'Puttering Time', () => puttering()); if (k) parts.push({ act: k, note: SHOW.putterNote }); }      // the episode's one Puttering Time activity
  // 5: story B
  await mealIfDue(parts);
  if (!late()) {
    const stB = rB ? await getStory(rB, planB) : null;
    if (stB) { stB.epStart = t0; await vcrPart(stB.title, () => runStoryline(stB)); if (!stB.cut) parts.push({ st: stB }); }
  }
  // 6: the song about all of it, sung from the couch
  const main = parts.filter(x => !(x.st && x.st.isMeal)).length;     // story A, Puttering Time, story B (mealtimes don't count)
  if (SHOW.mode === 'day' && main >= 2 && store.get('song', 'on') === 'on' && ottawaNow().hf < 20.75) {
    const songP = writeDaySong(parts).catch(() => templateDaySong(parts));
    await emptyHandsToCouch();
    try { const song = await waitWithBusiness(songP, 25000); await singSong(song || templateDaySong(parts)); } catch (e) { diag('Song skipped: ' + e.message); }
  }
  // the end: hands empty, everything in its place, back on the couch
  if (SHOW.mode === 'day' && ottawaNow().hf < 20.75) await emptyHandsToCouch();
  saveMem(); vcrAutoStop('episode');
  diag(`Episode finished after ${Math.round((Date.now() - t0) / 60000)} min: ${parts.map(x => x.st ? x.st.title : ACTS[x.act][0]).join(', ')}`);
}
// ---- Puttering Time: one activity in the middle of every episode (chess, ukuleles, Art Corner, Map Time, Reading Time...) ----
function putterCleanup() {
  try { stopAllDancing(); } catch {} try { kettleSnd.off(); } catch {}
  SHOW.sceneCam = null; standsHome(); try { resetBinders(); } catch {} try { refCleanup(); } catch {}
  // if an art session was cut short: smocks back on their hooks, tools back on the cart
  for (const q of [WEN, GUS]) { if (q.smock && q.smock.wear.visible) { q.smock.wear.visible = false; q.smock.wear.position.z = 0; q.smock.sleeves.forEach(x => x.visible = false); q.smock.hang.visible = true; if (q.cravat) q.cravat.visible = true; } q.__smockOffLater = false; if (q.reach) q.reach.on = false; }
  if (typeof PEN !== 'undefined' && PEN.key) { try { penEnd(); } catch (e) {} }
  for (const p of [WEN, GUS]) { p.ukePlay = null; for (const k of ['uke_w', 'uke_g', 'uke_book', 'sheet_music', 'pencil', 'marker', 'brush_big', 'brush_small', 'palette', 'art_book', 'binder']) if (ITEMS[k] && ITEMS[k].holder === p) p.putBack(k); }
  if (REF.trunk) REF.trunk.target = 0; SHOW.camLock = false; if (GUS.beanie && SHOW.mode === 'day') GUS.beanie.visible = true;
  for (const p of [WEN, GUS]) if (p.posture === 'sit') p.stand();
}

// relaxed chatting during Puttering Time: wherever they are, a few easy lines on something small
const PUTTER_TOPICS = ['what they liked best about what they just did', 'a funny thing that happened earlier today', 'what they might do tomorrow', 'the weather outside in Ottawa right now', 'something Gus noticed in the flower box', 'a favourite snack, and why', 'a memory from a past day', 'something they are curious about', 'a tiny plan to make the flat cosier'];
// the things they really did today (Ottawa's date), said the way they'd say them
function todayDone() {
  const day = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Toronto' }), today = day(Date.now());
  const say = e => /chess/i.test(e.title) ? 'our game of chess' : /ukulele/i.test(e.title) ? 'playing our ukuleles' : /Art Corner/i.test(e.title) ? 'the Art Corner' : /Reading Time/i.test(e.title) ? 'Reading Time'
    : /Map Time/i.test(e.title) ? 'Map Time' : /^Puttering/i.test(e.title) ? null : `"${e.title.replace(/^[^:]*Time: /, '')}"`;
  return [...new Set((MEM.log || []).filter(e => e.t && day(e.t) === today).map(say).filter(Boolean))];
}
function favouriteChat() {
  const done = todayDone(), mine = done.length ? pickR(done) : null, yours = done.filter(x => x !== mine);
  if (!mine) return [['Gus', 'What was your favourite part of today so far?'], ['Wendell', 'Right now, I think. This quiet bit, just us.'], ['Gus', 'Mine too. And the day is not even over yet!'], ['Wendell', 'Plenty of time for more favourite parts.']];
  return [['Gus', 'What was your favourite part of today so far?'], ['Wendell', `Hmm. ${mine[0].toUpperCase() + mine.slice(1)}. I did enjoy that.`],
    yours.length ? ['Gus', `Mine was ${pickR(yours)}!`] : ['Gus', `That was my favourite too! And this bit, right now.`], ['Wendell', pickR(['A good day, so far.', 'And there is still more day left.'])]];
}
async function putterChat(beats = 1) {
  for (let b = 0; b < beats && SHOW.mode === 'day'; b++) {
    const topic = pickR(PUTTER_TOPICS), st = { title: 'Puttering Time', premise: 'relaxed time at home', lesson: 'enjoying time together', element: 'none', prop: 'none', beats: [{ goal: `PUTTERING CHAT: a relaxed, unhurried chat about ${topic}. Listen and build on each other; one small funny moment; no problem to solve.`, lead: Math.random() < .5 ? 'Gus' : 'Wendell', improv: true }] };
    let ls = null; try { ls = await withTimeout(writeBeat(st, 0, SHOW.history.slice()), 25000); } catch (e) { ls = null; }
    if (!ls || !ls.length) {
      const recent = MEM.recentChats || [], fits = PUTTER_CHATS.map((c, i) => i).filter(i => chatFitsNow(PUTTER_CHATS[i])), pool = fits.filter(i => !recent.includes(i)), i = pickR(pool.length ? pool : fits);
      MEM.recentChats = [...recent, i].slice(-6); if (Array.isArray(PUTTER_CHATS[i]) && /does not have a name/.test(PUTTER_CHATS[i][0][1])) { MEM.plantNamed = true; saveMem(); } ls = (PUTTER_CHATS[i] === 'FAV' ? favouriteChat() : PUTTER_CHATS[i]).map(([who, say, st]) => ({ who, say, scripted: true, stage: st }));
    }
    for (const raw of ls.slice(0, 6)) { const L = guardLine(raw, null); if (L) await performLine(L); }
  }
}
// WATCHDOG: if nothing happens on screen for a while (no talking, walking or playing), something is waiting on a
// thing that will never come. First it gives every walk a nudge; if they are still frozen, it drops that episode
// and starts a fresh one, so the show never sits still for long.
SHOW.lastAct = performance.now(); SHOW.epoch = 0;
async function watched(fn) {
  const my = ++SHOW.epoch; SHOW.lastAct = performance.now(); let nudged = false, stalled = false;
  const job = fn().catch(e => diag('Show recovered from: ' + (e && e.message)));
  const dog = (async () => {
    while (SHOW.epoch === my) {
      await sleep(3000); const idle = performance.now() - SHOW.lastAct;
      if (idle > 60000 && !nudged) { nudged = true; diag('Watchdog: nothing has happened for a minute; nudging'); WEN.endMove(); GUS.endMove(); }
      if (idle < 60000) nudged = false;
      if (idle > 120000) { stalled = true; return; }
    }
  })();
  await Promise.race([job, dog]);
  if (SHOW.epoch === my) SHOW.epoch++;          // stop this dog
  if (stalled) {
    // stop the stuck segment for real before anything new starts, so its lines can never turn up in the middle of the next one
    diag('Watchdog: they were stuck for two minutes; stopping that segment'); ABORT.on = true; WEN.endMove(); GUS.endMove();
    try { speechSynthesis.cancel(); } catch {}
    const done = await Promise.race([job.then(() => true), rawSleep(90000).then(() => false)]);
    ABORT.on = false; if (!done) diag('Watchdog: the old segment never finished; carrying on anyway');
    putterCleanup(); SHOW.lastAct = performance.now(); await rawSleep(1000); diag('A fresh episode starts');
  }
  return stalled;
}
async function showLoop() {
  if (STAGE_ON) return stageLoop();                  // ?stage: staging mode (stage.js)
  if (PREVIEW) return previewLoop(PREVIEW);          // ?preview=biscuit or ?preview=dream: just that, on a loop
  if (isNightTime()) tuckIn();
  while (true) {
    try {
      if (document.hidden) { await sleep(800); continue; }
      if (SHOW.mode === 'night') { if (isWakeTime()) { if (xmMorningDue()) { try { await vcrPart('Christmas Morning', () => xmasMorningSkit()); } catch (e) { diag('Christmas morning: ' + e.message); } } else await morningWake(); await sleep(1500); continue; } await nightLoop(); continue; }
      if (isNightTime()) { tuckIn(); continue; }
      if (ottawaNow().hf >= 20.75) { if (!doneToday('bedtime')) await bedtime(); else tuckIn(); continue; }
      await watched(runEpisode); putterCleanup();          // each episode has its own Puttering Time in the middle
    } catch (e) { diag('Show loop recovered from: ' + (e && e.message)); await sleep(1500); }
  }
}

// ============================================================================
// DIRECTOR — automatic TV-style camera
// ============================================================================
const ANCH = {
  living: [[2.2, -1.7, 2.0], [.75, .45, 1.65], [3.85, .55, 1.7], [2.3, 4.05, 1.85]],
  kitchen: [[2.0, 3.2, 1.9], [.5, 5.0, 1.8], [3.7, 4.55, 1.85]],
  bedroom: [[6.3, -1.7, 2.0], [4.95, .45, 1.7], [8.1, .45, 1.7], [5.0, 3.55, 1.85]],
  bath: [[5.0, 4.05, 2.1], [6.7, 4.1, 2.0]],
  closet: [[7.75, 3.45, 1.9]], outside: [[-1.4, 3.5, 1.78]]
};
const _camRay = new THREE.Raycaster();
const DIRECTOR = {
  pos: V(2.2, -1.7, 2.0), look: V(2.5, 2, .9), goalPos: V(2.2, -1.7, 2.0), goalLook: V(2.5, 2, .9), drift: 0, lastTypes: [], reactUntil: 0, reactTarget: null,
  set(pos, look, cut = true) { this.overhead = false; this.closeIn = false; this.goalPos.copy(pos); this.goalLook.copy(look); if (cut) { this.pos.copy(pos); this.look.copy(look); } this.drift = 0; },
  shot(name) {
    if (name === 'planter') this.set(V(-1.05, 3.5, 2.15), V(-.2, 3.5, 1.72));   // looking down into the box: the house, Sally's hole and bowl, the tulip, and Gus at the window
    if (name === 'bedroomWide') this.set(V(5.3, .35, 1.35), V(7.5, 2.0, .75));
    if (name === 'stars') this.set(V(6.05, 1.9, 1.8), V(8.0, 1.9, 1.05));
  },
  night() { this.shot('stars'); },
  head(p) { return p.headWorld(); },
  // ---- the original room-camera style, with two fixes: never too close from above, never from behind ----
  lastCut: 0,
  facing(p, P) { const h = this.head(p), d = V(P.x - h.x, P.y - h.y, 0).normalize(); return d.dot(p.forward()); },
  frameFrom(A, target, minFlat, maxUp, k) {
    const P = A.clone().lerp(target, k);
    let flat = Math.hypot(P.x - target.x, P.y - target.y);
    if (flat < minFlat) { const d = V(A.x - target.x, A.y - target.y, 0).normalize(); P.x = target.x + d.x * minFlat; P.y = target.y + d.y * minFlat; flat = minFlat; }
    P.z = Math.min(P.z, target.z + maxUp + flat * .12);                       // a gentle look down at most, never a steep top-down
    return P;
  },
  // can the camera at P actually see the point (no wall, furniture or lamp in the way)?
  clearView(P, target) {
    // a puppet close in front of the lens (Gus's big hat filling the bottom of the frame) spoils the shot too
    const dir = target.clone().sub(P), span = dir.length(); dir.normalize();
    const tanH = Math.tan(camera.fov * DEG / 2) * .95;
    for (const q of [WEN, GUS]) {
      const hq = this.head(q); if (hq.distanceTo(target) < .25) continue;
      const c = q.root.position;
      for (const [pt, r] of [[hq.clone().add(V(0, 0, .1)), q.s.headR * 1.5 + .04], [V(c.x, c.y, hq.z * .55), q === GUS ? .27 : .19]]) {
        const rel = pt.clone().sub(P), along = rel.dot(dir); if (along <= .05 || along > Math.min(1.4, span - .2)) continue;
        const perp = rel.addScaledVector(dir, -along).length();
        if ((perp - r) / along < tanH) return false;
      }
    }
    const a = toW(...P.toArray()), b = toW(...target.toArray()), d = b.clone().sub(a), len = d.length(); if (len < .05) return true;
    _camRay.set(a, d.normalize()); _camRay.far = len - .22;
    const hits = _camRay.intersectObjects([COLL.arch, COLL.ext, COLL.living, COLL.kitchen, COLL.bedroom, COLL.bath, COLL.props], true);
    return !hits.some(h => { let o = h.object; if (!o.isMesh) return false; const m = o.material; if (m && (m.transparent && (m.opacity ?? 1) < .6)) return false;
      for (; o; o = o.parent) if (!o.visible) return false; return true; });
  },
  single(p) {
    const room = roomOf(p.pos().x, p.pos().y), list = ANCH[room] || ANCH.living, h = this.head(p), f = p.forward();
    const scored = list.map(a => ({ a, sc: V(a[0] - h.x, a[1] - h.y, 0).normalize().dot(f) })).filter(x => x.sc >= .05).sort((x, y) => y.sc - x.sc);
    for (const { a } of scored) {                                              // the most face-on camera that can actually see the face
      const A = V(...a), dist = A.distanceTo(h), k = clamp(1 - 1.45 / dist, .1, .5), P = this.frameFrom(A, h, 1.3, .3, k);
      if (this.clearView(P, h)) return [P, h.clone().add(V(0, 0, -.06))];
    }
    return null;
  },
  inFrame(P, look, pts) {
    const fwd = look.clone().sub(P).normalize(), vh = Math.tan(camera.fov * DEG / 2) * .85, hh = vh * Math.max(.5, camera.aspect);
    const right = fwd.clone().cross(V(0, 0, 1)).normalize(), up = right.clone().cross(fwd).normalize();
    return pts.every(q => { const d = q.clone().sub(P), z = d.dot(fwd); return z > .4 && Math.abs(d.dot(right) / z) < hh && Math.abs(d.dot(up) / z) < vh; });
  },
  // a variety of two-shots: any angle that keeps both in frame and shows at least one face
  two(a, b) {
    const ha = this.head(a), hb = this.head(b), mid = ha.clone().add(hb).multiplyScalar(.5), room = roomOf(a.pos().x, a.pos().y), list = ANCH[room] || ANCH.living, sep = ha.distanceTo(hb);
    const look = mid.clone().add(V(0, 0, -.1)), good = [];
    for (const an of list) {
      const A = V(...an), dist = A.distanceTo(mid);
      for (const kk of [0, .2, .35, .45]) {
        const P = this.frameFrom(A, mid, 1.6 + sep * .6, .45, clamp(1 - (1.9 + sep) / dist, 0, kk));
        const fa = this.facing(a, P), fb = this.facing(b, P);
        if (Math.max(fa, fb) < .4 || !this.inFrame(P, look, [ha, hb]) || !this.clearView(P, ha) || !this.clearView(P, hb)) continue;
        good.push({ P, sc: fa + fb + Math.max(fa, fb) });
      }
    }
    if (!good.length) return null;
    good.sort((x, y) => y.sc - x.sc);
    const pickFrom = good.slice(0, Math.min(4, good.length)), g = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    return [g.P, look];
  },
  wide(p) {
    const o = other(p), room = roomOf(p.pos().x, p.pos().y), list = ANCH[room] || ANCH.living, same = roomOf(o.pos().x, o.pos().y) === room;
    const mid = same ? this.head(p).add(this.head(o)).multiplyScalar(.5) : this.head(p);
    const base = list.map(a => V(...a)), more = [];
    for (const X of base) for (const k of [.25, .45, .6]) { const Y = X.clone().lerp(mid, k); Y.z = Math.max(Y.z, mid.z + .25); more.push(Y); }   // stepping in past whoever blocks the corner
    const all = [...base, ...more].sort((X, Y) => this.facing(p, Y) - this.facing(p, X)), A = all.find(X => this.clearView(X, mid) && X.distanceTo(mid) > .9) || all[0];
    return [A, mid];
  },
  onLine(L, p, famIdx) {
    if (store.get('cam', 'director') !== 'director' || SHOW.camLock) return;
    // a scene can bring its own hand-placed shots (a tight corner where the usual camera spots can't see): one per speaker
    if (SHOW.sceneCam && p) { const sh = SHOW.sceneCam(p); if (sh) { this.set(sh[0], sh[1], true); this.lastCut = performance.now(); return; } }
    if (SHOW.planter && (famIdx >= 0 || p === GUS)) {
      if (famIdx >= 0 && Math.random() < .6) { const f = FAMILY[famIdx]; this.set(V(-.92, f.y - .22, 2.05), V(-.24, f.y, 1.66)); }
      else this.shot('planter');
      return;
    }
    if (!p) return;
    const o = other(p), same = roomOf(p.pos().x, p.pos().y) === roomOf(o.pos().x, o.pos().y) && p.pos().distanceTo(o.pos()) < 3;
    let type = !same ? 'single' : Math.random() < .55 ? 'single' : Math.random() < .7 ? 'two' : 'wide';
    if (this.lastTypes.slice(-3).every(t => t === type) && this.lastTypes.length >= 3) type = type === 'single' ? 'two' : 'single';
    if (p.walking || p.move) type = 'wide';
    let shot = type === 'single' ? this.single(p) : type === 'two' ? this.two(p, o) : null;
    if (!shot) shot = (same && type !== 'wide' && this.two(p, o)) || this.single(p) || (same && this.single(o)) || this.wide(p);
    this.lastTypes.push(type); if (this.lastTypes.length > 6) this.lastTypes.shift();
    this.set(shot[0], shot[1], true); this.lastCut = performance.now();
    if (L.joke || /!$/.test(L.say) && Math.random() < .25) { this.reactUntil = performance.now() + 2600; this.reactTarget = o; }
  },
  // a camera is never inside a puppet, nor close enough that a lean, a gesture or a step would put one in its lens
  keepOutOfBodies(P) {
    if (this.closeIn) return P;          // a deliberate close-up (looking down at the book in Wendell's lap, as he sees it)
    for (const p of [WEN, GUS]) {
      const c = p.root.position, top = this.head(p).z + p.s.headR * 1.4 + .12, R = (p === GUS ? .3 : .24) + .32;
      if (P.z > top) continue;
      const dx = P.x - c.x, dy = P.y - c.y, d = Math.hypot(dx, dy);
      if (d < R) { const ux = d > 1e-4 ? dx / d : 1, uy = d > 1e-4 ? dy / d : 0; P.x = c.x + ux * R; P.y = c.y + uy * R; P.z = Math.max(P.z, Math.min(top, P.z + (R - d) * .6)); }
    }
    return P;
  },
  update(dt) {
    if (store.get('cam', 'director') !== 'director') return;
    // follow walkers with a wide shot of their room
    const walker = [WEN, GUS].find(p => p.move);
    if (walker && !SHOW.planter && !SHOW.inLine && !SHOW.camLock && !SHOW.sceneCam) { const room = roomOf(walker.pos().x, walker.pos().y), hw = this.head(walker), A = (ANCH[room] || ANCH.living).map(a => V(...a)).find(X => this.clearView(X, hw)) || V(...(ANCH[room] || ANCH.living)[0]); this.goalPos.copy(A); this.goalLook.copy(this.head(walker)); }
    if (this.reactTarget && !SHOW.sceneCam && !SHOW.camLock && performance.now() > this.reactUntil - 1200 && performance.now() < this.reactUntil && !SHOW.inLine) { const sh = this.single(this.reactTarget); if (sh) { this.set(sh[0], sh[1], true); this.lastCut = performance.now(); } this.reactTarget = null; }
    const k = 1 - Math.exp(-dt * 2.5);
    this.pos.lerp(this.goalPos, k); this.look.lerp(this.goalLook, k);
    this.drift += dt;
    const push = this.look.clone().sub(this.pos).multiplyScalar(this.overhead ? 0 : Math.min(.06, this.drift * .006));
    const P = this.keepOutOfBodies(this.pos.clone().add(push));
    camera.position.copy(toW(...P.toArray()));
    camera.up.set(this.overhead ? 1 : 0, this.overhead ? 0 : 1, 0);
    { const f = (STAGE_FOV || (innerWidth < innerHeight ? 62 : 45)) + (this.overhead ? 14 : 0); if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } }   // looking straight down: the table runs up the screen
    camera.lookAt(toW(...this.look.toArray()));
  }
};

// ============================================================================
// UI
// ============================================================================
const CHAT = { q: [] };
function addChat(who, text) { const d = document.createElement('div'); d.innerHTML = `<b>${who}:</b> ${String(text).replace(/</g, '&lt;')}`; $('#chatLog').append(d); $('#chatLog').scrollTop = 1e9; }
function sendChat() {
  const t = $('#chatIn').value.trim(); if (!t) return;
  CHAT.q.push({ to: $('#chatTo').value, text: t, at: Date.now() }); addChat(vname() === 'friend' ? 'You' : vname(), t); $('#chatIn').value = '';
  toast('They heard you, and will answer between lines');
}
function togglePanel(id) { for (const p of ['#chat', '#settings']) if (p !== id) $(p).classList.add('hidden'); $(id).classList.toggle('hidden'); if (id === '#settings') { $('#diag').textContent = diagLines.slice(-90).join('\n'); renderFlow(); bumpShow(); } }
function renderFlow() {
  const mins = Math.max(1, (Date.now() - FLOW.start) / 60e3), lpm = FLOW.recent.length / Math.min(5, mins);
  $('#flow').textContent = `Lines spoken: ${FLOW.lines} (${lpm.toFixed(1)} a minute lately)\nFrom the AI: ${FLOW.aiLines} · fallback lines/beats: ${FLOW.fallback}\nRepeats and slips blocked: ${FLOW.blocked}\nLongest gap: ${FLOW.maxGap.toFixed(1)} s · gaps over 6 s: ${FLOW.gaps6}\nAI calls today: ${callsToday()} of ${budget()} · errors this session: ${FLOW.errors}\nSmart mode: ${aiReady() ? 'on' : (store.get('wOn', 'on') !== 'on' ? 'off' : !workerUrl() ? 'no Worker address yet' : 'paused')}\nNow: ${SHOW.story ? '"' + SHOW.story.title + '"' : '—'} (${SHOW.mode})`;
}
function wireUI() {
  $('#bChat').onclick = () => togglePanel('#chat'); $('#bSet').onclick = () => togglePanel('#settings');
  $('#chatSend').onclick = sendChat; $('#chatIn').addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });
  $('#camMode').value = store.get('cam', 'director'); $('#camMode').onchange = e => { store.set('cam', e.target.value); setCamMode(); };
  $('#caps').value = store.get('caps', 'on'); $('#caps').onchange = e => { store.set('caps', e.target.value); if (e.target.value !== 'on') $('#cap').classList.remove('on'); };
  $('#viewer').value = store.get('viewer', ''); $('#viewer').onchange = e => store.set('viewer', e.target.value.trim());
  $('#ttsEng').value = KOKO.engine(); $('#ttsEng').onchange = e => { store.set('ttsEng', e.target.value); if (e.target.value === 'local') { initAudio(); KOKO.start(); return; } if (e.target.value === 'kokoro') { if (store.get('kFast', true) && !window.crossOriginIsolated && 'serviceWorker' in navigator) { toast('Reloading once to switch on the faster voices…'); setTimeout(() => location.reload(), 1200); return; } initAudio(); KOKO.start(); } KOKO.status(KOKO.msg || ''); };
  $('#kSize').value = store.get('kSize', 'auto'); $('#kSize').onchange = e => { store.set('kSize', e.target.value); if (KOKO.state !== 'off') { KOKO.stop(); KOKO.start(); } };
  $('#kFast').value = String(store.get('kFast', true)); $('#kFast').onchange = e => { store.set('kFast', e.target.value === 'true'); if (e.target.value === 'true' && !window.crossOriginIsolated && KOKO.engine() === 'kokoro') { toast('Reloading once to switch on the faster voices…'); setTimeout(() => location.reload(), 1200); } else if (e.target.value === 'false' && navigator.serviceWorker) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())); };
  $('#kRate').value = KOKO.talkRate(); $('#kRateV').textContent = KOKO.talkRate().toFixed(2) + '×'; $('#kRate').oninput = e => { store.set('kRate', +e.target.value); $('#kRateV').textContent = (+e.target.value).toFixed(2) + '×'; }; $('#kRate').onchange = () => KOKO.warmLocal();
  $('#kStartB').onclick = () => { initAudio(); KOKO.start(); }; $('#kRecheck').onclick = () => { store.set('kGood', null); store.set('kBad', []); KOKO.stop(); initAudio(); KOKO.start(); }; $('#kLabB').onclick = () => KLAB.open(); renderVoiceNow();
  $('#vW').onchange = e => store.set('voice_Wendell', e.target.value); $('#vG').onchange = e => store.set('voice_Gus', e.target.value);
  $('#volM').value = store.get('volM', .35); $('#volM').oninput = e => { store.set('volM', +e.target.value); if (musicGain) { musicGain.gain.cancelScheduledValues(0); musicGain.gain.value = +e.target.value; } };
  $('#free').value = store.get('free', 'on'); $('#free').onchange = e => store.set('free', e.target.value);
  $('#song').value = store.get('song', 'on'); $('#song').onchange = e => store.set('song', e.target.value);
  $('#bumpOn').value = store.get('bumpOn', 'off'); $('#bumpOn').onchange = e => { store.set('bumpOn', e.target.value); bumpShow(); };
  $('#bumpCopy').onclick = () => { const t = BUMP.log.map(bumpText).join('\n') || 'No bumps noted.'; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('#bumpCopy').textContent = '✓ Copied'; setTimeout(() => $('#bumpCopy').textContent = '📋 Copy the bump list', 1500); }).catch(() => prompt('Copy this:', t)); };
  $('#bumpClear').onclick = () => { BUMP.log = []; BUMP.seen.clear(); try { localStorage.removeItem('wg_bumps'); } catch {} bumpShow(); };
  $('#bgjazz').value = store.get('bgjazz', 'on'); $('#bgjazz').onchange = e => { store.set('bgjazz', e.target.value); bgMusicTick(); };
  $('#volJ').value = store.get('volJ', .5); $('#volJ').oninput = e => { store.set('volJ', +e.target.value); JAZZ.level(+e.target.value); XMAS.level(+e.target.value); };
  $('#volL').value = store.get('volL', .5); $('#volL').oninput = e => { store.set('volL', +e.target.value); };
  $('#lTest').onclick = () => { initAudio(); LAUGH.lastT = 0; if (LAUGH.mode === 'none') { LAUGH.load().then(() => LAUGH.play(false)); } else LAUGH.play(false); };
  $('#volS').value = store.get('volS', .6); $('#volS').oninput = e => { store.set('volS', +e.target.value); if (sfxGain) sfxGain.gain.value = +e.target.value; };
  $('#mExport').onclick = () => { const blob = new Blob([JSON.stringify({ app: 'wendell-and-gus', v: 1, mem: MEM }, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'wendell-and-gus-memory.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  $('#mImport').onclick = () => $('#mFile').click();
  $('#mFile').onchange = async e => { try { const j = JSON.parse(await e.target.files[0].text()); if (j.mem) { Object.assign(MEM, j.mem); saveMem(); toast('Memory imported'); } } catch { toast("That file didn't look right"); } };
  $('#mReset').onclick = e => { const b = e.target; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to forget'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Forget everything'; }, 3500); return; } for (const k of Object.keys(MEM)) store.set(k, null); location.reload(); };
  setInterval(() => { if (!$('#settings').classList.contains('hidden')) renderFlow(); }, 2000);
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
}
function setCamMode() {
  const free = store.get('cam', 'director') === 'free'; controls.enabled = free;
  if (free) controls.target.copy(toW(...DIRECTOR.look.toArray()));
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 62 : 45; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);

// ============================================================================
// FRAME LOOP
// ============================================================================
let tvT = 0, lightT = 0;
function frame() {
  const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
  if (REF.quilts) for (const k in REF.quilts) { const q = REF.quilts[k], a = 1 - Math.exp(-dt * 3); q.k += (q.target - q.k) * a; q.lift += (q.liftT - q.lift) * a; q.slide += (q.slideT - q.slide) * a; q.g.scale.y = q.k; q.g.scale.z = 1; q.g.position.z = 0; q.g.position.y = q.pivotY - q.slide; drapeQuilt(q, dt); }
  if (REF.trunk) { const T = REF.trunk; T.open += (T.target - T.open) * (1 - Math.exp(-dt * 3)); T.pivot.rotation.x = -T.open * 1.75; }
  if (REF.sky) { const sk = REF.sky; sk.k += (sk.target - sk.k) * (1 - Math.exp(-dt * 1.2)); sk.mat.opacity = sk.k * (.85 + Math.sin(t * .4) * .08); for (const m of sk.meshes) m.visible = sk.k > .01; SKY.update(dt, t, sk.k); }
  if (GUS.snoreT && performance.now() - GUS.snoreT < 1400) GUS.punch = Math.sin((performance.now() - GUS.snoreT) / 1400 * Math.PI) * .9;
  if (FANT.on || REC.busy || WEN.walking || GUS.walking || TALK.active || WEN.ukePlay || GUS.ukePlay || (WEN.reach && WEN.reach.on) || (GUS.reach && GUS.reach.on) || PEN.key || (MUSIC.playing && MUSIC.playing.kind === 'binder') || SHOW.mode !== 'day' || document.hidden) SHOW.lastAct = performance.now();
  // last frame's eases (things nudged to the fingers or out of a body) are undone FIRST, so that carried things are then put
  // where they're carried: undone after, a carried box was put back where it was nudged to, and crept into whoever held it
  recSnapUndo();
  try { treeTick(dt); } catch {}
  try { decTick(dt); } catch {}
  try { xmTick(dt); } catch {}
  recPre(dt);
  WEN.update(dt, t); GUS.update(dt, t); try { bumpCheck(dt); } catch {} keepApart(); keepOutOfSolids(WEN); keepOutOfSolids(GUS); walkCheck(dt); WEN.syncHeld(); GUS.syncHeld(); keepHeldClear(WEN, dt); keepHeldClear(GUS, dt); WEN.fretIK(); GUS.fretIK(); WEN.strumIK(); GUS.strumIK(); WEN.reachIK(); GUS.reachIK(); if (WEN.reachK > .01 || WEN.reach2K > .01) WEN.syncHeld(); if (GUS.reachK > .01 || GUS.reach2K > .01) GUS.syncHeld(); recSnap(); try { clipGuard(dt); } catch (e) {} updateWater(dt); updateArt(dt); updateLaptop(dt); updateTalk(dt);   // (a held thing goes where the reaching hand went)
  // seed-folk: idle bob; the moment Wendell looks toward the flower box (or comes near), they dive underground
  const wNear = Math.hypot(WEN.pos().x - NODES.window[0], WEN.pos().y - NODES.window[1]) < 1.5;
  let wLooks = false;
  if (WEN.posture !== 'lie' && roomOf(WEN.pos().x, WEN.pos().y) === 'living') {
    const h = WEN.headWorld(), lt = WEN.look && WEN.look.isVector3 ? WEN.look : null, dir = lt ? V(lt.x - h.x, lt.y - h.y, 0).normalize() : WEN.forward(), toBox = V(-.25 - h.x, 3.5 - h.y, 0);
    wLooks = toBox.length() < 4.2 && dir.dot(toBox.normalize()) > .9;
  }
  const duck = wNear || wLooks;
  for (const f of FAMILY) {
    if (duck && f.hide < .5 && !f.dove) { f.dove = true; if (SHOW.planter || DIRECTOR.look.x < .5) SFX.bubble(); }
    if (!duck && f.hide < .05) f.dove = false;
    f.hide += ((duck ? 1 : 0) - f.hide) * (1 - Math.exp(-dt * (duck ? 14 : 1.2)));      // down in a flash, back up slowly
    const talking = TALK.active && TALK.active.fam === f;
    if (!talking) { f.g.position.z = f.base.z - f.hide * f.h * 1.35 + (1 - f.hide) * Math.max(0, Math.sin(t * 2 + f.y * 9)) * .004 + (f.walkZ || 0); f.g.rotation.y *= .9; }
  }
  fnTick(dt);      // the Thimblewhistles walking about at night (famnight.js)
  // Sally the worm: now and then she pops out of her hole for a drink from her bowl (and dives if Wendell looks)
  if (REF.sally) updateSally(dt, t, duck);
  // fish
  if (REF.fish) {
    const c = REF.fishCenter, surf = c[2] + .022; REF.fishFed = Math.max(0, (REF.fishFed || 0) - dt);
    if (REF.bowlLight) REF.bowlLight.intensity += ((REF.fishFed > 0 ? .55 : 0) - REF.bowlLight.intensity) * (1 - Math.exp(-dt * 3));
    const live = REF.flakes ? REF.flakes.filter(m => m.visible && !m.userData.eaten) : [];
    for (const m of REF.flakes || []) { if (!m.visible) continue; const u = m.userData; if (u.z > surf) { u.vz -= dt * .6; u.z = Math.max(surf, u.z + u.vz * dt); } else { u.x += Math.sin(t * .8 + u.spin) * dt * .004; u.y += Math.cos(t * .7 + u.spin) * dt * .004; } m.position.set(u.x, u.y, u.z + .001); m.rotation.set(0, 0, t * .3 + u.spin); }
    if (REF.fishFed > 0 && live.length) {
      // swim up to the nearest floating flake and gulp it
      const f = REF.fish.position, tgt = live.filter(m => m.userData.z <= surf + .001).sort((A, B) => A.position.distanceTo(f) - B.position.distanceTo(f))[0];
      const goal = tgt ? V(tgt.position.x, tgt.position.y, surf - .01) : V(c[0], c[1], surf - .02);
      const dx = goal.x - f.x, dy = goal.y - f.y; if (Math.hypot(dx, dy) > .004) REF.fish.rotation.z = Math.atan2(dy, dx) + Math.PI;
      f.lerp(goal, 1 - Math.exp(-dt * 2.6));
      // keep him inside the bowl
      const rx = f.x - c[0], ry = f.y - c[1], rr = Math.hypot(rx, ry); if (rr > .06) { f.x = c[0] + rx / rr * .06; f.y = c[1] + ry / rr * .06; }
      REF.fish.scale.setScalar(1 + Math.max(0, Math.sin(t * 14)) * .06);
      if (tgt && tgt.position.distanceTo(f) < .016) { tgt.userData.eaten = true; tgt.visible = false; SFX.bubble(); }
    } else if (REF.fishGoal && performance.now() < REF.fishGoal.until) {
      // swimming up to a finger held over the water (the fish trick)
      const f = REF.fish.position, goal = REF.fishGoal.p, dx = goal.x - f.x, dy = goal.y - f.y; if (Math.hypot(dx, dy) > .004) REF.fish.rotation.z = Math.atan2(dy, dx) + Math.PI;
      f.lerp(goal, 1 - Math.exp(-dt * 2.2)); REF.fish.scale.setScalar(1 + Math.max(0, Math.sin(t * 12)) * .05);
    } else if (REF.fishLoop) {
      // a happy lap of the whole bowl, quick, close to the glass (xmorning.js: his Christmas present)
      const L = REF.fishLoop; L.t += dt; const k = Math.min(1, L.t / L.d), e = k * k * (3 - 2 * k), a = L.a0 + e * Math.PI * 2;
      const goal = V(c[0] + Math.cos(a) * .062, c[1] + Math.sin(a) * .062, c[2] + Math.sin(e * Math.PI) * .012);
      REF.fish.position.lerp(goal, 1 - Math.exp(-dt * 9)); REF.fish.rotation.z = a + Math.PI + Math.PI / 2; REF.fish.scale.setScalar(1 + Math.max(0, Math.sin(t * 18)) * .05);
      if (k >= 1) REF.fishLoop = null;
    } else {
      if (REF.flakes && REF.fishFed <= 0) for (const m of REF.flakes) m.visible = false;
      const a = t * .7, goal = V(c[0] + Math.cos(a) * .045, c[1] + Math.sin(a) * .045, c[2] + Math.sin(t * 1.3) * .006);
      REF.fish.position.lerp(goal, 1 - Math.exp(-dt * 3)); REF.fish.rotation.z = a + Math.PI + Math.PI / 2; REF.fish.scale.setScalar(1);
    }
  }
  // fridge doors, toaster, platter, tub, alarm, portrait, clock
  REF.fridgeOpen += ((REF.fridgeTarget || 0) - REF.fridgeOpen) * (1 - Math.exp(-dt * 4));
  REF.freezerOpen = (REF.freezerOpen || 0) + ((REF.freezerTarget || 0) - (REF.freezerOpen || 0)) * (1 - Math.exp(-dt * 4));
  // the bottom door is the fridge; the top door is the freezer, opened only for something that lives in the freezer
  REF.fridgeDoors.forEach((d, i) => d.rotation.z = (i === 0 ? REF.freezerOpen * 1.7 : REF.fridgeOpen * 1.6));
  fridgeSounds('fridge', REF.fridgeTarget || 0, REF.fridgeOpen); fridgeSounds('freezer', REF.freezerTarget || 0, REF.freezerOpen);
  if (REF.toastPop > 0) { REF.toastPop = Math.max(0, REF.toastPop - dt * 1.5); REF.toastSlices.position.z = REF.toastZ + Math.sin((1 - REF.toastPop) * Math.PI) * .1 + (1 - REF.toastPop) * .02; }
  if (REF.flowers) { if (REF.flowerWobble > 0) { REF.flowerWobble -= dt; REF.flowers.position.y = Math.sin(t * 28) * .012 * Math.min(1, REF.flowerWobble); REF.flowers.position.z = Math.abs(Math.sin(t * 19)) * .008 * Math.min(1, REF.flowerWobble); } else REF.flowers.position.set(0, 0, 0); }
  bathTick(dt, t);                 // the tub: water, the tap stream, foam and floating bubbles (bath.js)
  if (REF.alarmRing > 0) REF.alarmRing -= dt; drawAlarmFace();     // (a digital clock doesn't shake: its display flashes while it beeps)
  REF.portrait.rotation.x = REF.portraitTilt;
  const o = ottawaNow(); REF.minHand.rotation.x = -(o.m / 60) * Math.PI * 2; REF.hourHand.rotation.x = -((o.h % 12) / 12 + o.m / 720) * Math.PI * 2;
  tvT += dt; if (tvT > .1) { tvT = 0; drawTV(t); }
  lightT += dt; if (lightT > 2) { lightT = 0; applyLight(); updateCalendar(); }
  updatePrecip(dt);
  if (FANT.on && FANT.tick) FANT.tick(dt); else if (store.get('cam', 'director') === 'director') DIRECTOR.update(dt); else controls.update();
  if (VCR.on && VCR.wide && !STAGE_ON) VCR.wideShot();
  if (!stageRender()) renderer.render(scene, camera);
  if (VCR.on && (!VCR.wide || STAGE_ON)) VCR.frame();
  if (HOWL.eng && (HOWL.k > .01 || HOWL.kT > 0)) howlTick(dt);
}

// ============================================================================
// START
// ============================================================================
function placeStart() {
  const h = ottawaNow().hf;
  WEN.sit(1.62, 1.6, Math.PI / 2, .55);         // empty-handed: anything they need, they fetch
  GUS.setPlace(2.6, 3.0, Math.PI * .9);
  REF.fridgeTarget = 0; REF.tubTarget = 0; REF.bubbleTarget = 0;
  if (h >= 7 && h < 9.5) { WEN.stand(); WEN.setPlace(1.6, 5.3, Math.PI); }
}
function init() {
  buildMaterials(); buildPropMaterials(); rand = mulberry32(1974);
  buildArchitecture(); buildExterior(); buildLivingRoom(); buildKitchen(); buildBedroom(); buildBathroom(); buildFamily(); buildPrecip(); buildLighting();
  rand = Math.random;
  WEN = new Puppet('Wendell'); GUS = new Puppet('Gus'); setInterval(() => { try { bgMusicTick(); } catch {} }, 3000); try { buildCanadaMap(); } catch (e) { diag("Map: " + e.message); } try { buildWhiteboard(); } catch (e) { diag("Whiteboard: " + e.message); } try { buildKitchenExtras(); } catch (e) { diag('Kitchen extras: ' + e.message); } try { buildLetters(); } catch (e) { diag('Letters: ' + e.message); } try { buildTea(); } catch (e) { diag('Tea things: ' + e.message); } try { buildFood(); } catch (e) { diag('Food things: ' + e.message); } try { buildBubbles(); buildBubbleBottle(); buildTub(); try { buildBathDoor(); } catch (e) { diag('Bath door: ' + e.message); } } catch (e) { diag('Bathtub: ' + e.message); } try { makeSmock(WEN); makeSmock(GUS); } catch (e) { diag('Smocks: ' + e.message); } try { localStorage.removeItem('wg_liked'); localStorage.removeItem('wg_disliked'); } catch {}   // the thumbs buttons are gone
  // pages filed before pictures were kept (names only) are cleared out, along with an old picture-less painting on the line
  { const n = (MEM.gallery || []).length; MEM.gallery = (MEM.gallery || []).filter(g => g.img); if (MEM.drying && !MEM.drying.img) MEM.drying = null;
    // pages filed before there were numbered binders go into binder 1, 2, ... in the order they were made
    if (MEM.gallery.some(g => !g.vol)) { const old = MEM.gallery.filter(g => g.vol).length; MEM.gallery.filter(g => !g.vol).sort((x, y) => x.t - y.t).forEach((g, i) => { g.vol = Math.floor((old + i) / 20) + 1; g.slot = (old + i) % 20; }); saveMem(); }
    try { dedupeOldBinders(); } catch (e) { diag('Binder tidy: ' + e.message); } if (MEM.gallery.length !== n || MEM.binderDeduped === 1) saveMem(); try { syncBinders(); } catch (e) { diag('Binders: ' + e.message); } }
  try { restoreDrying(); } catch {}
  placeStart(); resize(); wireUI(); setCamMode(); applyLight();
  { const t0 = performance.now(); try { buildOccupancy(); buildClearance(); settleNodes(true); } catch (e) { OCC.g = null; diag('Floor map failed: ' + e.message); } diag(`Floor map built in ${Math.round(performance.now() - t0)} ms`); }
  try { treeSync(); setInterval(() => { if (!TREE.busy) treeSync(); }, 5 * 60e3); } catch (e) { diag('Tree: ' + e.message); }      // the Christmas tree, if it's up (tree.js)
  try { vcrUI(); } catch (e) { diag('Recorder: ' + e.message); }
  DIRECTOR.set(V(2.2, -1.7, 2.0), V(2.3, 2.3, .9));
  fetchWeather().then(applyLight); setInterval(fetchWeather, 30 * 60e3);
  window.__wgReady = true; $('#startMsg').textContent = '';
  window.__wg = { CLIPS: () => CLIPS, TREE, treeSkit, treePackSkit, xmasGiftSkit, treeSync, treeStanding, treeIntoBox, VCR, ev: x => eval(x), drawCover, paintPortrait, paintPhotoStrip, XMAS, playXmas, XM_TRACKS, REC, rockStep, refOpen, refTurnTo, refClose, artBookLayout, sbCam, SBR, analyseDeep, artTalk, bookEntry, guessGenres, newArtPiece, artSeen, dedupeOldBinders, startAlbumMusic, REC, REAL, DANCE, loadDance, startDance, stopDance, endDance, danceFloor, danceToTheEnd, micAway, micFold, micFromPocket, micHome, toPocket, micExtendTo, setItemAt, steerHeld, MIC, ITEMS, teaStep, TEA, songLife, nextArtwork, ART, ART_DEAD, planRoute, planWalk, clearance, WALKPLAN, stepLadderX: stepLadder, trunkOpen, trunkTake, trunkPut, trunkFeel, buildOccupancy, COLLX: COLL, diagLines, WALKCHECK, OCC, occAt, readingTime, SBR, sbOpen, sbTurn, sbClose, sbPutAway, sbCam, sbGusLean, sbGusPoint, sbAtBook, sbLayout, SB_BOOKS, sbCleanup, sbChair, ITEMS, MIC, WEN, GUS, LAIR, LB, chessHandshake, REC, SFX, spaceDream, FANT, HOWL, MUSIC, WATER, FAMILY, lairTrip, lairPreload, bookcaseTo, shaftRide, lairDark, CHART, chartChange, chartPoint, chartAction, chartSet, tvTime, bathPrivacy, bathDoor, TALK, letterStep, LET, lettersReset, fillCanAtSink, kitchenTap, waterFlowers, stoolUp, stoolDown, fetchStool, returnStool, turnTaps, pourBubbleBath, BATH, BUB, teaStep, TEA, sallyStep, KX, setDown, ITEMS, wbErase, wbWrite, WB, SFX, tuckIn, morningWake, nightLoop, showTitle, hideTitle, titleGag, titleShot, TITLE, KOKO, sprocketNear, performLine, M, KLAB, speak, wrongSleeveSkit, albumNamed, previewDreamOnly, recResetInstant, REC, RC, playRecordCareful, stopRecordCareful, putRecordAway, startAlbumMusic, biscuitRecordSkit, biscuitDream, FANT, HOWL, REAL, fantLoad, noteStandIns, recShot, laserGrab, laserDrop, bedQuilt, touchOn, touchOff, goTo, famNightBit, FAM_NIGHT, fnStatic, fnR, fnTop, fnSallyRoam, fnWalk, fnEnter, fnExit, fnMorning, FN, FAMILY, PLANTER, CTALKS, pickTalk, pressMagicButton, CREAK: CREAK_OGG, SFX, BG, BG_TUNE, JAZZ, bgMusicTick, TVS, parseLines, WB, wbWrite, wbDraw, wbErase, doAction, mapTime, MAPW, freeSpot, runStoryline, SCRIPTS, scriptPlan, ACTS, runEpisode, templateDaySong, playBinderJazz, watched, ABORT, sleepFn: sleep, playBookSong, SONGBOOK, REF, UKE: typeof UKE !== 'undefined' ? UKE : null, BINDER, initAudio, playClassical, MUSIC,  syncBinders, flipSheet, openBook, closeBook, showSpread, fileGallery, fileInBinder, browseBinder, saveArtImage, restoreDrying, setUpBoard, putAwayHeld, sqWorld, GUS_ART, WEN_ART, drawStroke, paperGrain, BRUSH, makeSmock, smockOn, paintWatercolour, cleanBrushes, atCart, ART, drawWith, ART_SUBJECTS, blankPaper, mulberry32, chessStand, chessSit, handMove, CHESS3D, CH, WX, lightning, isWet, isStorm, pickFromRoster, rosterAll, scriptPlan, guardLine, SCRIPTS, MEM, aiReady, GLASSES_SPOT, COLL, root, ITEMS, bookOnStand, setItemAt, setDownHeld, standsHome, watched, LAPTOP, useLaptop, closeLaptop, drawLaptopPage, doAction, chessMoveAnim, CH, runEpisode, pickFromRoster, rosterAll, ART_SUBJECTS, drawOut, signArt, blankPaper, ART, artTime, nextArtwork, pressMagicButton, waterFlowers, WATER, improvise, ownSheet, writeOwnSong, OWN_SONGS, SKY, starTour, SNORE, SFX, ukuleleTime, UKE: typeof UKE !== 'undefined' ? UKE : null, playChess, CH, bedtime, morningWake, tuckIn, OCC, NODES, EDGES, clearAt, singSong, templateSong, WEN, GUS, ITEMS, REF, SHOW, camera, root, scene, doAction, DIRECTOR, THREE };   // for debugging from the browser console
  renderer.setAnimationLoop(frame);
  $('#startBtn').onclick = () => {
    initAudio(); if (AC && AC.state === 'suspended') AC.resume();
    primeSpeech();
    $('#start').classList.add('hidden'); $('#hud').classList.remove('hidden');
    if (AI_WRITERS && store.get('lOn', 'off') === 'on') startLocal();
    if (KOKO.engine() === 'kokoro' || KOKO.engine() === 'local') KOKO.start();   // already downloaded before: it loads from this device
    if (!SHOW.started) { SHOW.started = true; SHOW.lastLineEnd = performance.now(); showLoop(); }
  };
  document.addEventListener('visibilitychange', () => { if (!('speechSynthesis' in window)) return; if (document.hidden) speechSynthesis.cancel(); else { try { speechSynthesis.resume(); } catch {} } });
  // recording mode: hide the buttons (and any open panel) so the picture is clean; double-tap or H brings them back
  const recMode = on => { document.body.classList.toggle('rec', on); const h = $('#recHint'); if (on) { h.classList.add('on'); clearTimeout(recMode.t); recMode.t = setTimeout(() => h.classList.remove('on'), 3500); } else h.classList.remove('on'); };
  $('#bRec').onclick = e => { e.stopPropagation(); recMode(true); };
  let lastTap = 0;
  addEventListener('pointerup', e => { if (!document.body.classList.contains('rec')) return; const n = performance.now(); if (n - lastTap < 380) { recMode(false); lastTap = 0; } else lastTap = n; });
  addEventListener('keydown', e => { if ((e.key === 'h' || e.key === 'H') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) recMode(!document.body.classList.contains('rec')); });
  if (/[?&](clean|rec)\b/.test(location.search)) recMode(true);
  $('#voiceFix').onclick = () => { initAudio(); if (AC && AC.state === 'suspended') AC.resume(); primeSpeech(true); };
  // any tap on the page also wakes speech and sound up again (phones can put them to sleep)
  $('#vTest').onclick = () => { SPEECH.noVoice = false; primeSpeech(true); };
  document.addEventListener('pointerdown', () => { if (SPEECH.warned) primeSpeech(); if (AC && AC.state === 'suspended') AC.resume(); }, { passive: true });
}
try { init(); } catch (e) { console.error(e); $('#startMsg').textContent = 'Something went wrong while building the flat: ' + e.message; }
</script>
</body>
</html>
