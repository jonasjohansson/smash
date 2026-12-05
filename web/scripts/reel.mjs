// node scripts/reel.mjs: the landing's film, cut from every project film on
// the site (projects/*/data.md, `smash: true`), so the intro grows with the
// work. A short cut from each, taken a third of the way in (past any fade),
// filling the frame; the projects shuffled, and a project's films kept apart.
// Silent, Full HD, the MP4 index first so it starts playing early. Writes
// src/reel/cases.mp4 (not in git: the deploy makes it, .github/workflows,
// and keeps it until a film is added or changed).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import matter from 'gray-matter';

const CUT = 1.8; // seconds from each film
const W = 1920, H = 1080, FPS = 25;
const OUT = 'src/reel/cases.mp4';

const probe = (file) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());

// Every film of every project on the site, by project.
const byProject = new Map();
for (const slug of fs.readdirSync('projects')) {
  const file = path.join('projects', slug, 'data.md');
  if (!fs.existsSync(file)) continue;
  const { data } = matter.read(file);
  if (!data.smash) continue;
  const films = (data.blocks ?? [])
    .filter((b) => b.type === 'video' && b.src)
    .map((b) => path.join('projects', slug, path.basename(b.src)))
    .filter((f) => fs.existsSync(f));
  if (films.length) byProject.set(slug, films);
}

// Round after round, one film from each project in a new shuffled order, so
// the same project never comes twice in a row.
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const left = new Map([...byProject].map(([slug, films]) => [slug, shuffle(films)]));
const order = [];
while ([...left.values()].some((f) => f.length)) {
  let round = shuffle([...left.keys()].filter((s) => left.get(s).length));
  if (order.length && round[0] === order.at(-1).slug && round.length > 1) round.push(round.shift());
  for (const slug of round) order.push({ slug, src: left.get(slug).shift() });
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'smash-reel-'));
try {
  const list = [];
  order.forEach(({ src }, i) => {
    const length = probe(src);
    const start = Math.max(0, Math.min(length * 0.33, length - CUT - 0.05));
    const cut = path.join(tmp, `${String(i).padStart(3, '0')}.mp4`);
    execFileSync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-ss', String(start), '-t', String(CUT), '-i', src, '-an',
      '-vf', `scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H},fps=${FPS},setsar=1,format=yuv420p`,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', cut,
    ]);
    list.push(`file '${cut}'`);
  });
  fs.writeFileSync(path.join(tmp, 'list.txt'), list.join('\n'));
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-an',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-profile:v', 'high', '-level:v', '4.1', '-pix_fmt', 'yuv420p',
    '-g', '50', '-maxrate', '4000k', '-bufsize', '8000k', '-map_metadata', '-1', '-movflags', '+faststart', OUT,
  ]);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
const mb = (fs.statSync(OUT).size / 1e6).toFixed(1);
console.log(`[reel] ${order.length} cuts from ${byProject.size} projects, ${(order.length * CUT).toFixed(0)} s, ${mb} MB -> ${OUT}`);
