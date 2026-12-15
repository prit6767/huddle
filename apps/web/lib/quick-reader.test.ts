import test from 'node:test';
import assert from 'node:assert/strict';
import {noticeDate,suggestType} from './contracts/quick';
import {scan,trial,digest,detailsIn,simplify} from './contracts/scan';
import {exampleFor} from './contracts/examples';
import {sampleDocument,validateAIReview} from './contracts/review';
test('notice calculation handles leap day, year boundaries and invalid dates',()=>{
 assert.equal(noticeDate('2028-03-01','1'),'2028-02-29');
 assert.equal(noticeDate('2027-01-01','30'),'2026-12-02');
 for(const days of ['-1','0.3','','10000'])assert.equal(noticeDate('2027-01-01',days),'');
 assert.equal(noticeDate('2027-02-29','3'),'');
});
test('local prompts keep exact evidence and avoid guessing an ambiguous category',()=>{
 const text='Rent is $500. The tenant must give 30 days written notice. Fee: TBD.';
 assert.equal(suggestType(text),'lease');
 assert.equal(suggestType(text+' Employee salary'),'other');
 const hits=scan({...sampleDocument,pages:[{page:2,text}]});
 assert.equal(hits[0].excerpt,'Fee: TBD.');
 assert.ok(hits.some(h=>h.excerpt.includes('30 days')));
 assert.ok(hits.every(h=>h.page===2&&text.includes(h.excerpt)));
});
test('all five fictional reports have distinct sources and exact citations',()=>{
 const docs=new Set();
 for(const key of ['freelance','employment','lease','nda','subscription']){
 const {doc,analysis}=exampleFor(key);docs.add(doc.filename);assert.equal(doc.type,key);
 validateAIReview(analysis,doc);
 }
 assert.equal(docs.size,5);
});
const check=(text:string)=>scan({pages:[{page:1,text}]});
test('live preview uses plain language, original amounts and exact source quotes',()=>{
 const points=check(trial);
 assert.deepEqual(points.map(p=>p.title),['Automatic renewal','Cost to leave','Money']);
 assert.ok(digest(points).includes('To stop the renewal'));
 assert.ok(digest(points).includes('Ending early costs an extra $75.'));
 assert.ok(points.every(p=>trial.includes(p.excerpt)));
 assert.deepEqual(detailsIn('$49.99 per month for 30 days until May 14, 2027'),['$49.99 per month','30 days','May 14, 2027']);
});
test('explicit negations do not trigger positive warnings',()=>{
 for(const line of ['It does not renew automatically.','No cancellation fee applies.','Late fees are waived.','You will never be charged a cancellation fee.']){
  assert.ok(!check(line).some(p=>p.watch));
 }
 assert.equal(simplify('You shall not be required to pay.'),'You do not have to pay.');
 assert.equal(simplify('The customer shall be entitled to a refund.'),'The customer has the right to a refund.');
});
test('scanner keeps repeated fees, line wraps and source pages distinct',()=>{
 const text='A late\nfee of $12.50 applies. A late fee of $75 applies.';
 const points=scan({pages:[{page:3,text}]});
 assert.equal(points.length,2);
 assert.ok(points.every(p=>p.page===3&&p.watch&&text.includes(p.excerpt)));
 assert.ok(!check('Hello there.').length);
});
test('notice phrasing preserves the party, time unit and minimum',()=>{
 assert.equal(simplify('The tenant shall provide at least 60 business days’ written notice prior to moving out.'),'The tenant must give at least 60 business days of written notice before moving out.');
 assert.ok(check('The lease renews automatically if you do not cancel.')[0].watch);
 assert.equal(simplify('Amount due: $125.40 by June 1.'),'$125.40 is due by June 1.');
});

import {eligibleSource} from './contracts/usage';
test('exclude canned examples, blank and common test input from completed scans',()=>{
 for(const text of ['','asdf','test test test','TEST DOCUMENT','hello world','random words with no useful content','abc def','1234',trial,trial.toUpperCase(),...['lease','employment','nda','subscription','freelance'].map(k=>exampleFor(k).doc.pages.map(p=>p.text).join(' '))])assert.equal(eligibleSource(text),false);
 for(const text of ['Rent $500','Pay by Friday.','No refunds.','My employment agreement ends in March.'])assert.equal(eligibleSource(text),true);
});

import {landings} from './contracts/landings';
test('landing examples produce findings without qualifying as original scans',()=>{
 for(const page of Object.values(landings)){
  assert.ok(check(page.example).length,page.title);
  assert.equal(eligibleSource(page.example),false,page.title);
 }
});

import {sourceMatches} from './contracts/search';
test('finds separate fees after negation without dropping exceptions',()=>{
 const hits=check('No deposit required; a late payment fee of $20 applies.');
 assert.ok(digest(hits).includes("No deposit required."));
 assert.ok(hits.some(p=>p.watch&&p.title==='Extra charges'&&!p.excerpt.includes('deposit')));
 assert.ok(!check('A cancellation fee applies; except when waived.').some(p=>p.watch));
 assert.ok(check('A surcharge applies; provided you miss the deadline.')[0].excerpt.includes('provided'));
});
test('recognizes repayment, trials, fees and liability in the correct source',()=>{
 for(const [text,title] of [
 ['The employee shall repay the $2,000 signing bonus if they resign within 12 months.','Repayment terms'],
 ['When your trial ends you will be charged $15 per month.','After the trial'],
 ['The tenants are jointly and severally liable.','Shared or personal liability'],
 ['A $39 processing fee applies.','Additional fees']
 ])assert.ok(check(text).some(c=>c.title===title&&c.excerpt===text&&c.watch));
 assert.equal(simplify('A late fee of $25 shall be charged for each overdue invoice.'),'Each overdue invoice adds a $25 fee.');
});
test('source search treats symbols literally and maps wrapped phrases to original pages',()=>{
 const pages=[{page:1,text:'$20.00 fee (a) $20.00'},{page:3,text:'A LATE\n fee.'}];
 assert.equal(sourceMatches(pages,'$20.00').length,2);
 assert.equal(sourceMatches(pages,'(a)')[0].start,11);
 assert.deepEqual(sourceMatches(pages,'late fee'),[{page:3,start:2,end:11}]);
 assert.deepEqual(sourceMatches(pages,'  '),[]);
});

import {locate} from './contracts/search';
test('preview only maps unique exact wording on the cited page',()=>{
 const page={page:2,text:'A fee. A fee. Rent is $900.'};
 assert.deepEqual(locate(page,{page:2,excerpt:'Rent is $900.'}),{start:14,end:27});
 for(const c of [{page:1,excerpt:'Rent is $900.'},{page:2,excerpt:'A fee.'},{page:2,excerpt:'Rent is $90.'}])assert.equal(locate(page,c),undefined);
});
