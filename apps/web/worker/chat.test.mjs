import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {chat,hostedChatStats} from './chat.mjs';
function setup(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('./chat.sql',import.meta.url),'utf8'));
 const env={CHAT_ENABLED:'true',CHAT_QUOTA_SECRET:'test',ANTHROPIC_API_KEY:'test',DB:{prepare:sql=>({bind:(...values)=>({first:()=>db.prepare(sql).get(Object.fromEntries(values.map((x,i)=>['?'+(i+1),x])))})})}};
 let calls=0;
 const run=(day='2026-12-21',consent=true)=>chat(new Request('https://huddle-hq.com/api/chat',{method:'POST',headers:{origin:'https://huddle-hq.com','cf-connecting-ip':'192.0.2.1','content-type':'application/json'},body:JSON.stringify({consent,messages:[{role:'user',content:'hello'}]})}),env,async()=>{calls++;return Response.json({content:[{type:'text',text:'Hi'}]})},new Date(day));
 return {db,env,run,calls:()=>calls};
}
test('chat pauses across concurrent requests and reopens next UTC day',async()=>{
 const s=setup();
 const replies=await Promise.all(Array.from({length:8},()=>s.run()));
 assert.equal(s.calls(),5);
 assert.equal(replies.filter(r=>r.status===429).length,3);
 assert.equal((await (await s.run()).json()).remaining,0);
 assert.equal((await (await s.run('2026-12-22')).json()).remaining,4);
});
test('chat enforces shared budgets, consent and off switch',async()=>{
 const s=setup();
 assert.equal((await s.run(undefined,false)).status,400);
 s.db.exec("INSERT INTO chat_usage VALUES('2026-12-21','other',47,987000)");
 assert.equal((await s.run()).status,429);
 s.db.exec("INSERT INTO chat_usage VALUES('2026-12-01','prior',950,19000000)");
 assert.equal((await (await s.run('2026-12-22')).json()).reset,'2027-01-01T00:00:00.000Z');
 s.env.CHAT_ENABLED='false';
 assert.equal((await s.run()).status,503);
 assert.equal(s.calls(),0);
});

test('hosted availability is private and never spends on a quota lookup',async()=>{
 const s=setup();
 const get=()=>chat(new Request('https://huddle-hq.com/api/chat',{headers:{'cf-connecting-ip':'192.0.2.1'}}),s.env,async()=>{throw Error('unexpected provider request')},new Date('2026-12-21'));
 const initial=await get();
 assert.match(initial.headers.get('cache-control'),/no-store/);
 assert.equal((await initial.json()).remaining,5);
 await s.run();
 assert.equal((await (await get()).json()).remaining,4);
 delete s.env.CHAT_QUOTA_SECRET;
 assert.equal((await get()).status,503);
 assert.equal(s.calls(),1);
 s.db.close();
});

test('chat works without the static AbortSignal.timeout helper',async t=>{
 const s=setup();
 t.mock.method(AbortSignal,'timeout',()=>{throw Error('unsupported')});
 try{assert.equal((await s.run()).status,200)}finally{s.db.close()}
});

test('hosted chat stops on redirects and accounts for the attempt',async()=>{
 const s=setup();let redirect;
 const request=new Request('https://example.org/api/chat',{method:'POST',headers:{origin:'https://example.org','cf-connecting-ip':'192.0.2.1','content-type':'application/json'},body:JSON.stringify({consent:true,messages:[{role:'user',content:'hello'}]})});
 const result=await chat(request,s.env,async(url,opts)=>{
  redirect=opts.redirect;
  return Response.redirect('https://example.org/other',307);
 });
 assert.equal(redirect,'manual');
 assert.equal(result.status,502);
 assert.equal((await result.json()).remaining,4);
 s.db.close();
});

test('admin aggregates reservations separately from visitors and only reports current caps',async()=>{
 const s=setup(), since='2026-12-19', now=new Date('2026-12-21');
 try{
  await s.run('2026-12-01');
  for(let i=0;i<5;i++)await s.run();
  const data=await hostedChatStats(s.env,since,now);
  assert.deepEqual(data,{day:'2026-12-21',status:'ready',remaining:42,limit:5,
   today:105000,total:126000,attemptsToday:5,attempts:5,cappedNetworks:1,
   reserve:21000,daily:1000000,monthly:20000000,reset:'2026-12-22T00:00:00.000Z'});
  assert.equal(s.calls(),6);
  delete s.env.ANTHROPIC_API_KEY;
  assert.equal((await hostedChatStats(s.env,since,now)).status,'disabled');
  s.db.exec('DROP TABLE chat_usage');
  assert.equal(await hostedChatStats(s.env,since,now),null);
 }finally{s.db.close()}
});

test('admin and free chat agree on final shared request and UTC reset',async()=>{
 const s=setup(), day='2026-12-21', read=()=>hostedChatStats(s.env,day,new Date(day));
 try{
  s.db.exec("INSERT INTO chat_usage VALUES('2026-12-21','other',46,966000)");
  assert.equal((await read()).remaining,1);
  assert.equal((await (await s.run()).json()).remaining,0);
  assert.equal((await read()).status,'daily');
  s.db.exec("INSERT INTO chat_usage VALUES('2026-12-01','prior',905,19005000)");
  const data=await read();
  assert.equal(data.status,'monthly');
  assert.equal(data.reset,(await (await s.run()).json()).reset);
  assert.equal(data.attempts,47);
  assert.equal((await hostedChatStats(s.env,day,new Date('2027-01-01'))).total,0);
 }finally{s.db.close()}
});
