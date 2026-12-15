'use client';
import {trackToolUse} from '@/lib/tool-usage';
import {useState} from 'react';
import {ArrowUpRight,Check,FileText} from 'lucide-react';
import {scan,trial} from '@/lib/contracts/scan';
const examples=scan({pages:[{page:1,text:trial}]});
export function ContractPreview(){
 const [index,setIndex]=useState(0);
 const example=examples[index];
 return <div className="cr-preview">
  <div className="cr-preview-top"><span><FileText size={17}/> Gym membership</span><small>FICTIONAL EXAMPLE</small></div>
  <div className="cr-preview-tabs" role="group" aria-label="Example terms">{examples.map((x,i)=><button key={x.title} aria-pressed={i===index} onClick={()=>{setIndex(i);void trackToolUse('demo_interacted')}}>{['Renewal','Cancellation','Price'][i]}</button>)}</div>
  <div className="cr-preview-content" key={index} aria-live="polite">
   <span className="cr-kicker">ORIGINAL WORDING</span><blockquote>“<mark>{example.excerpt}</mark>”</blockquote>
   <div className="cr-preview-note"><span><Check size={15}/> In plain English</span><h3>{example.plain}</h3><p>{example.why}</p></div>
   <div className="cr-preview-question"><small>A QUESTION TO ASK</small><p>{example.question}</p></div>
  </div>
  <a className="cr-preview-bottom" href="#start-review">Scan your document <ArrowUpRight size={18}/></a>
 </div>
}
