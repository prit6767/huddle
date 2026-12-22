import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {visitorIdentity,recordVisitor,visitorStats,visitorCookie} from './visitors.mjs';
import worker from './index.mjs';
function database(){const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('./unique-visitors.sql',import.meta.url),'utf8'));db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));return {db,env:{DB:{prepare(sql){return {bind(...args){return {sql,args,async run(){return db.prepare(sql).run(...args);}};}}},async batch(statements){return statements.map(({sql,args})=>({results:db.prepare(sql).all(...args)}));}}}};}
test('visitor cookie is stable, secure, random and contains no identity information',()=>{
 const a=visitorIdentity(new Request('https://huddle-hq.com/'));const b=visitorIdentity(new Request('https://huddle-hq.com/',{headers:{cookie:a.cookie}}));
 assert.equal(a.hash,b.hash);assert.match(a.cookie,/HttpOnly; Secure; SameSite=Lax/);assert.notEqual(a.hash,visitorIdentity(new Request('https://huddle-hq.com/')).hash);
 const invalid=visitorIdentity(new Request('https://huddle-hq.com/',{headers:{cookie:visitorCookie+'=bad'}}));assert.match(invalid.hash,/^[a-f0-9]{64}$/);
});
test('uniques deduplicate across pages and days, respect periods and expire old records',async()=>{
 const {env,db}=database();try{
  await recordVisitor(env,'browser-a',new Date('2026-12-05T12:00:00Z'));
  await recordVisitor(env,'browser-a',new Date('2026-12-05T13:00:00Z'));
  await recordVisitor(env,'browser-a',new Date('2026-12-06T12:00:00Z'));
  await recordVisitor(env,'browser-b',new Date('2026-12-06T12:00:00Z'));
  const stats=await visitorStats(env,'2026-12-05');assert.equal(stats.total,2);assert.deepEqual(stats.daily.map(r=>r.visitors),[1,2]);
  assert.equal((await visitorStats(env,'2026-12-06')).total,2);
  await recordVisitor(env,'browser-c',new Date('2027-04-01T12:00:00Z'));
  assert.equal((await visitorStats(env,'2026-01-01')).total,1);
 }finally{db.close();}
});
test('privacy opt-outs and bots receive no visitor cookie or writes',async()=>{
 for(const extra of [{dnt:'1'},{'sec-gpc':'1'},{'user-agent':'Googlebot'},{authorization:'Basic test'}]){
  const response=await worker.fetch(new Request('https://huddle-hq.com/',{headers:{'sec-fetch-dest':'document','user-agent':'Mozilla/5.0',...extra}}),{ASSETS:{fetch:async()=>new Response('home')}},{waitUntil(){throw Error('must not track');}});
  assert.equal(response.headers.get('set-cookie'),null);
 }
});

test('repeat document requests add page views but not duplicate users',async()=>{
 const {env,db}=database();const pending=[];env.ASSETS={fetch:async()=>new Response('home')};const ctx={waitUntil(p){pending.push(p);}};
 try{const first=await worker.fetch(new Request('https://huddle-hq.com/',{headers:{'sec-fetch-dest':'document','user-agent':'Mozilla/5.0'}}),env,ctx);
 assert.equal(first.headers.get('cache-control'),'private, no-store');
 const cookie=first.headers.get('set-cookie').split(';')[0];
 await worker.fetch(new Request('https://huddle-hq.com/examples',{headers:{'sec-fetch-dest':'document','user-agent':'Mozilla/5.0',cookie}}),env,ctx);
 await Promise.all(pending);
 assert.equal((await visitorStats(env,'2026-01-01')).total,1);
 assert.equal(db.prepare('SELECT SUM(views) AS views FROM homeowner_daily').get().views,2);
 }finally{db.close();}
});

test('a page cookie carries visibility, input and one completed scam check through the Worker',async()=>{
 const {env,db}=database();
 try{
  for(const file of ['tool-users','tool-outcomes'])db.exec(readFileSync(new URL('./'+file+'.sql',import.meta.url),'utf8'));
  env.ASSETS={fetch:async()=>new Response('home')};
  env.TOOL_USAGE_LIMITER={limit:async()=>({success:true})};
  const origin='https://huddle-hq.com',pending=[],ctx={waitUntil(p){pending.push(p)}};
  const page=await worker.fetch(new Request(origin,{headers:{'user-agent':'Mozilla/5.0','sec-fetch-dest':'document'}}),env,ctx);
  const cookie=page.headers.get('set-cookie').split(';')[0];
  await Promise.all(pending);
  for(const event of ['entry_visible','entry_visible','entry_paste','scam_submitted','scam_checked']){
   const response=await worker.fetch(new Request(origin+'/api/analytics/tool-use',{method:'POST',headers:{origin,cookie,'user-agent':'Mozilla/5.0','sec-fetch-site':'same-origin','sec-fetch-dest':'empty','x-huddle-event':event}}),env,ctx);
   assert.equal(response.status,204);
  }
  const {conversionFunnel}=await import('./console.mjs');
  const f=await conversionFunnel(env,'2026-01-01');
  assert.deepEqual([f.visitors,f.visible,f.active,f.started,f.reports],[1,1,1,1,1]);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM homeowner_tool_outcomes_daily').get().n,4);
 }finally{db.close()}
});

test('isolated checker funnel separates unconfirmed loads, demo-only visits and qualified results',async()=>{
 const {env,db}=database();
 try{
  for(const file of ['tool-users','tool-outcomes'])db.exec(readFileSync(new URL('./'+file+'.sql',import.meta.url),'utf8'));
  env.ASSETS={fetch:async()=>new Response('checker')};
  env.TOOL_USAGE_LIMITER={limit:async()=>({success:true})};
  const origin='https://huddle-hq.com',pending=[],ctx={waitUntil(p){pending.push(p)}};
  async function visit(){
   const page=await worker.fetch(new Request(origin+'/scam-checker',{headers:{'user-agent':'Mozilla/5.0','sec-fetch-dest':'document'}}),env,ctx);
   const cookie=page.headers.get('set-cookie').split(';')[0];
   await Promise.all(pending);
   return async (event,status=204)=>{
    const response=await worker.fetch(new Request(origin+'/api/analytics/tool-use',{method:'POST',headers:{origin,cookie,'user-agent':'Mozilla/5.0','sec-fetch-site':'same-origin','sec-fetch-dest':'empty','x-huddle-event':event}}),env,ctx);
    assert.equal(response.status,status,event);
   };
  }
  const {conversionFunnel}=await import('./console.mjs');
  const {toolUserStats,toolOutcomeStats}=await import('./tool-users.mjs');
  const since='2026-01-01';
  await visit();
  const demo=await visit();
  await demo('checker_visible');await demo('checker_demo');await demo('checker_result',409);
  assert.equal((await toolUserStats(env,since)).total,0);
  const post=await visit();
  await post('checker_input',409);
  for(const e of ['entry_visible','checker_visible','checker_demo','checker_return','entry_paste','checker_input'])await post(e);
  await post('checker_submit',409);await post('scam_checked',409);
  await post('scam_submitted');await post('checker_submit');await post('checker_result',409);
  const submitted=await conversionFunnel(env,since);
  assert.deepEqual([submitted.visitors,submitted.visible,submitted.started,submitted.sources,submitted.reports],[3,2,1,1,0]);
  for(const e of ['scam_checked','checker_result','checker_result'])await post(e);
  assert.equal((await toolUserStats(env,since)).total,1);
  assert.equal((await conversionFunnel(env,since)).reports,1);
  const counts=Object.fromEntries((await toolOutcomeStats(env,since)).map(r=>[r.event,r.users]));
  assert.deepEqual([counts.checker_visible,counts.checker_demo,counts.checker_return,counts.checker_input,counts.checker_submit,counts.checker_result],[2,2,1,1,1,1]);
 }finally{db.close()}
});

test('isolated chat flow requires submission, excludes owner and deduplicates replies', async()=>{
 const {env,db}=database();
 try{
  for(const table of ['tool-users','tool-outcomes'])db.exec(readFileSync(new URL('./'+table+'.sql',import.meta.url),'utf8'));
  env.ASSETS={fetch:async()=>new Response('chat')};
  env.TOOL_USAGE_LIMITER={limit:async()=>({success:true})};
  const origin='https://huddle-hq.com',pending=[],ctx={waitUntil(p){pending.push(p)}};
  const page=await worker.fetch(new Request(origin,{headers:{'user-agent':'Mozilla/5.0','sec-fetch-dest':'document'}}),env,ctx);
  const cookie=page.headers.get('set-cookie').split(';')[0];
  await Promise.all(pending);
  const post=async(event,owner=false)=>worker.fetch(new Request(origin+'/api/analytics/tool-use',{method:'POST',headers:{
    origin,cookie:cookie+(owner?'; __Host-huddle-analytics-excluded=1':''),'user-agent':'Mozilla/5.0','sec-fetch-site':'same-origin','sec-fetch-dest':'empty','x-huddle-event':event
  }}),env,ctx);
  const {chatStats}=await import('./console.mjs');
  const read=()=>chatStats(env,'2026-01-01');
  await post('chat_sent',true);
  assert.equal((await read()).sent,0);
  assert.equal((await post('chat_answered')).status,409);
  for(const e of ['entry_visible','entry_paste','chat_sent'])assert.equal((await post(e)).status,204);
  assert.equal((await read()).answered,0);
  await post('chat_answered');await post('chat_answered');
  assert.equal((await read()).answered,1);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM homeowner_tool_outcomes_daily').get().n,4);
 }finally{db.close()}
});
