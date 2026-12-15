import {simplify,type Point} from './scan';
import type {ContractDocument} from './review';

export const modes=['Explain','Summarize','Check','Reply'] as const;
export type Mode=typeof modes[number];
export const samples=[
 ['Email','Hi Sam, the interview has been rescheduled to Thursday at 3 pm. Please confirm your availability by noon tomorrow. We will send the meeting link separately.'],
 ['Assignment','For the final assignment, submit a 500-word essay by Friday at 5 pm. Include two sources and upload the PDF to the class portal. Late submissions require prior approval.'],
 ['Bill','Your balance due is $84.50 by March 12. A late fee of $10 applies for each overdue invoice.'],
 ['Message','Your account will be suspended today. Click this link immediately and send us your verification code to retain access.']
] as const;

const request=/\b(?:please|can you|could you|would you|let me know|rsvp|need you to|must|required to)\b|^(?:confirm|submit|send|reply|upload|include|bring|complete|respond)\b|\?$/i;
const timing=/\b(?:today|tomorrow|tonight|deadline|due|before|no later than|by|within|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}:\d\d|\d+\s*(?:am|pm))\b/i;
const changes=/\b(?:rescheduled|postponed|moved to|cancell?ed|changed|delayed|extended|instead|updated)\b/i;
const money=/[$£€]\s*\d|\b(?:payment|invoice|refund|balance|fee)\b/i;
const plain:[RegExp,string][]=[
 [/\bplease be advised that\s+/gi,''],[/\b(?:at this point in time|at the present time)\b/gi,'now'],
 [/\b(?:in order to|for the purpose of being able to)\b/gi,'to'],[/\bdue to the fact that\b/gi,'because'],
 [/\bare required to\b/gi,'must'],[/\bconfirm your availability\b/gi,'say if you can make it'],
 [/\bhas been rescheduled to\b/gi,'has moved to'],[/\bprior approval\b/gi,'permission in advance'],
 [/\bASAP\b/g,'as soon as possible'],[/\bEOD\b/g,'end of day'],[/\bRSVP\b/g,'please respond']
];
function explain(text:string){
 const line=plain.reduce((s,[pat,to])=>s.replace(pat,to),text);
 return simplify(line||text);
}
export function everyday(doc:Pick<ContractDocument,'pages'>,points:Point[]){
 const text=doc.pages.map(p=>p.text).join('\n');
 const kind=/\b(?:assignment|homework|essay|syllabus)\b/i.test(text)?'Assignment':
 /\b(?:lease|agreement|landlord|contract|tenant)\b/i.test(text)?'Agreement':
 /\b(?:invoice|balance due|amount due|billing statement)\b/i.test(text)?'Bill':
 /\b(?:meeting|appointment|interview|rescheduled)\b/i.test(text)?'Schedule':
 /\b(?:subject:|dear|hi|hey|hello|reply|message)\b/i.test(text)||text.includes('?')?'Message':'Text';
 const seen=new Set<string>();
 const lines=doc.pages.flatMap(({page,text})=>text.split(/\n+|(?<=[.!?])\s+/).flatMap(raw=>{
  const excerpt=raw.trim();
  if(!excerpt||seen.has(excerpt))return [];
  seen.add(excerpt);
  const action=request.test(excerpt),date=timing.test(excerpt),cost=money.test(excerpt),change=changes.test(excerpt);
  const score=Number(action)*5+Number(date)*3+Number(cost)*3+Number(change)*5+Number(/\b(?:unless|except|however|otherwise)\b/i.test(excerpt))*3;
  const label=change?'Change':action?'Request':cost?'Amount':date?'Timing':'Passage';
  return [{page,excerpt,label,score}];
 }));
 const ranked=lines.map((l,i)=>({...l,i,score:l.score+(i===0&&l.excerpt.length>22?2:0)})).sort((a,b)=>b.score-a.score);
 const selected=ranked.slice(0,3).sort((a,b)=>a.i-b.i).map(line=>{
  const short=line.excerpt.length>360?line.excerpt.slice(0,350)+'…':line.excerpt;
  const wording=short===line.excerpt?explain(short):short;
  return {...line,short,wording};
 });
 const key=ranked[0];
 const risk=points.find(p=>['Private information','Unusual payment','Urgent link'].includes(p.title));
 const question=risk?'Can you confirm whether this request came from your team and how I can verify it independently?':
 points.find(p=>p.watch)?.question||
 (kind==='Assignment'?'Could you confirm the submission requirements and where to turn it in?':
 kind==='Schedule'?'Could you confirm the time zone and where we’ll meet?':
 kind==='Bill'?'Could you send an itemized breakdown of the total and confirm the due date?':
 key&&timing.test(key.excerpt)?'Could you confirm the exact deadline and what you need from me?':
 key&&request.test(key.excerpt)?'Could you clarify what you need from me and when?':
 'Could you clarify what you’d like me to do next?');
 const subject=kind==='Assignment'?'the assignment':kind==='Schedule'?'the schedule':kind==='Bill'?'the bill':kind==='Agreement'?'the agreement':'your message';
 const replies=risk?[question,'Is there a request on my account that I should review?']:
 ['Thanks for sending '+subject+'. '+question,'Thanks for sending '+subject+'. I need a little time to look it over before I can respond.'];
 return {kind,selected,risk:!!risk,replies,summary:selected.map(x=>x.short).join(' '),count:lines.length};
}
