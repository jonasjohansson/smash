import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import * as fontkit from 'fontkit';
import sharp from 'sharp';
import { DEFAULTS, buildMark } from '../src/js/mark.js';

/**
 * Share images (og:image), 1200 × 630, made at build time into dist/og/: a
 * picture cropped to fill, or (`mark`) seen through the SMASH mark on yellow,
 * the landing's own shape (mark.js). Each is made once, named by what it is
 * made from, and its address returned.
 */
export const OG = { width: 1200, height: 630 };
const OUT = 'dist/og';

export async function ogImage(src, { mark = false } = {}) {
  const input = await fs.readFile(src);
  const key = crypto.createHash('sha1').update(input).update(mark ? 'mark-yellow' : 'plain').digest('hex').slice(0, 12);
  const url = `/og/${key}.jpg`;
  const file = path.join(OUT, `${key}.jpg`);
  try {
    await fs.access(file);
    return url;
  } catch {}
  await fs.mkdir(OUT, { recursive: true });
  const { width: W, height: H } = OG;
  let picture = await sharp(input).resize(W, H, { fit: 'cover', position: 'attention' }).toBuffer();
  if (mark) {
    const shape = Buffer.from(buildMark({ ...DEFAULTS, padding: 40 }, W, H)); // a margin, so the mark reads
    picture = await sharp(picture).ensureAlpha().composite([{ input: shape, blend: 'dest-in' }]).png().toBuffer();
  }
  await sharp(picture).flatten({ background: mark ? '#f7be04' : '#000' }).jpeg({ quality: 82, progressive: true }).toFile(file); // round the mark, SMASH yellow, as on the landing
  return url;
}

/**
 * A project's or an offering's share image: its picture to the edges, its
 * name over the foot in Druk capitals, SMASH yellow, as the offerings' cards
 * on the landing name theirs, and the logo in the top right corner, as on
 * every page. The letters are drawn as outlines from the site's own fonts
 * (Druk; what the trial lacks from the licensed build, then Anton, as
 * main.css does), so the card looks the same wherever it is built.
 */
const CARD = 'card-1'; // change to make every card again
const YELLOW = '#f7be04';
const FACES = ['src/fonts/Druk-Heavy-Trial.woff2', 'src/fonts/Druk-Heavy.woff2', 'src/fonts/Anton-Regular.woff2'].map((f) => fontkit.openSync(f));
const CAP = FACES[0].capHeight / FACES[0].unitsPerEm; // Anton's capitals set to Druk's height
const faceScale = (face, size) => (size * CAP) / face.capHeight;
const faceFor = (ch) => FACES.find((f) => f.hasGlyphForCodePoint(ch.codePointAt(0))) ?? FACES[FACES.length - 1];

/** Runs of a line, each in the first face that has its letters. */
function runs(line) {
  const out = [];
  for (const ch of line) {
    const face = faceFor(ch);
    if (out.length && out.at(-1).face === face) out.at(-1).text += ch;
    else out.push({ face, text: ch });
  }
  return out;
}

function lineWidth(line, size) {
  return runs(line).reduce((w, r) => w + r.face.layout(r.text).advanceWidth * faceScale(r.face, size), 0);
}

function linePaths(line, size, x, baseline) {
  let at = x;
  let d = '';
  for (const r of runs(line)) {
    const k = faceScale(r.face, size);
    const set = r.face.layout(r.text);
    set.glyphs.forEach((g, i) => {
      const pos = set.positions[i];
      d += `<path transform="translate(${(at + pos.xOffset * k).toFixed(2)} ${(baseline - pos.yOffset * k).toFixed(2)}) scale(${k.toFixed(5)} ${(-k).toFixed(5)})" d="${g.path.toSVG()}"/>`;
      at += pos.xAdvance * k;
    });
  }
  return d;
}

/** The name in as few lines as fit (two at most), as large as they can be. */
function setName(name, width, most = 150, least = 64) {
  const words = name.toUpperCase().split(/\s+/);
  for (let size = most; size >= least; size -= 2) {
    const lines = [];
    for (const w of words) {
      const tryLine = lines.length ? `${lines.at(-1)} ${w}` : w;
      if (lines.length && lineWidth(tryLine, size) <= width && !/^&$/.test(lines.at(-1))) lines[lines.length - 1] = tryLine;
      else lines.push(w);
    }
    // an ampersand keeps to the word after it (as on the landing)
    for (let i = 0; i < lines.length - 1; i++) if (lines[i].endsWith(' &')) { lines[i] = lines[i].slice(0, -2); lines[i + 1] = `& ${lines[i + 1]}`; }
    if (lines.length <= 2 && lines.every((l) => lineWidth(l, size) <= width)) return { size, lines };
  }
  return { size: least, lines: [words.join(' ')] };
}

const LOGO = (() => {
  const svg = String(fsSync.readFileSync('_includes/logo.svg'));
  return { view: svg.match(/viewBox="([^"]+)"/)[1], inner: svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '') };
})();

export async function ogCard(src, name) {
  const input = await fs.readFile(src);
  const key = crypto.createHash('sha1').update(input).update(CARD).update(name).digest('hex').slice(0, 12);
  const url = `/og/${key}.jpg`;
  const file = path.join(OUT, `${key}.jpg`);
  try {
    await fs.access(file);
    return url;
  } catch {}
  await fs.mkdir(OUT, { recursive: true });
  const { width: W, height: H } = OG;
  const M = 48; // the margin, all round
  const { size, lines } = setName(name, W - 2 * M - 40);
  const lead = size * 0.9;
  const last = H - M;
  const letters = lines.map((l, i) => linePaths(l, size, M, last - (lines.length - 1 - i) * lead)).join('');
  const top = last - (lines.length - 1) * lead - size * CAP; // the capitals' top
  const fade = Math.max(0, top - 120) / H; // the shade starts a little over the name
  const [, , vw, vh] = LOGO.view.split(/\s+/).map(Number);
  const logoH = 64;
  const logoW = (logoH * vw) / vh;
  const over = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="${fade.toFixed(3)}" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.62"/>
    </linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <g fill="${YELLOW}">${letters}</g>
    <svg x="${W - M - logoW}" y="${M}" width="${logoW}" height="${logoH}" viewBox="${LOGO.view}" color="${YELLOW}" fill="${YELLOW}">${LOGO.inner.replace(/currentColor/g, YELLOW)}</svg>
  </svg>`;
  await sharp(input)
    .resize(W, H, { fit: 'cover', position: 'attention' })
    .composite([{ input: Buffer.from(over) }])
    .jpeg({ quality: 84, progressive: true, mozjpeg: true })
    .toFile(file);
  return url;
}

/**
 * A page's description from its text (markdown): the first sentences that
 * fit in about 160 characters, or, if they come to much less, the first 160
 * cut at a word.
 */
export function summary(md, most = 160) {
  const text = String(md ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= most) return text;
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [];
  let out = '';
  for (const s of sentences) {
    if ((out + s).trim().length > most) break;
    out += s;
  }
  out = out.trim();
  if (out.length >= most / 2) return out;
  return `${text.slice(0, text.lastIndexOf(' ', most))}…`;
}
