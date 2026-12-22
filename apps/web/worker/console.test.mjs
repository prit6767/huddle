import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from './index.mjs';
import {authorized,sourceChannel,shouldCount} from './console.mjs';
const creds={HUDDLE_ADMIN_USER:'test-owner',HUDDLE_ADMIN_PASS:'test-password-only'};
const authorization='Basic '+btoa('test-owner:test-password-only');
test('admin authentication rejects missing, malformed and wrong credentials',()=>{
  for(const value of ['', 'Bearer anything','Basic !!!!','Basic '+btoa('test-owner:wrong')]) assert.equal(authorized(new Request('https://huddle-hq.com/admin',{headers:{authorization:value}}),creds),false);
  assert.equal(authorized(new Request('https://huddle-hq.com/admin',{headers:{authorization}}),creds),true);
  assert.equal(authorized(new Request('https://huddle-hq.com/admin',{headers:{authorization}}),{}),false);
});
test('all admin HTML, data and API variants require authentication before access',async()=>{
  for(const path of ['/admin','/admin.html','/admin/','/admin.txt','/admin/__next._tree.txt','/api/console/stats']){
    const r=await worker.fetch(new Request('https://huddle-hq.com'+path),{...creds,ADMIN_LOGIN_LIMITER:{limit:async()=>({success:true})},ASSETS:{fetch:()=>{throw Error('must not reach assets');}}},{});
    assert.equal(r.status,401);assert.equal(r.headers.get('cache-control'),'private, no-store');
  }
});
test('authorized admin receives private content and write requests are denied',async()=>{
  const env={...creds,ASSETS:{fetch:async()=>new Response('dashboard')}};
  const response=await worker.fetch(new Request('https://huddle-hq.com/admin',{headers:{authorization}}),env,{});
  assert.equal(response.status,200);assert.equal(response.headers.get('x-robots-tag'),'noindex, nofollow');
  const post=await worker.fetch(new Request('https://huddle-hq.com/admin',{method:'POST',headers:{authorization}}),env,{});assert.equal(post.status,405);
});
test('acquisition classification uses domain boundaries and does not retain URL data',()=>{
 assert.equal(sourceChannel('https://chatgpt.com/c/private','https://huddle-hq.com'),'AI referral');
 assert.equal(sourceChannel('https://chatgpt.com.evil.test/','https://huddle-hq.com'),'Other referral');
 assert.equal(sourceChannel('https://www.google.com/search?q=private','https://huddle-hq.com'),'Search referral');
 assert.equal(sourceChannel('','https://huddle-hq.com'),'Direct / unknown');
});
test('analytics excludes admin, prefetch, bots, and privacy opt-outs',()=>{
 const headers={'sec-fetch-dest':'document','user-agent':'Mozilla/5.0'};
 assert.equal(shouldCount(new Request('https://huddle-hq.com/',{headers}),new Response()),true);
 for(const extra of [{'dnt':'1'},{'sec-gpc':'1'},{'sec-fetch-dest':'empty'},{'user-agent':'Googlebot'},{authorization}])assert.equal(shouldCount(new Request('https://huddle-hq.com/',{headers:{...headers,...extra}}),new Response()),false);
 assert.equal(shouldCount(new Request('https://huddle-hq.com/admin',{headers}),new Response()),false);
});
test('admin limiter outages fail closed with private recoverable responses',async()=>{
 for(const limiter of [undefined,{limit:async()=>{throw Error('offline');}}]){
  const r=await worker.fetch(new Request('https://huddle-hq.com/admin'),{...creds,ADMIN_LOGIN_LIMITER:limiter,ASSETS:{fetch:()=>{throw Error('must not reach assets');}}},{});
  assert.equal(r.status,503);assert.equal(r.headers.get('cache-control'),'private, no-store');
 }
});
test('search classification rejects lookalike domains and supports country domains',()=>{
 for(const host of ['google.evil.com','google.com.evil.test'])assert.equal(sourceChannel('https://'+host,'https://huddle-hq.com'),'Other referral');
 for(const host of ['www.google.co.uk','google.com.au','google.de'])assert.equal(sourceChannel('https://'+host,'https://huddle-hq.com'),'Search referral');
});
test('only production browser navigations qualify for traffic',()=>{
 const valid={'user-agent':'Mozilla/5.0','sec-fetch-dest':'document'};
 for(const h of [{'sec-purpose':'prefetch;prerender'},{purpose:'prefetch'},{'user-agent':''},{'user-agent':'curl/8'},{'user-agent':'Mozilla/5.0 Chrome-Lighthouse'},{'sec-fetch-mode':'cors'}])
  assert.equal(shouldCount(new Request('https://huddle-hq.com/',{headers:{...valid,...h}}),new Response()),false);
 assert.equal(shouldCount(new Request('https://preview.example/',{headers:valid}),new Response()),false);
 const r=new Request('https://huddle-hq.com/',{headers:valid});
 r.cf={botManagement:{verifiedBot:true}};
 assert.equal(shouldCount(r,new Response()),false);
});

test('engagement separates eligible visitor IDs from confirmed visible pages',async()=>{
 const {DatabaseSync}=await import('node:sqlite');
 const {conversionFunnel}=await import('./console.mjs');
 const db=new DatabaseSync(':memory:');
 db.exec(`CREATE TABLE homeowner_visitors_daily(day TEXT,visitor_hash TEXT);
 CREATE TABLE homeowner_tool_outcomes_daily(day TEXT, visitor_hash TEXT,event TEXT);
 INSERT INTO homeowner_visitors_daily VALUES ('2026-12-12','old'),('2026-12-14','a'),('2026-12-15','a'),('2026-12-14','b'),('2026-12-14','c');
 INSERT INTO homeowner_tool_outcomes_daily VALUES ('2026-12-14','a','entry_active'),('2026-12-15','a','entry_upload'),('2026-12-14','b','entry_visible');`);
 const f=await conversionFunnel({DB:{prepare:sql=>({bind:day=>({results:db.prepare(sql).all({'?1':day})})}),batch:x=>x}},'2026-12-01');
 assert.deepEqual([f.visitors,f.measurable,f.visible,f.active,f.started],[4,3,2,1,1]);
 db.close();
});
