import {itemsFor,moneyCents,type WorksheetQuote} from './worksheet';
import type {ProjectType} from './project-types';
export function scopeDiffers(quotes:WorksheetQuote[],id:string){
 return new Set(quotes.map(q=>JSON.stringify([q.items[id]?.status||'Unreviewed',(q.items[id]?.evidence||'').trim().replace(/\s+/g,' ')]))).size>1;
}
export function worksheetProgress(quotes:WorksheetQuote[],type:ProjectType){
 const items=itemsFor(type);
 const reviewed=quotes.reduce((n,q)=>n+items.filter(i=>q.items[i.id]?.status&&q.items[i.id].status!=='Unreviewed').length,0);
 return {named:quotes.filter(q=>q.name.trim()).length,prices:quotes.filter(q=>moneyCents(q.price)!==null).length,invalidPrices:quotes.filter(q=>q.price.trim()&&moneyCents(q.price)===null).length,reviewed,total:quotes.length*items.length,nextScope:items.find(i=>quotes.some(q=>!q.items[i.id]||q.items[i.id].status==='Unreviewed'))};
}
