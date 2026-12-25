// Run against a compare-campaign snapshot, e.g. node scripts/check-campaign-ui.mjs base
import { preview } from 'vite';
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const dir = 'tmp/campaign-' + process.argv[2];
const server = await preview({build:{outDir:dir+'/app'},preview:{host:'127.0.0.1',port:4188,strictPort:true}});
const browser = await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']});
const results = [];
try {
  for(const mobile of process.env.SAMPLE ? [true] : [true,false]) {
    const context = await browser.newContext({viewport:mobile ? {width:390,height:844}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile});
    const page = await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const cdp=await context.newCDPSession(page);
    if(mobile) await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
    await page.addInitScript(()=>{
      window.__botSeed=1;
      document.addEventListener('click',e=>{
        if (e.target.closest('#titleStartButton')) window.entered=performance.now();
      },true);
      performance.setResourceTimingBufferSize(1000);
      const observer=new MutationObserver(()=>{
        if(document.querySelector('.story-actor-figure.has-avatar')) window.firstRig??=performance.now();
        if(document.querySelectorAll('.story-actor-figure.has-avatar').length===3) {
          window.allRig??=performance.now();observer.disconnect();
        }
      });
      observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']});
    });
    // For a cold prologue enter as soon as the app registers its title handler.
    // A real tap may wait for the title animation, hiding any startup delay.
    if(process.env.IMMEDIATE) await page.addInitScript(()=>{
      document.addEventListener('DOMContentLoaded',()=>document.querySelector('#titleStartButton').click(),{once:true});
    });
    await page.goto(server.resolvedUrls.local[0]+'?debug',{waitUntil:'domcontentloaded',timeout:120000});
    const click = s => mobile ? page.locator(s).tap() : page.locator(s).click();
    if (!process.env.IMMEDIATE) await click('#titleStartButton');
    await page.waitForFunction(()=>window.allRig,null,{timeout:90000});
    const avatars=await page.evaluate(()=>[window.firstRig,window.allRig]);
    const prologue=await page.evaluate(()=>[window.firstRig,window.allRig].map(t=>Math.max(0,t-window.entered)));
    if(process.env.IMMEDIATE) {
      results.push({mobile,avatars,prologue,errors});
      await context.close();
      continue;
    }
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
    await click('[data-action=skip]');
    await click('[data-character=tsukimi]');
    await click('#characterConfirm');
    const t=await page.evaluate(()=>performance.now());
    await click('[data-action=skip]');
    await page.waitForFunction(()=>window.__botTest.game?.state==='playing',null,{timeout:120000});
    const loads=await page.evaluate(t=>{
      const req=performance.getEntriesByType('resource').filter(r=>r.startTime>=t);
      const glb=req.filter(r=>r.name.endsWith('.glb'));
      return {ms:performance.now()-t,bytes:req.reduce((s,r)=>s+r.transferSize,0),glbBytes:glb.reduce((s,r)=>s+r.transferSize,0),glb:glb.map(r=>r.name.split('/').at(-1))};
    },t);
    if(process.env.SAMPLE) {
      results.push({mobile,avatars,prologue,loads,errors});
      await context.close();
      continue;
    }
    const sizes=mobile?[[390,844],[800,360],[844,390]]:[[1280,800]];
    const checks=[];
    await page.evaluate(()=>{
      const g=window.__botTest.game;
      g.spawnMotherEgg();
      g.player.burstCooldownTimer=4;
      g.hud.showBossWarning(4);
      g.update(1/30);g.render();
    });
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});
      await page.evaluate(()=>{const g=window.__botTest.game;g.resize();g.render()});
      await page.waitForTimeout(300);
      await page.screenshot({path:dir+'/hud-'+width+'.png'});
      const bounds=await page.evaluate(()=>{
        const selectors=['.meter.hp','.meter.mp','.meter.burst','.meter.xp','.clock','#motherPanel','#centerMessage','.touch-stick','.touch-actions','.touch-pause'];
        const boxes=selectors.map(s=>[s,document.querySelector(s).getBoundingClientRect()]).filter(([,b])=>b.width);
        const problems=[];
        for(const [i,[s,a]] of boxes.entries()){
          if(a.left<0||a.right>innerWidth||a.top<0||a.bottom>innerHeight)problems.push(s+' outside');
          for(const [other,b] of boxes.slice(i+1))if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)problems.push(s+' + '+other);
        }
        return {problems,metersBottom:boxes[3][1].bottom};
      });
      checks.push({width,...bounds});
    }
    await page.evaluate(()=>{
      const g=window.__botTest.game;
      g.hud.centerMessage.classList.remove('show','boss-warning');
      for(const [i,k] of ['chaser','shooter','guardian','spawner','sniper','vine'].entries()){
        const enemy=g.spawnEnemy(k,g.player.position,null,{ignoreCap:true});
        enemy.position.set((i-2.5)*4,0,-6);
      }
      g.player.toggleForm();
      g.cameraRig.update(1);
      g.update(1/30);g.render();
    });
    await page.waitForTimeout(350);
    await page.screenshot({path:dir+'/bird-'+(mobile?'phone':'pc')+'.png'});
    if (await page.locator('.flight-markers').count()) {
      const states=await page.evaluate(()=>{
        const g=window.__botTest.game;
        const mark=document.querySelector('.flight-markers');
        const airborne=!mark.hidden;
        g.player.toggleForm();
        g.render();
        const landed=mark.hidden;
        g.eggs[0].position.set(-3,0,-2);
        g.eggs[1].position.set(3,0,-2);
        g.enemySpawnPauseTimer=1;
        g.spawnEnemyFromEgg(g.eggs[0]);
        g.cameraRig.update(1);
        g.render();
        return {airborne,landed,blocked:!mark.hidden && !!g.eggs[0].hatchBlocked && !g.eggs[1].hatchBlocked};
      });
      if(!states.airborne || !states.landed || !states.blocked) throw Error(JSON.stringify(states));
      await page.screenshot({path:dir+'/blocked-'+(mobile?'phone':'pc')+'.png'});
      await page.evaluate(()=>{
        const g=window.__botTest.game;
        for(let i=0;i<4;i++) {
          const bird=g.spawnEnemy('swarmbird',g.player.position,null,{ignoreCap:true});
          bird.position.set(-3+i*2,0,4);
          bird.swarm.mode='hunt';
        }
        g.player.toggleForm();
        g.cameraRig.update(1);
        g.render();
      });
      await page.screenshot({path:dir+'/flock-'+(mobile?'phone':'pc')+'.png'});
    }
    const result={mobile,avatars,prologue,loads,checks,errors};
    console.log(JSON.stringify(result));results.push(result);
    await context.close();
  }
  const suffix=process.env.SAMPLE ? '-'+Number(process.env.SAMPLE) : '';
  await writeFile(dir+'/ui'+suffix+'.json',JSON.stringify(results,null,2));
} finally {await browser.close();await server.close()}
