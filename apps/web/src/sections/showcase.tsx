'use client';
import {useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,Bookmark} from 'lucide-react';
import {samples,everyday,type Mode} from '@/lib/contracts/everyday';
import {scan} from '@/lib/contracts/scan';
import {trackToolUse} from '@/lib/tool-usage';

const previews=samples.map(([label,text],i)=>{
 const doc={pages:[{page:1,text}]};
 const points=scan(doc);
 const brief=everyday(doc,points);
 const mode:Mode=(['Explain','Summarize','Reply','Check'] as const)[i];
 const result=mode==='Explain'?brief.selected.map(l=>l.wording).join(' '):
  mode==='Summarize'?brief.summary:mode==='Check'?points.find(p=>p.title==='Private information')?.why:brief.replies[0];
 return {label,text,mode,result};
});
export type OpenSample=(text:string,mode:Mode)=>void;
export function Examples({open}:{open:OpenSample}){
 const [index,setIndex]=useState(0);
 const current=previews[index];
 const detail=['noon tomorrow','Friday at 5 pm','$84.50','verification code'][index];
 const [before,after]=current.text.split(detail);
 return <section className="reader-example wrap" id="examples">
  <div className="example-head"><h2>See it in action.</h2>
   <div className="tabs" role="group" aria-label="Example text">{previews.map(({label},i)=><button key={label} aria-label={label+" preview"} aria-pressed={index===i} onClick={()=>{setIndex(i);trackToolUse('demo_interacted')}}>{label}</button>)}</div>
  </div>
  <div className="example-pair" aria-live="polite">
   <article><small>Fictional {current.label}</small><p>{before}<mark>{detail}</mark>{after}</p></article>
   <article><small>{current.mode}{current.mode==='Reply'?' · Draft':''}</small><p>{current.result}</p>
    <button onClick={()=>open(current.text,current.mode)}>Open in reader <ArrowUpRight size={17}/></button>
   </article>
  </div>
 </section>
}

const stories=[
 ['Messages','How do I reply to a change of plans?','reply-to-a-rescheduled-meeting','Separate the new meeting time from the deadline to confirm.'],
 ['School','What exactly do I have to turn in?','read-an-assignment','Turn an assignment into a short submission checklist.'],
 ['Screenshots','What might a screenshot leave out?','read-a-screenshot','Check the cropped edges, dates and extracted text.'],
 ['Subscriptions','When do I need to cancel?','subscription-auto-renewal-checklist','Work back from the renewal date to find the notice period.']
];
export function Stories(){
 const row=useRef<HTMLDivElement>(null);
 function move(direction:number){
  const el=row.current!;
  const step=el.children[1].getBoundingClientRect().left-el.children[0].getBoundingClientRect().left;
  const end=el.scrollWidth-el.clientWidth;
  el.scrollTo({left:direction<0&&el.scrollLeft<2?end:direction>0&&el.scrollLeft>end-2?0:el.scrollLeft+direction*step,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 }
 return <section className="customer-stories-root wrap">
  <span className="eyebrow"><Bookmark/>Huddle Journal</span>
  <div className="row-head"><h2>Questions worth asking</h2><a href="/blog">All articles <ArrowRight size={16}/></a></div>
  <div className="row" ref={row}>{stories.map(([tag,title,slug,copy])=><a key={slug} href={'/blog/'+slug}><small>{tag}</small><h3>{title}</h3><p>{copy}</p><strong>Read the guide <ArrowUpRight size={17}/></strong></a>)}</div>
  <div className="controls"><button aria-label="Previous articles" onClick={()=>move(-1)}><ArrowLeft/></button><button aria-label="Next articles" onClick={()=>move(1)}><ArrowRight/></button></div>
 </section>
}
