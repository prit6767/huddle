import {extraScope,projectLabels,type ProjectType,type ScopeItem} from './project-types';
export const scopeItems = [
  {id:'work',label:'Work and quantities',question:'Please confirm the work, quantities, and areas covered by this total.'},
  {id:'materials',label:'Materials and equipment',question:'Please specify the materials, equipment models, quantities, and any substitutions.'},
  {id:'removal',label:'Removal and disposal',question:'Does the total include removal, disposal, and final cleanup? Please itemize any extra charge.'},
  {id:'permits',label:'Permits and inspections',question:'Who is responsible for permits and inspections, and are their costs included?'},
  {id:'repairs',label:'Unexpected repairs',question:'How will unexpected repairs be priced and approved before work proceeds?'},
  {id:'allowances',label:'Allowances and options',question:'Which allowances and options are included in the total, and how are overages or credits handled?'},
  {id:'tax',label:'Taxes and fees',question:'Does the total include all taxes and fees? Please identify anything additional.'},
  {id:'warranty',label:'Warranty',question:'Please provide the equipment/material and workmanship warranty terms separately, including exclusions.'},
  {id:'schedule',label:'Schedule',question:'Please confirm the expected start, duration, and conditions that could change the schedule.'},
  {id:'payment',label:'Payment and changes',question:'Please confirm payment milestones and how changes in scope and price require written approval.'},
] as const;
export type Status='Unreviewed'|'Included'|'Excluded'|'Not specified'|'Unclear'|'Not applicable';
export const statuses:Status[]=['Unreviewed','Included','Excluded','Not specified','Unclear','Not applicable'];
export type WorksheetQuote={id:number;name:string;price:string;pricing:string;priceSource?:string;items:Record<string,{status:Status;evidence:string}>};
export function moneyCents(value:string):number|null {
 if(!/^\d{1,9}(\.\d{1,2})?$/.test(value.trim()))return null;
 const [whole,part='']=value.trim().split('.');return Number(whole)*100+Number(part.padEnd(2,'0'));
}
export function itemsFor(type:ProjectType='general'):readonly ScopeItem[]{return [...scopeItems,...extraScope[type]];}
export function questionsFor(quote:WorksheetQuote,type:ProjectType='general'){return itemsFor(type).filter(item=>['Excluded','Not specified','Unclear'].includes(quote.items[item.id]?.status)).map(item=>item.question);}
export function worksheetReport(quotes:WorksheetQuote[],project:string,type:ProjectType='general'){return ['HUDDLE · MANUAL QUOTE WORKSHEET',project||'Project not named',projectLabels[type],'User-entered information. Not an AI analysis or contractor recommendation.','',...quotes.flatMap((q,i)=>[q.name||`Quote ${i+1}`,`Stated total: ${moneyCents(q.price)!==null ? '$'+q.price.trim():q.price.trim()?'Invalid amount — verify source':'Not entered'} (${q.pricing})`,...(q.priceSource?[`Price source: ${q.priceSource}`]:[]),...itemsFor(type).map(item=>`${item.label}: ${q.items[item.id]?.status||'Unreviewed'}${q.items[item.id]?.evidence?' — '+q.items[item.id].evidence:''}`),'Questions to clarify:',...(questionsFor(q,type).length?questionsFor(q,type):['No questions generated. Unreviewed items still need checking.']),''])].join('\n');}
