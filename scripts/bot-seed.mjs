import { createPetalWatch, pickBossBody } from './bot-petals.mjs';

// Test page only. Re-seed at synchronous boundaries so loading assets and
// rendering (Three.js UUIDs etc.) cannot advance the simulation's random stream.
export function prepareBotGame(Game, seed) {
  const randomStream = (offset) => {
    let state = ((seed >>> 0) || 1) + offset;
    return () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  };
  const original = Game.prototype.spawnInitialEggs;
  Game.prototype.spawnInitialEggs = function () {
    Math.random = randomStream(0);
    original.call(this);
  };
  // Wait for the bot before the very first update, including on slow machines.
  Game.prototype.frame = function () {
    if (!window.__botStats) requestAnimationFrame(() => this.frame());
  };
}

// Wait for the scenery before placing eggs. Grass building positions otherwise
// depend on the order in which the seven files finish loading.
export function botSource(source, seed) {
  const inject = (needle, replacement) => {
    if (!source.includes(needle)) throw new Error('Missing bot hook: ' + needle);
    source = source.replace(needle, replacement);
  };
  inject('this.loadWaterStageProps();', 'this.botScenery = this.loadWaterStageProps();');
  inject('this.loadBackgroundObjects();', 'this.botScenery = this.loadBackgroundObjects();');
  inject('this.spawnInitialEggs();', 'await this.botScenery; this.spawnInitialEggs();');
  inject('const placementIndex = this.backgroundObjects.length;', `
    const placementIndex = assetIndex * 31 + copyIndex;
    let randomState = (window.__botSeed + placementIndex * 10007) >>> 0;
    const randRange = (lo, hi) => lo + (hi-lo) * ((randomState = (Math.imul(randomState,1664525)+1013904223)>>>0) / 4294967296);`);
  return source + `\nwindow.__botSeed = ${seed === undefined ? 'window.__botSeed' : Number(seed)};
    (${prepareBotGame.toString()})(Game, window.__botSeed);
    window.__botTools = { createPetalWatch: (${createPetalWatch.toString()}), pickBossBody: (${pickBossBody.toString()}) };
    window.__botTest = { get game() { return activeGame; }, input: appInput, Config };`;
}
