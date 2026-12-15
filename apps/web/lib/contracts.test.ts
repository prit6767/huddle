import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleDocument,localReview,validateAIReview,parseContractDraft,compareDocuments,reportText,documentSchema} from './contracts/review';
test('local checklist preserves page references and does not infer absent terms',()=>{const r=localReview(sampleDocument);assert.equal(r.topics.length,7);assert.ok(r.topics.find(t=>t.id==='money')?.matches.some(p=>p.text.includes('$2,400')&&p.page===1));assert.ok(r.topics.find(t=>t.id==='references')?.matches.some(p=>p.page===2));assert.equal(r.mode,'local');});
test('AI evidence must exactly match the cited page',()=>{const evidence={page:1,excerpt:'The client will pay $2,400'};const output={summary:'A sample.',findings:[{title:'Payment',category:'money',explanation:'Check payment conditions.',question:'When is payment due?',evidence:[evidence]}],limitations:['Fictional test only.']};assert.doesNotThrow(()=>validateAIReview(output,sampleDocument));assert.throws(()=>validateAIReview({...output,findings:[{...output.findings[0],evidence:[{...evidence,page:2}]}]},sampleDocument));assert.throws(()=>validateAIReview({...output,findings:[{...output.findings[0],evidence:[{page:1,excerpt:'The client will pay $9,000'}]}]},sampleDocument));});
test('source drafts have their own version and reject unknown/oversized data',()=>{const raw=JSON.stringify({version:1,kind:'huddle-contract',document:sampleDocument});assert.deepEqual(parseContractDraft(raw),sampleDocument);assert.throws(()=>parseContractDraft(raw.replace('huddle-contract','huddle-source-workspace')));assert.throws(()=>parseContractDraft('x'.repeat(1500001)));assert.throws(()=>documentSchema.parse({...sampleDocument,pages:[sampleDocument.pages[0],sampleDocument.pages[0]]}));assert.throws(()=>documentSchema.parse({...sampleDocument,pages:[{page:1,text:'x'.repeat(120001)}]}));});
test('version differences preserve repeated paragraphs and identify reordering',()=>{assert.deepEqual(compareDocuments('A\nA\nB','A\nB'),{removed:['A'],added:[],reordered:false});assert.equal(compareDocuments('A\nB','B\nA').reordered,true);assert.deepEqual(compareDocuments('Pay $100.','Pay $200.'),{removed:['Pay $100.'],added:['Pay $200.'],reordered:false});});
test('reports distinguish reading prompts from interpretation and preserve sources',()=>{const text=reportText(sampleDocument);assert.ok(text.includes('not an AI interpretation'));assert.ok(text.includes('Page 2'));assert.ok(text.includes('Schedule A'));const doc={...sampleDocument,pages:[{page:1,text:'',method:'ocr' as const,confidence:40}]};assert.equal(localReview(doc).warnings.length,3);});
test('passages keep numbered headings, abbreviations, and exceptions together',()=>{const doc={...sampleDocument,pages:[{page:1,text:'1. Payment. The client pays $500. Except that U.S. holidays extend the due date.\n\n2. Ownership. Rights transfer after payment.'}]};const r=localReview(doc);assert.equal(r.passages.length,2);assert.ok(r.topics.find(t=>t.id==='money')?.matches[0].text.includes('Except that U.S.'));});
test('single paragraph topics isolate matching sentences and preserve full context',()=>{
 const text='Payment is $500 within 30 days. The agreement renews yearly. Either party may terminate on notice; liability is limited to fees paid. Exceptions in Schedule A still apply.';
 const r=localReview({...sampleDocument,pages:[{page:1,text}]});
 const money=r.topics.find(t=>t.id==='money')!.matches[0];
 assert.ok(money.excerpts.includes('Payment is $500 within 30 days.'));
 assert.ok(!money.excerpts.some(s=>s.includes('renews yearly')));
 assert.equal(money.text,text);
 const exit=r.topics.find(t=>t.id==='exit')!.matches[0];
 assert.deepEqual(exit.excerpts,['Either party may terminate on notice;']);
 for(const topic of r.topics)for(const match of topic.matches)for(const excerpt of match.excerpts)assert.ok(text.includes(excerpt));
});
test('analytical demo validates and exports its brief, glossary and questions',async()=>{
 const {sampleAnalysis}=await import('./contracts/sample-analysis');const {analyticalReviewSchema}=await import('./contracts/review');
 assert.doesNotThrow(()=>analyticalReviewSchema.parse(sampleAnalysis));
 assert.doesNotThrow(()=>validateAIReview(sampleAnalysis,sampleDocument));
 const output=reportText(sampleDocument,sampleAnalysis);assert.ok(output.includes('What you promise'));assert.ok(output.includes('Written change order'));assert.ok(output.includes('What exactly counts as final delivery'));
 const bad=structuredClone(sampleAnalysis);bad.glossary![0].evidence[0].excerpt='This source was invented.';assert.throws(()=>validateAIReview(bad,sampleDocument));
 const conflict=structuredClone(sampleAnalysis);conflict.findings[0].kind='possible_inconsistency';assert.throws(()=>analyticalReviewSchema.parse(conflict));
});
test('short section headings stay with their explanatory sentence',()=>{const r=localReview(sampleDocument);const scope=r.topics.find(t=>t.id==='scope')!.matches.find(p=>p.index===2&&p.page===1)!;assert.ok(scope.excerpts.some(x=>x.includes('Scope.')&&x.includes('North Studio')));});
