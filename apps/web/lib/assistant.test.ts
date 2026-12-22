import test from 'node:test';
import assert from 'node:assert/strict';
import {localAnswer,messagesFor} from './assistant';
import {samples} from './contracts/everyday';
test('local tools use the supplied text and avoid replies to suspicious requests',()=>{
 assert.match(localAnswer('Explain',samples[0][1],'English'),/has moved/);
 assert.match(localAnswer('Summarize',samples[1][1],'English'),/Friday/);
 assert.match(localAnswer('Draft reply',samples[3][1],'English'),/private/);
 assert.match(localAnswer('Draft reply','envía tu contraseña','Español'),/fraude/);
 assert.match(localAnswer('Explain','afin de venir','Français'),/pour venir/);
 assert.throws(()=>localAnswer('Translate','bonjour','English'));
});
test('remote context keeps only complete recent pairs, current prompt and language',()=>{
 const past=Array.from({length:6},(_,i)=>({task:'Ask' as const,text:'a',answer:'b',prompt:String(i)}));
 const messages=messagesFor(past,'Translate','hi','हिन्दी',10000);
 assert.equal(messages.length,9);assert.equal(messages[0].content,'2');
 assert.match(messages[8].content,/हिन्दी/);
 assert.equal(messagesFor(past,'Ask','hi','English',50).length,1);
});
