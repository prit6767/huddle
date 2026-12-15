import {z} from 'zod';
import {projectTypes} from './project-types';
import {itemsFor,statuses} from './worksheet';

export const DRAFT_KEY='huddle.worksheet.v1';
export const MAX_DRAFT_BYTES=250_000;
const itemKeys=new Set(projectTypes.flatMap(type=>itemsFor(type).map(item=>item.id)));
const quote=z.object({
 id:z.number().int().positive().max(1_000_000),
 name:z.string().max(120),price:z.string().max(40),priceSource:z.string().max(2000).optional(),
 pricing:z.enum(['Not confirmed','Fixed price','Estimate','Time and materials']),
 items:z.record(z.string(),z.object({status:z.enum(statuses as [string,...string[]]),evidence:z.string().max(1500)}).strict()).refine(items=>Object.keys(items).every(key=>itemKeys.has(key)),'Unknown checklist item'),
}).strict();
const schema=z.object({version:z.literal(1),project:z.string().max(150),projectType:z.enum(projectTypes),quotes:z.array(quote).min(2).max(5)}).strict().refine(draft=>new Set(draft.quotes.map(q=>q.id)).size===draft.quotes.length,'Duplicate quote identifiers');
export function parseDraft(text:string){
 if(new TextEncoder().encode(text).length>MAX_DRAFT_BYTES)throw new Error('Draft is too large. Choose a Huddle draft under 250 KB.');
 try{return schema.parse(JSON.parse(text));}catch{throw new Error('This is not a supported Huddle draft. Your current work has not changed.');}
}
