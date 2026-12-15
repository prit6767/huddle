import test from 'node:test';
import assert from 'node:assert/strict';
import {demoQuotes} from './demo-quotes';
import {parseDraft} from './worksheet-draft';
import {questionsFor} from './worksheet';
test('fictional demo uses valid editable quotes and generates clarification questions',()=>{
 assert.doesNotThrow(()=>parseDraft(JSON.stringify({version:1,project:'Demo',projectType:'roofing',quotes:demoQuotes})));
 assert.ok(demoQuotes.every(q=>q.name.startsWith('Fictional')));
 assert.ok(questionsFor(demoQuotes[1],'roofing').length>=3);
});
