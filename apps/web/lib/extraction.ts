import {z} from 'zod';
import {itemsFor,type WorksheetQuote} from './worksheet';
import type {ProjectType} from './project-types';
const source=z.object({document:z.number().int().min(0).max(3),page:z.number().int().min(1).max(1000).nullable(),excerpt:z.string().min(1).max(1200)}).strict();
export const extractionSchema=z.object({
 company:z.string().max(120),
 total:z.object({amount:z.number().finite().min(0).max(999999999).refine(n=>Math.abs(n*100-Math.round(n*100))<0.0001,'Use cents precision').nullable(),source:source.nullable()}).strict(),
 pricing:z.enum(['Not confirmed','Fixed price','Estimate','Time and materials']),
 scope:z.array(z.object({id:z.string().max(60),status:z.enum(['Included','Excluded','Not specified','Unclear']),source:source.nullable()}).strict()).max(20),
 warnings:z.array(z.string().max(350)).max(8),
}).strict();
export type Extraction=z.infer<typeof extractionSchema>;
export function validateExtraction(value:unknown,type:ProjectType,documents:number,text:string):Extraction{
 const data=extractionSchema.parse(value);const allowed=new Set(itemsFor(type).map(i=>i.id));
 if(new Set(data.scope.map(i=>i.id)).size!==data.scope.length||data.scope.some(i=>!allowed.has(i.id)))throw Error('Invalid scope');
 for(const item of [data.total,...data.scope]){
  const evidence=item.source;
  if(evidence&&(evidence.document>documents||(evidence.document===0&&(!text||evidence.page!==null||!text.replace(/\s+/g,' ').includes(evidence.excerpt.replace(/\s+/g,' '))))))throw Error('Invalid source');
 }
 if(data.total.amount!==null&&!data.total.source)throw Error('Price requires evidence');
 if(data.scope.some(i=>['Included','Excluded'].includes(i.status)&&!i.source))throw Error('Status requires evidence');
 return data;
}
export function extractionToQuote(data:Extraction,id:number,type:ProjectType,name=''):WorksheetQuote{
 const describe=(source:Extraction['total']['source'])=>source?`${source.document===0?'Pasted text':`Document ${source.document}`}${source.page?`, page ${source.page}`:''}: “${source.excerpt}”`:'';
 return {id,name:name||data.company,price:data.total.amount===null?'':String(data.total.amount),pricing:data.pricing,items:Object.fromEntries(itemsFor(type).map(item=>{const found=data.scope.find(s=>s.id===item.id);return [item.id,{status:found?.status||'Not specified',evidence:found?.source?describe(found.source):'AI did not identify supporting wording. Check the original document.'}];}))};
}
