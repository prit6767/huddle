import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateLocalDocument} from './read-local-document';
import {abortable} from './local-ocr';
test('document limits reject unsupported and oversized files',()=>{assert.equal(validateLocalDocument('quote.PDF',100),'pdf');for(const name of ['quote.png','quote.jpg','quote.webp','quote.heic'])assert.equal(validateLocalDocument(name,100),'image');for(const [name,size] of [['quote.svg',100],['quote.png',0],['quote.pdf',10485761]] as const)assert.throws(()=>validateLocalDocument(name,size));});
test('cancel interrupts a pending reader without waiting for it',async()=>{const c=new AbortController();const pending=abortable(new Promise(()=>{}),c.signal);c.abort();await assert.rejects(pending,/canceled/);});
test('scanner reads plain text locally and rejects binary content',async()=>{
 const {readLocalDocument}=await import('./read-local-document');
 const read=(value:string)=>readLocalDocument(new File([value],'notice.txt'),()=>{},new AbortController().signal);
 assert.equal((await read('Balance due $32.'))[0].text,'Balance due $32.');
 await assert.rejects(read('abc\u0000xyz'));
});
