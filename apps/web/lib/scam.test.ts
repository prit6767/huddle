import test from 'node:test';
import assert from 'node:assert/strict';
import {checkScam,examples} from './scam';
for(const [input,want] of [
 ...examples.slice(0,3).map(({text})=>[text,'Likely scam']),
 [examples[3].text,'No clear scam signs'],
 ['Never share your verification code.','No clear scam signs'],
 ['Your verification code is 123456. Do not share it.','No clear scam signs'],
 ['Please send me your one-time code','Likely scam'],
 ['Pay with gift cards','Likely scam'],
 ['https://bit.ly/test','Suspicious'],
 ['https://example.com','Not enough information'],
 ['Hi','Not enough information'],
 ['Your account is locked. Verify your identity at https://bank.example','Likely scam'],
 ['Your account is locked.','Suspicious'],
 ['Please pay the invoice tomorrow','Suspicious'],
]) test('scam check '+input,()=>assert.equal(checkScam(input).verdict,want));
test('shows the amount, context and matching recovery step',()=>{
 const scan=checkScam(examples[0].text);
 const fee=scan.findings.find(f=>f.title.includes('fee'));
 assert.equal(fee?.quote,'Pay a $1.99 redelivery fee');
 assert.match(fee!.after,/today/);
 assert.match(scan.nextStep,/tracking number/);
});
test('sensitive message excerpts stay masked',()=>{
 const scan=checkScam('Send your verification code 123456 to me at email@example.com.');
 assert.doesNotMatch(JSON.stringify(scan),/123456|email@example/);
 assert.match(scan.nextStep,/code private/);
});
test('a warning does not hide a second direct request',()=>{
 assert.equal(checkScam('Never share your password, send your verification code instead.').verdict,'Likely scam');
});
