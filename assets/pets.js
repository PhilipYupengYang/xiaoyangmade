// 原创 SVG 小动物：圆滚滚的"麻薯"造型。每只都有 5 种表情：normal / remind / angry / happy / sleep
(function (root) {
  const INK = '#3a2a24';

  const SPECIES = {
    bunny: {
      body: '#fffaf6', line: '#e9cfc3', foot: '#fff0e8', belly: '#ffffff', cheek: '#ffa3b5', mouthY: 79,
      back: `
        <g class="ears">
          <g class="ear ear-l"><ellipse cx="44" cy="26" rx="10" ry="25" fill="#fffaf6" stroke="#e9cfc3" stroke-width="2.5" transform="rotate(-12 44 40)"/>
            <ellipse cx="44" cy="27" rx="4.5" ry="17" fill="#ffc8d3" transform="rotate(-12 44 40)"/></g>
          <g class="ear ear-r"><ellipse cx="76" cy="26" rx="10" ry="25" fill="#fffaf6" stroke="#e9cfc3" stroke-width="2.5" transform="rotate(12 76 40)"/>
            <ellipse cx="76" cy="27" rx="4.5" ry="17" fill="#ffc8d3" transform="rotate(12 76 40)"/></g>
        </g>
        <circle class="tail" cx="20" cy="90" r="9" fill="#ffffff" stroke="#e9cfc3" stroke-width="2.5"/>`,
      front: `<path d="M56.5 73 Q60 70.5 63.5 73 Q60 77.5 56.5 73Z" fill="#ff9db0"/>`
    },
    pig: {
      body: '#ffc6d2', line: '#ee9cb1', foot: '#f6a6b9', belly: '#ffd9e1', cheek: '#ff7f9c', mouthY: 90,
      back: `
        <g class="ears">
          <g class="ear ear-l"><path d="M28 48 L33 20 L54 37 Z" fill="#ffc6d2" stroke="#ee9cb1" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M33 41 L35 27 L46 36 Z" fill="#ff9fb6"/></g>
          <g class="ear ear-r"><path d="M92 48 L87 20 L66 37 Z" fill="#ffc6d2" stroke="#ee9cb1" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M87 41 L85 27 L74 36 Z" fill="#ff9fb6"/></g>
        </g>
        <path class="tail" d="M20 86 q-9 -3 -6 -9 q3 -5 7 0 q3 5 -5 7" fill="none" stroke="#ee9cb1" stroke-width="3" stroke-linecap="round"/>`,
      front: `<ellipse cx="60" cy="79" rx="12" ry="8" fill="#ff9fb6" stroke="#ee9cb1" stroke-width="2"/>
        <ellipse cx="55.5" cy="79" rx="2" ry="3" fill="#c9617c"/><ellipse cx="64.5" cy="79" rx="2" ry="3" fill="#c9617c"/>`
    },
    boar: {
      body: '#b07b50', line: '#7c5132', foot: '#6e4529', belly: '#d2a37a', cheek: '#ff8f8f', mouthY: 92,
      back: `
        <g class="ears">
          <g class="ear ear-l"><path d="M30 46 L32 25 L50 36 Z" fill="#9a6640" stroke="#7c5132" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M34 40 L35 30 L44 36 Z" fill="#e3a98a"/></g>
          <g class="ear ear-r"><path d="M90 46 L88 25 L70 36 Z" fill="#9a6640" stroke="#7c5132" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M86 40 L85 30 L76 36 Z" fill="#e3a98a"/></g>
        </g>
        <path class="tail" d="M20 84 q-8 2 -9 9" fill="none" stroke="#7c5132" stroke-width="3" stroke-linecap="round"/>
        <path d="M10 93 l-3 3 m3 -3 l1 4" stroke="#5a3a22" stroke-width="2" stroke-linecap="round"/>`,
      over: `
        <path d="M45 41 L48 29 L53 38 L58 25 L62 37 L67 28 L71 38 L75 31 L77 42 Q61 36 45 41Z" fill="#5c3a22"/>`,
      front: `<path d="M50 83 Q44 79 46 71" stroke="#fffaf0" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <path d="M70 83 Q76 79 74 71" stroke="#fffaf0" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <ellipse cx="60" cy="81" rx="12" ry="8" fill="#e0aa84" stroke="#7c5132" stroke-width="2"/>
        <ellipse cx="55.5" cy="81" rx="2" ry="3" fill="#5a3a22"/><ellipse cx="64.5" cy="81" rx="2" ry="3" fill="#5a3a22"/>`
    },
    chick: {
      body: '#ffe066', line: '#efb30a', foot: '#ff9f1c', belly: '#fff4b8', cheek: '#ff9b7a', mouthY: 0,
      back: `
        <path class="tail" d="M19 84 l-9 -6 l3 8 l-6 2 l11 4 Z" fill="#ffd23f" stroke="#efb30a" stroke-width="2" stroke-linejoin="round"/>
        <g class="ears"><g class="ear ear-l"><path d="M56 38 Q52 24 58 22 Q57 30 61 37 Q64 26 70 27 Q65 32 64 39 Z" fill="#ffd23f" stroke="#efb30a" stroke-width="2" stroke-linejoin="round"/></g></g>`,
      front: `<path class="beak" d="M53 74 L60 69.5 L67 74 L60 79.5 Z" fill="#ff9f1c" stroke="#e07b00" stroke-width="1.5" stroke-linejoin="round"/>`
    }
  };

  function eyes() {
    return `
      <g class="eyes e-normal"><g class="blink">
        <ellipse cx="46" cy="66" rx="4.3" ry="5.2" fill="${INK}"/><circle cx="47.6" cy="64" r="1.6" fill="#fff"/>
        <ellipse cx="74" cy="66" rx="4.3" ry="5.2" fill="${INK}"/><circle cx="75.6" cy="64" r="1.6" fill="#fff"/>
      </g></g>
      <g class="eyes e-remind">
        <ellipse cx="46" cy="66" rx="5.6" ry="6.6" fill="${INK}"/><circle cx="48" cy="63.5" r="2.2" fill="#fff"/><circle cx="44.5" cy="68.5" r="1" fill="#fff"/>
        <ellipse cx="74" cy="66" rx="5.6" ry="6.6" fill="${INK}"/><circle cx="76" cy="63.5" r="2.2" fill="#fff"/><circle cx="72.5" cy="68.5" r="1" fill="#fff"/>
        <path d="M39 55 Q45 51 51 54" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M81 55 Q75 51 69 54" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      </g>
      <g class="eyes e-angry">
        <ellipse cx="46" cy="67" rx="4.3" ry="4.6" fill="${INK}"/><circle cx="47.4" cy="65.6" r="1.3" fill="#fff"/>
        <ellipse cx="74" cy="67" rx="4.3" ry="4.6" fill="${INK}"/><circle cx="75.4" cy="65.6" r="1.3" fill="#fff"/>
        <path d="M39 56 L52 61" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path d="M81 56 L68 61" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g class="eyes e-happy">
        <path d="M40.5 68 Q46 60.5 51.5 68" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <path d="M68.5 68 Q74 60.5 79.5 68" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      </g>
      <g class="eyes e-sleep">
        <path d="M41 66 Q46 70 51 66" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M69 66 Q74 70 79 66" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      </g>`;
  }

  function mouths(y) {
    if (!y) return '';
    return `
      <path class="mouth m-normal" d="M55 ${y} Q57.5 ${y + 3} 60 ${y} Q62.5 ${y + 3} 65 ${y}" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse class="mouth m-remind" cx="60" cy="${y + 2}" rx="4" ry="4.6" fill="#7a2e35"/>
      <path class="mouth m-angry" d="M54.5 ${y + 3} Q60 ${y - 2} 65.5 ${y + 3}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path class="mouth m-happy" d="M53.5 ${y - 1} Q60 ${y + 9} 66.5 ${y - 1} Z" fill="#7a2e35" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path class="mouth m-sleep" d="M57.5 ${y + 1} Q60 ${y + 3} 62.5 ${y + 1}" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  }

  // 皮肤：把物种原本的 4 个主色换成皮肤的颜色
  const EXTRA = { boar: { '#9a6640': 'foot' }, chick: { '#ffd23f': 'body' } };
  function recolor(str, name, s, skin) {
    const pal = skin && skin.pal;
    if (!pal) return str;
    const map = { [s.body]: pal.body, [s.line]: pal.line, [s.foot]: pal.foot, [s.belly]: pal.belly };
    for (const [c, role] of Object.entries(EXTRA[name] || {})) map[c] = pal[role];
    // 先换成占位符再换回来，避免一个颜色被连换两次
    const keys = Object.keys(map);
    keys.forEach((from, i) => { str = str.split(from).join(`@@${i}@@`); });
    keys.forEach((from, i) => { str = str.split(`@@${i}@@`).join(map[from]); });
    return str;
  }

  const ITEM_ART = {
    bow: `<g class="item">
      <path d="M32 44 L20 33 Q16 47 25 51 Z" fill="#ff6b8b" stroke="#d94a6c" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M32 44 L46 50 Q40 61 30 56 Z" fill="#ff6b8b" stroke="#d94a6c" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="32" cy="45" r="4" fill="#ff8fa6" stroke="#d94a6c" stroke-width="1.5"/></g>`,
    party: `<g class="item"><path d="M49 40 L60 8 L71 40 Z" fill="#7fd1ff" stroke="#3a9bd9" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M53.5 29 L66.5 29 M56.5 19 L63.5 19" stroke="#ffe066" stroke-width="3"/><path d="M51 36 L69 36" stroke="#ff8fa3" stroke-width="3"/>
      <circle cx="60" cy="8" r="4.5" fill="#ff6b8b"/></g>`,
    straw: `<g class="item"><ellipse cx="60" cy="40" rx="31" ry="7" fill="#f4d27c" stroke="#c99a35" stroke-width="1.8"/>
      <path d="M44 40 Q44 22 60 22 Q76 22 76 40 Z" fill="#f7dc8f" stroke="#c99a35" stroke-width="1.8"/>
      <path d="M44.5 35 Q60 39 75.5 35 L76 39.5 Q60 43 44 39.5 Z" fill="#ff6b6b"/></g>`,
    grad: `<g class="item"><path d="M46 34 L46 42 Q60 47 74 42 L74 34 Z" fill="#3a3a4a"/>
      <path d="M34 31 L60 21 L86 31 L60 41 Z" fill="#4a4a5e" stroke="#2a2a38" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M60 31 L80 35 L80 46" stroke="#ffd23f" stroke-width="2" fill="none"/><circle cx="80" cy="47" r="2.6" fill="#ffd23f"/></g>`,
    crown: `<g class="item"><path d="M44 41 L42 24 L51 32 L60 19 L69 32 L78 24 L76 41 Z" fill="#ffd23f" stroke="#d19c00" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="60" cy="33" r="3" fill="#ff5c7a"/><circle cx="50" cy="36" r="2" fill="#5cc8ff"/><circle cx="70" cy="36" r="2" fill="#5cc8ff"/></g>`,
    glasses: `<g class="item" fill="rgba(255,255,255,.18)" stroke="#3a2a24" stroke-width="2.2"><circle cx="46" cy="66" r="8.5"/><circle cx="74" cy="66" r="8.5"/>
      <path d="M54.5 65 Q60 62 65.5 65" fill="none"/></g>`,
    shades: `<g class="item"><path d="M36 60 L56 60 Q56 72 46 72 Q36 72 36 60Z M64 60 L84 60 Q84 72 74 72 Q64 72 64 60Z" fill="#26262e" stroke="#111" stroke-width="1.5"/>
      <path d="M56 62 L64 62" stroke="#111" stroke-width="2.2"/><path d="M39 62 L44 62" stroke="#fff" stroke-width="1.5" opacity=".7"/></g>`,
    scarf: `<g class="item"><path d="M26 90 Q60 106 94 90 L95 98 Q60 115 25 98 Z" fill="#ff5c5c" stroke="#d63d3d" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M78 98 L84 116 L74 114 L71 101 Z" fill="#ff5c5c" stroke="#d63d3d" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M34 96 Q60 108 86 96" stroke="#ffffff" stroke-width="2" stroke-dasharray="3 4" fill="none" opacity=".6"/></g>`,
    bowtie: `<g class="item"><path d="M60 98 L48 91 L48 105 Z M60 98 L72 91 L72 105 Z" fill="#5c7cff" stroke="#3a55cc" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="60" cy="98" r="3.4" fill="#7d96ff" stroke="#3a55cc" stroke-width="1.6"/></g>`,
    bell: `<g class="item"><path d="M30 92 Q60 104 90 92" stroke="#ff6b6b" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="103" r="6.5" fill="#ffd23f" stroke="#d19c00" stroke-width="1.8"/><path d="M55 103 L65 103" stroke="#d19c00" stroke-width="1.5"/><circle cx="60" cy="106" r="1.4" fill="#8a5a00"/></g>`
  };

  let gid = 0;
  function svg(name, look = {}) {
    const s = SPECIES[name] || SPECIES.bunny;
    const skin = look.skin && root.Catalog ? root.Catalog.SKINS.find((x) => x.id === look.skin) : null;
    const item = (slot) => (look[slot] && ITEM_ART[look[slot]]) || '';
    const lv = look.level || 1;
    const g = `gl${++gid}`;
    const skinFx = look.skin === 'galaxy'
      ? `<g fill="#fff"><circle cx="40" cy="50" r="1.2"/><circle cx="83" cy="58" r="1.6"/><circle cx="72" cy="45" r=".9"/><circle cx="30" cy="80" r="1"/><circle cx="90" cy="84" r="1.2"/><path d="M50 44 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z"/></g>`
      : look.skin === 'gold' ? `<path d="M32 58 Q36 44 50 40" stroke="#fff" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>` : '';
    const aura = lv >= 15 ? `<ellipse class="aura-glow" cx="60" cy="72" rx="56" ry="50" fill="url(#${g})"/>` : '';
    const sparkles = lv >= 10
      ? `<g class="sparkles" fill="#ffc21a"><path class="sk sk1" d="M8 60 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/><path class="sk sk2" d="M108 70 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z"/><path class="sk sk3" d="M100 22 l1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4 3.4 -1.4z"/></g>`
      : '';
    let body = `
  <g class="hop">
    <g class="feet">
      <ellipse class="foot fl" cx="45" cy="105" rx="9.5" ry="6.5" fill="${s.foot}" stroke="${s.line}" stroke-width="2"/>
      <ellipse class="foot fr" cx="75" cy="105" rx="9.5" ry="6.5" fill="${s.foot}" stroke="${s.line}" stroke-width="2"/>
    </g>
    <g class="bob">
      ${s.back}
      <ellipse class="body" cx="60" cy="72" rx="42" ry="36" fill="${s.body}" stroke="${s.line}" stroke-width="2.5"/>
      <ellipse cx="60" cy="86" rx="25" ry="17" fill="${s.belly}" opacity=".8"/>
      ${s.over || ''}
      ${skinFx}
      <g class="arm arm-l"><ellipse cx="19" cy="80" rx="7" ry="10" fill="${s.body}" stroke="${s.line}" stroke-width="2.5" transform="rotate(25 19 80)"/></g>
      <g class="arm arm-r"><ellipse cx="101" cy="80" rx="7" ry="10" fill="${s.body}" stroke="${s.line}" stroke-width="2.5" transform="rotate(-25 101 80)"/></g>
      <ellipse class="cheek" cx="35" cy="77" rx="6.5" ry="3.8" fill="${s.cheek}" opacity=".5"/>
      <ellipse class="cheek" cx="85" cy="77" rx="6.5" ry="3.8" fill="${s.cheek}" opacity=".5"/>
      ${eyes()}
      ${s.front}
      ${mouths(s.mouthY)}
    </g>
  </g>`;
    body = recolor(body, name, s, skin);
    // 衣服画在最上层（不参与换色），和身体一起上下晃
    body = body.replace(/<\/g>\s*<\/g>\s*$/, `
      ${item('neck')}${item('face')}${item('hat')}
      <path class="x x-sweat" d="M93 46 Q97 53 93 56 Q89 53 93 46Z" fill="#8fd3ff" stroke="#5bb6ea" stroke-width="1.2"/>
      <g class="x x-anger" stroke="#ff4d4d" stroke-width="2.6" stroke-linecap="round" fill="none">
        <path d="M88 36 q4 4 0 8"/><path d="M98 36 q-4 4 0 8"/><path d="M89 35 q4 -4 8 0"/><path d="M89 45 q4 4 8 0"/>
      </g>
    </g>
  </g>`);
    return `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="pet-svg sp-${name}">
  <defs><radialGradient id="${g}"><stop offset="50%" stop-color="#ffe27a" stop-opacity=".6"/><stop offset="100%" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>
  ${aura}
  <ellipse class="shadow" cx="60" cy="113" rx="32" ry="5" fill="rgba(0,0,0,.16)"/>
  ${body}
  ${sparkles}
  <g class="x x-zzz" fill="#7d8bd6" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="700">
    <text class="z z1" x="92" y="40" font-size="12">z</text>
    <text class="z z2" x="100" y="28" font-size="15">z</text>
    <text class="z z3" x="108" y="14" font-size="18">Z</text>
  </g>
  <g class="x x-hearts" fill="#ff6b8b">
    <path class="h h1" d="M18 30 c0 -5 7 -5 7 0 c0 -5 7 -5 7 0 c0 5 -7 9 -7 9 c0 0 -7 -4 -7 -9z"/>
    <path class="h h2" d="M90 22 c0 -4 6 -4 6 0 c0 -4 6 -4 6 0 c0 4 -6 8 -6 8 c0 0 -6 -4 -6 -8z"/>
  </g>
</svg>`;
  }

  // 衣橱里的小图标（单独画一件衣服）
  function itemIcon(id) {
    const art = ITEM_ART[id];
    if (!art) return '';
    const vb = { hat: '14 2 92 60', face: '30 50 60 30', neck: '20 84 80 36' };
    const it = root.Catalog && root.Catalog.ITEMS.find((x) => x.id === id);
    return `<svg viewBox="${vb[it ? it.slot : 'hat']}" xmlns="http://www.w3.org/2000/svg">${art}</svg>`;
  }

  root.PetArt = { svg, itemIcon, names: Object.keys(SPECIES) };
})(window);
