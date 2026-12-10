// Adds the link preview (Open Graph) tags and phone web-app settings to the exported web page.
// Usage: npm run web:export (repo root). It runs `expo export -p web`, then this file.
// iMessage and other chats read these tags from the HTML. They do not run the app's JavaScript.
const fs = require("fs");
const path = require("path");

const DIST = path.join(__dirname, "..", "apps", "mobile", "dist");
const SITE = (process.env.EXPO_PUBLIC_SITE_URL || "https://hoppy-hour.expo.app").replace(/\/$/, "");
const TITLE = "Hoppy Hour";
const DESCRIPTION = "One phone. Zero chill. Party games with Papa the frog. Private beta, 18+.";

const tags = `
    <meta name="description" content="${DESCRIPTION}" />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="theme-color" content="#0D0A14" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${TITLE}" />
    <meta property="og:title" content="${TITLE}" />
    <meta property="og:description" content="${DESCRIPTION}" />
    <meta property="og:url" content="${SITE}/" />
    <meta property="og:image" content="${SITE}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Papa the frog holding a cocktail, next to the words Hoppy Hour" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${TITLE}" />
    <meta name="twitter:description" content="${DESCRIPTION}" />
    <meta name="twitter:image" content="${SITE}/og-image.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="${TITLE}" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <style id="hoppy-web">
      html, body { background: #0D0A14; touch-action: manipulation; overscroll-behavior: none; }
    </style>
`;

const file = path.join(DIST, "index.html");
let html = fs.readFileSync(file, "utf8");
if (html.includes('id="hoppy-web"')) {
  console.log("web-head: tags are already in dist/index.html");
  process.exit(0);
}
// Let the page draw under the notch so the app's safe-area padding works in Safari.
html = html.replace(/<meta name="viewport" content="[^"]*"\s*\/>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />');
html = html.replace("</head>", `${tags}</head>`);
fs.writeFileSync(file, html);
for (const f of ["og-image.png", "apple-touch-icon.png"]) {
  if (!fs.existsSync(path.join(DIST, f))) throw new Error(`web-head: dist/${f} is missing. Run npm run icons.`);
}
console.log(`web-head: preview tags added for ${SITE}`);
