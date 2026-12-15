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
