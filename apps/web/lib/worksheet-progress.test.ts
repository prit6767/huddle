import test from 'node:test';
import assert from 'node:assert/strict';
import {scopeDiffers,worksheetProgress} from './worksheet-progress';
import type {WorksheetQuote} from './worksheet';
const a:WorksheetQuote={id:1,name:'Oak',price:'12500',pricing:'Fixed price',items:{work:{status:'Included',evidence:'Replace 20 squares'}}};
test('different evidence is visible even when scope status matches',()=>{
 const b={...a,id:2,items:{work:{status:'Included' as const,evidence:'Replace 15 squares'}}};
 assert.equal(scopeDiffers([a,b],'work'),true);
 assert.equal(scopeDiffers([a,{...b,items:{work:{status:'Included',evidence:' Replace 20   squares '}}}],'work'),false);
 assert.equal(scopeDiffers([a,b],'permits'),false);
});
test('progress preserves unknown totals, rejects invalid totals and points to unreviewed work',()=>{
 const b={...a,id:2,name:'',price:'',items:{}};
 const result=worksheetProgress([a,b],'general');
 assert.equal(result.named,1);assert.equal(result.prices,1);assert.equal(result.invalidPrices,0);assert.equal(result.reviewed,1);assert.equal(result.nextScope?.id,'work');
 assert.equal(worksheetProgress([a,{...b,price:'bad'}],'general').invalidPrices,1);
});
