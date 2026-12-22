import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {chat} from './chat.mjs';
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
