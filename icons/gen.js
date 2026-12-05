const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const defs = `
  <defs>
    <radialGradient id="bg" cx="50%" cy="44%" r="70%">
      <stop offset="0" stop-color="#0c2c63"/>
      <stop offset="0.55" stop-color="#061a3f"/>
      <stop offset="1" stop-color="#020a1c"/>
    </radialGradient>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#1f6bff" stop-opacity=".28"/>
      <stop offset="1" stop-color="#1f6bff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="leaf" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#0b3fd8"/>
      <stop offset="0.6" stop-color="#2a74ff"/>
      <stop offset="1" stop-color="#4fb0ff"/>
    </linearGradient>
    <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#5cc2ff" stop-opacity=".95"/>
      <stop offset="1" stop-color="#2a74ff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f3d27a"/>
      <stop offset="0.5" stop-color="#d9a93c"/>
      <stop offset="1" stop-color="#b8862a"/>
    </linearGradient>
    <filter id="glow" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
      <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/>
      <feColorMatrix in="b" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.4  0 0 0 0 1  0 0 0 .9 0" result="c"/>
      <feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="leafglow" x="-80%" y="-30%" width="260%" height="160%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/>
      <feColorMatrix in="b" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.4  0 0 0 0 1  0 0 0 .9 0" result="c"/>
      <feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="soft" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
  </defs>`;

const stars = [[120, 160, 2.2], [880, 140, 1.8], [930, 420, 1.6], [90, 520, 1.6], [170, 760, 1.4],
  [860, 720, 2], [300, 90, 1.3], [720, 70, 1.5], [960, 610, 1.2], [60, 330, 1.2]]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7fb6ff" opacity=".55"/>`).join('');

function background() {
  return `<rect width="1024" height="1024" fill="url(#bg)"/>
  <circle cx="512" cy="430" r="380" fill="url(#halo)"/>
  <circle cx="512" cy="430" r="350" fill="none" stroke="#2a63c9" stroke-opacity=".12" stroke-width="3"/>
  ${stars}`;
}

function leaf(x, y, len, width, angle, bend = 0) {
  const w = width / 2;
  const L = len;
  const bx = bend * L;
  const tip = `${bx.toFixed(1)} ${-L}`;
  const veins = [];
  for (let i = 1; i <= 6; i++) {
    const t = i / 7.4;
    const vy = -L * t;
    const mx = bx * t * t;
    const spread = w * Math.sin(Math.PI * (t * 0.9 + 0.08)) * 0.85;
    veins.push(`M${mx.toFixed(1)} ${vy.toFixed(1)} Q ${(mx + spread * 0.5).toFixed(1)} ${(vy - L * 0.04).toFixed(1)} ${(mx + spread).toFixed(1)} ${(vy - L * 0.1).toFixed(1)}`);
    veins.push(`M${mx.toFixed(1)} ${vy.toFixed(1)} Q ${(mx - spread * 0.5).toFixed(1)} ${(vy - L * 0.04).toFixed(1)} ${(mx - spread).toFixed(1)} ${(vy - L * 0.1).toFixed(1)}`);
  }
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <path d="M0 0 C ${w * 1.3} ${-L * 0.18} ${w * 1.15 + bx * 0.5} ${-L * 0.7} ${tip} C ${-w * 0.95 + bx * 0.5} ${-L * 0.72} ${-w * 1.3} ${-L * 0.2} 0 0 Z" fill="url(#leaf)" filter="url(#leafglow)"/>
    <path d="M0 ${-L * 0.02} Q ${(bx * 0.35).toFixed(1)} ${-L * 0.55} ${(bx * 0.95).toFixed(1)} ${-L * 0.95}" stroke="#bfe3ff" stroke-opacity=".8" stroke-width="${Math.max(2, L / 110)}" fill="none" stroke-linecap="round"/>
    <path d="${veins.join(' ')}" stroke="#bfe3ff" stroke-opacity=".35" stroke-width="${Math.max(1.4, L / 200)}" fill="none" stroke-linecap="round"/>
  </g>`;
}

function sprig(x, y, h, scale = 1) {
  const stem = `M${x} ${y} L${x} ${y - h}`;
  const pairs = [[0.22, 170, 58], [0.48, 200, 52], [0.74, 190, 44]];
  let out = glowStroke(stem, 8 * scale);
  for (const [t, len, ang] of pairs) {
    const py = y - h * t;
    out += leaf(x, py, len * scale, len * scale * 0.4, -ang, -0.08);
    out += leaf(x, py, len * scale, len * scale * 0.4, ang, 0.08);
  }
  out += leaf(x, y - h * 0.9, 230 * scale, 92 * scale, 0);
  return out;
}

function title(text, size) {
  return `<text x="512" y="958" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700"
    font-size="${size}" letter-spacing="${size * 0.04}" fill="url(#gold)" stroke="#5a3d0c" stroke-opacity=".35" stroke-width="1.5">${text}</text>`;
}

function glowStroke(d, width, opacity = 1) {
  return `<path d="${d}" fill="none" stroke="#3d8bff" stroke-width="${width}" stroke-linecap="round" stroke-opacity="${opacity}" filter="url(#glow)"/>
  <path d="${d}" fill="none" stroke="#bfe3ff" stroke-width="${Math.max(2, width / 4)}" stroke-linecap="round" stroke-opacity="${opacity * 0.7}"/>`;
}

function arc(cx, cy, r, a0, a1) {
  const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)].map((n) => n.toFixed(1));
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 1 : 0;
  return `M${x0} ${y0} A${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}`;
}

function echokraut() {
  const waves = [210, 280, 350].map((r, i) => {
    const o = 1 - i * 0.25;
    return glowStroke(arc(512, 480, r, -34, 34), 20 - i * 4, o) + glowStroke(arc(512, 480, r, 146, 214), 20 - i * 4, o);
  }).join('');
  return waves + sprig(512, 830, 560) + title('ECHOKRAUT', 112);
}

function arrowHead(cx, cy, r, a, dir) {
  const rad = a * Math.PI / 180;
  const tx = -Math.sin(rad) * dir;
  const ty = Math.cos(rad) * dir;
  const nx = Math.cos(rad);
  const ny = Math.sin(rad);
  const bx = cx + r * nx;
  const by = cy + r * ny;
  const s = 58;
  const pts = [
    [bx + tx * s, by + ty * s],
    [bx + nx * s * 0.75, by + ny * s * 0.75],
    [bx - nx * s * 0.75, by - ny * s * 0.75],
  ].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return `<polygon points="${pts}" fill="#4fa2ff" filter="url(#glow)"/>`;
}

function echosync() {
  const cx = 512;
  const cy = 450;
  const r = 300;
  return glowStroke(arc(cx, cy, r, 200, 335), 30) + arrowHead(cx, cy, r, 335, 1)
    + glowStroke(arc(cx, cy, r, 20, 155), 30) + arrowHead(cx, cy, r, 155, 1)
    + leaf(cx, cy + 190, 300, 120, -34, -0.1)
    + leaf(cx, cy + 190, 300, 120, 34, 0.1)
    + leaf(cx, cy + 200, 400, 150, 0)
    + title('ECHOSYNC', 112);
}

function echorama() {
  const band = 'M150 300 Q512 200 874 300 L874 640 Q512 540 150 640 Z';
  const mountains = 'M170 560 L290 430 L360 500 L470 360 L560 470 L640 400 L760 520 L854 450';
  return `<clipPath id="pano"><path d="${band}"/></clipPath>
    <path d="${band}" fill="#081f4d" stroke="none"/>
    <g clip-path="url(#pano)">
      <circle cx="700" cy="335" r="40" fill="#d6eeff" filter="url(#glow)"/>
      <path d="${mountains} L874 700 L150 700 Z" fill="url(#leaf)" opacity=".9" filter="url(#glow)"/>
      <path d="${mountains}" fill="none" stroke="#bfe3ff" stroke-opacity=".7" stroke-width="5" stroke-linejoin="round"/>
      <path d="M170 610 L330 520 L430 575 L560 500 L700 580 L854 530 L874 700 L150 700 Z" fill="#0b3fd8" opacity=".85"/>
    </g>
    ${glowStroke(band, 14)}
    ${leaf(512, 840, 200, 80, -42, -0.1)}${leaf(512, 840, 200, 80, 42, 0.1)}${leaf(512, 845, 250, 96, 0)}
    ${title('ECHORAMA', 112)}`;
}

function actionEffectRange() {
  const cx = 512;
  const cy = 600;
  const k = 0.36;
  const ring = (rx) => `M${cx - rx} ${cy} A${rx} ${rx * k} 0 1 0 ${cx + rx} ${cy} A${rx} ${rx * k} 0 1 0 ${cx - rx} ${cy}`;
  const rings = [[360, 0.45, 12], [260, 0.7, 14], [160, 1, 16]].map(([rx, o, w]) => glowStroke(ring(rx), w, o)).join('');
  const pt = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * k * Math.sin(a * Math.PI / 180)];
  const coneR = 340;
  const cone = [];
  for (let a = 55; a <= 125; a += 5) cone.push(pt(coneR, a).map((n) => n.toFixed(1)).join(' '));
  const coneD = `M${cx} ${cy} L${cone.join(' L')} Z`;
  return `<ellipse cx="${cx}" cy="${cy}" rx="360" ry="${360 * k}" fill="#1f6bff" opacity=".14"/>
    <path d="${coneD}" fill="#3d8bff" opacity=".6"/>
    <path d="${coneD}" fill="none" stroke="#bfe3ff" stroke-opacity=".7" stroke-width="4" stroke-linejoin="round"/>
    ${rings}
    <path d="M${cx - 46} ${cy} L${cx - 10} ${cy - 420} L${cx + 10} ${cy - 420} L${cx + 46} ${cy} Z" fill="url(#beam)" filter="url(#soft)"/>
    <path d="M${cx - 14} ${cy} L${cx} ${cy - 380} L${cx + 14} ${cy} Z" fill="url(#beam)"/>
    <ellipse cx="${cx}" cy="${cy}" rx="70" ry="24" fill="#cfeaff" opacity=".85" filter="url(#glow)"/>
    ${leaf(cx, cy - 4, 240, 94, -42, -0.1)}${leaf(cx, cy - 4, 240, 94, 42, 0.1)}${leaf(cx, cy - 4, 330, 120, 0)}
    ${title('ACTIONEFFECTRANGE', 70)}`;
}

function echotools(withTitle) {
  return () => {
    const rings = [220, 300, 380].map((r, i) => glowStroke(arc(512, 430, r, 0, 359.9), 6, 0.35 - i * 0.1)).join('');
    const plant = withTitle ? sprig(512, 840, 600) : `<g transform="translate(512 512) scale(1.12) translate(-512 -480)">${sprig(512, 840, 620)}</g>`;
    return rings + plant + (withTitle ? title('ECHOTOOLS', 112) : '');
  };
}

const icons = {
  Echokraut: echokraut,
  Echosync: echosync,
  Echorama: echorama,
  ActionEffectRange: actionEffectRange,
  Echotools: echotools(true),
  Echotools_NoTitle: echotools(false),
};

for (const [name, body] of Object.entries(icons)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${defs}
  ${background()}
  ${body()}
</svg>
`;
  fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
}
