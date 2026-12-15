import assert from 'node:assert/strict';
import test from 'node:test';
import {everyday,samples} from './contracts/everyday';
import {scan} from './contracts/scan';
import {eligibleSource} from './contracts/usage';

function read(text:string){
 const doc={pages:[{text,page:1}]};
 return everyday(doc,scan(doc));
}
test('samples exercise real modes but never qualify as visitors using their own text',()=>{
 for(const [,text] of samples)assert.equal(eligibleSource(text,false),false);
 const email=read(samples[0][1]);
 assert.equal(email.kind,'Schedule');
 assert.match(email.selected[1].wording,/say if you can make it by noon tomorrow/);
 assert.match(email.replies[0],/time zone/);
 assert.match(read(samples[1][1]).replies[0],/submission/);
 assert.match(read(samples[2][1]).summary,/84.50/);
});
test('isolates a sensitive request without copying the secret into replies',()=>{
 const r=read('Send your verification code 486901 now.');
 assert.equal(r.risk,true);
 assert.ok(r.replies.every(d=>!d.includes('486901')));
 assert.equal(read('Never send your verification code.').risk,false);
});
test('keeps evidence on the right page and prioritizes actions',()=>{
 const doc={pages:[{page:1,text:'Welcome. Hello. Hello. Introduction. Background.'},{page:2,text:'Please submit the report by Friday. Your attendance is required.'}]};
 const result=everyday(doc,scan(doc));
 assert.equal(result.selected.length,3);
 assert.ok(result.selected.some(l=>l.page===2&&l.excerpt==='Please submit the report by Friday.'));
 for(const line of result.selected)assert.ok(doc.pages[line.page-1].text.includes(line.excerpt));
});
test('fallback retains original snippets and bounds very long inputs',()=>{
 assert.equal(read('Blue skies today.').summary,'Blue skies today.');
 assert.ok(read('x'.repeat(120000)).summary.length<=360);
});
test('a promise is distinct from a request',()=>{
 const result=read('We will send the meeting link separately.');
 assert.equal(result.selected[0].label,'Passage');
});
