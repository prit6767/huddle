import {contractTypes, type ContractType} from './catalog';

export const terms = [
 ['Prior to','Before something happens.'],
 ['Notwithstanding','Even if another part of the agreement says something different.'],
 ['In perpetuity','With no stated end date.'],
 ['Upon receipt','When something is received. Check what counts as receipt.'],
 ['At its sole discretion','One party chooses. Look for limits on that choice.'],
 ['Pro rata','A share based on a proportion, such as the part of a month used.'],
 ['Non-refundable','The wording says the payment will not be returned. Look for exceptions.'],
 ['Written notice','A message in writing. Check the allowed delivery methods.'],
 ['Automatic renewal','The agreement continues without a new signature unless the stated conditions stop it.'],
 ['Subject to','Another condition or rule may change what follows.'],
 ['Without limitation','The examples listed may not be the full list.'],
 ['Shall','Often signals something someone must do. Check who and when.'],
] as const;

const signals:Partial<Record<ContractType,RegExp>>={
 employment:/\b(employment agreement|employee|employer|base salary)\b/i,
 lease:/\b(landlord|tenant|residential lease)\b/i,
 subscription:/\b(subscription|membership|billing cycle)\b/i,
 freelance:/\b(freelancer|freelance|design services)\b/i,
 nda:/\b(non[- ]disclosure agreement|disclosing party|receiving party)\b/i,
 contractor:/\b(construction contract|change order|subcontractor)\b/i,
 services:/\b(service agreement|service provider)\b/i
};
export function suggestType(text:string):ContractType {
 const hits=(Object.keys(signals) as ContractType[]).filter(k=>signals[k]?.test(text));
 return hits.length===1?hits[0]:'other';
}
export function noticeDate(date:string,days:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{1,4}$/.test(days))return '';
 const start=new Date(date+'T00:00:00Z');
 if(!Number.isFinite(+start)||start.toISOString().slice(0,10)!==date)return '';
 start.setUTCDate(start.getUTCDate()-Number(days));
 return start.getUTCFullYear()>0?start.toISOString().slice(0,10):'';
}
export function checklist(type:ContractType){
 const guide=contractTypes[type];
 return [guide.name+' · Huddle reading checklist',...guide.topics.map(t=>'☐ '+t),'☐ Check dates, names and amounts against the original.','☐ Collect the attachments and later changes.','☐ Ask in writing: '+guide.question,'https://huddle-hq.com/contracts/'+type].join('\n\n');
}
