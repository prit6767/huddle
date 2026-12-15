import {z} from 'zod';
import {parseDraft} from './worksheet-draft';
import type {WorksheetQuote} from './worksheet';
import type {ProjectType} from './project-types';
import type {SourcePage} from './local-quotes';
export type SourceEntry={quote:WorksheetQuote;pages:SourcePage[];filename:string;confirmed:boolean;priceSource:string};
export type SourceWorkspace={version:1;kind:'huddle-source-workspace';projectType:ProjectType;entries:SourceEntry[]};
const page=z.object({page:z.number().int().min(1).max(40),text:z.string().max(200000),method:z.enum(['text','ocr']).optional(),confidence:z.number().min(0).max(100).optional()}).strict();
const envelope=z.object({version:z.literal(1),kind:z.literal('huddle-source-workspace'),projectType:z.string(),entries:z.array(z.object({quote:z.unknown(),pages:z.array(page).max(40).refine(pages=>new Set(pages.map(p=>p.page)).size===pages.length),filename:z.string().max(255),confirmed:z.boolean(),priceSource:z.string().max(2000)}).strict()).min(2).max(5)}).strict();
export const MAX_SOURCE_BYTES=2_000_000;
export function parseSourceWorkspace(text:string):SourceWorkspace{
 if(new TextEncoder().encode(text).length>MAX_SOURCE_BYTES)throw Error('Choose a Huddle source workspace under 2 MB.');
 try{
  const data=envelope.parse(JSON.parse(text));
  const draft=parseDraft(JSON.stringify({version:1,project:'',projectType:data.projectType,quotes:data.entries.map(e=>e.quote)}));
  if(data.entries.some(e=>e.pages.reduce((n,p)=>n+p.text.length,0)>200000))throw Error('Source too large');
  return {version:1,kind:'huddle-source-workspace',projectType:draft.projectType,entries:data.entries.map((e,i)=>({...e,quote:draft.quotes[i] as WorksheetQuote,confirmed:false}))};
 }catch{throw Error('This is not a supported Huddle source workspace. Your current work has not changed.');}
}
