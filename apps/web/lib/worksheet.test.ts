import {test} from 'node:test';
import assert from 'node:assert/strict';
import {moneyCents,questionsFor,worksheetReport,type WorksheetQuote} from './worksheet';
test('money uses exact cents and rejects malformed or unsafe amounts',()=>{assert.equal(moneyCents('120.09'),12009);assert.equal(moneyCents('0'),0);assert.equal(moneyCents('1.2'),120);for(const value of ['-1','1e5','1,000','2.999','','Infinity','1000000000'])assert.equal(moneyCents(value),null);});
test('only reviewed unresolved or excluded scope generates questions',()=>{const q:WorksheetQuote={id:1,name:'Test contractor',price:'0',pricing:'Estimate',items:{work:{status:'Included',evidence:'Page 1'},removal:{status:'Not specified',evidence:''},tax:{status:'Excluded',evidence:'Tax excluded'},warranty:{status:'Unclear',evidence:'Warranty available'}}};assert.equal(questionsFor(q).length,3);const report=worksheetReport([q],'Roof');assert.match(report,/\$0 \(Estimate\)/);assert.match(report,/Materials and equipment: Unreviewed/);assert.match(report,/Work and quantities: Included — Page 1/);assert.doesNotMatch(report,/best contractor/i);});

test('category questions and reports do not leak inactive checklist notes',async()=>{const {itemsFor}=await import('./worksheet');const q:WorksheetQuote={id:1,name:'A',price:'',pricing:'Estimate',items:{'hvac-ducts':{status:'Unclear',evidence:'Duct notes'},'roof-deck':{status:'Excluded',evidence:'Roof notes'}}};assert.equal(itemsFor('hvac').length,15);assert.equal(new Set(itemsFor('roofing').map(i=>i.id)).size,15);assert.equal(questionsFor(q).length,0);assert.equal(questionsFor(q,'hvac').length,1);assert.match(worksheetReport([q],'Home','hvac'),/Duct notes/);assert.doesNotMatch(worksheetReport([q],'Home','hvac'),/Roof notes/);assert.match(worksheetReport([q],'Home','roofing'),/Roof notes/);});
test('text reports never present invalid input as a valid dollar total',()=>{
 const report=worksheetReport([{id:1,name:'Example',price:'1e6',pricing:'Estimate',items:{}}],'Test');
 assert.match(report,/Invalid amount/);assert.doesNotMatch(report,/\$1e6/);
});
