'use client';
import {Elias} from '@/components/ui/elias-author-hero';
import {landings,type Topic} from '@/lib/contracts/landings';
import {trial} from '@/lib/contracts/scan';
import {trackToolUse} from '@/lib/tool-usage';
import {ChevronDown} from 'lucide-react';

const home={
 title:'Document',example:trial,
 takeaway:'You pay $29 a month, but the membership renews for a year. Leaving early costs $75.',
 question:'What date do I need to give written notice by?'
};
const titles={
 lease:['Check your','lease.','Find deposits, extra charges and move-out deadlines.'],
 employment:['Check your','job offer.','Look for pay conditions, repayments and limits on future work.'],
 subscription:['Check your','subscription.','Find renewal dates, cancellation rules and exit fees.'],
 fees:['Check for','extra fees.','See when a charge applies and what to ask about it.'],
 home:['Make sense','of anything.','Paste a message or add a screenshot or document. Check the details and draft a reply.']
};
export function HuddleHero({topic}:{topic?:Topic}){
 const [first,last,description]=titles[topic||'home'];
 return <div className="scanner-copy">
  <Elias headlineOnly name={{first,last}} motion={{letterStagger:0.018}}/>
  <p>{description}</p>
 </div>
}
export function ScanExample({topic}:{topic?:Topic}){
 const page=topic?landings[topic]:home;
 return <details className="scan-example" onToggle={e=>{if(e.currentTarget.open)void trackToolUse('demo_interacted')}}>
  <summary>See an example <ChevronDown size={16}/></summary>
  <div>
   <strong>Sample wording</strong>
   <blockquote>“{page.example}”</blockquote>
   <strong>In plain English</strong>
   <p>{page.takeaway}</p>
   <strong>What to ask</strong>
   <p>{page.question}</p>
  </div>
 </details>
}
