'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, FileText, Pause, Play } from 'lucide-react';
import { sampleQuotes, money } from '@/lib/quotes';

const chapters = [
  { title:'Three quotes. Three different stories.', text:'A lower price is a starting point. It does not tell you whether the same work is included.', label:'Gather the details' },
  { title:'Put the same work on the same line.', text:'Compare removal, repairs, permits, and warranties. Keep “not mentioned” separate from “excluded.”', label:'Compare the scope' },
  { title:'A detail worth a second look.', text:'Oak & Ridge includes three sheets of decking. Additional sheets cost $95 each, with owner approval. That allowance matters.', label:'Read the evidence' },
  { title:'Leave with a better question.', text:'Get clarity in writing before you agree. Specific questions make the next conversation easier.', label:'Ask with confidence' },
];
const question='For decking repairs, please confirm the included amount and how any additional work is approved.';

export function LandingStory() {
  const root=useRef<HTMLElement>(null);
  const [active,setActive]=useState(0);
  const [follow,setFollow]=useState(true);
  const [copied,setCopied]=useState('');
  useEffect(()=>{
    if(!follow || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
      if(visible[0]) setActive(Number((visible[0].target as HTMLElement).dataset.chapter));
    },{rootMargin:'-20% 0px -35% 0px',threshold:[0,.3,.6]});
    root.current?.querySelectorAll('[data-chapter]').forEach(node=>observer.observe(node));
    return ()=>observer.disconnect();
  },[follow]);
  async function copy(){try{await navigator.clipboard.writeText(question);setCopied('Copied to clipboard.');}catch{setCopied('Select the question above to copy it.');}}
  return <section className="quote-story" ref={root} aria-labelledby="story-heading">
    <div className="story-heading"><span className="eyebrow">A WALK THROUGH THE DETAILS</span><h2 id="story-heading">See the difference.<br/><em>Before you decide.</em></h2><p>Follow a fictional roofing comparison from price to source. Your own documents use local text reading and manual review.</p></div>
    <div className="story-layout">
      <div className="story-chapters">{chapters.map((chapter,i)=><article data-chapter={i} key={chapter.title}><span className="eyebrow">0{i+1} / {chapter.label}</span><h3>{chapter.title}</h3><p>{chapter.text}</p><button className="text-button" onClick={()=>{setFollow(false);setActive(i);}}>Show this step <ArrowRight size={16}/></button></article>)}</div>
      <div className="story-stage"><div className="story-controls"><span>FICTIONAL EXAMPLE</span><button aria-pressed={follow} onClick={()=>setFollow(!follow)}>{follow?<Pause size={14}/>:<Play size={14}/>} {follow?'Pause scroll updates':'Follow scroll'}</button></div>
        <div className="story-tabs" role="group" aria-label="Example steps">{chapters.map((chapter,i)=><button key={chapter.label} aria-pressed={active===i} onClick={()=>{setFollow(false);setActive(i);}}><span>0{i+1}</span>{chapter.label}</button>)}</div>
        <div className={`story-canvas scene-${active}`}>
          <div className="story-papers">{sampleQuotes.map((quote,i)=><div className="story-paper" key={quote.id}><FileText size={20}/><small>QUOTE {String.fromCharCode(65+i)}</small><strong>{quote.company}</strong><b>{money(quote.priceCents)}</b><span className="paper-rule"/><span className="paper-rule short"/><p>{quote.note}</p></div>)}</div>
          <div className="story-result" key={active}>
            {active===0&&<><span className="eyebrow">LOOK BEYOND THE TOTAL</span><h3>$2,450 apart.</h3><p>But these quotes do not cover exactly the same scope. Let’s look closer.</p></>}
            {active===1&&<><h3>Decking repairs</h3><div className="story-scope"><p><Check size={16}/> Oak & Ridge <strong>3 sheets included</strong></p><p><span aria-hidden="true">—</span> Summit <strong>Excluded</strong></p><p><Check size={16}/> Cedar <strong>5 sheets included</strong></p></div><p className="fine">A scope difference, not a contractor ranking.</p></>}
            {active===2&&<><span className="eyebrow">OAK & RIDGE · SAMPLE PAGE 2</span><blockquote>“Includes replacement of up to <mark>3 sheets of decking.</mark> Additional sheets <mark>$95 each,</mark> subject to owner approval.”</blockquote><p className="fine">Original wording from our fictional example.</p></>}
            {active===3&&<><span className="eyebrow">YOUR NEXT CONVERSATION</span><h3>Ask before you agree.</h3><p className="story-question">{question}</p><button className="text-button" onClick={copy}><Copy size={16}/> Copy this question</button><p role="status" className="fine">{copied}</p></>}
          </div>
        </div>
        <Link href="/tools/quote-worksheet" className="story-next">Do this with your own quotes <ArrowRight size={17}/></Link>
      </div>
    </div>
  </section>;
}
