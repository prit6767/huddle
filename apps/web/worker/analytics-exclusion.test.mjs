import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from './index.mjs';
import {analyticsExcluded,exclusionCookie,excludeAdminBrowser} from './analytics-exclusion.mjs';
import {visitorCookie,visitorIdentity} from './visitors.mjs';
const origin='https://huddle-hq.com';
const cookie=`${visitorCookie}=11111111-1111-4111-8111-111111111111`;
test('admin exclusion is persistent, clears only this browser records, and removes tracking cookie',async()=>{
 const db=new DatabaseSync(':memory:');
 for(const file of ['ip-visitors.sql','unique-visitors.sql','tool-users.sql','tool-outcomes.sql'])db.exec(readFileSync(new URL('./'+file,import.meta.url),'utf8'));
 const request=new Request(origin+'/admin',{headers:{cookie}}),hash=visitorIdentity(request).hash;
 for(const id of [hash,'another-browser']){
  db.prepare('INSERT INTO homeowner_visitors_daily VALUES (?,?)').run('2026-12-07',id);
  db.prepare('INSERT INTO homeowner_tool_users VALUES (?,?)').run(id,'2026-12-07');
  db.prepare('INSERT INTO homeowner_tool_users_daily VALUES (?,?)').run('2026-12-07',id);
  db.prepare('INSERT INTO homeowner_tool_outcomes_daily VALUES (?,?,?)').run('2026-12-07',id,'source_read');
 }
 db.prepare('INSERT INTO homeowner_tool_users VALUES (?,?)').run('qualified:'+hash,'2026-12-13');
 db.prepare('INSERT INTO homeowner_tool_users_daily VALUES (?,?)').run('2026-12-13','qualified:'+hash);
 const env={DB:{prepare(sql){return {bind(...args){return {sql,args};}};},async batch(statements){return statements.map(({sql,args})=>db.prepare(sql).run(...args));}}};
 const response=await excludeAdminBrowser(request,new Response('admin'),env);
 const cookies=response.headers.getSetCookie();
 assert.ok(cookies.some(c=>c.startsWith(exclusionCookie+'=1;')&&c.includes('Max-Age=31536000')&&c.includes('HttpOnly; Secure; SameSite=Lax')));
 assert.ok(cookies.some(c=>c.startsWith(visitorCookie+'=;')&&c.includes('Max-Age=0')));
 for(const table of ['homeowner_visitors_daily','homeowner_tool_users','homeowner_tool_users_daily','homeowner_tool_outcomes_daily'])assert.equal(db.prepare(`SELECT GROUP_CONCAT(visitor_hash) AS ids FROM ${table}`).get().ids,'another-browser');
 db.close();
});
test('excluded browser generates no page or tool writes even without authorization',async()=>{
 const headers={cookie:`${exclusionCookie}=1; ${cookie}`,'sec-fetch-dest':'document',origin};
 const env={ASSETS:{fetch:async()=>new Response('home')},DB:{batch(){throw Error('must not write');}},TOOL_USAGE_LIMITER:{limit(){throw Error('must not call limiter');}}};
 const response=await worker.fetch(new Request(origin+'/',{headers}),env,{waitUntil(){throw Error('must not record');}});
 assert.equal(response.status,200);assert.equal(response.headers.get('set-cookie'),null);
 assert.equal((await worker.fetch(new Request(origin+'/api/analytics/tool-use',{method:'POST',headers}),env,{})).status,204);
});
test('exclusion cookie never grants admin access and must match exactly',async()=>{
 assert.equal(analyticsExcluded(new Request(origin,{headers:{cookie:`${exclusionCookie}=10`}})),false);
 const response=await worker.fetch(new Request(origin+'/admin',{headers:{cookie:`${exclusionCookie}=1`}}),{ADMIN_LOGIN_LIMITER:{limit:async()=>({success:true})}},{});
 assert.equal(response.status,401);
});
test('successful admin sign-in sets exclusion without an existing visitor identifier',async()=>{
 const env={HUDDLE_ADMIN_USER:'test',HUDDLE_ADMIN_PASS:'test',ASSETS:{fetch:async()=>new Response('admin')}};
 const r=await worker.fetch(new Request(origin+'/admin',{headers:{authorization:'Basic '+btoa('test:test')}}),env,{});
 assert.equal(r.status,200);assert.ok(r.headers.getSetCookie().some(c=>c.startsWith(exclusionCookie+'=1;')));
});
