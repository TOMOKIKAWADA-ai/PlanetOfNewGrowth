// PLAYWRIGHT_MODULE=... node scripts/compare-campaign.mjs before [matrix|probe|extras|trial|refill|custom]
// Each batch uses a frozen production build with test-only instrumentation.
// Output stays under tmp. No connection to installed browser profiles.
import { build, preview } from 'vite';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { installBot, summarize, botOptions } from './bot-play.mjs';
import { botSource } from './bot-seed.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const [, , name, suite = 'matrix'] = process.argv;
if (!/^[a-z0-9-]+$/i.test(name ?? '')) throw new Error('Choose a batch name');
const dir = 'tmp/campaign-' + name;
const outDir = dir + '/app';
await mkdir(dir, { recursive: true });
if (!process.env.REUSE_SNAPSHOT) await build({
  logLevel: 'error', build: { outDir, emptyOutDir: false },
  plugins: [{ name: 'campaign-test', enforce: 'pre', transform(source, id) {
    if (id.endsWith('/src/main.js')) {
      if (suite === 'refill') source = source.replace('Math.min(Config.map.enemyMax, phaseCap)',
        "Math.min(Config.map.enemyMax, window.surgeTrial && this.pacingState?.phase === 'surge' ? Math.floor(phaseCap * 1.15) : phaseCap)");
      if (suite === 'trial') source = source.replace('onLand * 100000 + horizontalDistanceSq(point, this.player.position)',
        'onLand * 100000 - Math.abs(Math.sqrt(horizontalDistanceSq(point, this.player.position)) - 38)');
      return botSource(source);
    }
    // Experimental rules are confined to the trial build.
    if (suite === 'trial' && id.endsWith('/src/entities.js')) {
      return source.replace('Config.enemy.rootsucker.dryRegenScale : 1;',
        'Config.enemy.rootsucker.dryRegenScale : (window.rootTrial && this.game.enemies.some(e => e.root?.rooted && !e.dead) ? 0.85 : 1);')
        .replace('if (this.dead || this.burrowed) return;\n    if (!burstReward',
          "if (this.dead || this.burrowed) return; if(window.shellTrial && burstReward && this.type==='splitshell' && !this.splitHalf) amount *= 0.4;\n    if (!burstReward");
    }
  } }]
});
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: Number(process.env.CHECK_PORT || 4186), strictPort: true } });
const url = server.resolvedUrls.local[0] + '?debug';
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] });
const fast = process.env.LOGIC_ONLY === '1';
const silent = fast || process.env.NO_MEDIA === '1';
const heroes = ['tsukimi','akame','kiichigo'];
const jobs = [];
function add(tag, stages, characters, options = {}, query = '', seeds = [1,2,3]) {
  for (const stage of stages) for (const hero of characters) for (const seed of seeds) jobs.push({tag,stage,hero,seed,options,query});
}
if (suite === 'matrix') add('keep',[6,2,4,3,5,1],heroes);
else if (suite === 'probe') add('probe',[2],['tsukimi'],{},'',[1,1,2]);
else if (suite === 'extras') {
  add('human',[2,4],heroes,{style:'human'});
  add('unlimited',[2],['tsukimi'],{},'&refillLimit=0');
  add('root',[5],['tsukimi'],{rootHunt:true});
  add('shell',[3],['akame'],{shellBurst:true});
  add('inhale',[6],['tsukimi'],{inhale:'human'});
  add('petal',[6],['tsukimi'],{petalOrder:['crier','hand']});
} else if (suite === 'refill') {
  for (const [label,query] of [['control',''],['unlimited','&refillLimit=0'],['faster','&refillRate=2']]) {
    add(label,[2],['tsukimi'],{},query,[1,2,3,4,5,6]);
  }
  for (const seeds of [[1,2,3],[4,5,6]]) {
    for (const label of ['control','surgeTrial']) add(label,[3,5],['tsukimi'],{},'',seeds);
  }
} else if (suite === 'trial') {
  add('distance',[6],heroes);
  add('retreat',[6],['tsukimi'],{inhale:'retreat'});
  add('land',[6],['tsukimi'],{inhale:'human'});
  for(const rootHunt of [false,true]) for(const rule of ['control','rootTrial'])
    add(rule,[5],['tsukimi'],{style:'human',rootHunt});
  for(const shellBurst of [false,true]) for(const rule of ['control','shellTrial'])
    add(rule,[3],['akame'],{style:'human',shellBurst});
} else if (suite === 'custom') {
  for (const args of JSON.parse(process.env.CASES)) add(...args);
} else throw new Error('Unknown suite');
const summary = '(' + summarize.toString() + ')(window.__botTest.game, window.__botStats)';
async function run(job) {
  const {tag,stage,hero,seed,options,query} = job;
  const ctx = await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  try {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(({seed,silent,tag}) => {
      window.__botSeed = seed;
      window.rootTrial = tag === 'rootTrial';
      window.shellTrial = tag === 'shellTrial';
      window.surgeTrial = tag === 'surgeTrial';
      if (silent) {
        // Suppress media for isolated rendering and logic comparisons.
        window.Audio = class extends Audio {
          constructor(){super()}
          play(){return Promise.resolve()}
        };
      }
    },{seed,silent,tag});
    const launched=Date.now();
    await page.goto(url+query,{waitUntil:'domcontentloaded',timeout:60000});
    const click = selector => page.locator(selector).click({timeout:60000});
    await click('#titleStartButton');
    await click('[data-action="skip"]');
    if (stage > 1) {
      await page.keyboard.press('F2');
      await click('[data-stage-id="'+stage+'"]');
    }
    await click('[data-character="'+hero+'"]');
    await click('#characterConfirm');
    await click('[data-action="skip"]');
    await page.waitForFunction(()=>window.__botTest?.game?.state==='playing',null,{timeout:120000});
    console.log('start',tag,stage,hero,seed, Date.now()-launched);
    if (fast) await page.evaluate(()=>{
      const g=window.__botTest.game;
      g.render = () => g.camera.updateMatrixWorld();
    });
    await page.evaluate(installBot,{...botOptions,speed:6,seed,...options});
    if (fast) await page.evaluate(()=>{
      const g=window.__botTest.game;
      const frame=g.frame;
      g.frame=()=>{
        const raf=window.requestAnimationFrame;
        try {
          window.requestAnimationFrame=()=>0;
          for(let i=0;i<24 && !g.outcome;i++)frame.call(g);
        }finally{window.requestAnimationFrame=raf}
        if(!g.outcome) setTimeout(g.frame,0);
      };
    });
    await page.waitForFunction(()=>window.__botTest.game.outcome,null,{timeout:240000,polling:100});
    const result = await page.evaluate(summary);
    if (errors.length) throw Error(errors.join(', '));
    return { ...job, ...result, logicOnly:fast, renderFps:fast?null:result.renderFps };
  } finally {await ctx.close()}
}
let next=0;
const data = [];
async function worker() {
  while (next < jobs.length) {
    const index=next++, job=jobs[index];
    const file = dir+'/'+(fast?'logic-':silent?'render-':'')+suite+'-'+index+'.json';
    try {
      const prior = JSON.parse(await readFile(file,'utf8'));
      if (process.env.REUSE_SNAPSHOT && Object.keys(job).every(k=>JSON.stringify(job[k])===JSON.stringify(prior[k]))) {data[index]=prior;continue}
    } catch {}
    for(let i=0;i<2;i++){
      try {
        const row = data[index] = await run(job);
        await writeFile(file, JSON.stringify(row));
        console.log(index, job.tag,job.stage,job.hero,job.seed,row.victory,row.endedAt,row.damageTaken,row.realSeconds,row.renderFps);
        break;
      } catch(e){console.error(index,e.message); if(i) process.exitCode=1}
    }
  }
}
try {
  await Promise.all(Array.from({length:Number(process.env.WORKERS || 3)},worker));
  if (suite==='probe') console.log('same seed',JSON.stringify(data[0].initial)===JSON.stringify(data[1].initial),'different seed',JSON.stringify(data[0].initial)!==JSON.stringify(data[2].initial));
} finally {
  await browser.close();
  await server.close();
}
