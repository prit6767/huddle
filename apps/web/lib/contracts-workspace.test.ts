import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyReadingSession,moveQuestion,reviewExport} from './contracts/workspace';
import {sampleDocument} from './contracts/review';
import {sampleAnalysis} from './contracts/sample-analysis';
test('agenda reordering preserves edits and handles boundaries without mutation',()=>{const items=[{id:'a',title:'A',text:'Edited question',note:'Note'},{id:'b',title:'B',text:'Other',note:''}];assert.deepEqual(moveQuestion(items,0,-1),items);const result=moveQuestion(items,1,-1);assert.equal(result[0].id,'b');assert.equal(result[1].text,'Edited question');assert.equal(items[0].id,'a');assert.deepEqual(moveQuestion(items,9,1),items);});
test('export options include edited notes and preserve demo and local limitations',()=>{const session=emptyReadingSession();session.questions=[{id:'1',title:'Payment',text:'My edited question',note:'Follow up'}];session.general='General reminder';session.findingNotes['Acceptance']='Check the wording';const questions=reviewExport('questions',sampleDocument,sampleAnalysis,session,true);assert.ok(questions.includes('FICTIONAL DEMONSTRATION'));assert.ok(questions.includes('My edited question'));assert.ok(questions.includes('Follow up'));assert.ok(questions.includes('Check the wording'));assert.ok(!questions.includes('HUDDLE — CONTRACT READING NOTES'));const summary=reviewExport('summary',sampleDocument,null,session,false);assert.ok(summary.includes('No interpretation'));const full=reviewExport('complete',sampleDocument,sampleAnalysis,session,true);assert.ok(full.includes('Source 1'));assert.ok(full.includes('Illustrated explanation'));assert.ok(!full.includes('AI-assisted explanation:'));});
test('saved questions preserve exact source references through edits, reordering, and export',()=>{const session=emptyReadingSession();session.questions=[{id:'1',title:'Payment',text:'Clarify when this is due?',note:'Keep private',category:'Money & payment',evidence:[{page:1,excerpt:'Payment is due within 14 days.'}]},{id:'2',title:'General',text:'Provide the schedule?',note:''}];session.questions=moveQuestion(session.questions,0,1);assert.equal(session.questions[1].evidence?.[0].page,1);const text=reviewExport('questions',sampleDocument,null,session,false);assert.ok(text.includes('Page/text 1: Payment is due within 14 days.'));assert.ok(text.includes('Keep private'));assert.ok(text.indexOf('Provide the schedule?')<text.indexOf('Clarify when this is due?'));});

import {questionsOnly,reconcileSession} from './contracts/workspace';
test('questions-only copy omits notes and evidence and edits invalidate old page references',()=>{
 const s=emptyReadingSession();
 s.questions=[{id:'a',title:'Price',text:'When is payment due?',note:'private',evidence:[{page:2,excerpt:'Private invoice'}]}];
 s.general='Private reminder';
 assert.equal(questionsOnly(s),'1. When is payment due?');
 const updated=reconcileSession(s,{...sampleDocument,pages:[{page:1,text:'Private invoice'}]});
 assert.deepEqual(updated.questions[0].evidence,[]);
 assert.equal(updated.general,s.general);
 assert.equal(updated.questions[0].note,'private');
});
