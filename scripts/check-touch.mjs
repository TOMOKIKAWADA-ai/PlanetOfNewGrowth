// Uninstrumented Vite production build, fresh Edge context. No real profiles.
import { preview } from 'vite';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const dir = 'tmp/campaign-touch';
await mkdir(dir,{recursive:true});
const server=await preview({preview:{host:'127.0.0.1',port:4194,strictPort:true}});
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']});
const report={browser:browser.version(),errors:[],checks:[]};
try {
  const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  const page=await ctx.newPage();
  page.setDefaultTimeout(35000);
  page.on('pageerror',err=>report.errors.push(err.message));
  const tap=s=>page.locator(s).tap();
  const skip='[data-action=skip]';
  const shot=name=>page.screenshot({path:dir+'/'+name+'.png'});
  const cdp=await ctx.newCDPSession(page);
  await page.goto(server.resolvedUrls.local[0],{waitUntil:'domcontentloaded'});
  await tap('#titleStartButton');
  await tap(skip);
  await tap('[data-character=tsukimi]');
  await tap('#characterConfirm');
  await tap(skip);
  await page.locator('#touchStick').waitFor({state:'visible'});
  for (const [width,height] of [[390,844],[800,360],[844,390]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(300);
    const box=await page.locator('#touchStick').boundingBox();
    const x=Math.round(box.x+box.width/2), y=Math.round(box.y+box.height/2);
    const gesture=(type,dx)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dx==null?[]:[{x:x+dx,y}]});
    await gesture('touchStart',0);
    await gesture('touchMove',35);
    await page.waitForTimeout(200);
    const stick=await page.locator('.touch-stick-knob').evaluate(e=>e.style.transform);
    assert.ok(stick && !stick.startsWith('translate(0px'));
    await gesture('touchEnd');
    await tap('.touch-transform');
    await page.locator('.flight-markers').waitFor({state:'visible'});
    await shot('flight-'+width);
    await tap('.touch-transform');
    await page.locator('.flight-markers').waitFor({state:'hidden'});
    await tap('.touch-pause');
    await page.locator('#pause').waitFor({state:'visible'});
    await shot('pause-'+width);
    const resume=await page.locator('#pauseResumeButton').boundingBox();
    assert.ok(resume.y>=0 && resume.y+resume.height<=height,'resume button off screen');
    const clock=await page.locator('#clock').textContent();
    await page.waitForTimeout(1150);
    assert.equal(await page.locator('#clock').textContent(),clock);
    await tap('#pauseResumeButton');
    await page.waitForFunction(value=>document.querySelector('#clock').textContent!==value,clock);
    report.checks.push({width,height,stick,pausedAt:clock,resumed:true});
    console.log(width,'ok');
  }
  // A disposable fixture models a previous chapter victory, isolated from the normal campaign test.
  await page.evaluate(()=>localStorage.setItem('searchSurvive.campaign',JSON.stringify({
    chapter:2,characterId:'tsukimi',entries:{1:{rewardId:'waterLine'}}
  })));
  await page.reload({waitUntil:'domcontentloaded'});
  report.resume=await page.locator('#titleContinueButton').innerText();
  await tap('#titleContinueButton');
  await tap(skip);
  await page.locator('#touchStick').waitFor({state:'visible'});
  report.hp=await page.locator('#hpText').textContent();
  assert.match(report.hp,/160/);
  await shot('resume');
  await page.route('**/*.png',route=>{
    if (/\/(tsukimi|akame|kiichigo)-/.test(route.request().url()) && route.request().resourceType()==='image') {
      const match=report.rigFiles.some(file=>route.request().url().endsWith(file));
      if(match) return route.abort();
    }
    return route.continue();
  });
  report.rigFiles=await page.locator('link[rel=preload][as=image]').evaluateAll(nodes=>nodes.map(n=>n.href.split('/').at(-1)));
  await page.reload({waitUntil:'domcontentloaded'});
  await tap('#titleStartButton');
  await tap(skip);
  await tap('[data-character=tsukimi]');
  await tap('#characterConfirm');
  const portrait='.story-actor.is-speaking .story-actor-image';
  for (let i=0;i<12 && !await page.locator(portrait).count();i++) await tap('.story-advance');
  await page.waitForFunction(s=>{
    const img=document.querySelector(s);
    return img?.naturalWidth>0 && getComputedStyle(img).visibility==='visible';
  },portrait);
  await page.waitForTimeout(500);
  report.fallback=await page.locator('.story-actor-figure.has-avatar').count()===0;
  await shot('fallback');
  assert.ok(report.fallback);
  await tap(skip);
  await page.locator('#touchStick').waitFor({state:'visible'});
  await page.keyboard.press('q',{delay:150});
  await page.locator('.flight-markers').waitFor({state:'visible'});
  await page.keyboard.press('Escape',{delay:150});
  await page.locator('#pause').waitFor({state:'visible'});
  await page.keyboard.press('Escape',{delay:150});
  await page.locator('#pause').waitFor({state:'hidden'});
  report.keyboard=true;
  assert.deepEqual(report.errors,[]);
} catch(e) {
  const page=browser.contexts()[0]?.pages()[0];
  if(page) await page.screenshot({path:dir+'/issue.png'});
  throw e;
} finally {
  await writeFile(dir+'/results.json',JSON.stringify(report,null,2));
  await browser.close();
  await server.close();
}
