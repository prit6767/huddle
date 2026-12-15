import {itemsFor,moneyCents,type WorksheetQuote} from './worksheet';
import type {ProjectType} from './project-types';
export function comparisonOverview(quotes:WorksheetQuote[],type:ProjectType){
 const items=itemsFor(type);
 const differences=items.filter(item=>new Set(quotes.map(q=>q.items[item.id]?.status||'Unreviewed')).size>1);
 const contractors=quotes.map(q=>({id:q.id,unreviewed:items.filter(i=>!q.items[i.id]||q.items[i.id].status==='Unreviewed').length,questions:items.filter(i=>['Excluded','Not specified','Unclear'].includes(q.items[i.id]?.status)).length}));
 const prices=quotes.map(q=>moneyCents(q.price)).filter((p):p is number=>p!==null);
 return {differences,contractors,spread:prices.length>1?Math.max(...prices)-Math.min(...prices):null,unknownPrices:quotes.length-prices.length,pricingModelsDiffer:new Set(quotes.map(q=>q.pricing)).size>1};
}
// Neutralize formula prefixes when opening user-authored text in spreadsheet software.
function cell(value:string){const safe=/^[\s]*[=+@-]/.test(value)?`'${value}`:value;return '"'+safe.replaceAll('"','""')+'"';}
export function comparisonCsv(quotes:WorksheetQuote[],type:ProjectType){
 const rows=[['Scope item',...quotes.map((q,i)=>q.name||`Quote ${i+1}`)],['Stated total (USD)',...quotes.map(q=>moneyCents(q.price)!==null?q.price:'Unknown / invalid')],['Price source',...quotes.map(q=>q.priceSource||'')],['Pricing model',...quotes.map(q=>q.pricing)],...itemsFor(type).flatMap(item=>[[item.label,...quotes.map(q=>q.items[item.id]?.status||'Unreviewed')],[`${item.label} — source notes`,...quotes.map(q=>q.items[item.id]?.evidence||'')]])];
 return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n');
}
