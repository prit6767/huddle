import {contractTypes,type ContractType} from './catalog';
import {sampleDocument,validateAIReview,type ContractDocument} from './review';
import {sampleAnalysis} from './sample-analysis';
const extra={
 employment:['Any bonus awarded requires active employment on the payment date.','A payment condition','The example also requires the employee to still work there on payday.','When is the bonus paid and how are departures handled?','money'],
 lease:['The tenant must pay a $75 cleaning fee in addition to the security deposit.','A separate cleaning fee','The $75 charge is separate from the deposit.','Is the fee refundable and what cleaning does it cover?','money'],
 nda:['The receiving party must return all copies within ten days of a written request.','Returning copies','A written request starts the ten-day clock.','How should backups and archived copies be handled?','rights'],
 subscription:['Cancellation takes effect at the end of the paid period. No partial refund will be issued.','Timing of refunds','The example offers no money back for part of a billing period.','Can I still use the service through the paid period?','exit']
} as const;
export function exampleFor(key:string){
 if(!Object.hasOwn(extra,key))return {doc:sampleDocument,analysis:sampleAnalysis};
 const type=key as keyof typeof extra;
 const guide=contractTypes[type];
 const [text,title,plain,question,category]=extra[type];
 const doc:ContractDocument={type,role:'Example reader',filename:guide.short+' — fictional example',pasted:false,pages:[{page:1,text:guide.example+'\n\n'+text}]};
 const first={title:guide.topics[0],category:({lease:'dates',employment:'money',nda:'rights',subscription:'dates'} as const)[type],plainLanguage:guide.explanation,question:guide.question,evidence:[{page:1,excerpt:guide.example}]};
 const points=[{...first,title:'What the wording covers'},{title,category,plainLanguage:plain,question,evidence:[{page:1,excerpt:text}]}];
 return {doc,analysis:validateAIReview({summary:guide.explanation+' '+plain,overview:points.map(({title,plainLanguage,evidence})=>({title,plainLanguage,evidence})),findings:points.map((p,i)=>({...p,kind:'important_term',priority:i?'clarify':'review_first',explanation:'Compare this wording with the definitions and any exceptions in the full agreement.'})),limitations:['Fictional excerpts for practice. Your own text uses local keyword matching.']},doc)};
}
