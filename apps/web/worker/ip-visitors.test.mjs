import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {ipIdentity,recordIPVisitor,ipVisitorStats} from './ip-visitors.mjs';
import {excludeAdminBrowser} from './analytics-exclusion.mjs';
import {visitorCookie,visitorIdentity} from './visitors.mjs';
const req=ip=>new Request('https://huddle-hq.com/',{headers:{'cf-connecting-ip':ip}});
function database(){const db=new DatabaseSync(':memory:');for(const file of ['ip-visitors.sql','unique-visitors.sql','tool-users.sql','tool-outcomes.sql'])db.exec(readFileSync(new URL('./'+file,import.meta.url),'utf8'));return {db,env:{ANALYTICS_IP_KEY:'test-key',DB:{prepare(sql){return {bind(...args){return {sql,args};}};},async batch(statements){return statements.map(({sql,args})=>({results:db.prepare(sql).all(...args)}));}}}};}
test('IP identities are keyed, normalize IPv6 and never fall back to forwarded headers',()=>{
 const env={ANALYTICS_IP_KEY:'secret'};const hash=ipIdentity(req('192.0.2.1'),env);
 assert.match(hash,/^[a-f0-9]{64}$/);assert.notEqual(hash,ipIdentity(req('192.0.2.1'),{ANALYTICS_IP_KEY:'other'}));
 assert.equal(ipIdentity(req('2001:db8::1'),env),ipIdentity(req('2001:0db8:0:0:0:0:0:1'),env));
 assert.equal(ipIdentity(req('bad'),env),null);assert.equal(ipIdentity(req('192.0.2.1'),{}),null);
 assert.equal(ipIdentity(new Request('https://huddle-hq.com/',{headers:{'x-forwarded-for':'192.0.2.1'}}),env),null);
});
test('IP counts deduplicate browsers and days, expire records and clean owner only',async()=>{
 const {db,env}=database();try{
 const request=new Request('https://huddle-hq.com/admin',{headers:{cookie:visitorCookie+'=11111111-1111-4111-8111-111111111111'}});const owner=visitorIdentity(request).hash;
 await recordIPVisitor(req('192.0.2.1'),env,owner,new Date('2026-12-09'));
 await recordIPVisitor(req('192.0.2.1'),env,'other',new Date('2026-12-09'));
 await recordIPVisitor(req('192.0.2.1'),env,'other',new Date('2026-12-10'));
 await recordIPVisitor(req('192.0.2.2'),env,owner,new Date('2026-12-10'));
 let stats=await ipVisitorStats(env,'2026-12-09');assert.equal(stats.total,2);assert.deepEqual(stats.daily.map(r=>r.visitors),[1,2]);
 await excludeAdminBrowser(request,new Response('admin'),env);
 stats=await ipVisitorStats(env,'2026-12-09');assert.equal(stats.total,1);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM website_ip_visitors_daily WHERE visitor_hash=?').get(owner).n,0);
 await recordIPVisitor(req('192.0.2.3'),env,'third',new Date('2027-04-10'));assert.equal((await ipVisitorStats(env,'2026-01-01')).total,1);
 }finally{db.close();}
});
