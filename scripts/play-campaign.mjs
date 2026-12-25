// Play the normal story with the bot's touch inputs. No level select, injected
// saves, battle skips, or forced outcomes. Only dialogue is skipped.
import { preview } from 'vite';
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { installBot, summarize, botOptions } from './bot-play.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const dir = 'tmp/campaign-' + (process.argv[2] || 'after');
const server = await preview({build:{outDir:dir+'/app'},preview:{host:'127.0.0.1',port:4190,strictPort:true}});
const browser = await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']});
const report={runs:[],errors:[]};
const record=()=>writeFile(dir+'/story.json',JSON.stringify(report,null,2));
try {
  const context=await browser.newContext({viewport:{width:1280,height:800}});
  const page=await context.newPage();
  page.setDefaultTimeout(90000);
  page.on('pageerror',error=>{report.errors.push(error.message);console.error(error.message)});
  await page.addInitScript(()=>{
    window.__botSeed=Number(sessionStorage.getItem('testSeed') || 1);
    window.Audio=class extends Audio {constructor(){super()} play(){return Promise.resolve()}};
  });
  const click=s=>page.locator(s).click();
  const reload=async(s,seed)=>{
    await page.evaluate(value=>sessionStorage.setItem('testSeed',value),seed);
    await Promise.all([page.waitForEvent('domcontentloaded'), click(s)]);
  };
  const skip='[data-action=skip]';
  await page.goto(server.resolvedUrls.local[0],{waitUntil:'domcontentloaded'});
  await click('#titleStartButton');
  await click(skip);
  await click('[data-character=akame]');
  await click('#characterConfirm');
  const preferred=['給水の列','研いだ種','水面を割る','芽吹く種','運ばれた水','発射弾数','攻撃力','攻撃速度','貫通','最大HP'];
  let attempt=0;
  const carried=[];
  for(let chapter=1;chapter<=6;) {
    if(!attempt) await click(skip);
    await page.waitForFunction(()=>window.__botTest?.game?.state==='playing');
    const start=await page.evaluate(()=>{
      const g=window.__botTest.game;
      return {chapter:g.stageId,hero:g.characterId,seed:window.__botSeed,carried:g.carried,
        models:[...g.modelTemplates.keys()],hp:g.player.hp,power:g.player.autoDamage};
    });
    console.log('starting',chapter,start.seed,start.carried.length);
    assert.equal(start.chapter,chapter);
    assert.equal(start.hero,'akame');
    assert.deepEqual(start.carried,carried);
    const body = ['motherEgg','pursuerBody','floodgateMotherBody','swarmMotherBody','thirstMotherBody','lotusCoreTripo'][chapter-1];
    assert.ok(start.models.includes(body),body);
    if(chapter===6) assert.ok(start.models.includes('lotusPetalTripo'));
    // On first entry to chapter two leave the stick alone to test a real defeat.
    const idle=chapter===2 && !attempt;
    await page.evaluate(installBot,{...botOptions,speed:6,seed:start.seed,inhale:'retreat',thirstDeny:chapter===5 && attempt%2===1});
    if(idle) await page.evaluate(()=>window.__botTest.input.setTouchMovement=()=>{});
    await page.waitForFunction(()=>!!window.__botTest.game.outcome,null,{timeout:300000,polling:200});
    const {victory,endedAt,damageTaken,outcome}=await page.evaluate('('+summarize.toString()+')(window.__botTest.game,window.__botStats)');
    const run={...start,idle,victory,endedAt,damageTaken,outcome};
    report.runs.push(run);
    console.log(chapter,victory,endedAt,damageTaken);
    await record();
    if(!victory){
      assert.ok(++attempt<10,'retry budget exceeded');
      await reload('#retryButton',attempt+1);
      continue;
    }
    await click(skip);
    await page.locator('#result').waitFor({state:'visible'});
    if(chapter===6) {
      await reload('#restartButton',1);
      await page.locator('#titleStartButton').waitFor({state:'visible'});
      report.continueAfterEnding=await page.locator('#titleContinueButton').isVisible();
      assert.equal(report.continueAfterEnding,false);
      break;
    }
    const groups=page.locator('.carry-over-group');
    run.picks=[];
    for(let i=0;i<await groups.count();i++){
      const buttons=groups.nth(i).locator('button');
      const labels=await buttons.locator('b').allTextContents();
      const choice=preferred.find(label=>labels.some(t=>t.startsWith(label)));
      const index=Math.max(0,labels.findIndex(t=>t.startsWith(choice)));
      run.picks.push(labels[index]);
      await buttons.nth(index).click();
    }
    assert.ok(run.picks.length>0);
    const choice=await page.evaluate(()=>window.__botTest.game.carryChoice);
    carried.push({chapter,...choice});
    await record();
    if(chapter===1){
      await reload('#restartButton',1);
      await page.locator('#titleContinueButton').waitFor({state:'visible'});
      await page.reload({waitUntil:'domcontentloaded'});
      report.resume=await page.locator('#titleContinueButton').innerText();
      await click('#titleContinueButton');
    }else await reload('#nextChapterButton',1);
    chapter++; attempt=0;
  }
  assert.deepEqual(report.errors,[]);
} finally {
  await record();
  await browser.close();
  await server.close();
}
