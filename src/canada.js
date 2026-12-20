// ============================================================================
// THE MAP OF CANADA on the kitchen wall beside the fridge (a red star marks Ottawa), and MAP TIME:
// Wendell and Gus visit one province or territory at a time, pointing to it right on the map.
// Places are where they fall on the picture (u across, v down), worked out from their real latitude and longitude.
// ============================================================================
const MAPW = { x: 4.5 - INT_T / 2, y: 4.98, z: 1.32, w: 1.0, h: .75 };
const MAP_OTTAWA = [0.6611, 0.8679];
const MAP_PLACES = {
  bc: { name: 'British Columbia', uv: [0.1916, 0.605], cap: 'Victoria', capUV: [0.1547, 0.7252], facts: [
    ['Wendell', 'British Columbia is all the way on the west side of Canada, beside the Pacific Ocean.'], ['Gus', 'The Pacific! The biggest ocean in the whole world!'],
    ['Wendell', 'It has mountains, rainforests, and some of the tallest trees in Canada.'], ['Gus', 'Taller than our fridge?'], ['Wendell', 'Much, much taller than our fridge.'],
    ['Wendell', 'Its capital is Victoria, on Vancouver Island. You take a ferry boat to get there.']] },
  ab: { name: 'Alberta', uv: [0.2777, 0.6354], cap: 'Edmonton', capUV: [0.2783, 0.6795], facts: [
    ['Wendell', 'Alberta is next door to British Columbia. The Rocky Mountains run along its side.'], ['Gus', 'Rocky Mountains. Are they very rocky?'], ['Wendell', 'Extremely rocky. That is rather the point.'],
    ['Wendell', "Banff National Park is in Alberta. It was Canada's very first national park, from 1885."], ['Gus', 'And dinosaurs! Lots of dinosaur bones have been found in Alberta.'],
    ['Wendell', 'Quite right. Its capital is Edmonton.']] },
  sk: { name: 'Saskatchewan', uv: [0.3528, 0.6762], cap: 'Regina', capUV: [0.3489, 0.7736], facts: [
    ['Wendell', 'Saskatchewan is one of the prairie provinces. Wide, flat land, and enormous skies.'], ['Gus', 'Flat like toast?'], ['Wendell', 'Flat like toast. And speaking of toast, Saskatchewan grows lots of wheat, which becomes flour, which becomes bread.'],
    ['Gus', 'So Saskatchewan helped make my toast!'], ['Wendell', 'It also has around a hundred thousand lakes. Its capital is Regina.']] },
  mb: { name: 'Manitoba', uv: [0.4275, 0.6705], cap: 'Winnipeg', capUV: [0.4235, 0.7997], facts: [
    ['Wendell', 'Manitoba is right in the middle of Canada. See? It touches Hudson Bay up here.'], ['Gus', 'What lives up by Hudson Bay?'],
    ['Wendell', 'Polar bears! The town of Churchill, Manitoba, is famous for them. People go there just to see the polar bears.'], ['Gus', 'I would wave. From very far away.'],
    ['Wendell', 'Very wise. Lake Winnipeg is here too, one of the biggest lakes in Canada. The capital is Winnipeg.']] },
  on: { name: 'Ontario', uv: [0.5373, 0.784], cap: 'Toronto', capUV: [0.6256, 0.9183], facts: [
    ['Wendell', 'Ontario! That is our province. Our flat is right here, in Ottawa.'], ['Gus', 'We live on the map!'],
    ['Wendell', "Ottawa is Canada's capital city, where Parliament meets. But Ontario's own capital is Toronto, down here, beside Lake Ontario."],
    ['Gus', 'Two capitals in one province?'], ['Wendell', "One for all of Canada, and one for Ontario. And Ontario touches four of the five Great Lakes: Superior, Huron, Erie and Ontario."]] },
  qc: { name: 'Quebec', uv: [0.6622, 0.7096], cap: 'Québec City', capUV: [0.7032, 0.8197], facts: [
    ['Wendell', "Quebec is right next door to Ottawa, just across the river. It is Canada's biggest province."], ['Gus', 'The biggest? Bigger than Ontario?'], ['Wendell', 'Bigger than Ontario. And most people in Quebec speak French.'],
    ['Gus', 'Bonjour!'], ['Wendell', 'Très bien. The capital is Québec City. Samuel de Champlain started it in 1608, and the old part still has stone walls around it.']] },
  nb: { name: 'New Brunswick', uv: [0.7544, 0.7987], cap: 'Fredericton', capUV: [0.7559, 0.8128], facts: [
    ['Wendell', 'New Brunswick is on the Atlantic side. It is the only province that is officially English and French, both together.'], ['Gus', 'Two languages at once!'],
    ['Wendell', 'It shares the Bay of Fundy with Nova Scotia. The Bay of Fundy has the highest tides in the world.'], ['Gus', 'What is a tide?'],
    ['Wendell', 'The sea comes in and goes out, twice a day. In Fundy it rises taller than a house! The capital is Fredericton.']] },
  ns: { name: 'Nova Scotia', uv: [0.7996, 0.807], cap: 'Halifax', capUV: [0.7968, 0.8198], facts: [
    ['Wendell', 'Nova Scotia is nearly all the way surrounded by the sea.'], ['Gus', 'Nova Scotia. That sounds fancy.'],
    ['Wendell', 'It is Latin. It means New Scotland.'], ['Gus', 'Is there an old Scotland?'], ['Wendell', 'There is. Across the ocean. The capital of Nova Scotia is Halifax, a city by the sea with a big harbour full of ships.']] },
  pe: { name: 'Prince Edward Island', uv: [0.7877, 0.7846], cap: 'Charlottetown', capUV: [0.7902, 0.7857], facts: [
    ['Wendell', "Prince Edward Island is Canada's smallest province. This little island, here."], ['Gus', 'It is SO small. I could almost cover it with my thumb.'],
    ['Wendell', 'It is famous for red sand, red soil, and potatoes. And a very long bridge, the Confederation Bridge, almost thirteen kilometres long.'], ['Gus', 'A bridge across the sea!'],
    ['Wendell', 'The capital is Charlottetown.']] },
  nl: { name: 'Newfoundland and Labrador', uv: [0.7494, 0.6275], cap: "St. John's", capUV: [0.8785, 0.6829], facts: [
    ['Wendell', 'Newfoundland and Labrador comes in two parts: the island of Newfoundland, and Labrador, up here on the mainland.'], ['Gus', 'A province in two pieces!'],
    ['Wendell', "In the spring, huge icebergs float past. And Cape Spear, near St. John's, is the most easterly point in all of Canada."], ['Gus', 'So they see the sunrise first?'],
    ['Wendell', "Before anyone else in Canada. Newfoundland even has its own time zone, half an hour ahead of its neighbours. St. John's is the capital."]] },
  yt: { name: 'Yukon', uv: [0.1991, 0.3772], cap: 'Whitehorse', capUV: [0.1729, 0.4313], facts: [
    ['Wendell', 'Yukon is a territory, way up in the north west, next to Alaska.'], ['Gus', 'What is the difference between a province and a territory?'],
    ['Wendell', 'Good question. Provinces get their powers from the Constitution. Territories get theirs from the Government of Canada.'], ['Wendell', 'Canada has ten provinces and three territories.'],
    ['Gus', 'And Yukon has gold! I read about the Klondike Gold Rush.'], ['Wendell', 'Long ago, in the 1890s. The highest mountain in Canada, Mount Logan, is in Yukon too. Its capital is Whitehorse.']] },
  nt: { name: 'Northwest Territories', uv: [0.2981, 0.4549], cap: 'Yellowknife', capUV: [0.319, 0.501], facts: [
    ['Wendell', 'The Northwest Territories. Look at all these lakes.'], ['Gus', 'Two big ones!'],
    ['Wendell', 'Great Bear Lake is the biggest lake that is all inside Canada. And Great Slave Lake is the deepest lake in North America.'], ['Gus', 'Deeper than our bathtub?'],
    ['Wendell', 'Deeper than a hundred bathtubs on top of each other. At night, you can often see the northern lights dancing in the sky. The capital is Yellowknife.']] },
  nu: { name: 'Nunavut', uv: [0.4591, 0.4334], cap: 'Iqaluit', capUV: [0.6352, 0.4731], facts: [
    ['Wendell', "Nunavut is Canada's newest territory. It was made in 1999."], ['Gus', 'It is HUGE. And look at all the islands!'],
    ['Wendell', 'Nunavut means our land in Inuktitut, the language of the Inuit. Most people who live in Nunavut are Inuit.'], ['Gus', 'Our land. I like that.'],
    ['Wendell', 'In summer up here, the sun hardly sets at all. The capital is Iqaluit.']] }
};
const MAP_REGIONS = { westcoast: [0.1679, 0.6477], prairies: [0.3458, 0.7065], central: [0.6212, 0.7902], atlantic: [0.791, 0.7667], north: [0.3523, 0.4385], ottawa: MAP_OTTAWA };
// for scripts: @map_point:<province key, capital name or region> — walk up to the map and point right at it
async function mapPointAt(p, key) {
  const k = String(key || '').toLowerCase().trim();
  const P = MAP_PLACES[k] || Object.values(MAP_PLACES).find(x => x.name.toLowerCase() === k), cap = Object.values(MAP_PLACES).find(x => x.cap.toLowerCase() === k);
  const uv = MAP_REGIONS[k] || (P && P.uv) || (cap && cap.capUV); if (!uv) return;
  if (CHART.key !== 'canada' || CHART.frac < .95) await chartChange(WEN, 'canada');     // the map of Canada pulled down first
  if (p.held() && !(p.holding[1] === 'pointer' && !p.holding[-1]) && typeof putAwayHeld === 'function') await putAwayHeld(p);   // hands free to point: everything in its right place
  const here = p.pos(); if (Math.hypot(here.x - (MAPW.x - .3), here.y - MAPW.y) > 1.2) await goTo(p, 'kIn');
  p.look = mapPoint(uv); await touchMap(p, uv, 900); mapCam(uv, .42, p === WEN ? -1 : 1);
  setTimeout(() => { if (p === WEN) chartPointDone(); else if (p.reach) p.reach.on = false; SHOW.camLock = false; }, 3200);
}
const MAP_ORDER = ['on', 'qc', 'bc', 'mb', 'nu', 'ns', 'ab', 'yt', 'nl', 'sk', 'pe', 'nt', 'nb'];
function mapPoint(uv, out = 0) { return new THREE.Vector3(MAPW.x - .03 - out, MAPW.y + (.5 - uv[0]) * MAPW.w, MAPW.z + (.5 - uv[1]) * MAPW.h); }
function buildCanadaMap() {
  buildChart();       // the map is printed on the pull-down chart (chart.js)
  // (no pin for Ottawa: the map's own red star marks it)
  chartApply();
}
// a finger on the map: reach out and touch a spot
// whoever points steps up beside the spot (Wendell on one side, Gus on the other), so nobody stands in front of the map
async function touchMap(p, uv, ms = 1600) {
  if (p === WEN) { chartPointDone(); return chartPoint(WEN, uv, ms); }    // Wendell always points with his wooden pointer
  // beside the spot on the map, never against the wall or into the fridge next to it (Gus is round: he needs more room)
  const R = p === GUS ? .25 : .18, q = mapPoint(uv), side = p === WEN ? -1 : 1, y = Math.max(MAPW.y - .7, Math.min(5.72 - R - .04, q.y + side * .42));
  await p.walkPath([[MAPW.x - R - .04, y]]); p.faceToward(q.x, q.y); await sleep(200);
  const w = mapPoint(uv, .012); root.localToWorld(w);
  p.reach = { side: 1, on: true, grip: 0, target: w, lean: .06 };   // an arm's reach, without leaning in front of the map
  await sleep(ms);
}
// a close-up straight onto the map, nudged away from whoever is pointing so their head stays out of the shot
const mapCam = (uv, dist = .45, side = 0) => { const q = mapPoint(uv); DIRECTOR.set(V(q.x - dist, q.y - side * .13, q.z + .02), V(q.x, q.y - side * .05, q.z), true); SHOW.camLock = true; };
async function mapTime() {
  const say = (who, s, e = 'happy', g) => performLine({ who, say: s, e, g });
  // hands free before Map Time: everything back in its right place
  if (WEN.held() || GUS.held()) await Promise.all([putAwayHeld(WEN), sleep(400).then(() => putAwayHeld(GUS))]);
  if (CHART.key !== 'canada' || CHART.frac < .95) { await say('Wendell', 'First, the map of Canada back on the chart.', 'happy'); await chartChange(WEN, 'canada'); await putPointerBack(WEN); }
  const k = MAP_ORDER[(+store.get('mapNext', 0)) % MAP_ORDER.length]; store.set('mapNext', +store.get('mapNext', 0) + 1);
  const P = MAP_PLACES[k]; SHOW.putterNote = { place: P.name, cap: P.cap };
  await say('Gus', pickR(['Wendell! Can we do Map Time?', 'Map Time! Map Time!', 'Where in Canada shall we go today?']), 'excited');
  await say('Wendell', pickR(['Map Time it is. Let us visit a different part of Canada.', 'Splendid. To the map!']), 'happy');
  await Promise.all([goTo(WEN, 'kIn').then(() => WEN.walkPath([[MAPW.x - .35, MAPW.y - .62]])), sleep(500).then(() => goTo(GUS, 'kIn')).then(() => GUS.walkPath([[MAPW.x - .35, Math.min(MAPW.y + .6, 5.72 - .25 - .06)]]))]);
  for (const q of [WEN, GUS]) { q.faceToward(MAPW.x, MAPW.y); q.look = mapPoint([.5, .5]); }
  DIRECTOR.set(V(MAPW.x - 2.2, MAPW.y, MAPW.z + .1), V(MAPW.x, MAPW.y, MAPW.z), true); SHOW.camLock = true; await sleep(800);
  // home first
  WEN.look = mapPoint(MAP_OTTAWA);
  const home = touchMap(WEN, MAP_OTTAWA, 2200).then(() => mapCam(MAP_OTTAWA, .36, -1));
  await say('Wendell', pickR(['First, the red star. That is Ottawa, where we live.', 'Here is our red star: Ottawa. Home.']), 'happy'); await home;
  await say('Gus', pickR(["Ottawa is Canada's capital!", 'Hello, home!']), 'excited');
  // today's place
  chartPointDone(); for (const q of [WEN, GUS]) q.look = mapPoint(P.uv);
  const tp = touchMap(WEN, P.uv, 1800).then(() => mapCam(P.uv, .38, -1));
  await say('Wendell', `Today, we are visiting ${P.name}.`, 'happy'); await tp;
  for (const [who, line] of P.facts) await say(who, line, who === 'Gus' ? 'excited' : 'happy');
  chartPointDone(); await WEN.walkPath([[MAPW.x - .35, MAPW.y - .62]]); WEN.faceToward(MAPW.x, MAPW.y);
  // Gus finds the capital
  await say('Wendell', `Gus, can you find ${P.cap} on the map?`, 'thinking');
  GUS.look = mapPoint(P.capUV);
  const gp = touchMap(GUS, P.capUV, 2000).then(() => mapCam(P.capUV, .34, 1));
  await say('Gus', pickR([`Here! ${P.cap}! The little dot!`, `Found it! ${P.cap}!`, `${P.cap}... right... there!`]), 'excited'); await gp;
  await say('Wendell', pickR(['Well done. Capitals have a dot on the map.', 'Exactly right. You are becoming quite the map reader.']), 'happy');
  GUS.reach.on = false;
  DIRECTOR.set(V(MAPW.x - 2.2, MAPW.y, MAPW.z + .1), V(MAPW.x, MAPW.y, MAPW.z), false);
  await say('Gus', pickR(['Where are we going next time?', 'Can we visit another one tomorrow?']), 'excited');
  await say('Wendell', pickR(['Somewhere new. Canada has ten provinces and three territories, so there is plenty to see.', 'Another one next time. Thirteen in all!']), 'happy');
  SHOW.camLock = false; for (const q of [WEN, GUS]) q.look = null;
  await putPointerBack(WEN);
  return P.name;
}
