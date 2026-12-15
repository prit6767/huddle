import {itemsFor,type Status,type WorksheetQuote} from './worksheet';
import type {ProjectType} from './project-types';
import type {SourcePage} from './local-quotes';

const terms:Record<string,string[]>={
 work:['scope','quantity','quantities','square feet','sq ft','installation'],materials:['materials','equipment','model','brand'],removal:['cleanup','clean up','debris','disposal','removal'],permits:['permit','permits','inspection','inspections'],repairs:['unforeseen','unexpected','concealed','additional repairs','damage'],allowances:['allowance','allowances','optional','option','upgrade'],tax:['tax','taxes','fee','fees'],warranty:['warranty','warranties','guarantee'],schedule:['schedule','start date','completion','duration','lead time'],payment:['deposit','payment','payments','change order','balance due'],
 'hvac-models':['model','seer','capacity','efficiency'],'hvac-sizing':['sizing','load calculation','home assessment'],'hvac-ducts':['duct','ductwork','airflow'],'hvac-controls':['thermostat','controls'],'hvac-handover':['startup','commissioning','handover'],
 'roof-system':['shingle','shingles','underlayment','roof covering'],'roof-removal':['tear off','tear-off','layers','disposal'],'roof-deck':['decking','sheathing','concealed damage'],'roof-details':['flashing','ventilation','vents'],'roof-protection':['protection','cleanup','debris'],
 'plumbing-fixtures':['fixture','fixtures','shutoff','connections'],'plumbing-access':['access','restoration','patching'],'plumbing-testing':['leak test','pressure test','cleanup'],
 'electrical-circuits':['circuit','circuits','panel'],'electrical-devices':['outlet','outlets','switches','fixtures'],'electrical-restoration':['patching','painting','wall openings'],
 'remodeling-plans':['plans','measurements','rooms'],'remodeling-finishes':['finishes','selections','allowance'],'remodeling-coordination':['subcontractor','subcontractors','coordination'],
 'painting-prep':['sanding','priming','preparation'],'painting-coats':['coats','paint','finish'],'painting-areas':['walls','ceilings','trim','protection'],
 'flooring-product':['flooring','transitions','waste allowance'],'flooring-subfloor':['subfloor','leveling','moisture'],'flooring-furniture':['furniture','trim','reconnection'],
 'moving-inventory':['inventory','pickup','delivery'],'moving-access':['stairs','elevator','parking','storage'],'moving-packing':['packing','unpacking','damage'],
 'solar-system':['panel','panels','inverter','system size'],'solar-connection':['utility','interconnection','connection'],'solar-assumptions':['incentive','incentives','financing','credit']
};
export type ScopeEvidence={id:string;itemId:string;page:number;excerpt:string;start:number;end:number;ocr:boolean};
export function suggestScopeEvidence(pages:SourcePage[],type:ProjectType){
 return itemsFor(type).map(item=>{
  const words=terms[item.id]||[];const matches:ScopeEvidence[]=[];
  if(!words.length)return {...item,matches};
  const pattern=new RegExp(`\\b(?:${words.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})\\b`,'gi');
  for(const page of pages){
   pattern.lastIndex=0;let match:RegExpExecArray|null;
   while((match=pattern.exec(page.text))&&matches.length<3){
    if(matches.some(m=>m.page===page.page&&match!.index>=m.start&&match!.index<m.end))continue;
    const start=Math.max(0,match.index-160);const end=Math.min(page.text.length,match.index+match[0].length+240);
    matches.push({id:`${item.id}:${page.page}:${start}`,itemId:item.id,page:page.page,start,end,excerpt:page.text.slice(start,end),ocr:page.method==='ocr'});
   }
   if(matches.length===3)break;
  }
  return {...item,matches};
 });
}
/** Evidence appends only after user action. No status is inferred from matching words. */
export function appendScopeEvidence(quote:WorksheetQuote,candidate:ScopeEvidence,filename:string,status:Status):WorksheetQuote{
 const note=`${filename}, page ${candidate.page}${candidate.ocr?' (OCR — verify original)':''}: “${candidate.excerpt}”`;
 const previous=quote.items[candidate.itemId]?.evidence||'';
 const evidence=previous.includes(note)?previous:[previous,note].filter(Boolean).join('\n\n');
 if(evidence.length>1500)throw Error('This source note would exceed 1,500 characters. Shorten the existing note before adding it.');
 return {...quote,items:{...quote.items,[candidate.itemId]:{status,evidence}}};
}
