// Picture art for the words.
//
// Each picture is an SVG drawing in a 100 x 100 box. The pictures do not
// use text, so all languages can use them. A language pack connects a word
// to a picture with the "art" id (for example: { word: 'katt', art: 'cat' }).
//
// To add a picture, add a function to ART that gives the SVG body.

const INK = '#3b2f4a';
const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const eye = (x, y, r = 3.2) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;
const eyes = (x1, y1, x2, y2, r) => eye(x1, y1, r) + eye(x2, y2, r);
const smile = (x, y, w = 8) => `<path d="M${x - w / 2} ${y} q${w / 2} ${w / 2.2} ${w} 0" fill="none" ${S}/>`;
const cheeks = (x1, y1, x2, y2) =>
  `<circle cx="${x1}" cy="${y1}" r="3.5" fill="#ff9db5" opacity=".7"/><circle cx="${x2}" cy="${y2}" r="3.5" fill="#ff9db5" opacity=".7"/>`;

export const ART = {
  monkey: () => `
    <circle cx="22" cy="45" r="11" fill="#b9805a" ${S}/><circle cx="78" cy="45" r="11" fill="#b9805a" ${S}/>
    <circle cx="22" cy="45" r="5" fill="#f3c9a0"/><circle cx="78" cy="45" r="5" fill="#f3c9a0"/>
    <circle cx="50" cy="48" r="30" fill="#b9805a" ${S}/>
    <path d="M30 52 q0 -20 20 -14 q20 -6 20 14 q0 22 -20 22 q-20 0 -20 -22z" fill="#f3c9a0" ${S}/>
    ${eyes(42, 48, 58, 48)}${smile(50, 62, 12)}`,
  car: () => `
    <path d="M10 62 v-12 q0 -6 8 -7 l12 -2 l10 -14 h26 l12 14 l8 2 q6 2 6 8 v11z" fill="#ff5d5d" ${S}/>
    <path d="M43 30 h20 l9 11 h-34z" fill="#bfe7ff" ${S}/>
    <circle cx="28" cy="64" r="9" fill="#4b4453" ${S}/><circle cx="72" cy="64" r="9" fill="#4b4453" ${S}/>
    <circle cx="28" cy="64" r="3" fill="#ddd"/><circle cx="72" cy="64" r="3" fill="#ddd"/>
    <circle cx="88" cy="52" r="3" fill="#ffe066"/>`,
  cello: () => `
    <path d="M50 8 v20" ${S}/>
    <path d="M50 28 q-18 0 -16 16 q2 6 -2 10 q-6 8 -2 18 q6 16 20 16 q14 0 20 -16 q4 -10 -2 -18 q-4 -4 -2 -10 q2 -16 -16 -16z" fill="#c8743c" ${S}/>
    <path d="M44 30 v58 M50 30 v58 M56 30 v58" stroke="#fff3d6" stroke-width="1.2"/>
    <path d="M40 60 q-2 4 0 8 M60 60 q2 4 0 8" fill="none" ${S}/>
    <path d="M50 88 v6" ${S}/>`,
  kite: () => `
    <path d="M50 8 l26 30 l-26 34 l-26 -34z" fill="#ffd23f" ${S}/>
    <path d="M50 8 v64 M24 38 h52" ${S}/>
    <path d="M50 8 l26 30 h-26z" fill="#ff6b9a" ${S}/>
    <path d="M50 72 q-6 6 0 10 q6 4 0 10" fill="none" ${S}/>
    <path d="M44 80 l6 2 l-6 3z M44 90 l6 2 l-6 3z" fill="#5ec2ff" ${S}/>`,
  egg: () => `
    <path d="M50 12 q26 0 28 44 q0 32 -28 32 q-28 0 -28 -32 q2 -44 28 -44z" fill="#fff8ec" ${S}/>
    <path d="M30 56 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l7 5" fill="none" stroke="#ff9db5" stroke-width="3" stroke-linecap="round"/>`,
  fish: () => `
    <path d="M14 50 q26 -32 58 0 q-32 32 -58 0z" fill="#5ec2ff" ${S}/>
    <path d="M70 50 l18 -14 v28z" fill="#3a8fd9" ${S}/>
    <path d="M40 34 q6 -10 16 -4" fill="#3a8fd9" ${S}/>
    ${eye(30, 46)}<path d="M20 54 q4 2 6 0" fill="none" ${S}/>`,
  pig: () => `
    <path d="M24 30 l-4 -14 l14 8z M76 30 l4 -14 l-14 8z" fill="#ff9db5" ${S}/>
    <circle cx="50" cy="52" r="32" fill="#ffb8c9" ${S}/>
    <ellipse cx="50" cy="60" rx="13" ry="9" fill="#ff8fab" ${S}/>
    <circle cx="45" cy="60" r="2.5" fill="${INK}"/><circle cx="55" cy="60" r="2.5" fill="${INK}"/>
    ${eyes(38, 42, 62, 42)}`,
  house: () => `
    <path d="M18 48 l32 -30 l32 30" fill="#ff6b6b" ${S}/>
    <rect x="24" y="46" width="52" height="40" fill="#ffe8a3" ${S}/>
    <rect x="44" y="62" width="13" height="24" fill="#a46a3f" ${S}/>
    <rect x="30" y="54" width="10" height="10" fill="#bfe7ff" ${S}/><rect x="62" y="54" width="10" height="10" fill="#bfe7ff" ${S}/>
    <rect x="64" y="22" width="8" height="14" fill="#a46a3f" ${S}/>`,
  icecream: () => `
    <path d="M34 50 l16 42 l16 -42z" fill="#f2b469" ${S}/>
    <path d="M38 58 l20 0 M41 68 l14 0" stroke="#c98a3c" stroke-width="2"/>
    <circle cx="50" cy="40" r="18" fill="#ff9db5" ${S}/>
    <circle cx="50" cy="22" r="6" fill="#ff4d6d" ${S}/>
    <path d="M44 38 l2 2 M56 34 l2 2 M52 44 l2 2" stroke="#5ec2ff" stroke-width="3" stroke-linecap="round"/>`,
  strawberry: () => `
    <path d="M50 30 q30 0 28 24 q-4 26 -28 36 q-24 -10 -28 -36 q-2 -24 28 -24z" fill="#ff4d6d" ${S}/>
    <path d="M50 32 l-14 -8 l10 -2 l4 -10 l4 10 l10 2z" fill="#4caf50" ${S}/>
    <g fill="#ffe066"><circle cx="38" cy="46" r="2"/><circle cx="50" cy="44" r="2"/><circle cx="62" cy="46" r="2"/>
    <circle cx="44" cy="58" r="2"/><circle cx="56" cy="58" r="2"/><circle cx="50" cy="72" r="2"/><circle cx="40" cy="68" r="2"/><circle cx="60" cy="68" r="2"/></g>`,
  cat: () => `
    <path d="M24 40 l2 -26 l18 14z M76 40 l-2 -26 l-18 14z" fill="#ffa94d" ${S}/>
    <ellipse cx="50" cy="54" rx="32" ry="28" fill="#ffa94d" ${S}/>
    ${eyes(39, 50, 61, 50)}
    <path d="M47 59 h6 l-3 3z" fill="#ff6b9a" ${S}/>
    <path d="M50 62 q-4 6 -9 3 M50 62 q4 6 9 3" fill="none" ${S}/>
    <path d="M14 56 l16 2 M14 64 l16 -2 M86 56 l-16 2 M86 64 l-16 -2" ${S}/>`,
  lion: () => `
    <circle cx="50" cy="50" r="40" fill="#e0892f" ${S}/>
    <circle cx="50" cy="52" r="26" fill="#ffd166" ${S}/>
    <circle cx="30" cy="32" r="6" fill="#ffd166" ${S}/><circle cx="70" cy="32" r="6" fill="#ffd166" ${S}/>
    ${eyes(41, 48, 59, 48)}
    <path d="M45 58 h10 l-5 5z" fill="${INK}"/>${smile(50, 66, 10)}`,
  mouse: () => `
    <circle cx="28" cy="34" r="16" fill="#c9c3d6" ${S}/><circle cx="72" cy="34" r="16" fill="#c9c3d6" ${S}/>
    <circle cx="28" cy="34" r="8" fill="#ffb8c9"/><circle cx="72" cy="34" r="8" fill="#ffb8c9"/>
    <ellipse cx="50" cy="58" rx="26" ry="24" fill="#c9c3d6" ${S}/>
    ${eyes(41, 54, 59, 54)}<circle cx="50" cy="66" r="4" fill="#ff6b9a" ${S}/>
    <path d="M20 64 l18 2 M20 72 l18 -2 M80 64 l-18 2 M80 72 l-18 -2" stroke="${INK}" stroke-width="2"/>`,
  key: () => `
    <circle cx="30" cy="40" r="18" fill="#ffd23f" ${S}/><circle cx="30" cy="40" r="7" fill="#fff8ec" ${S}/>
    <path d="M46 46 l36 22 l-4 6 l-6 -4 l-4 6 l-6 -4 l-3 4 l-17 -10z" fill="#ffd23f" ${S}/>`,
  cheese: () => `
    <path d="M12 70 l60 -44 l18 16 v28z" fill="#ffd23f" ${S}/>
    <path d="M12 70 h78 v12 h-78z" fill="#f5b700" ${S}/>
    <circle cx="44" cy="62" r="5" fill="#f5b700"/><circle cx="66" cy="56" r="4" fill="#f5b700"/><circle cx="76" cy="66" r="3" fill="#f5b700"/>`,
  pear: () => `
    <path d="M50 22 q12 0 12 18 q0 8 8 16 q10 12 2 24 q-8 10 -22 10 q-14 0 -22 -10 q-8 -12 2 -24 q8 -8 8 -16 q0 -18 12 -18z" fill="#c5e063" ${S}/>
    <path d="M50 22 q0 -8 4 -12" fill="none" ${S}/><path d="M54 16 q10 -8 16 0 q-8 6 -16 0z" fill="#4caf50" ${S}/>
    ${eyes(43, 60, 57, 60, 2.6)}${smile(50, 70, 8)}`,
  rainbow: () => `
    <path d="M10 78 a40 40 0 0 1 80 0" fill="none" stroke="#ff5d5d" stroke-width="8"/>
    <path d="M18 78 a32 32 0 0 1 64 0" fill="none" stroke="#ffa94d" stroke-width="8"/>
    <path d="M26 78 a24 24 0 0 1 48 0" fill="none" stroke="#ffe066" stroke-width="8"/>
    <path d="M34 78 a16 16 0 0 1 32 0" fill="none" stroke="#69db7c" stroke-width="8"/>
    <path d="M42 78 a8 8 0 0 1 16 0" fill="none" stroke="#5ec2ff" stroke-width="8"/>
    <path d="M4 80 q0 -10 10 -8 q4 -8 12 -2 q8 0 6 10z M68 80 q0 -10 10 -8 q4 -8 12 -2 q8 0 6 10z" fill="#fff" ${S}/>`,
  sun: () => `
    <g ${S}><path d="M50 6 v12 M50 82 v12 M6 50 h12 M82 50 h12 M19 19 l8 8 M73 73 l8 8 M81 19 l-8 8 M27 73 l-8 8"/></g>
    <circle cx="50" cy="50" r="26" fill="#ffd23f" ${S}/>
    ${eyes(41, 46, 59, 46)}${smile(50, 58, 14)}${cheeks(35, 56, 65, 56)}`,
  train: () => `
    <rect x="16" y="40" width="44" height="32" rx="4" fill="#5ec2ff" ${S}/>
    <rect x="52" y="24" width="30" height="48" rx="4" fill="#ff5d5d" ${S}/>
    <rect x="58" y="30" width="18" height="14" fill="#bfe7ff" ${S}/>
    <rect x="24" y="28" width="10" height="12" fill="#4b4453" ${S}/>
    <circle cx="28" cy="76" r="8" fill="#4b4453" ${S}/><circle cx="50" cy="76" r="8" fill="#4b4453" ${S}/><circle cx="72" cy="76" r="8" fill="#4b4453" ${S}/>
    <circle cx="29" cy="18" r="5" fill="#eee" ${S}/><circle cx="20" cy="10" r="4" fill="#eee" ${S}/>`,
  owl: () => `
    <path d="M22 26 l6 -14 l10 10 h24 l10 -10 l6 14 q8 20 4 40 q-6 24 -28 24 q-22 0 -28 -24 q-4 -20 4 -40z" fill="#a47148" ${S}/>
    <path d="M34 62 q16 -10 32 0 q0 22 -16 24 q-16 -2 -16 -24z" fill="#e6c79c" ${S}/>
    <circle cx="38" cy="42" r="11" fill="#fff" ${S}/><circle cx="62" cy="42" r="11" fill="#fff" ${S}/>
    ${eyes(38, 42, 62, 42, 4.5)}<path d="M46 52 l4 7 l4 -7z" fill="#ffa94d" ${S}/>`,
  waffle: () => `
    <path d="M50 86 q-40 -24 -36 -50 q4 -20 22 -18 q10 2 14 12 q4 -10 14 -12 q18 -2 22 18 q4 26 -36 50z" fill="#f2b469" ${S}/>
    <path d="M28 30 l44 44 M40 22 l40 40 M22 46 l34 34 M72 26 l-44 44 M60 22 l-40 40 M80 44 l-34 34" stroke="#c98a3c" stroke-width="2.5"/>
    <circle cx="50" cy="44" r="7" fill="#ff4d6d" ${S}/>`,
  wok: () => `
    <path d="M12 46 h64 q0 30 -32 30 q-32 0 -32 -30z" fill="#4b4453" ${S}/>
    <path d="M76 50 h18" stroke="#a46a3f" stroke-width="7" stroke-linecap="round"/>
    <path d="M28 40 q4 -8 8 0 M44 38 q4 -8 8 0 M58 40 q4 -8 8 0" fill="none" stroke="#69db7c" stroke-width="4" stroke-linecap="round"/>
    <path d="M34 26 q-4 -6 0 -12 M50 24 q-4 -6 0 -12" fill="none" stroke="#c9c3d6" stroke-width="3" stroke-linecap="round"/>`,
  xylophone: () => `
    <path d="M10 34 l80 10 M10 72 l80 -6" ${S}/>
    <rect x="14" y="28" width="11" height="50" rx="3" fill="#ff5d5d" ${S}/>
    <rect x="29" y="31" width="11" height="44" rx="3" fill="#ffa94d" ${S}/>
    <rect x="44" y="34" width="11" height="38" rx="3" fill="#ffe066" ${S}/>
    <rect x="59" y="37" width="11" height="32" rx="3" fill="#69db7c" ${S}/>
    <rect x="74" y="40" width="11" height="26" rx="3" fill="#5ec2ff" ${S}/>
    <path d="M30 12 l14 16" ${S}/><circle cx="28" cy="10" r="5" fill="#ff6b9a" ${S}/>`,
  yogurt: () => `
    <path d="M24 30 h52 l-6 58 h-40z" fill="#fff" ${S}/>
    <rect x="20" y="22" width="60" height="10" rx="3" fill="#ff9db5" ${S}/>
    <circle cx="50" cy="58" r="11" fill="#ff4d6d" ${S}/><path d="M50 47 q2 -6 6 -6" fill="none" ${S}/>`,
  zebra: () => `
    <path d="M30 22 l-4 -12 l12 8z M70 22 l4 -12 l-12 8z" fill="#fff" ${S}/>
    <path d="M30 22 q20 -10 40 0 q8 30 0 50 q-4 16 -20 16 q-16 0 -20 -16 q-8 -20 0 -50z" fill="#fff" ${S}/>
    <path d="M32 34 q8 4 12 0 M56 34 q4 4 12 0 M30 48 q8 4 10 0 M60 48 q2 4 10 0 M50 18 v12" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <ellipse cx="50" cy="76" rx="14" ry="10" fill="#c9c3d6" ${S}/>
    ${eyes(40, 44, 60, 44)}<circle cx="45" cy="77" r="2" fill="${INK}"/><circle cx="55" cy="77" r="2" fill="${INK}"/>`,
  duck: () => `
    <path d="M18 58 q0 26 34 26 q32 0 34 -24 q-12 6 -22 0 q-6 -4 -6 -10z" fill="#f8f9fa" ${S}/>
    <circle cx="52" cy="38" r="16" fill="#2f9e44" ${S}/>
    <path d="M66 38 l16 4 l-16 6z" fill="#ffa94d" ${S}/>${eye(56, 34)}
    <path d="M30 66 q12 6 24 0" fill="none" ${S}/>
    <path d="M6 88 q10 -6 20 0 q10 6 20 0 q10 -6 20 0 q10 6 20 0" fill="none" stroke="#5ec2ff" stroke-width="3" stroke-linecap="round"/>`,
  eye: () => `
    <path d="M8 50 q42 -40 84 0 q-42 40 -84 0z" fill="#fff" ${S}/>
    <circle cx="50" cy="50" r="17" fill="#5ec2ff" ${S}/><circle cx="50" cy="50" r="8" fill="${INK}"/>
    <circle cx="55" cy="45" r="4" fill="#fff"/>
    <path d="M22 30 l-4 -8 M36 22 l-2 -9 M50 20 v-9 M64 22 l2 -9 M78 30 l4 -8" ${S}/>`,
  eel: () => `
    <path d="M10 56 q14 -24 28 0 t28 0 t22 -6 q6 0 6 6 q0 6 -6 6 q-12 0 -22 6 q-14 22 -28 0 q-14 -22 -26 0z" fill="#8ce99a" ${S}/>
    ${eye(86, 54, 2.6)}<path d="M20 60 q6 -8 12 0" fill="none" stroke="#2f9e44" stroke-width="2"/>`,
  apple: () => `
    <path d="M50 30 q-10 -8 -22 -2 q-16 8 -10 34 q6 24 22 26 q6 0 10 -2 q4 2 10 2 q16 -2 22 -26 q6 -26 -10 -34 q-12 -6 -22 2z" fill="#ff5d5d" ${S}/>
    <path d="M50 30 q0 -10 4 -16" fill="none" ${S}/><path d="M54 20 q12 -10 20 -2 q-10 8 -20 2z" fill="#69db7c" ${S}/>
    <path d="M30 42 q-4 8 -2 16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
  ball: () => `
    <circle cx="50" cy="52" r="34" fill="#ffe066" ${S}/>
    <path d="M18 42 q32 12 64 0" fill="none" stroke="#ff5d5d" stroke-width="7"/>
    <path d="M18 62 q32 12 64 0" fill="none" stroke="#5ec2ff" stroke-width="7"/>
    <circle cx="50" cy="52" r="34" fill="none" ${S}/>`,
};

/** Give a complete SVG element for a picture id. */
export function artSvg(id, className = 'art') {
  const body = ART[id] ? ART[id]() : `<circle cx="50" cy="50" r="30" fill="#ddd" ${S}/>`;
  return `<svg class="${className}" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
}
