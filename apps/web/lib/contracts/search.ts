import type {ContractDocument} from './review';

// Literal search keeps offsets into the original, including wrapped lines.
export function sourceMatches(pages:ContractDocument['pages'],query:string){
 const words=query.trim().split(/\s+/);
 if(!words[0])return [];
 const pattern=new RegExp(words.map(word=>word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+'),'giu');
 const results:{page:number;start:number;end:number}[]=[];
 for(const page of pages){
  for(const match of page.text.matchAll(pattern)){
   results.push({page:page.page,start:match.index,end:match.index+match[0].length});
   if(results.length===500)return results;
  }
 }
 return results;
}

export type Citation={page:number;excerpt:string};
export function locate(page:ContractDocument['pages'][number],citation?:Citation|null){
 if(!citation||citation.page!==page.page||!citation.excerpt.trim())return;
 const start=page.text.indexOf(citation.excerpt);
 if(start<0||page.text.indexOf(citation.excerpt,start+1)>=0)return;
 return {start,end:start+citation.excerpt.length};
}
