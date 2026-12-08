import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

/**
 * A project's favicon: its hero picture seen through the SMASH logo, framed
 * as the studio's own favicon (src/brand/favicon.svg), so the tab still reads
 * as the logo. The picture is cut square where the title looks into it (its
 * `focus`, else its middle), and nothing shows round the letters. Made at
 * build time into dist/icons/, at 32 and 64 pixels (a sharp screen's), each
 * once, named by what it is made from; returns the shared start of their
 * addresses (`/icons/<key>`, then `-32.png` and `-64.png`).
 */
export const ICON_SIZES = [32, 64];
const OUT = 'dist/icons';

// The logo as in the studio's favicon: its frame and its shape, in black to
// cut with (its colours are the favicon's own, for light and dark tabs).
const LOGO = (() => {
  const svg = String(fsSync.readFileSync('src/brand/favicon.svg'));
  const view = svg.match(/viewBox="([^"]+)"/)[1];
  const shape = svg.replace(/^[\s\S]*?<\/style>/, '').replace(/<\/svg>\s*$/, '').replace(/fill="currentColor"/, 'fill="#000"');
  return { view, shape };
})();
const VERSION = crypto.createHash('sha1').update(LOGO.view).update(LOGO.shape).digest('hex'); // a new logo makes them all again

/** `focus` as CSS's background-position, `50% 70%`, to fractions; the middle if not set. */
function at(focus) {
  const [x = 50, y = x] = String(focus ?? '').match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const f = (n) => Math.min(1, Math.max(0, n / 100));
  return { x: f(x), y: f(y) };
}

export async function favicon(src, focus) {
  if (!src) return null;
  const input = await fs.readFile(src);
  const key = crypto.createHash('sha1').update(input).update(String(focus ?? '')).update(VERSION).digest('hex').slice(0, 12);
  const stem = `/icons/${key}`;
  const files = ICON_SIZES.map((n) => path.join(OUT, `${key}-${n}.png`));
  try {
    await Promise.all(files.map((f) => fs.access(f)));
    return stem;
  } catch {}
  await fs.mkdir(OUT, { recursive: true });
  // The largest square that fits, where the title looks.
  const upright = await sharp(input).rotate().toBuffer();
  const { width: W, height: H } = await sharp(upright).metadata();
  const side = Math.min(W, H);
  const { x, y } = at(focus);
  const square = sharp(upright).extract({ left: Math.round((W - side) * x), top: Math.round((H - side) * y), width: side, height: side });
  const big = await square.resize(256, 256).toBuffer();
  await Promise.all(ICON_SIZES.map(async (n, i) => {
    const cut = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="${LOGO.view}">${LOGO.shape}</svg>`);
    await sharp(await sharp(big).resize(n, n).ensureAlpha().toBuffer())
      .composite([{ input: cut, blend: 'dest-in' }])
      .png({ compressionLevel: 9 })
      .toFile(files[i]);
  }));
  return stem;
}
