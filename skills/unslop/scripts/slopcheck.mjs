#!/usr/bin/env node
// slopcheck: regex pass for common AI-design tells. Detects only what text can show.
// Usage: node slopcheck.mjs <file-or-folder> [--json]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const json = args.includes('--json');
const target = args.find(a => !a.startsWith('--'));
if (!target || !fs.existsSync(target)) { console.error('usage: slopcheck.mjs <file-or-folder> [--json]'); process.exit(2); }

const EXT = /\.(html?|css|scss|jsx?|tsx?|vue|svelte|astro|md|mdx)$/i;
function walk(p) {
  const s = fs.statSync(p);
  if (s.isFile()) return EXT.test(p) ? [p] : [];
  return fs.readdirSync(p).filter(n => !['node_modules', '.git', 'dist', 'build', '.next'].includes(n))
    .flatMap(n => walk(path.join(p, n)));
}
const files = walk(target);
if (!files.length) { console.error('no web files found'); process.exit(2); }
const src = files.map(f => fs.readFileSync(f, 'utf8')).join('\n');
const text = src.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
const hero = (src.match(/<(header|section)[^>]*(hero|banner)[\s\S]*?<\/\1>/i) || [''])[0] ||
  (src.match(/<body[\s\S]{0,3500}/i) || [''])[0];

// [id, name, regex, scope]
const T = [
  [1, 'Arrows on buttons', /(&rarr;|→|↗|arrow-?right|arrowupright|ArrowRight|ArrowUpRight)/i],
  [2, 'Dots between words', /(\w\s(·|&middot;|•)\s\w)/],
  [3, 'Eyebrow labels', /(tracking-(wide|wider|widest)[^"']*uppercase|uppercase[^"']*tracking-(wide|wider|widest)|letter-spacing:\s*0?\.\d+em[^}]*text-transform:\s*uppercase|text-transform:\s*uppercase[^}]*letter-spacing:\s*0?\.\d+em)/i, 3],
  [4, 'Cream background', /(background(-color)?:\s*#(faf7f2|f5f1ea|fbf7f0|fff8ee|f7f3ec|faf6ef|fdf8f0|f8f4ec|fffaf0|fbf8f3|f6f1e9)|--(bg|background|paper)[^:]*:\s*#(f[a-f]f[0-9a-f]f[0-9a-f])|bg-(stone-50|amber-50|orange-50|\[#f[0-9a-f]{5}\])|\b(cream|ivory|parchment)\b)/i],
  [5, 'Italic word in headline', /<h[1-3][^>]*>[^<]*<(em|i)\b/i],
  [6, 'Sparkle icons', /(✨|sparkles?\b|\bSparkle(s)?Icon|✦)/i],
  [7, 'Everything in a card', null, 'cards'],
  [8, 'Word "quiet"', /\bquiet(ly)?\b/i, 'text'],
  [9, 'Numbered sections', />\s*0[1-9]\s*</],
  [10, 'Pulsing dots', /(animate-pulse|@keyframes\s+pulse|class="[^"]*(pulse|live)-?dot)/i],
  [11, 'Blurry glows', /(blur\(\s*(4\d|[5-9]\d|\d{3})px\s*\)|blur-(2xl|3xl)|filter:\s*blur\([^)]*\)[^}]*(radial|gradient))/i],
  [12, 'Instrument Serif', /instrument[\s+_-]*serif/i],
  [13, 'Coloured left border', /(border-left:\s*[2-9]px\s+solid\s+(?!transparent)|border-l-(2|4|8)\b)/i],
  [14, 'Three-up feature cards', /(grid-cols-3|grid-template-columns:\s*repeat\(\s*3\s*,)/i],
  [15, 'Pill above headline', /(rounded-full[^"']*(uppercase|text-xs)|class="[^"]*(badge|pill|chip)[^"]*")/i],
  [16, 'Word "real"', /\b(real|truly)\b/i, 'text'],
  [17, 'Made-up stats', /\b(\d{1,3}(,\d{3})*\+?|\d+(\.\d+)?[xX%kKmM]\+?)\s*(customers|users|teams|companies|developers|downloads|faster|uptime)\b/i, 'text'],
  [18, 'Two-word sentences', /(^|[.!?]\s+)[A-Z][A-Za-z']+\s[A-Za-z']+\.(\s|$)/m, 'text'],
  [19, 'Fade on scroll', /(IntersectionObserver|data-aos|AOS\.init|whileInView|ScrollTrigger|class="[^"]*(fade-in|reveal)[^"]*")/i],
  [20, 'Dithering / halftone', /(dither|halftone)/i],
  [21, 'Purple/blue gradient', /(linear|radial|conic)-gradient\([^)]*(purple|violet|indigo|#(6366f1|8b5cf6|a855f7|7c3aed|4f46e5|5b21b6))/i],
  [22, 'Gradient text', /(background-clip:\s*text|bg-clip-text|text-transparent)/i],
  [23, 'Glassmorphism', /(backdrop-filter:\s*blur|backdrop-blur)/i],
  [24, 'Emoji icons', /[🚀💡🔒🛡⚡🎯📈🧠🤖🔥]/u],
  [26, 'Trusted-by logo wall', /(trusted by|loved by|used by teams at)/i, 'text'],
  [28, 'Stock AI copy', /\b(unlock the power|elevate your|seamless(ly)?|supercharge|revolutioni[sz]e|next-gen(eration)?|cutting-edge|game-chang(er|ing)|world-class|effortless(ly)?|empower(s|ing)?)\b/i, 'text'],
  [29, 'Em-dash rhythm', null, 'emdash'],
  [31, 'rounded-2xl + shadow everywhere', null, 'radius'],
  [32, 'Hover scale', /(hover:scale-|:hover\s*\{[^}]*transform:\s*(scale|translateY\(-))/i],
  [35, 'Default font only', /font-family:\s*(['"]?)(inter|system-ui|-apple-system)[^;]*;/i],
  [38, 'Scroll indicator', /(scroll-?down|scroll-?indicator|mouse-?icon)/i],
  [39, 'Grain overlay', /(grain|noise)\.(png|svg|webp)|feTurbulence/i],
  [40, 'Counter animation', /(countup|count-up|CountUp|data-count)/i],
  [42, 'Placeholder content', /(lorem ipsum|john doe|jane smith|\bacme\b)/i, 'text'],
];

const found = [];
for (const [id, name, re, mode] of T) {
  let n = 0, inHero = false;
  if (re) {
    const hay = mode === 'text' ? text : src;
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    n = (hay.match(g) || []).length;
    const hh = mode === 'text' ? hero.replace(/<[^>]+>/g, ' ') : hero;
    inHero = n > 0 && re.test(hh);
  } else if (mode === 'cards') {
    n = (src.match(/class="[^"]*\bcard\b|rounded-(xl|2xl|3xl)[^"]*(border|shadow)/gi) || []).length; if (n < 6) n = 0;
  } else if (mode === 'emdash') {
    const d = (text.match(/—/g) || []).length; n = d > 3 ? d : 0;
  } else if (mode === 'radius') {
    const r = (src.match(/rounded-(2xl|3xl)/g) || []).length, s = (src.match(/shadow-(lg|xl|2xl)/g) || []).length; n = r > 5 && s > 5 ? r + s : 0;
  }
  const minCount = id === 3 || id === 9 || id === 14 || id === 15 || id === 13 ? 3 : (id === 18 || id === 16 || id === 2 || id === 1) ? 2 : 1;
  if (n >= minCount) found.push({ id, tell: name, count: n, inHero });
}

const distinct = found.length;
const heroHits = found.filter(f => f.inHero);
const verdict = distinct >= 3 || heroHits.length ? 'PILE-UP' : distinct === 2 ? 'AT BUDGET' : 'OK';
const out = { files: files.length, distinct, verdict, tells: found };
if (json) console.log(JSON.stringify(out, null, 2));
else {
  console.log(`slopcheck: ${files.length} file(s), ${distinct} distinct tell(s): ${verdict}`);
  for (const f of found) console.log(`  #${f.id} ${f.tell} (x${f.count})${f.inHero ? '  [in hero]' : ''}`);
  if (verdict === 'PILE-UP') console.log('Budget is 2 distinct tells per page, none in the hero. Remove hero tells first, then tells that sit together.');
  console.log('Regex pass only. Read the page too; it cannot see layout, copy rhythm or imagery.');
}
process.exit(verdict === 'PILE-UP' ? 1 : 0);
