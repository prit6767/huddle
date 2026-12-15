import type {AIReview,ContractDocument} from './review';
import type {Point} from './scan';

export type Scope='flags'|'full';
export function reviewInput(doc:ContractDocument,points:Point[],scope:Scope){
 const pages=doc.pages.flatMap(({page,text})=>{
  if(scope==='full')return [{page,text}];
  const excerpts=[...new Set(points.filter(p=>p.watch&&p.page===page).map(p=>p.excerpt))];
  excerpts.sort((a,b)=>text.indexOf(a)-text.indexOf(b));
  return excerpts.length?[{page,text:excerpts.join('\n\n')}]:[];
 });
 // Neither local file metadata nor notes belong in a provider request.
 return {type:doc.type,role:doc.role,pages,filename:'',pasted:true};
}

export function reviewMarkers(review:AIReview){
 return review.findings.flatMap((finding,index)=>finding.evidence.map(e=>({
  ...e, title:finding.title,watch:finding.priority!=='understand',findingId:String(index)
 })));
}
