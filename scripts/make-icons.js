// Renders Papa (home pose, from apps/mobile/src/components/papa.tsx) into the app icon and splash image.
// Usage (repo root): node scripts/make-icons.js
const path = require("path");
const sharp = require(path.join(__dirname, "..", "node_modules", "sharp"));
const out = path.join(__dirname, "..", "apps", "mobile", "assets", "images");
const INK = '#1F4D22', SKIN = '#6FCF5B';
const papa = `
<ellipse cx="126" cy="238" rx="72" ry="10" fill="#000" opacity="0.35"/>
<ellipse cx="124" cy="196" rx="74" ry="42" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
<circle cx="82" cy="78" r="32" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
<circle cx="166" cy="78" r="32" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
<ellipse cx="124" cy="134" rx="98" ry="62" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
<circle cx="82" cy="78" r="29" fill="${SKIN}"/>
<circle cx="166" cy="78" r="29" fill="${SKIN}"/>
<ellipse cx="124" cy="196" rx="70" ry="30" fill="${SKIN}"/>
<ellipse cx="124" cy="204" rx="46" ry="22" fill="#C3EE93"/>
<circle cx="82" cy="82" r="20" fill="#FFFFFF"/>
<circle cx="166" cy="82" r="20" fill="#FFFFFF"/>
<circle cx="90" cy="88" r="9" fill="#13261A"/>
<circle cx="174" cy="87" r="9" fill="#13261A"/>
<g clip-path="url(#eL)"><path d="M56 56 H108 V84 Q82 76 56 88 Z" fill="#5BBB49" stroke="${INK}" stroke-width="4"/></g>
<g clip-path="url(#eR)"><path d="M140 56 H192 V74 Q166 66 140 78 Z" fill="#5BBB49" stroke="${INK}" stroke-width="4"/></g>
<circle cx="82" cy="82" r="20" fill="none" stroke="${INK}" stroke-width="3"/>
<circle cx="166" cy="82" r="20" fill="none" stroke="${INK}" stroke-width="3"/>
<ellipse cx="60" cy="140" rx="13" ry="7" fill="#F29C8F" opacity="0.65"/>
<ellipse cx="190" cy="136" rx="13" ry="7" fill="#F29C8F" opacity="0.65"/>
<circle cx="112" cy="110" r="2.6" fill="${INK}"/>
<circle cx="136" cy="110" r="2.6" fill="${INK}"/>
<path d="M88 146 Q124 166 168 136" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
<path d="M162 128 L172 138" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
<path d="M188 148 L248 148 L218 182 Z" fill="#B8F35A" fill-opacity="0.35" stroke="#B8F35A" stroke-width="3.5" stroke-linejoin="round"/>
<circle cx="226" cy="160" r="6.5" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
<path d="M226 160 L238 138" stroke="#F2E6CF" stroke-width="2.5" stroke-linecap="round"/>
<path d="M218 182 V222 M202 224 H234" stroke="#B8F35A" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="208" cy="200" rx="15" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="3.5"/>`;
const defs = `<clipPath id="eL"><circle cx="82" cy="82" r="21.5"/></clipPath><clipPath id="eR"><circle cx="166" cy="82" r="21.5"/></clipPath>`;
const spark = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s / 22})" d="M11 0 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="${fill}"/>`;

// Papa's drawing spans x 26–248, y 16–248 in his 260 box. Center that span in the icon.
const papaIn = (size, scale) => {
  const s = (size * scale) / 232, cx = 137, cy = 132;
  return `<g transform="translate(${size / 2 - cx * s} ${size / 2 - cy * s + size * 0.02}) scale(${s})">${papa}</g>`;
};

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
<defs>${defs}
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C026D3"/><stop offset="1" stop-color="#7C3AED"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.46" r="0.5"><stop offset="0" stop-color="#F0ABFC" stop-opacity="0.45"/><stop offset="1" stop-color="#F0ABFC" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1024" height="1024" fill="url(#bg)"/>
<circle cx="512" cy="480" r="470" fill="url(#glow)"/>
${spark(118, 190, 70, '#FDF4FF')}${spark(820, 120, 52, '#FDF4FF')}${spark(150, 700, 40, '#FBCFE8')}
${papaIn(1024, 0.8)}
</svg>`;

// Link preview card (Open Graph), 1200 × 630: Papa on the left, the name on the right.
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs>${defs}
<radialGradient id="ogGlow" cx="0.28" cy="0.5" r="0.55"><stop offset="0" stop-color="#C026D3" stop-opacity="0.55"/><stop offset="1" stop-color="#7C3AED" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1200" height="630" fill="#0D0A14"/>
<rect width="1200" height="630" fill="url(#ogGlow)"/>
${spark(70, 90, 46, '#F472B6')}${spark(520, 70, 32, '#E879F9')}${spark(1110, 520, 40, '#F472B6')}${spark(90, 520, 28, '#E879F9')}
<g transform="translate(40 55) scale(2)">${papa}</g>
<g font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="800">
<text x="640" y="270" font-size="104" fill="#E879F9">Hoppy</text>
<text x="640" y="380" font-size="104" fill="#F7F2FF">Hour</text>
<text x="644" y="452" font-size="38" font-weight="600" fill="#B3A7C9">One phone. Zero chill.</text>
<rect x="644" y="490" width="262" height="54" rx="27" fill="none" stroke="#E879F9" stroke-width="4"/>
<text x="775" y="527" font-size="26" letter-spacing="2" text-anchor="middle" fill="#F0ABFC">PRIVATE BETA</text>
</g>
</svg>`;

const splash = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><defs>${defs}</defs>${papaIn(1024, 0.92)}</svg>`;

(async () => {
  await sharp(Buffer.from(icon)).flatten({ background: '#7C3AED' }).removeAlpha().png().toFile(`${out}/icon.png`);
  await sharp(Buffer.from(icon)).flatten({ background: '#7C3AED' }).resize(48, 48).png().toFile(`${out}/favicon.png`);
  await sharp(Buffer.from(splash)).png().toFile(`${out}/splash-icon.png`);
  const pub = path.join(__dirname, "..", "apps", "mobile", "public");
  require("fs").mkdirSync(pub, { recursive: true });
  await sharp(Buffer.from(og)).flatten({ background: '#0D0A14' }).removeAlpha().png().toFile(`${pub}/og-image.png`);
  await sharp(Buffer.from(icon)).flatten({ background: '#7C3AED' }).removeAlpha().resize(180, 180).png().toFile(`${pub}/apple-touch-icon.png`);
  const m = await sharp(`${out}/icon.png`).metadata();
  console.log('icon', m.width, 'x', m.height, 'channels', m.channels, 'hasAlpha', m.hasAlpha);
})();
