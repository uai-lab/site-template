/* Generated placeholder artwork.
   makeArt(seed, palette) returns an abstract SVG built from the seed text, so each project or
   news item gets its own consistent image until you add a real photo. Decorative only.
   outline: true draws a thick ink outline around every shape (white when the background is black). */
window.makeArt = function (seed, pal, outline) {
  "use strict";
  let h = 2166136261;
  for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h >>>= 0;
  const bits = (shift, mod) => (h >>> shift) % mod;
  const bgI = bits(0, pal.length);
  const pick = (shift, avoid) => { let i = bits(shift, pal.length); while (avoid.includes(i)) i = (i + 1) % pal.length; return i; };
  const aI = pick(4, [bgI]);
  const bI = pick(9, [bgI, aI]);
  const bg = pal[bgI], A = pal[aI], B = pal[bI];
  const n = bits(15, 4);
  let g = "";
  switch (bits(19, 6)) {
    case 0: g = `<circle cx="${130 + n * 40}" cy="170" r="150" fill="${A}"/><path d="M260 300a110 110 0 0 1 220 0z" fill="${B}"/>`; break;
    case 1: for (let i = 0; i < 6; i++) g += `<rect x="${i * 70 - 10}" y="0" width="34" height="300" fill="${A}"/>`; g += `<circle cx="${280 - n * 50}" cy="150" r="80" fill="${B}"/>`; break;
    case 2: for (let x = 0; x < 9; x++) for (let y = 0; y < 7; y++) g += `<circle cx="${30 + x * 45}" cy="${25 + y * 45}" r="7" fill="${A}"/>`; g += `<rect x="${60 + n * 30}" y="70" width="200" height="160" fill="${B}"/>`; break;
    case 3: g = `<path d="M0 300V100a200 200 0 0 1 200 200z" fill="${A}"/><path d="M400 0v200A200 200 0 0 1 200 0z" fill="${B}"/><circle cx="${300 - n * 20}" cy="230" r="40" fill="${A}"/>`; break;
    case 4: g = `<path d="M0 ${200 - n * 20}L400 ${60 + n * 20}V300H0z" fill="${A}"/><rect x="${70 + n * 40}" y="40" width="70" height="220" fill="${B}"/>`; break;
    default: for (let i = 0; i < 5; i++) g += `<path d="M${-40 + i * 90} 300a${60 + n * 10} ${60 + n * 10} 0 0 1 ${120 + n * 20} 0z" fill="${i % 2 ? B : A}"/>`; g += `<rect x="0" y="0" width="400" height="${90 + n * 20}" fill="${A}"/>`;
  }
  const ink = bg === "#000000" ? "#f2f2f2" : "#000000";
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="400" height="300" fill="${bg}"/>${outline ? `<g stroke="${ink}" stroke-width="6">${g}</g>` : g}</svg>`;
};
