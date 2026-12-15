import test from 'node:test';
import assert from 'node:assert/strict';
import {contractReview,contractAvailable,boundedJson} from './contracts.mjs';
import {sampleDocument} from '../lib/contracts/review.ts';
const req=(body={document:sampleDocument,consent:true})=>new Request('https://huddle-hq.com/api/contracts/review',{method:'POST',headers:{origin:'https://huddle-hq.com','content-type':'application/json'},body:JSON.stringify(body)});
const env=(budget=true)=>({CONTRACT_ANALYSIS_ENABLED:'true',CONTRACT_REVIEW_APPROVED:'true',CONTRACT_PRIVACY_APPROVED:'true',ANTHROPIC_API_KEY:'test',CONTRACT_MODEL:'test',CONTRACT_DAILY_USD:'1',CONTRACT_INPUT_USD_PER_MILLION:'3',CONTRACT_OUTPUT_USD_PER_MILLION:'15',QUOTE_LIMITER:{limit:async()=>({success:true})},DB:{prepare:()=>({bind:()=>({run:async()=>({}),all:async()=>({results:budget?[{day:'2026-12-09'}]:[]})})})}});
test('public AI is fail closed and never calls provider while disabled',async()=>{let calls=0;const r=await contractReview(req(),{},async()=>{calls++;});assert.equal(r.status,503);assert.equal(calls,0);assert.equal(contractAvailable({...env(),CONTRACT_REVIEW_APPROVED:'false'}),false);});
test('consent, origin, and daily capacity are required before provider use',async()=>{let calls=0;const provider=async()=>{calls++;};assert.equal((await contractReview(req({document:sampleDocument,consent:false}),env(),provider)).status,400);assert.equal((await contractReview(new Request('https://huddle-hq.com/api/contracts/review',{method:'POST'}),env(),provider)).status,403);assert.equal((await contractReview(req(),env(false),provider)).status,429);assert.equal(calls,0);});
test('source-validated review succeeds, fabricated source is rejected',async()=>{const result=excerpt=>async()=>Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({summary:'Sample review.',overview:[],glossary:[],findings:[{title:'Payment',category:'money',kind:'important_term',priority:'understand',plainLanguage:'Check when payment is due.',explanation:'Check timing.',question:'When is payment due?',evidence:[{page:1,excerpt}]}],limitations:['Test review only.']})}]});assert.equal((await contractReview(req(),env(),result('The client will pay $2,400'))).status,200);assert.equal((await contractReview(req(),env(),result('The client will pay $9,000'))).status,422);});
test('bounded JSON rejects oversized stream',async()=>{await assert.rejects(()=>boundedJson(new Response('x'.repeat(100)),10),/SIZE/);});

test('atomic SQL budget reservation admits only requests within cap',async()=>{
 const {DatabaseSync}=await import('node:sqlite');const {readFileSync}=await import('node:fs');const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('./contracts.sql',import.meta.url),'utf8'));
 const config=env();config.CONTRACT_DAILY_USD='.10';config.DB={prepare(sql){return {bind(...args){return {run:async()=>db.prepare(sql).run(...args),all:async()=>({results:db.prepare(sql).all(...args)})};}};}};
 let calls=0;const provider=async()=>{calls++;return new Response('provider down',{status:503});};
 const responses=await Promise.all([contractReview(req(),config,provider),contractReview(req(),config,provider),contractReview(req(),config,provider)]);
 // This sample's conservative reservation exceeds 10 cents, so all are denied before inference.
 assert.equal(calls,0);assert.ok(responses.every(r=>r.status===429));
 config.CONTRACT_DAILY_USD='.20';const next=await Promise.all([contractReview(req(),config,provider),contractReview(req(),config,provider),contractReview(req(),config,provider)]);
 assert.equal(calls,1);assert.equal(next.filter(r=>r.status===502).length,1);assert.equal(next.filter(r=>r.status===429).length,2);
 const row=db.prepare('SELECT * FROM contract_budget').get();assert.ok(row.reserved_microusd<=200000);assert.equal(row.requests,1);db.close();
});

test('admin contract users deduplicate actions and distinguish missing budget storage', async () => {
  const {DatabaseSync} = await import('node:sqlite');
  const {readFileSync} = await import('node:fs');
  const {contractAdminStats} = await import('./contracts.mjs');
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./tool-outcomes.sql', import.meta.url), 'utf8'));
  const day = new Date().toISOString().slice(0, 10);
  for (const [visitor, event] of [['one','contract_read'], ['one','contract_scanned'], ['abandoned','contract_read'], ['old','contract_checklist'], ['one','contract_export'], ['four','contract_versions'], ['two','demo_interacted'], ['three','source_read']]) {
    db.prepare('INSERT INTO homeowner_tool_outcomes_daily(day,visitor_hash,event) VALUES(?,?,?)').run(day, visitor, event);
  }
  const config = {
    DB: {
      prepare(sql) {
        return {
          bind(...args) {
            return {all: async () => ({results: db.prepare(sql).all(...args)})};
          }
        };
      }
    }
  };
  const data = await contractAdminStats(config, day);
  assert.equal(data.users, 1);
  assert.deepEqual(data.daily.map(r=>({...r})),[{day,users:1}]);
  assert.equal(data.firstDay,day);
  const empty=await contractAdminStats(config,'9999-01-01');
  assert.equal(empty.users,0);
  assert.deepEqual(empty.daily,[]);
  assert.equal(data.budget, null);
  assert.equal(data.aiEnabled, false);
  db.close();
});

test('focused review excludes unrelated wording, file metadata and duplicates and uses less output capacity',async()=>{
 const {reviewInput}=await import('../lib/contracts/hybrid.ts');
 const {scan}=await import('../lib/contracts/scan.ts');
 const doc={...sampleDocument,filename:'hidden.pdf',pages:[{page:2,text:'Private contact details. A late payment fee of $20 applies. The sky is blue.',method:'ocr',confidence:87}]};
 const hits=scan(doc);
 const selected=reviewInput(doc,[...hits,...hits],'flags');
 assert.deepEqual(selected.pages,[{page:2,text:'A late payment fee of $20 applies.'}]);
 assert.equal(selected.filename,'');
 const requests=[];
 const stub=async(_,init)=>{
  requests.push(JSON.parse(init.body));
  return Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({summary:'Check the late fee.',overview:[],glossary:[],findings:[],limitations:['Check exceptions.']})}]});
 };
 for(const scope of ['flags','full']){
  const response=await contractReview(req({consent:true,scope,document:reviewInput(doc,hits,scope)}),env(),stub);
  assert.equal(response.status,200);
  const result=await response.json();
  assert.equal(result.scope,scope);
  if(scope==='flags')assert.match(result.review.limitations[0],/Only flagged/);
 }
 assert.doesNotMatch(JSON.stringify(requests[0]),/Private contact|hidden.pdf|confidence|sky is blue/);
 assert.match(requests[1].messages[0].content,/Private contact/);
 assert.ok(requests[0].max_tokens<requests[1].max_tokens);
});
test('invalid review scopes, nonfinite rates, and empty reviews never reach Claude',async()=>{
 let calls=0;const stub=async()=>{calls++};
 assert.equal(contractAvailable({...env(),CONTRACT_INPUT_USD_PER_MILLION:'Infinity'}),false);
 for(const scope of ['invalid','flags']){
  const r=await contractReview(req({scope,document:{...sampleDocument,pages:[]},consent:true}),env(),stub);
  assert.ok([400,422].includes(r.status));
 }
 assert.equal(calls,0);
});
test('focused evidence cannot splice two unrelated source passages together',async()=>{
 const text='A late payment fee of $20 applies.\n\nNo refunds are allowed.';
 const stub=async()=>Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({
  summary:'Test',findings:[],glossary:[],limitations:['Trial'],overview:[{title:'Fees',plainLanguage:'Test',evidence:[{page:1,excerpt:text}]}]
 })}]});
 const r=await contractReview(req({scope:'flags',consent:true,document:{...sampleDocument,pages:[{page:1,text}]}}),env(),stub);
 assert.equal(r.status,422);
});
