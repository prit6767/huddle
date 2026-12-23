import test from 'node:test';
import assert from 'node:assert/strict';
import {qualifiesForChat,starters,moreStarters} from './chat';
import {chatPrompt,withContext} from './chat';
import {readLocalDocument} from './read-local-document';
import {information} from './content';

test('general chat preserves the question and supports non-English messages',()=>{
 assert.equal(withContext([],chatPrompt('你好','Auto'),11000)[0].content,'你好');
 for(const value of ['你好','¿Cómo estás?','Explain gravity'])assert.ok(qualifiesForChat(value));
 for(const value of ['test','  ',...[...starters,...moreStarters].map(s=>s.toUpperCase()+'!')])assert.equal(qualifiesForChat(value),false);
 assert.match(information['how-it-works'].title,/chat/);
 assert.doesNotMatch(JSON.stringify(information['how-it-works']),/scam/i);
});
test('file extraction respects cancellation before and during TXT reading',async()=>{
 const file=new File(['hello'],'note.txt');
 const job=new AbortController();
 const read=()=>readLocalDocument(file,()=>{},job.signal);
 assert.equal((await read())[0].text,'hello');
 const pending=read();job.abort();
 await assert.rejects(pending,{name:'AbortError'});
 await assert.rejects(read(),{name:'AbortError'});
});
test('invalid attachments give actionable errors',async()=>{
 const read=(name:string,text:string)=>readLocalDocument(new File([text],name),()=>{},new AbortController().signal);
 await assert.rejects(read('file.txt',''),/1 byte/);
 await assert.rejects(read('file.txt','a'.repeat(120001)),/120,000/);
 await assert.rejects(read('file.txt','bad\0data'),/UTF-8/);
 await assert.rejects(read('file.zip','abc'),/TXT/);
 await assert.rejects(read('file.pdf','broken'),/PDF/i);
});

test('alternate starters cover each topic and edits can qualify',()=>{
 assert.equal(moreStarters.length,starters.length);
 assert.equal(new Set([...moreStarters,...starters]).size,starters.length*2);
 for(const text of moreStarters)assert.ok(qualifiesForChat(text+' Please use simple words.'));
});
