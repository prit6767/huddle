import test from 'node:test';
import assert from 'node:assert/strict';
import {personalChat} from './personal-chat.mjs';
const key='mock-key-for-testing';
const request=(changes={},origin='https://example.org')=>new Request('https://example.org/api/chat/personal',{
 method:'POST',headers:{origin,'content-type':'application/json'},
 body:JSON.stringify({key,consent:true,service:'Claude',messages:[{role:'user',content:'Explain this.'}],...changes})
});
test('personal keys never fall through to hosted auth',async()=>{
 let calls=0;
 for(const req of [request({key:''}),request({consent:false}),request({service:'other'}),request({},'https://other.org'),request({messages:[]}),request({messages:[{role:'user',content:'x'.repeat(25000)}]})]){
  assert.ok((await personalChat(req,()=>calls++)).status>=400);
 }
 assert.equal(calls,0);
});
for(const service of ['Claude','Mistral'])test(service+' routes to one endpoint with bounded history and no key in prompt',async()=>{
 const claude=service==='Claude';
 const response=await personalChat(request({service}),async(url,options)=>{
  assert.equal(new URL(url).hostname,claude?'api.anthropic.com':'api.mistral.ai');
  assert.equal(options.headers.get(claude?'x-api-key':'authorization'),claude?key:'Bearer '+key);
  assert.equal(options.redirect,'manual');
  assert.ok(!options.body.includes(key));
  return Response.json(claude?{content:[{type:'text',text:'OK'}]}:{choices:[{message:{content:'OK'}}]});
 });
 assert.deepEqual(await response.json(),{answer:'OK'});
 assert.match(response.headers.get('cache-control'),/no-store/);
});
test('provider errors never echo request secrets',async()=>{
 const response=await personalChat(request(),async()=>new Response(key,{status:429}));
 assert.equal(response.status,429);
 assert.ok(!(await response.text()).includes(key));
});
test('provider redirects are rejected without forwarding a personal key',async()=>{
 let calls=0;
 const result=await personalChat(request(),async(url,opts)=>{
  calls++;
  assert.equal(opts.redirect,'manual');
  return Response.redirect('https://example.org/other',307);
 });
 assert.equal(result.status,502);
 assert.equal(calls,1);
 assert.equal((await result.text()).includes(key),false);
});
