import {chatStats,conversionFunnel} from './console.mjs';
import {visitorIdentity,recordVisitor} from './visitors.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {recordToolUser,toolUserStats,toolUse,toolOutcomeStats} from './tool-users.mjs';
function database(){const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('./unique-visitors.sql',import.meta.url),'utf8'));db.exec(readFileSync(new URL('./tool-users.sql',import.meta.url),'utf8'));db.exec(readFileSync(new URL('./tool-outcomes.sql',import.meta.url),'utf8'));return {DB:{prepare(sql){return {bind(...args){return {sql,args};}};},async batch(statements){return statements.map(({sql,args})=>({results:db.prepare(sql).all(...args).map(row=>({...row}))}));}},TOOL_USAGE_LIMITER:{async limit(){return {success:true};}}};}
const day=s=>new Date(s+'T12:00:00Z');
test('repeated actions and days count one lifetime user; selected periods remain distinct',async()=>{
 const env=database();await recordToolUser(env,'a',day('2026-12-07'),'contract_scanned');await recordToolUser(env,'a',day('2026-12-07'),'contract_scanned');await recordToolUser(env,'a',day('2026-12-08'),'contract_scanned');await recordToolUser(env,'b',day('2026-12-08'),'contract_scanned');
 assert.deepEqual(await toolUserStats(env,'2026-12-07'),{allTime:2,total:2,firstDay:'2026-12-07',daily:[{day:'2026-12-07',users:1},{day:'2026-12-08',users:2}]});
 await recordToolUser(env,'c',day('2027-06-01'),'contract_scanned');const result=await toolUserStats(env,'2027-03-01');assert.equal(result.allTime,3);assert.equal(result.total,1);assert.equal(result.daily.length,1);
});
test('usage endpoint rejects cross-origin and non-POST; excludes opt-outs and missing cookies',async()=>{
 const env=database(),url='https://huddle-hq.com/api/analytics/tool-use';
 assert.equal((await toolUse(new Request(url),env)).status,405);
 assert.equal((await toolUse(new Request(url,{method:'POST',headers:{origin:'https://other.example'}}),env)).status,403);
 for(const extra of [{},{dnt:'1'},{'sec-gpc':'1'},{authorization:'Basic abc'},{'user-agent':'testbot'}]){
  const headers={origin:'https://huddle-hq.com',...(Object.keys(extra).length?{cookie:'__Host-huddle-visitor=11111111-1111-4111-8111-111111111111'}:{}),...extra};assert.equal((await toolUse(new Request(url,{method:'POST',headers}),env)).status,204);
 }
 assert.equal((await toolUserStats(env,'2026-01-01')).allTime,0);
 const headers={'user-agent':'Mozilla/5.0','sec-fetch-site':'same-origin','sec-fetch-dest':'empty','x-huddle-event':'contract_scanned',origin:'https://huddle-hq.com',cookie:'__Host-huddle-visitor=11111111-1111-4111-8111-111111111111'};
 const post=(extra={})=>toolUse(new Request(url,{method:'POST',headers:{...headers,...extra}}),env);
 await post({'x-huddle-event':'contract_read'});
 await post();
 assert.deepEqual(await toolOutcomeStats(env,'2000-01-01'),[]);
 await recordVisitor(env,visitorIdentity(new Request(url,{headers})).hash);
 assert.equal((await post()).status,409);
 assert.equal((await post({'x-huddle-event':''})).status,400);
 await post({'x-huddle-event':'contract_read'});
 for(const extra of [{'sec-fetch-site':'cross-site'},{referer:'https://huddle-hq.com/demo'},{'user-agent':'HeadlessChrome'},{'sec-purpose':'prefetch'},{cookie:headers.cookie+'; __Host-huddle-analytics-excluded=1'},{dnt:'1'},{'sec-gpc':'1'},{authorization:'Basic xyz'}])await post(extra);
 assert.equal((await toolUserStats(env,'2000-01-01')).allTime,0);
 for(let i=0;i<2;i++)assert.equal((await toolUse(new Request(url,{method:'POST',headers}),env)).status,204);
 assert.equal((await toolUserStats(env,'2026-01-01')).allTime,1);
 env.TOOL_USAGE_LIMITER.limit=async()=>({success:false});assert.equal((await toolUse(new Request(url,{method:'POST',headers}),env)).status,429);
});

test('outcomes deduplicate across dates without double counting active users',async()=>{
 const env=database();
 await recordToolUser(env,'a',day('2026-12-07'),'source_read');
 await recordToolUser(env,'a',day('2026-12-07'),'source_read');
 await recordToolUser(env,'a',day('2026-12-08'),'source_read');
 await recordToolUser(env,'a',day('2026-12-08'),'questions_copied');
 assert.deepEqual(await toolOutcomeStats(env,'2026-12-07'),[{event:'questions_copied',users:1},{event:'source_read',users:1}]);
 assert.equal((await toolUserStats(env,'2026-12-07')).total,0);
 await recordToolUser(env,'b',day('2027-06-01'),'report_opened');
 assert.deepEqual(await toolOutcomeStats(env,'2026-01-01'),[{event:'report_opened',users:1}]);
});
test('unrecognized event names cannot enter analytics',async()=>{
 const env=database();const request=new Request('https://huddle-hq.com/api/analytics/tool-use',{method:'POST',headers:{origin:'https://huddle-hq.com','x-huddle-event':'customer confidential details',cookie:'__Host-huddle-visitor=11111111-1111-4111-8111-111111111111'}});
 assert.equal((await toolUse(request,env)).status,400);
 assert.equal((await toolUserStats(env,'2026-01-01')).allTime,0);
});
test('demo activity is separate from real tool users even after repeat visits',async()=>{
 const env=database();
 for(const event of ['demo_opened','demo_interacted'])await recordToolUser(env,'demo-browser',day('2026-12-09'),event);
 await recordToolUser(env,'demo-browser',day('2026-12-10'),'demo_opened');
 assert.equal((await toolUserStats(env,'2026-12-01')).allTime,0);
 assert.equal((await toolUserStats(env,'2026-12-01')).total,0);
 assert.deepEqual(await toolOutcomeStats(env,'2026-12-01'),[{event:'demo_interacted',users:1},{event:'demo_opened',users:1}]);
 await recordToolUser(env,'demo-browser',day('2026-12-10'),'source_pasted');
 assert.equal((await toolUserStats(env,'2026-12-01')).allTime,0);
});
test('contract users deduplicate independently of legacy and demo actions',async()=>{
 const env=database();await recordToolUser(env,'contract-reader',day('2026-12-09'),'contract_read');await recordToolUser(env,'contract-reader',day('2026-12-09'),'contract_scanned');await recordToolUser(env,'contract-reader',day('2026-12-09'),'contract_export');await recordToolUser(env,'legacy-reader',day('2026-12-09'),'comparison_opened');await recordToolUser(env,'demo-reader',day('2026-12-09'),'demo_interacted');assert.equal((await toolUserStats(env,'2026-12-09')).total,2);const outcomes=await toolOutcomeStats(env,'2026-12-09');assert.equal(outcomes.find(x=>x.event==='contract_read').users,1);assert.equal(outcomes.find(x=>x.event==='contract_export').users,1);
});

test('entry signals and failed extraction do not create real tool users',async()=>{
 const env=database();
 for(const action of ['entry_engaged','entry_click','entry_workspace','entry_upload','entry_failure','entry_paste','entry_context'])await recordToolUser(env,'new',day('2026-12-13'),action);
 assert.equal((await toolUserStats(env,'2026-12-13')).allTime,0);
 assert.equal((await toolOutcomeStats(env,'2026-12-13')).length,7);
});

test('conversion counts distinct visiting browsers with a real source and report in the window',async()=>{
 const env=database(), first=day('2026-12-13'), second=day('2026-12-14');
 for(const id of ['demo','failed','real','abandoned']) await recordVisitor(env,id,first);
 await recordVisitor(env,'demo',second);
 await recordToolUser(env,'demo',first,'demo_opened');
 for(const event of ['entry_active','entry_visible','entry_paste','entry_upload'])await recordToolUser(env,'real',first,event);
 await recordToolUser(env,'failed',first,'entry_visible');
 await recordToolUser(env,'failed',first,'entry_failure');
 await recordToolUser(env,'abandoned',first,'contract_read');
 for(const id of ['real','unmatched']) {
   await recordToolUser(env,id,first,'contract_read');
   await recordToolUser(env,id,first,'contract_scanned');
   await recordToolUser(env,id,second,'contract_scanned');
 }
 assert.deepEqual(await conversionFunnel(env,'2026-12-13'),{visitors:4,trackedVisitors:4,measurable:1,visible:0,active:0,started:0,sources:2,reports:1,returningVisitors:1});
 assert.deepEqual(await conversionFunnel(env,'2026-12-14'),{visitors:1,trackedVisitors:1,measurable:1,visible:0,active:0,started:0,sources:0,reports:0,returningVisitors:0});
});

test('historical user rows and incidental activity cannot enter the stricter totals',async()=>{
 const env=database(),date=day('2026-12-13');
 await env.DB.batch([
  env.DB.prepare('INSERT INTO homeowner_tool_users VALUES (?,?)').bind('old','2026-12-13'),
  env.DB.prepare('INSERT INTO homeowner_tool_users_daily VALUES (?,?)').bind('2026-12-13','old')
 ]);
 for(const action of ['contract_read','contract_checklist','contract_question','contract_export','tool_used','draft_saved','source_read','entry_failure','demo_interacted'])await recordToolUser(env,'partial',date,action);
 assert.deepEqual(await toolUserStats(env,'2026-12-01'),{allTime:0,total:0,firstDay:null,daily:[]});
 for(const action of ['contract_scanned','deposit_calculated','comparison_opened'])await recordToolUser(env,'real',date,action);
 assert.deepEqual(await toolUserStats(env,'2026-12-01'),{allTime:1,total:1,firstDay:'2026-12-13',daily:[{day:'2026-12-13',users:1}]});
});

test('visitors before launch stay in audience totals but out of scanner conversion',async()=>{
 const env=database();
 for(const [id,date] of [['before','2026-12-11'],['after','2026-12-14']]){
  await recordVisitor(env,id,day(date));
  await recordToolUser(env,id,day(date),'contract_scanned');
 }
 const f=await conversionFunnel(env,'2026-12-01');
 assert.equal(f.visitors,2);
 assert.equal(f.trackedVisitors,1);
 assert.equal(f.reports,1);
 assert.equal(f.sources,1);
});

test('a real scam check requires its own submission and deduplicates across scanners',async()=>{
 const env=database(), origin='https://huddle-hq.com';
 const headers={origin,'user-agent':'Mozilla/5.0','sec-fetch-site':'same-origin','sec-fetch-dest':'empty',cookie:'__Host-huddle-visitor=11111111-1111-4111-8111-111111111111'};
 const post=event=>toolUse(new Request(origin+'/api/analytics/tool-use',{method:'POST',headers:{...headers,'x-huddle-event':event}}),env);
 const hash=visitorIdentity(new Request(origin,{headers})).hash;
 await recordVisitor(env,hash);
 await post('demo_interacted');
 await post('contract_read');
 assert.equal((await post('scam_checked')).status,409);
 assert.equal((await toolUserStats(env,'2026-01-01')).total,0);
 for(const event of ['entry_upload','scam_submitted','scam_checked','scam_checked','contract_scanned'])assert.equal((await post(event)).status,204);
 const f=await conversionFunnel(env,'2026-01-01');
 assert.deepEqual([f.visible,f.active,f.started,f.sources,f.reports],[1,1,1,1,1]);
 assert.equal((await toolUserStats(env,'2026-01-01')).total,1);
});
test('chat counts submissions before replies and excludes failed attempts from completions',async()=>{
 const env=database(),date=day('2026-12-21'), since='2026-12-20';
 for(const id of ['a','b','c'])await recordVisitor(env,id,date);
 await recordToolUser(env,'a',date,'entry_visible');
 await recordToolUser(env,'a',date,'entry_paste');
 for(const id of ['a','b'])await recordToolUser(env,id,date,'chat_sent');
 await recordToolUser(env,'c',date,'demo_interacted');
 assert.equal((await toolUserStats(env,since)).total,0);
 await recordToolUser(env,'a',date,'chat_answered');
 await recordToolUser(env,'a',date,'chat_answered');
 const f=await conversionFunnel(env,since);
 assert.deepEqual([f.visible,f.active,f.started],[2,2,2]);
 assert.deepEqual(await chatStats(env,since),{visitors:3,sent:2,answered:1,daily:[{day:'2026-12-21',users:1}]});
 assert.equal((await toolUserStats(env,since)).total,1);
});

test('chat trend requires the same recorded visits and submissions as the period total',async()=>{
 const env=database(),date=day('2026-12-21');
 await recordVisitor(env,'a',date);
 await recordToolUser(env,'a',day('2026-12-20'),'chat_sent');
 await recordToolUser(env,'a',date,'chat_answered');
 await recordToolUser(env,'b',date,'chat_sent');
 await recordToolUser(env,'b',date,'chat_answered');
 assert.deepEqual(await chatStats(env,'2026-12-21'),{visitors:1,sent:0,answered:0,daily:[]});
 assert.deepEqual((await chatStats(env,'2026-12-20')).daily,[{day:'2026-12-21',users:1}]);
});
