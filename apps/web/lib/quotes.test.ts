import {test} from 'node:test';
import assert from 'node:assert/strict';
import {questionsFor,sampleQuotes,priceDifference,money} from './quotes';
import {validateFiles,MAX_FILE_BYTES} from './uploads';
test('missing scope becomes a confirmation question, not an exclusion claim',()=>{const qs=questionsFor(sampleQuotes[1]);assert.match(qs.find(x=>x.includes('debris'))!,/^Does your price include/);assert.match(qs.find(x=>x.includes('decking'))!,/How would/);});
test('price differences are calculated in cents',()=>{assert.equal(priceDifference(sampleQuotes[0],sampleQuotes[1]),160000);assert.equal(money(123456),'$1,234.56');});
test('sample facts link to evidence while missing items have none',()=>{for(const q of sampleQuotes)for(const item of q.scope){if(item.status==='not-mentioned')assert.equal(item.evidence,undefined);else assert.ok(item.evidence?.text);}});
test('file preparation rejects oversized, empty and unsupported files',()=>{assert.ok(validateFiles([{name:'a.pdf',size:MAX_FILE_BYTES+1}]));assert.ok(validateFiles([{name:'a.pdf',size:0}]));assert.ok(validateFiles([{name:'a.exe',size:1}]));assert.equal(validateFiles([{name:'a.HEIC',size:1234}]),null);assert.ok(validateFiles([{name:'a.pdf',size:12}],10));});
