// Lays the game's own sound under a highlight reel (backlog B6-5). Playwright's recordings have no sound, so
// scripts/bot-play.mjs --record logs every sound the game starts (file, volume, rate, time) into the events JSON,
// and this module mixes the original files again at those times. Used by cut-highlights.mjs and montage.mjs.
//
// - Effects and voices: only sounds that start inside a scene are used, and they ring out over the cut.
//   A voice still ringing from an earlier scene stops when the next line starts.
// - Music: each scene uses the track that was loudest in it, but it runs on without jumping at the cuts;
//   when the track changes (land -> boss) it crosses over in 0.6 s.
// - Sync: the recorder shows a full-screen magenta flash at logged times; finding it in the video gives the offset
//   between the page clock and the video clock (findVideoOffset).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 48000;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function findBundledFfmpeg() {
  const tools = 'D:/AI/Irodori-TTS-v4_1/tools';
  if (!existsSync(tools)) return 'ffmpeg';
  const dir = readdirSync(tools).find(name => name.startsWith('ffmpeg-'));
  return dir ? `${tools}/${dir}/bin/ffmpeg.exe` : 'ffmpeg';
}

export function readEvents(video) {
  const file = video.replace(/\.webm$/, '.events.json');
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}

const isVoice = src => src.includes('/audio/voice/');

// Turns the raw log into sounds: { src, start, end, rate, volume, at, loop, volumes }. end is null when it played out.
export function soundsFromLog(log = []) {
  const live = new Map();
  const sounds = [];
  for (const entry of log) {
    if (entry.ev === 'play') {
      const sound = {
        src: entry.src, start: entry.t, end: null, rate: entry.rate, volume: entry.volume, at: entry.at,
        loop: entry.loop, volumes: [[entry.t, entry.volume]]
      };
      // Played again without a pause: the first try had ended, or the browser had blocked it.
      const before = live.get(entry.id);
      if (before?.loop) before.end = entry.t;
      live.set(entry.id, sound);
      sounds.push(sound);
    } else if (entry.ev === 'pause') {
      if (live.has(entry.id)) live.get(entry.id).end = entry.t;
      live.delete(entry.id);
    } else if (entry.ev === 'volume') {
      live.get(entry.id)?.volumes.push([entry.t, entry.volume]);
    }
  }
  return sounds;
}

// Average volume of a looping track over [from, to] (its volume changes in steps during a fade).
function averageVolume(track, from, to) {
  const a = Math.max(from, track.start);
  const b = Math.min(to, track.end ?? Infinity);
  let sum = 0;
  for (let i = 0; i < track.volumes.length; i++) {
    const [t, volume] = track.volumes[i];
    const next = track.volumes[i + 1]?.[0] ?? Infinity;
    sum += volume * Math.max(0, Math.min(b, next) - Math.max(a, t));
  }
  return sum / Math.max(0.001, to - from);
}

// Scenes are { sounds, start, end } on the page clock. Returns what to play where in the reel:
// effects [{ src, at, rate, volume, stopAt }] and music [{ src, from, to, volume }], in reel seconds.
export function planReel(scenes) {
  const effects = [];
  const music = [];
  let reel = 0;
  for (const scene of scenes) {
    const length = scene.end - scene.start;
    for (const sound of scene.sounds) {
      if (sound.loop || sound.start < scene.start || sound.start >= scene.end || !sound.volume) continue;
      const at = reel + sound.start - scene.start;
      if (isVoice(sound.src)) {
        for (const earlier of effects) {
          if (isVoice(earlier.src) && earlier.at < reel) earlier.stopAt = Math.min(earlier.stopAt, at);
        }
      }
      effects.push({
        src: sound.src, at, rate: sound.rate || 1, volume: sound.volume,
        stopAt: sound.end === null ? Infinity : at + sound.end - sound.start
      });
    }
    const loudest = scene.sounds.filter(sound => sound.loop)
      .map(sound => ({ src: sound.src, volume: averageVolume(sound, scene.start, scene.end), peak: Math.max(...sound.volumes.map(v => v[1])) }))
      .sort((a, b) => b.volume - a.volume)[0];
    if (loudest?.volume > 0) {
      const last = music.at(-1);
      if (last?.src === loudest.src && last.to === reel) last.to = reel + length;
      else music.push({ src: loudest.src, from: reel, to: reel + length, volume: loudest.peak });
    }
    reel += length;
  }
  return { effects, music, seconds: reel };
}

function run(ffmpeg, args, options = {}) {
  const result = spawnSync(ffmpeg, args, { maxBuffer: 1 << 30, ...options });
  if (result.status !== 0) throw new Error(`ffmpeg failed: ${result.stderr}`);
  return result;
}

// Seconds to add to the page clock (performance.now) to get the time in the video. 0 when no flash is found.
export function findVideoOffset(ffmpeg, video, flashes = []) {
  if (!flashes.length) return { offset: 0, found: [] };
  const fps = 50;
  const { stdout } = run(ffmpeg, ['-loglevel', 'error', '-i', video, '-vf', `fps=${fps},scale=1:1:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  const starts = [];
  let on = false;
  for (let i = 0; i + 2 < stdout.length; i += 3) {
    const magenta = stdout[i] > 190 && stdout[i + 1] < 80 && stdout[i + 2] > 190;
    if (magenta && !on) starts.push(i / 3 / fps);
    on = magenta;
  }
  // Each flash is matched with the nearest one seen in the video.
  const found = flashes.map(t => {
    const near = [...starts].sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0];
    return near === undefined ? null : near - t;
  }).filter(value => value !== null && Math.abs(value) < 5);
  // The last flash is the reliable one: at the start the game is still loading and the flash is logged late
  // (2026-12-22: start -0.77 s, end -0.62 s, the on-screen clock -0.60 s).
  return { offset: found.at(-1) ?? 0, found };
}

function decode(ffmpeg, src, cache) {
  if (!cache.has(src)) {
    const file = path.join(ROOT, decodeURIComponent(new URL(src, 'http://localhost').pathname));
    const { stdout } = run(ffmpeg, ['-loglevel', 'error', '-i', file, '-f', 'f32le', '-ac', '2', '-ar', String(RATE), '-']);
    cache.set(src, new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.byteLength)));
  }
  return cache.get(src);
}

// Mixes the plan to a WAV at the usual loudness for social video (-14 LUFS, limited at about -1.5 to -1 dB).
export function renderReelAudio({ ffmpeg = findBundledFfmpeg(), scenes, out, lufs = -14 }) {
  const plan = planReel(scenes);
  const frames = Math.round(plan.seconds * RATE);
  const mix = new Float32Array(frames * 2);
  const cache = new Map();
  const add = (data, frame, gain, position) => {
    // Linear interpolation: playbackRate shifts the pitch, as in the game (preservesPitch = false).
    const i = Math.floor(position);
    const f = position - i;
    for (let c = 0; c < 2; c++) mix[frame * 2 + c] += gain * ((data[i * 2 + c] ?? 0) * (1 - f) + (data[i * 2 + 2 + c] ?? 0) * f);
  };
  for (const effect of plan.effects) {
    const data = decode(ffmpeg, effect.src, cache);
    const first = Math.round(effect.at * RATE);
    const length = data.length / 2 / effect.rate;
    const stop = (effect.stopAt - effect.at) * RATE;
    for (let n = 0; n < length && first + n < frames && n < stop; n++) {
      add(data, first + n, effect.volume * Math.min(1, (stop - n) / (0.06 * RATE)), n * effect.rate);
    }
  }
  const cross = 0.6;
  for (const [index, part] of plan.music.entries()) {
    const data = decode(ffmpeg, part.src, cache);
    const total = data.length / 2;
    const isLast = index === plan.music.length - 1;
    const first = Math.round(part.from * RATE);
    const last = Math.min(frames, Math.round((part.to + (isLast ? 0 : cross)) * RATE));
    for (let frame = first; frame < last; frame++) {
      const t = frame / RATE;
      const fadeIn = Math.min(1, (t - part.from) / (index ? cross : 0.15));
      const fadeOut = isLast ? 1 : Math.min(1, (part.to + cross - t) / cross);
      add(data, frame, part.volume * Math.min(fadeIn, fadeOut), (frame - first) % (total - 1));
    }
  }
  for (let frame = Math.max(0, frames - 0.7 * RATE); frame < frames; frame++) {
    const gain = (frames - frame) / (0.7 * RATE);
    mix[frame * 2] *= gain;
    mix[frame * 2 + 1] *= gain;
  }
  const input = ['-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', '-'];
  const raw = Buffer.from(mix.buffer);
  const measured = run(ffmpeg, ['-hide_banner', '-nostats', ...input, '-af', 'ebur128', '-f', 'null', '-'], { input: raw }).stderr.toString();
  const before = Number(measured.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)?.[1] ?? lufs);
  run(ffmpeg, ['-y', '-loglevel', 'error', ...input, '-af', `volume=${(lufs - before).toFixed(2)}dB,alimiter=limit=0.79:level=false,aresample=${RATE}`, '-c:a', 'pcm_s16le', out], { input: raw });
  return { ...plan, before };
}

