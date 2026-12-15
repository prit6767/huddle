'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,Bookmark,Check,FileText,Flag,Highlighter,MessagesSquare,ScanLine} from 'lucide-react';
import {landings} from '@/lib/contracts/landings';
import {trackToolUse} from '@/lib/tool-usage';
import {examples} from './intro';

export function Examples(){
 const [index,setIndex]=useState(0);
 useEffect(()=>{
  function readHash(){
   const i=examples.findIndex(x=>location.hash==='#example-'+x.id);
   if(i>=0){setIndex(i);document.getElementById('examples')?.scrollIntoView()}
  }
  readHash();window.addEventListener('hashchange',readHash);
  return ()=>window.removeEventListener('hashchange',readHash);
 },[]);
 const {id,term,detail,label,icon:Icon}=examples[index];
 const sample=landings[id];
 return <section className="business-teams-build-on-root wrap" id="examples">
  {examples.map(x=><span className="anchor" key={x.id} id={'example-'+x.id}/>)}
  <span className="eyebrow"><ScanLine/>Fictional examples</span>
  <h2>See what a scan can uncover</h2>
  <div className="tabs" role="group" aria-label="Example documents">{examples.map((x,i)=><button key={x.id} aria-pressed={index===i} onClick={()=>{setIndex(i);history.replaceState(null,'','#example-'+x.id);trackToolUse('demo_interacted')}}>{x.label}</button>)}</div>
  <div className="showcase">
   <div className="sample-window" key={id} aria-live="polite">
    <div className="window-bar"><Icon/>{label} <span>Sample scan</span></div>
    <div className="sample-columns"><div><small><Flag/>What to check</small><h3>{term}</h3><p>{sample.takeaway}</p><a href={'/scan/'+id}>Scan my document <ArrowUpRight size={16}/></a></div>
    <div className="sheet"><small><FileText/>Original wording</small><p>{sample.example.split(detail)[0]}<mark>{detail}</mark>{sample.example.split(detail)[1]}</p></div></div>
   </div>
   <div className="floating"><small><MessagesSquare/>Ask before signing</small>{sample.question}</div>
  </div>
 </section>
}

const panels=[
 {root:'reshape-how-your-business',title:'Start with the wording',icon:ScanLine,items:[
  ['Paste a single clause','Copy the paragraph that’s hard to follow. A full contract is optional.','The plan automatically renews for one year unless canceled at least 30 days prior to renewal.'],
  ['Or add a document','Choose a PDF, a text file or a photo. Check extracted text for errors, especially names and numbers.','Membership agreement · Page 1']
 ]},
 {root:'run-critical-work-without',title:'Check the fine print',icon:Highlighter,items:[
  ['Spot the deadline','Huddle highlights familiar phrases and pulls out dates and amounts for you to check.','Cancel at least 30 days before renewal.'],
  ['Read it in context','Select a finding to see the exact passage. Look nearby for exceptions and any other conditions.','The plan automatically renews for one year unless canceled at least 30 days prior to renewal.']
 ]},
 {root:'get-more-work-done-with-ai',title:'Leave with the right questions',icon:Bookmark,items:[
  ['Save a question','Build a list of points to raise with the other person. Edit the wording to suit your conversation.','What is the last date I can cancel, and how do I get confirmation?'],
  ['Take your notes with you','Copy your questions or export your notes before closing the tab.','1. Confirm the deadline.\n2. Ask where to send notice.\n3. Request a written reply.']
 ]}
];
function Step({panel,number}:{panel:typeof panels[number];number:number}){
 const [active,setActive]=useState(0);
 const block=useRef<HTMLElement>(null);
 useEffect(()=>{
  const node=block.current!;
  const wide=matchMedia('(min-width:992px) and (min-height:680px) and (prefers-reduced-motion:no-preference)');
  let last=-1;
  function scroll(){
   if(!wide.matches)return;
   const rect=node.getBoundingClientRect();
   if(rect.bottom<0||rect.top>innerHeight)return;
   const next=rect.top<100-(rect.height-520)/2?1:0;
   if(next!==last){setActive(next);last=next}
  }
  scroll();window.addEventListener('scroll',scroll,{passive:true});
  return ()=>window.removeEventListener('scroll',scroll);
 },[]);
 const Icon=panel.icon;
 return <section ref={block} className={panel.root+'-root step wrap'}>
  <div className="pin">
   <div><small>0{number+1} / 03</small><h2>{panel.title}</h2>
    {panel.items.map(([title,description],i)=><button key={title} aria-pressed={i===active} onClick={()=>setActive(i)}>{title}<span>{description}</span></button>)}
   </div>
   <div className="diagram"><div className="node"><Icon/></div><div className="wire"/>
    <div key={active} className="step-card"><small>{panel.items[active][0]}</small><p>{panel.items[active][2]}</p></div>
    <div className="wire"/><div className="node"><Check size={17}/>{['Document ready','Renewal terms','Conversation notes'][number]}</div>
   </div>
  </div>
 </section>
}
export function Walkthrough(){return <div id="walkthrough">{panels.map((panel,i)=><Step key={panel.root} panel={panel} number={i}/>)}</div>}

const stories=[
 ['Payments','Is the deposit refundable?','contract-payment-terms-checklist','Check when payments are due and which costs might be added later.'],
 ['Subscriptions','When do I need to cancel?','subscription-auto-renewal-checklist','Work back from the renewal date to find the notice period.'],
 ['Freelance','How many revisions are included?','freelance-contract-deliverables-and-revisions','Find the boundary between an included edit and a new request.'],
 ['Attachments','Is part of the agreement missing?','contract-attachments-and-missing-references','Follow references to schedules, exhibits and policies before signing.']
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
