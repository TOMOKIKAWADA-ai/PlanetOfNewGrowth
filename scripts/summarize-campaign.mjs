// Collect completed comparison batches. One JSON line per fight, excluding
// audio events and visual effects. Never count missing files as a defeat.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = (set,file) => JSON.parse(readFileSync('tmp/campaign-'+set+'/'+file+'.json','utf8'));
const list = (set,prefix,n) => Array.from({length:n},(_,i)=>read(set,prefix+'-'+i));
const rows = {
  base:list('base','logic-matrix',54), after:list('after','logic-matrix',54), final:list('final','logic-matrix',54),
  extras:list('base','logic-extras',33), trial:list('trial','logic-trial',39),
  refill:list('refill','logic-refill',42), focus:list('after','logic-custom',9),
  probe:list('base','logic-probe',3), finalProbe:list('final','logic-probe',3)
};
if (!process.argv.includes('--partial')) {
  rows.renderBase=list('base','render-matrix',54);
  rows.renderAfter=list('after','render-matrix',54);
  rows.renderDistance=list('trial','render-custom',9);
  rows.renderFocus=list('final','render-custom',9);
}
const average = values => values.length ? +(values.reduce((s,v)=>s+v,0)/values.length).toFixed(2) : null;
const sum = (a,get) => a.reduce((s,x)=>s+(get(x)??0),0);
const describe = a => ({
  n:a.length, wins:a.filter(x=>x.victory).length, hpLoss:a.filter(x=>x.diedAt!=null).length,
  seconds:average(a.map(x=>x.endedAt)),damage:average(a.map(x=>x.damageTaken)),
  kills:average(a.map(x=>x.kills)),range:average(a.map(x=>x.inRange)),
  fps:average(a.map(x=>x.renderFps).filter(x=>x!=null))
});
const paired = (a,b) => {
  const same = (x,y) => ['victory','endedAt','damageTaken','kills','maxEggs','maxEnemies'].every(k=>x[k]===y[k])
    && x.hatches.due===y.hatches.due && x.hatches.blocked===y.hatches.blocked;
  a.forEach((x,i)=>{
    for(const k of ['stage','hero','seed','initial']) assert.deepEqual(x[k],b[i][k]);
  });
  return {base:describe(a),after:describe(b),same:a.filter((x,i)=>same(x,b[i])).length};
};
const summary={logic:paired(rows.base,rows.after),finalLogic:paired(rows.base,rows.final)};
if(rows.renderBase) summary.render=paired(rows.renderBase,rows.renderAfter);
for (const [k,group] of Object.entries(rows)) {
  if(['after','base','renderBase','renderAfter'].includes(k)) {
    summary[k]=Array.from({length:6},(_,i)=>describe(group.filter(x=>x.stage===i+1)));
  }
}
for(const stage of [2,4]) for(const [mode,source] of [['keep', rows.base],['human',rows.extras]]) {
  const a=source.filter(x=>x.stage===stage && x.tag===mode);
  const samples=a.map(x=>x.samples.filter(t=>t.t>=10 && t.t<=90));
  const early=samples.flat();
  const sparse=t=>t.eggs<=1 && t.enemies<=2;
  summary[mode+stage]={...describe(a),eggs:average(early.map(t=>t.eggs)),enemies:average(early.map(t=>t.enemies)),
    points:early.length, sparse:early.filter(sparse).length,
    persistent:samples.filter(series=>series.some((t,i)=>i>=2 && series.slice(i-2,i+1).every(sparse))).length};
}
for (const start of [0,6,12,18,24]) {
  const a=rows.refill.slice(start,start+6);
  if(start>=18) a.push(...rows.refill.slice(start+12,start+18));
  const refills=a.flatMap(x=>x.refills).filter(x=>x.low<x.before);
  const recovered=refills.filter(x=>x.seconds!=null);
  const phase=name=>sum(a,x=>{
    const row=x.hatches.byPacing[name];
    return row ? row.due-row.blocked : 0;
  });
  summary[a[0].tag+a[0].stage]={...describe(a), drops:refills.length,recovered:recovered.length,
    secondsToRecover:average(recovered.map(x=>x.seconds)),surge:phase('surge'),lull:phase('lull'),calm:phase('calm')};
}
for(let i=15;i<39;i+=3) {
  const a=rows.trial.slice(i,i+3);
  summary['trial'+i]={...describe(a),...(i<27?{
    inside:average(a.map(x=>x.rootsuckers.insideSeconds)),mp:average(a.flatMap(x=>x.samples.map(t=>t.mp))),
    rootLife:average(a.flatMap(x=>x.rootsuckers.lifetimes)),roots:sum(a,x=>x.rootsuckers.lifetimes.length)
  }:{
    splits:sum(a,x=>x.splitshells.splits),halfLife:average(a.flatMap(x=>x.splitshells.halfLifetimes)),
    halfDamage:sum(a,x=>x.splitshells.damageHalf),wholeDamage:sum(a,x=>x.splitshells.damageWhole),bursts:sum(a,x=>x.bursts)
  })};
}
const distances=[['far',rows.base.slice(0,9)],['near',rows.trial.slice(0,9)]];
if(rows.renderBase) distances.push(['renderFar',rows.renderBase.slice(0,9)],['renderNear',rows.renderDistance]);
for(const [key,a] of distances) {
  summary[key]={...describe(a),distance:average(a.map(x=>x.bossDistance)),
    arrival:average(a.map(x=>x.arrival).filter(x=>x!=null)), reached:a.filter(x=>x.arrival!=null).length,
    opened:average(a.map(x=>x.lotus.openedAt).filter(x=>x!=null)),closed:a.filter(x=>x.lotus.openedAt==null).length};
}
for(const hero of ['tsukimi','akame','kiichigo']) {
  summary[hero]=[rows.base.filter(x=>x.hero===hero),rows.base.filter(x=>x.hero===hero && [2,4].includes(x.stage)),
    rows.extras.filter(x=>x.hero===hero && x.tag==='human')].map(describe);
}
console.log(JSON.stringify(summary));
if (!rows.renderBase) process.exit(0);
const out='docs/devlog/data/2026-12-24';
mkdirSync(out,{recursive:true});
const lines=[];
for(const [batch,group] of Object.entries(rows)) for(const row of group) {
  const fields='tag stage hero seed options query initial victory outcome endedAt diedAt motherSpawnedAt motherKilledAt damageTaken damageBySource maxEggs maxEnemies hatches renderFps kills inRange bursts bossDistance arrival'.split(' ');
  const data=Object.fromEntries(fields.map(k=>[k,row[k]]));
  data.lastHit=row.damageLog.at(-1);
  if(row.stage===6) data.lotus=row.lotus;
  if(!row.renderFps) {
    data.samples=row.samples.map(t=>[t.t,t.eggs,t.enemies,t.mp??null,t.hp,t.pacing]);
    data.refills=row.refills;
    if(row.stage===5) data.rootsuckers=row.rootsuckers;
    if(row.stage===3) data.splitshells=row.splitshells;
  }
  lines.push(JSON.stringify({batch,...data}));
}
writeFileSync(out+'/runs.jsonl',lines.join('\n')+'\n');
const ui={};
for(const name of ['base','final']) {
  ui[name]={screens:read(name,'ui'),measurements:Array.from({length:8},(_,i)=>read(name,'ui-'+(i+1))[0])};
}
writeFileSync(out+'/summary.json',JSON.stringify({summary,ui,story:read('after','story'),finalStory:read('final','story'),touch:read('touch','results')},null,2)+'\n');
const table=['章,兵士,seed,条件,勝敗,終了秒,ボス撃破秒,最後の被弾,被ダメージ,最大卵,最大敵,孵化試行,抑制,補充制限,FPS'];
for (const i of rows.renderBase.keys()) for (const k of ['renderBase','renderAfter']) {
  const x=rows[k][i];
  table.push([x.stage,x.hero,x.seed,k,x.victory?'勝':x.diedAt==null?'時間切れ':'HP切れ',x.endedAt,x.motherKilledAt,
    x.diedAt==null?'':x.damageLog.at(-1)?.source,x.damageTaken,x.maxEggs,x.maxEnemies,
    x.hatches.due,x.hatches.blocked,x.hatches.blockedByRefill,x.renderFps].join(','));
}
writeFileSync(out+'/battles.csv','\uFEFF'+table.join('\n')+'\n');
