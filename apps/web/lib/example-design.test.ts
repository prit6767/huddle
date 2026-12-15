import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hvacQuotes,sampleQuotes,scopeDiffers,questionsFor} from './quotes';
test('examples retain evidence and aligned scope across project switches',()=>{for(const quotes of [sampleQuotes,hvacQuotes]){for(const q of quotes){assert.deepEqual(q.scope.map(x=>x.label),quotes[0].scope.map(x=>x.label));for(const item of q.scope){if(item.status==='not-mentioned')assert.equal(item.evidence,undefined);else assert.ok(item.evidence?.text);}}}});
test('difference filter includes wording differences even when statuses match',()=>{assert.equal(scopeDiffers(sampleQuotes,4),true);assert.equal(scopeDiffers([sampleQuotes[0],sampleQuotes[0]],4),false);assert.equal(scopeDiffers(hvacQuotes,4),true);assert.ok(questionsFor(hvacQuotes[1]).some(q=>q.includes('labor warranty')));});
