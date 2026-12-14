const SVG_NS = 'http://www.w3.org/2000/svg';

const PALETTES = {
  amina: {kind: 'img', src: 'art/amina-launch.webp', bg: '#193b3b', ring: '#77e7cb', label: 'Amina'},
  tunde: {kind: 'img', src: 'art/tunde-launch.webp', bg: '#3b291f', ring: '#ffc180', label: 'Tunde'},
  musa: {skin: '#7c4b31', shirt: '#d2934b', hair: '#1d1c22', bg: '#26343c', ring: '#ffb36d', cap: '#3b574d', beard: true},
  falmata: {skin: '#6c3f29', shirt: '#9d4f5b', hair: '#1a171c', bg: '#2c2436', ring: '#ffd384', scarf: '#d4845a'},
  bisi: {skin: '#76462e', shirt: '#477b6a', hair: '#1c191f', bg: '#203634', ring: '#fad690', scarf: '#e6b85c'},
  chidi: {skin: '#865236', shirt: '#496e8c', hair: '#1b1d22', bg: '#23313f', ring: '#8cd0f3', cap: '#5d4a3a'},
  parkman: {skin: '#865236', shirt: '#496e8c', hair: '#1b1d22', bg: '#23313f', ring: '#8cd0f3', cap: '#5d4a3a'},
  kemi: {skin: '#70422b', shirt: '#545f82', hair: '#1d1a24', bg: '#262b3d', ring: '#9cbef9', glasses: true},
  yusuf: {skin: '#6e412a', shirt: '#3e6a73', hair: '#24242b', bg: '#1e3038', ring: '#8cd0f3', glasses: true, scarf: '#c7b89c'},
  bello: {skin: '#6b3e28', shirt: '#48596e', hair: '#2a2b32', bg: '#1f2836', ring: '#9cbef9', glasses: true, beard: true},
  seyi: {skin: '#835135', shirt: '#3f765d', hair: '#1b1c20', bg: '#1d342c', ring: '#85d9ae', cap: '#2b473a'},
  benson: {skin: '#78482f', shirt: '#8b7e6a', hair: '#3b3c42', bg: '#292732', ring: '#c7c0e8', glasses: true, cap: '#5f5268'},
  hauwa: {skin: '#7a4830', shirt: '#7d4d68', hair: '#1b1920', bg: '#2d2332', ring: '#dbb6cd', scarf: '#cfa0b8'},
  ifeanyi: {skin: '#76452d', shirt: '#3d6978', hair: '#1d1e24', bg: '#1e2e36', ring: '#a4d5e1', cap: '#38454f'},
  nneka: {skin: '#8b573b', shirt: '#70588d', hair: '#1d1822', bg: '#272338', ring: '#cab0e9', glasses: true},
  fatima: {skin: '#72442c', shirt: '#9c5a44', hair: '#1c181d', bg: '#302424', ring: '#eca88a', scarf: '#e8c493'},
  ada: {skin: '#7d4c32', shirt: '#3d6864', hair: '#1f1d24', bg: '#1e3030', ring: '#8de4c7', glasses: true},
  zainab: {skin: '#75462e', shirt: '#4d7c6b', hair: '#1c1a20', bg: '#21342e', ring: '#ffd384', scarf: '#58947d'},
  yakubu: {skin: '#6b3e28', shirt: '#4f5d6b', hair: '#202228', bg: '#202832', ring: '#9cbef9', cap: '#31424e', beard: true},
  emeka: {skin: '#835035', shirt: '#8f5f3c', hair: '#1c1b20', bg: '#2f2720', ring: '#eca88a'},
  hannah: {skin: '#89563a', shirt: '#4f6d8a', hair: '#1e1c24', bg: '#212d3a', ring: '#8cd0f3', glasses: true},
  ladan: {skin: '#6c402a', shirt: '#6a5f4d', hair: '#3c3d42', bg: '#292724', ring: '#d0aa72', glasses: true, cap: '#524b3f', beard: true},
  ngozi: {skin: '#77472f', shirt: '#4d5d7a', hair: '#1c1922', bg: '#222838', ring: '#9cbef9'},
  aisha: {skin: '#7a4930', shirt: '#a45646', hair: '#1b181f', bg: '#312224', ring: '#ffc48a', scarf: '#e29e6c'},
  chika: {skin: '#835136', shirt: '#8b6e3f', hair: '#1d1c22', bg: '#2d281f', ring: '#efd79a'},
  femi: {skin: '#72432c', shirt: '#477252', hair: '#1d1c22', bg: '#1f3024', ring: '#a9de9a', beard: true},
  taiwo: {skin: '#794830', shirt: '#417665', hair: '#1b1a20', bg: '#1e302b', ring: '#96dbb4', glasses: true},
  dara: {skin: '#865338', shirt: '#694e87', hair: '#1c1922', bg: '#282236', ring: '#d3b3fb'},
  sadiq: {skin: '#74452d', shirt: '#4e6f5c', hair: '#1e1d22', bg: '#203028', ring: '#f2b591', cap: '#3b4e43', beard: true},
  tobi: {skin: '#825036', shirt: '#5b5685', hair: '#1d1b24', bg: '#252336', ring: '#c8b9ec', glasses: true},
  bala: {skin: '#6e402a', shirt: '#3b6d6c', hair: '#1f2026', bg: '#1e2f30', ring: '#93d9c8', cap: '#2b474a'},
  nadia: {skin: '#7d4c32', shirt: '#9c5a44', hair: '#1c181f', bg: '#302422', ring: '#f6c97e', scarf: '#e3a65e'},
  nafisa: {skin: '#7c4b32', shirt: '#2b6f62', hair: '#1c181f', bg: '#1d332d', ring: '#7be7c8', scarf: '#e9c77b', bodyShape: 'amina', height: .98, jacketHex: 0x2b6f62, wrapHex: 0xe9c77b, roleType: 'Student', fareMult: 1, nightMult: 1, timeMult: 1, decelMult: 1.25, speedMult: 1, tipMult: 1.05, trait: 'Student · Price-sensitive, prefers gentle braking'},
  chinedu: {skin: '#75462e', shirt: '#496389', hair: '#1c1c22', bg: '#202939', ring: '#94c3f5', glasses: true, bodyShape: 'tunde', height: 1.03, jacketHex: 0x496389, roleType: 'Urgent', fareMult: 1.08, nightMult: 1, timeMult: .78, decelMult: .9, speedMult: .9, tipMult: 1.15, trait: 'Urgent · Tight deadline, +bonus for fast pickup'},
  sade: {skin: '#865337', shirt: '#9e536b', hair: '#1d1920', bg: '#2f212b', ring: '#f2adc6', scarf: '#d4829c', bodyShape: 'amina', height: .99, jacketHex: 0x9e536b, wrapHex: 0xd4829c, roleType: 'Executive', fareMult: 1.15, nightMult: 1, timeMult: .95, decelMult: 1.32, speedMult: 1.25, tipMult: 1.38, trait: 'Executive · Higher fares, strict standards & big tips'},
  ibrahim: {skin: '#6c3f28', shirt: '#8b7149', hair: '#1f2024', bg: '#2b251c', ring: '#f6cf84', cap: '#3e5446', beard: true, bodyShape: 'tunde', height: 1.04, jacketHex: 0x8b7149, capHex: 0x3e5446, roleType: 'Elderly', fareMult: 1.05, nightMult: 1, timeMult: 1.08, decelMult: 1.5, speedMult: 1.3, tipMult: 1.25, trait: 'Elderly · Extra sensitive to harsh braking & speed'},
  kemmy: {skin: '#824f35', shirt: '#6a528a', hair: '#1b1821', bg: '#272035', ring: '#d2b6f7', glasses: true, bodyShape: 'amina', height: .97, jacketHex: 0x6a528a, roleType: 'Nightlife', fareMult: 1, nightMult: 1.18, timeMult: 1, decelMult: .95, speedMult: 1, tipMult: 1.28, trait: 'Nightlife · Higher late-night fares & generous tips'},
  obinna: {skin: '#73442c', shirt: '#45765c', hair: '#1b1d22', bg: '#1e3026', ring: '#9ee0b8', beard: true, bodyShape: 'tunde', height: 1.02, jacketHex: 0x45765c, roleType: 'Urgent', fareMult: 1.06, nightMult: 1, timeMult: .84, decelMult: 1, speedMult: 1, tipMult: 1.12, trait: 'Urgent · Hates waiting at traffic lights'},
  tosin: {skin: '#7d4c33', shirt: '#b16549', hair: '#1c1d22', bg: '#30221f', ring: '#ffb894', glasses: true, bodyShape: 'tunde', height: 1.00, jacketHex: 0xb16549, roleType: 'Executive', fareMult: 1.12, nightMult: 1, timeMult: .92, decelMult: 1.25, speedMult: 1.2, tipMult: 1.3, trait: 'Executive · Rewards smooth 5-star precision'},
  halima: {skin: '#6f412a', shirt: '#3e6d7d', hair: '#1b1920', bg: '#1d2d34', ring: '#8fdbf0', scarf: '#d9b578', bodyShape: 'amina', height: .98, jacketHex: 0x3e6d7d, wrapHex: 0xd9b578, roleType: 'Tourist', fareMult: 1.04, nightMult: 1.1, timeMult: 1.1, decelMult: 1.15, speedMult: 1.1, tipMult: 1.32, trait: 'Tourist · Rewards scenic, comfortable evening cruises'},
};

export function passengerPersona(name = '') {
  const id = resolvePortraitId(name);
  const spec = PALETTES[id];
  return {
    id,
    shape: spec?.bodyShape ?? 'amina',
    height: spec?.height ?? .99,
    jacketHex: spec?.jacketHex ?? 0xa48053,
    wrapHex: spec?.wrapHex ?? null,
    capHex: spec?.capHex ?? null,
    roleType: spec?.roleType ?? 'Commuter',
    fareMult: spec?.fareMult ?? 1,
    nightMult: spec?.nightMult ?? 1,
    timeMult: spec?.timeMult ?? 1,
    decelMult: spec?.decelMult ?? 1,
    speedMult: spec?.speedMult ?? 1,
    tipMult: spec?.tipMult ?? 1,
    trait: spec?.trait ?? 'Abuja commuter',
  };
}

const NAME_MATCH = [
  ['amina', 'amina'],
  ['tunde', 'tunde'],
  ['mrs. kemi', 'kemi'],
  ['kemi', 'kemi'],
  ['mrs. yusuf', 'yusuf'],
  ['mr. bello', 'bello'],
  ['mr ladan', 'ladan'],
  ['ladan', 'ladan'],
  ['musa', 'musa'],
  ['falmata', 'falmata'],
  ['bisi', 'bisi'],
  ['chidi', 'chidi'],
  ['seyi', 'seyi'],
  ['benson', 'benson'],
  ['hauwa', 'hauwa'],
  ['ifeanyi', 'ifeanyi'],
  ['nneka', 'nneka'],
  ['fatima', 'fatima'],
  ['ada', 'ada'],
  ['zainab', 'zainab'],
  ['yakubu', 'yakubu'],
  ['emeka', 'emeka'],
  ['hannah', 'hannah'],
  ['ngozi', 'ngozi'],
  ['aisha', 'aisha'],
  ['chika', 'chika'],
  ['femi', 'femi'],
  ['taiwo', 'taiwo'],
  ['dara', 'dara'],
  ['sadiq', 'sadiq'],
  ['tobi', 'tobi'],
  ['bala', 'bala'],
  ['nadia', 'nadia'],
  ['nafisa', 'nafisa'],
  ['chinedu', 'chinedu'],
  ['sade', 'sade'],
  ['ibrahim', 'ibrahim'],
  ['kemmy', 'kemmy'],
  ['obinna', 'obinna'],
  ['tosin', 'tosin'],
  ['halima', 'halima'],
];

const MALE_NPCS = new Set(['tunde', 'musa', 'chidi', 'bello', 'seyi', 'benson', 'ifeanyi', 'yakubu', 'emeka', 'ladan', 'chika', 'femi', 'taiwo', 'sadiq', 'tobi', 'bala', 'chinedu', 'ibrahim', 'obinna', 'tosin']);
const SITE_NPC = {
  home: 'seyi', dispatch: 'musa', secretariat: 'yusuf', office: 'bello', market: 'bisi',
  print: 'nneka', wholesale: 'fatima', fuel: 'ada', clinic: 'taiwo', studio: 'dara',
  plaza: 'chika', emab: 'aisha', ap: 'zainab', wusepark: 'femi', mpape: 'seyi',
  benson: 'benson', dakibiyu: 'hauwa', repair: 'ifeanyi', tailor: 'hauwa', cleanupdrop: 'femi',
  lakeboard: 'zainab', lakegate: 'yakubu', lakeoffice: 'ada', lakestores: 'emeka',
  'estate-desk': 'hannah', 'press-annex': 'kemi', 'records-room': 'ladan', 'hearing-house': 'ngozi',
  'lugbe-hub': 'sadiq', 'lugbe-estate': 'tobi', 'lugbe-depot': 'bala', 'lugbe-park': 'nadia',
};
const hex = s => (s ? parseInt(s.slice(1), 16) : undefined);

export function npcAppearance(siteOrWho = '') {
  const key = SITE_NPC[siteOrWho] ?? resolvePortraitId(siteOrWho);
  const spec = PALETTES[key];
  const shape = spec?.bodyShape ?? (MALE_NPCS.has(key) ? 'tunde' : 'amina');
  return {
    id: key,
    shape,
    height: spec?.height ?? (shape === 'tunde' ? 1.02 : .97),
    colors: {
      skin: hex(spec?.skin) ?? 0x895136,
      jacket: spec?.jacketHex ?? hex(spec?.shirt) ?? 0x476878,
      trim: hex(spec?.ring) ?? 0xcac4b0,
      pants: shape === 'tunde' ? 0x354252 : 0x383c4e,
      ...(spec?.wrapHex || spec?.scarf ? {wrap: spec.wrapHex ?? hex(spec.scarf)} : {}),
      ...(spec?.capHex || spec?.cap ? {cap: spec.capHex ?? hex(spec.cap)} : {}),
      ...(spec?.glasses ? {glasses: true} : {}),
      ...(spec?.beard ? {beard: true} : {}),
      ...(['hannah', 'ladan', 'bello', 'musa', 'ngozi', 'tosin'].includes(key) ? {bag: 0x6b4b38} : {}),
    },
  };
}

export function resolvePortraitId(whoOrTitle = '') {
  const lower = String(whoOrTitle).toLowerCase();
  if (PALETTES[lower]) return lower;
  for (const [needle, id] of NAME_MATCH) {
    if (lower.includes(needle)) return id;
  }
  return 'default';
}

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

export function renderPortrait(container, whoOrTitle, fallbackLabel = '') {
  if (!container) return;
  const id = resolvePortraitId(whoOrTitle);
  const spec = PALETTES[id] ?? {
    skin: '#784830',
    shirt: '#476878',
    hair: '#1d1c22',
    bg: '#1f2b33',
    ring: '#d0aa72',
  };

  container.replaceChildren();
  container.hidden = false;
  container.style.borderColor = spec.ring;
  container.style.background = spec.bg;

  if (spec.kind === 'img') {
    const img = document.createElement('img');
    img.src = spec.src;
    img.alt = spec.label || fallbackLabel || '';
    img.decoding = 'async';
    img.draggable = false;
    container.append(img);
    return;
  }

  const svg = svgEl('svg', {viewBox: '0 0 64 64', 'aria-hidden': 'true'});
  svg.append(svgEl('rect', {width: 64, height: 64, fill: spec.bg}));
  svg.append(svgEl('circle', {cx: 32, cy: 26, r: 22, fill: spec.ring, opacity: 0.16}));
  // Shoulders / shirt
  svg.append(svgEl('path', {d: 'M12 64c1-13 9-19 20-19s19 6 20 19z', fill: spec.shirt}));
  svg.append(svgEl('path', {d: 'M26 44l6 6 6-6', fill: 'none', stroke: spec.ring, 'stroke-width': 2, opacity: 0.8}));
  // Neck
  svg.append(svgEl('rect', {x: 27, y: 36, width: 10, height: 11, rx: 4, fill: spec.skin}));
  // Scarf / headscarf behind/around head if present
  if (spec.scarf) {
    svg.append(svgEl('path', {d: 'M17 31c0-11 7-19 15-19s15 8 15 19c0 8-3 15-8 18H25c-5-3-8-10-8-18z', fill: spec.scarf}));
  }
  // Head
  svg.append(svgEl('ellipse', {cx: 32, cy: 27, rx: 11.5, ry: 13.5, fill: spec.skin}));
  // Hair or cap
  if (spec.cap) {
    svg.append(svgEl('path', {d: 'M20 22c1-8 6-11 12-11s11 3 12 11z', fill: spec.cap}));
    svg.append(svgEl('path', {d: 'M19 22h26v3H19z', fill: spec.cap, opacity: 0.9}));
  } else if (!spec.scarf) {
    svg.append(svgEl('path', {d: 'M20.5 24c0-8 5-13 11.5-13s11.5 5 11.5 13c-3-3-7-4-11.5-4s-8.5 1-11.5 4z', fill: spec.hair}));
  }
  // Eyes & warm expression
  svg.append(svgEl('circle', {cx: 27.5, cy: 27, r: 1.4, fill: '#171418'}));
  svg.append(svgEl('circle', {cx: 36.5, cy: 27, r: 1.4, fill: '#171418'}));
  if (spec.glasses) {
    svg.append(svgEl('rect', {x: 23.5, y: 24.5, width: 7.5, height: 5.5, rx: 1.5, fill: 'none', stroke: '#e8dec6', 'stroke-width': 1.4}));
    svg.append(svgEl('rect', {x: 33, y: 24.5, width: 7.5, height: 5.5, rx: 1.5, fill: 'none', stroke: '#e8dec6', 'stroke-width': 1.4}));
    svg.append(svgEl('line', {x1: 31, y1: 27, x2: 33, y2: 27, stroke: '#e8dec6', 'stroke-width': 1.4}));
  }
  if (spec.beard) {
    svg.append(svgEl('path', {d: 'M23 31c1 6 5 9 9 9s8-3 9-9c-2 3-5 4-9 4s-7-1-9-4z', fill: spec.hair, opacity: 0.85}));
  }
  svg.append(svgEl('path', {d: 'M28.5 33.5c2 1.6 5 1.6 7 0', fill: 'none', stroke: '#4a2618', 'stroke-width': 1.5, 'stroke-linecap': 'round'}));
  container.append(svg);
}
