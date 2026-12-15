import {moneyCents,type WorksheetQuote} from './worksheet';
export type SourcePage={page:number;text:string;method?:'text'|'ocr';confidence?:number};
export type PriceCandidate={amount:string;page:number;excerpt:string};
/** Suggestions are literal labeled USD totals, never sums or scope judgments. */
export function totalCandidates(pages:SourcePage[]):PriceCandidate[]{
 const candidates:PriceCandidate[]=[];
 for(const page of pages)for(const line of page.text.split('\n')){
  const match=line.trim().match(/^(?:grand total|project total|total price|total estimate|total cost|total)\s*[:=]?\s*(?:USD\s*)?\$\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{2})?\s*(?:USD)?\s*$/i);
  if(!match)continue;
  const amount=match[1].replaceAll(',','')+(match[2]||'');
  if(moneyCents(amount)!==null)candidates.push({amount,page:page.page,excerpt:line.trim()});
 }
 return candidates.slice(0,20);
}
export function reviewedQuote(q:WorksheetQuote,confirmed:boolean){return confirmed&&!!q.name.trim()&&(!q.price.trim()||moneyCents(q.price)!==null);}
