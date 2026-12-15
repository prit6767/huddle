import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseDraft} from './worksheet-draft';
const draft={version:1,project:'Roof',projectType:'roofing',quotes:[1,2].map(id=>({id,name:'Contractor',price:'123.00',pricing:'Estimate',items:{repairs:{status:'Unclear',evidence:'Page 2'}}}))};
test('draft round trip retains source notes and inactive category notes',()=>{const value=structuredClone(draft);Object.assign(value.quotes[0].items,{'hvac-ducts':{status:'Included',evidence:'Keep this on category switch'}});assert.deepEqual(parseDraft(JSON.stringify(value)),value);});
test('invalid drafts never pass import validation',()=>{for(const value of [{...draft,version:2},{...draft,quotes:[draft.quotes[0]]},{...draft,quotes:[draft.quotes[0],draft.quotes[0]]},{...draft,projectType:'unknown'},{...draft,project:'x'.repeat(151)},{...draft,quotes:draft.quotes.map(q=>({...q,items:{unexpected:{status:'Included',evidence:''}}}))}])assert.throws(()=>parseDraft(JSON.stringify(value)));assert.throws(()=>parseDraft('not json'));assert.throws(()=>parseDraft(' '.repeat(250001)));});
