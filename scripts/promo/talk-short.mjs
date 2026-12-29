// Builds a vertical (1080x1920) short in which the three soldiers' lip-synced avatars talk over play footage (backlog B5-3).
// The script, voices, captions and shots all live in one JSON file (scripts/promo/shorts/*.json).
//
//   node scripts/promo/talk-short.mjs <spec.json> <voice candidates dir> <out.mp4> [--work tmp/short] [--stage plan|avatars|video|all]
//
// Stages: plan = trim the picked voices and print the timeline; avatars = also render the talking clips that changed;
// video = compose from clips that already exist. Default: all.
// Per line: pick {seed,start,end}, cap (【】 orange, 《》 pink, / line break), shot {at,zoom,x,y} = seconds into the footage,
// gap = seconds after the previous line, pin = seconds left on the countdown when the line starts, cut = stop at the next line.
// Avatars come from the rigs of the "yurui trio" template (front-facing art), rendered by its render-rig.mjs. That tool starts
// the Anime2.5DRig server (port 8000) and leaves it running: stop it when done.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBundledFfmpeg } from './reel-audio.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TEMPLATE = path.resolve(ROOT, '../search_survive_promo/_template-yurui-trio');
const RIG_NODE = 'D:/AI/Live2D_AI/.tools/node-v22.23.3-win-x64/node.exe';
const RIG_BROWSERS = 'D:/AI/Live2D_AI/.tools/playwright';
const FPS = 30;
const VOICE_DB = -17;

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index < 0 ? fallback : args.splice(index, 2)[1];
};
const work = path.resolve(option('work', 'tmp/short'));
const stage = option('stage', 'all');
const [specPath, candDir, outPath] = args.map(arg => path.resolve(arg));
if (!outPath) {
  console.error('usage: node scripts/promo/talk-short.mjs <spec.json> <candidates dir> <out.mp4> [--work dir] [--stage plan|avatars|video|all]');
  process.exit(1);
}
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
const ffmpeg = findBundledFfmpeg();
for (const dir of ['voice', 'avatar', 'fonts']) mkdirSync(path.join(work, dir), { recursive: true });
mkdirSync(path.dirname(outPath), { recursive: true });

function run(command, commandArgs, options = {}) {
  const result = spawnSync(command, commandArgs, { encoding: 'utf8', maxBuffer: 1 << 28, ...options });
  if (result.status !== 0) throw new Error(`${path.basename(command)} failed: ${result.stderr || result.error}`);
  return result;
}

// 1. Voices: keep the picked span and bring every line to the same mean level (loudnorm is unreliable under a second).
const lines = spec.lines.map((line) => {
  const pick = line.pick ?? {};
  const seed = pick.seed ?? spec.speakers[line.speaker].seeds[0];
  const source = path.join(candDir, `${line.id}-${line.speaker}-s${seed}.wav`);
  const wav = path.join(work, 'voice', `${line.id}.wav`);
  const span = [`atrim=start=${pick.start ?? 0}${pick.end ? `:end=${pick.end}` : ''}`, 'asetpts=PTS-STARTPTS',
    'silenceremove=start_periods=1:start_threshold=-42dB', 'areverse', 'silenceremove=start_periods=1:start_threshold=-42dB', 'areverse'].join(',');
  const { stderr } = run(ffmpeg, ['-hide_banner', '-i', source, '-af', `${span},volumedetect`, '-f', 'null', '-']);
  const mean = Number(stderr.match(/mean_volume: (-?[\d.]+)/)[1]);
  run(ffmpeg, ['-v', 'error', '-y', '-i', source, '-af', `${span},volume=${(VOICE_DB - mean).toFixed(2)}dB,alimiter=limit=0.8:level=false,afade=t=in:d=0.01`, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
  const length = (readFileSync(wav).length - 78) / 2 / 48000;
  return { ...line, wav, length };
});

// 2. Timeline. The countdown starts when the first line has been said and runs in real time.
const lead = 0.35;
let clock = lead;
let countdownStart = 0;
lines.forEach((line, index) => {
  if (index === 1) countdownStart = lines[0].start + lines[0].length + 0.2;
  line.start = line.pin == null ? clock + (line.gap ?? 0.2) : countdownStart + spec.countdown - line.pin;
  if (index === 0) line.start = lead;
  if (line.start < clock - 0.01 && !lines[index - 1].cut) console.warn(`line ${line.id} overlaps ${lines[index - 1].id} by ${(clock - line.start).toFixed(2)}s`);
  clock = line.start + line.length;
});
const total = Math.ceil((clock + (spec.tail ?? 1.6)) * FPS) / FPS;
const countdownEnd = countdownStart + spec.countdown;
lines.forEach((line, index) => {
  line.start = Math.round(line.start * FPS) / FPS;
  line.end = index + 1 < lines.length ? Math.round(lines[index + 1].start * FPS) / FPS : total;
});
for (const line of lines) console.log(`${line.id} ${line.speaker.padEnd(8)} ${line.start.toFixed(2)}-${line.end.toFixed(2)}s voice ${line.length.toFixed(2)}s pause ${(line.end - line.start - line.length).toFixed(2)}s left ${(countdownEnd - line.start).toFixed(1)} ${line.text}`);
console.log(`countdown ${countdownStart.toFixed(2)}-${countdownEnd.toFixed(2)}s, total ${total.toFixed(2)}s`);
if (stage === 'plan') process.exit(0);

// 3. Talking clips. Only lines whose voice or length changed are rendered again.
if (stage !== 'video') {
  const jobs = lines.map(line => ({ id: line.id, speaker: line.speaker, expression: line.expression ?? 'normal', duration: line.end - line.start, lineOffset: 0, wav: line.wav }));
  const stamp = job => JSON.stringify({ ...job, bytes: readFileSync(job.wav).length });
  const stale = jobs.filter((job) => {
    const file = path.join(work, 'avatar', `${job.id}.json`);
    return !existsSync(path.join(work, 'avatar', `${job.id}.webm`)) || !existsSync(file) || readFileSync(file, 'utf8') !== stamp(job);
  });
  if (stale.length) {
    writeFileSync(path.join(work, 'jobs.json'), JSON.stringify(stale, null, 1));
    run(RIG_NODE, [path.join(TEMPLATE, 'tools/render-rig.mjs'), path.join(work, 'jobs.json'), path.join(work, 'avatar')],
      { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: RIG_BROWSERS } });
    for (const job of stale) writeFileSync(path.join(work, 'avatar', `${job.id}.json`), stamp(job));
  }
  if (stage === 'avatars') process.exit(0);
}

// 4. Text (ASS, colours are &HBBGGRR&).
const SPEAKERS = { tsukimi: ['ツキミ', '&HFFBC8F&'], akame: ['アカメ', '&HCFE08F&'], kiichigo: ['キイチゴ', '&H808EFF&'] };
const time = (seconds) => {
  const cs = Math.round(seconds * 100);
  return `${Math.floor(cs / 360000)}:${String(Math.floor(cs / 6000) % 60).padStart(2, '0')}:${String(Math.floor(cs / 100) % 60).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`;
};
const POP = '\\fscx55\\fscy55\\t(0,110,\\fscx110\\fscy110)\\t(110,190,\\fscx100\\fscy100)';
const markup = text => text
  .replace(/【(.+?)】/g, '{\\c&H35B9FF&\\fscx118\\fscy118}$1{\\c&HFFFFFF&\\fscx100\\fscy100}')
  .replace(/《(.+?)》/g, '{\\c&HC87AFF&\\fscx118\\fscy118}$1{\\c&HFFFFFF&\\fscx100\\fscy100}')
  .replace(/\//g, '\\N');
const events = [];
const say = (start, end, style, text, layer = 5) => events.push(`Dialogue: ${layer},${time(start)},${time(end)},${style},,0,0,0,,${text}`);
const first = lines[0];
const last = lines.at(-1);
say(first.end, last.start, 'Title', `{\\pos(540,120)}${spec.title}`);
for (const line of lines) {
  const [name, color] = SPEAKERS[line.speaker];
  const big = !line.shot;
  const y = big ? 560 : 1168;
  say(line.start, line.end, big ? 'Big' : 'Caption', `{\\an5\\pos(540,${y})${line.tilt ? `\\frz${line.tilt}` : ''}${POP}}${markup(line.cap)}`);
  say(line.start, line.end, 'Name', big ? `{\\an5\\pos(540,1850)\\c${color}}${name}` : `{\\an4\\pos(660,1700)\\c${color}}${name}`, 6);
}
for (let left = spec.countdown; left > 0; left--) {
  const start = countdownEnd - left;
  const hurry = left <= 5;
  say(start, start + 1, 'Count', `{\\an5\\pos(540,270)${hurry ? '\\c&H4A4AFF&' : ''}\\fscx112\\fscy112\\t(0,140,\\fscx100\\fscy100)}${left}`, 7);
}
say(countdownEnd, last.start, 'Count', '{\\an5\\pos(540,270)\\c&H4A4AFF&}0', 7);
say(last.start, total, 'Logo', '{\\an5\\pos(540,220)\\fad(150,0)}芽吹きの惑星', 6);
say(last.start, total, 'Sub', `{\\an5\\pos(540,345)\\fad(250,0)}${spec.tagline}`, 6);
const style = (name, font, size, outline, extra = '') => `Style: ${name},${font},${size},&H00FFFFFF,&H00FFFFFF,&H00121A2A,&H80000000,${extra || '-1'},0,0,0,100,100,0,0,1,${outline},0,5,40,40,40,1`;
writeFileSync(path.join(work, 'text.ass'), `﻿[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
${style('Title', 'Zen Maru Gothic Black', 58, 6)}
${style('Caption', 'Zen Maru Gothic Black', 82, 9)}
${style('Big', 'Zen Maru Gothic Black', 104, 11)}
${style('Name', 'Zen Maru Gothic Black', 68, 8)}
${style('Count', 'Zen Maru Gothic Black', 190, 12)}
${style('Logo', 'Shippori Mincho', 150, 8)}
${style('Sub', 'Zen Maru Gothic Black', 50, 6)}

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${events.join('\n')}
`);
for (const font of ['ZenMaruGothic-Black.ttf', 'ShipporiMincho-Bold.ttf']) copyFileSync(path.join(TEMPLATE, 'assets/fonts', font), path.join(work, 'fonts', font));

// 5. Picture and sound.
const inputs = [];
const addInput = (...parts) => { inputs.push(parts); return inputs.length - 1; };
const footage = path.resolve(ROOT, spec.footage);
const graph = [];
const backdrop = addInput('-ss', String(spec.backdropAt), '-i', footage);
graph.push(`[${backdrop}:v]trim=end_frame=1,scale=-2:480,crop=270:480,gblur=sigma=45,eq=brightness=-0.2:saturation=0.8,scale=1080:1920,setsar=1,format=yuv420p,loop=loop=-1:size=1,fps=${FPS},trim=duration=${total},setpts=PTS-STARTPTS[v0]`);
let current = 'v0';
const overlay = (label, x, y, line) => {
  const next = `v${graph.length}`;
  graph.push(`[${current}][${label}]overlay=x='${x}':y='${y}':enable='between(t,${line.start.toFixed(3)},${(line.end - 0.5 / FPS).toFixed(3)})':eof_action=pass[${next}]`);
  current = next;
};
for (const line of lines) {
  const length = line.end - line.start;
  if (line.shot) {
    const { at, zoom = 1, x = 0.5, y = 0.5 } = line.shot;
    const index = addInput('-ss', String(at), '-t', String(length + 0.2), '-i', footage);
    const height = Math.round(700 * zoom / 2) * 2;
    graph.push(`[${index}:v]fps=${FPS},scale=-2:${height},crop=1040:700:(iw-1040)*${x}:(ih-700)*${y},pad=1052:712:6:6:color=0xf2f5ef,setsar=1,setpts=PTS-STARTPTS+${line.start}/TB[s${line.id}]`);
    overlay(`s${line.id}`, '14', '345', line);
  }
  const clip = addInput('-c:v', 'libvpx-vp9', '-i', path.join(work, 'avatar', `${line.id}.webm`));
  const width = line.shot ? 590 : 1080;
  graph.push(`[${clip}:v]scale=${width}:-2,setpts=PTS-STARTPTS+${line.start}/TB[a${line.id}]`);
  overlay(`a${line.id}`, line.shot ? '40' : '0', `H-h+90*exp(-14*(t-${line.start.toFixed(3)}))`, line);
}
graph.push(`[${current}]ass=text.ass:fontsdir=fonts,format=yuv420p[video]`);

const voiceLabels = lines.map((line) => {
  const index = addInput('-i', line.wav);
  const keep = line.cut ? `atrim=end=${(line.end - line.start).toFixed(3)},afade=t=out:st=${Math.max(0, line.end - line.start - 0.04).toFixed(3)}:d=0.04,` : '';
  graph.push(`[${index}:a]${keep}adelay=${Math.round(line.start * 1000)}:all=1[n${line.id}]`);
  return `[n${line.id}]`;
});
graph.push(`${voiceLabels.join('')}amix=inputs=${voiceLabels.length}:normalize=0,apad=whole_dur=${total},asplit=2[voice][key]`);
const music = addInput('-ss', String(spec.bgm.at ?? 0), '-i', path.resolve(ROOT, spec.bgm.file));
graph.push(`[${music}:a]aresample=48000,volume=${spec.bgm.volume},atrim=duration=${total},afade=t=out:st=${(total - 0.9).toFixed(2)}:d=0.9[bed]`);
graph.push('[bed][key]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=260[ducked]');
const effects = (spec.effects ?? []).map((effect, number) => {
  const line = lines.find(item => item.id === effect.line);
  const at = line ? line.start + (effect.offset ?? 0) : countdownEnd - effect.left;
  const index = addInput('-i', path.resolve(ROOT, effect.file));
  graph.push(`[${index}:a]aresample=48000,volume=${effect.volume ?? 0.4},adelay=${Math.round(at * 1000)}:all=1[e${number}]`);
  return `[e${number}]`;
});
graph.push(`[voice][ducked]${effects.join('')}amix=inputs=${2 + effects.length}:normalize=0,atrim=duration=${total},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[audio]`);
writeFileSync(path.join(work, 'graph.txt'), graph.join(';\n'));
run(ffmpeg, ['-v', 'error', '-y', ...inputs.flat(), '-filter_complex_script', 'graph.txt', '-map', '[video]', '-map', '[audio]', '-t', String(total), '-r', String(FPS),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', outPath], { cwd: work });
console.log(`wrote ${outPath}`);
