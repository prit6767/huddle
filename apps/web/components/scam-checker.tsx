'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowRight,LockKeyhole,Paperclip,ShieldAlert,Search,ArrowUpRight,UserCheck,FileCheck2} from 'lucide-react';
import {checkScam,examples} from '@/lib/scam';
import {trackToolUse} from '@/lib/tool-usage';

import {SampleButtons,ScamSections} from '@/src/sections/scam-home';
const normalized=(s:string)=>s.toLowerCase().replace(/\s/g,'');
const advice={
 'Likely scam':'Stop here. Don’t reply, follow links, send money or share codes.',
 'Suspicious':'Pause before responding. Check the request with the sender through a contact you already trust.',
 'Not enough information':'Add the surrounding message and who it claims to be from. Leave out passwords and personal details.',
 'No clear scam signs':'The checker didn’t spot a familiar pattern. Scams can still look ordinary. Verify unexpected requests before acting.',
};
type Scan=ReturnType<typeof checkScam> & {sample?:string, count?:boolean};

export function ScamChecker(){
 const [dragging,setDragging]=useState(false);
 const [text,setText]=useState('');
 const [scan,setScan]=useState<Scan|null>(null);
 const [status,setStatus]=useState('');
 const [error,setError]=useState('');
 const input=useRef<HTMLTextAreaElement>(null);
 const result=useRef<HTMLHeadingElement>(null);
 const job=useRef<AbortController|null>(null);
 function cancel(){job.current?.abort();job.current=null;setStatus('')}
 useEffect(()=>()=>job.current?.abort(),[]);
 useEffect(()=>{
   function start(e:MouseEvent){
    if(e.target instanceof Element && e.target.closest('a[href="#checker"],a[href="/#checker"]'))edit();
   }
   document.addEventListener('click',start);
   return ()=>document.removeEventListener('click',start);
 },[]);
 useEffect(()=>{
   if(!scan)return;
   result.current?.focus({preventScroll:true});
   result.current?.closest('#checker')?.scrollIntoView({block:'start'});
   if(scan.count)void trackToolUse('contract_scanned');
 },[scan]);
 function edit(clear=false){
   cancel();setScan(null);setError('');
   if(clear)setText('');
   requestAnimationFrame(()=>input.current?.focus());
 }
 async function read(file:File){
   cancel();setError('');
   const controller=new AbortController();job.current=controller;
   setStatus('Reading on your device…');
   try{
     const {readLocalDocument}=await import('@/lib/read-local-document');
     if(controller.signal.aborted)return;
     const pages=await readLocalDocument(file,msg=>{if(!controller.signal.aborted)setStatus(msg)},controller.signal);
     const extracted=pages.map(p=>p.text).join('\n').trim();
     if(controller.signal.aborted)return;
     if(!extracted)throw Error('No text found. Try a clearer image or paste the message.');
     setText(old=>[old,extracted].filter(Boolean).join('\n'));
     requestAnimationFrame(()=>input.current?.focus());
   }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:'Could not read this file. Try pasting text.')}
   finally{if(job.current===controller)cancel()}
 }
 const tooLong=text.length>120000;
 function trySample(i:number){
   const sample=examples[i].text;
   cancel();setScan({...checkScam(sample),sample});void trackToolUse('demo_interacted');
 }
 return <div className="home-intro">
 <div className="build-what-runs-your-root finder" id="checker">
 <div className={scan?'finder-main':'finder-hero'}>
 {!scan?<><div>
 <button className="demo-pill" onClick={()=>trySample(0)}><b>Demo</b> See a sample check <ArrowRight size={16}/></button>
 <h1>Is this a <em>scam?</em></h1>
 <p>Paste a suspicious message or drop in a screenshot. See what looks off and how to check it.</p>
 <SampleButtons choose={trySample}/>
 </div>
 <form id="check" data-drag={dragging} onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setDragging(false)}} onDrop={e=>{e.preventDefault();setDragging(false);const file=e.dataTransfer.files[0];if(file)void read(file);else if(!status){const dropped=e.dataTransfer.getData('text/plain');if(dropped){setError('');setText(current=>[current,dropped].filter(Boolean).join('\n'))}}}} onSubmit={e=>{
   e.preventDefault();if(!text.trim()||tooLong||status)return;
   const sample=examples.find(x=>normalized(x.text)===normalized(text))?.text;
   setScan({...checkScam(text),sample,count:!sample&&e.nativeEvent.isTrusted&&text.trim().length>=15});
 }}>
 <label className="scam-label" htmlFor="scam-input">What did you receive?</label>
 <textarea id="scam-input" ref={input} onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}}} value={text} readOnly={!!status} autoComplete="off" spellCheck={false} placeholder="Paste a message, link or screenshot here…" onChange={e=>{setText(e.target.value);setError('')}} onPaste={e=>{const f=e.clipboardData.files[0];if(f){e.preventDefault();void read(f)}}}/>
 {text&&<div className="finder-row"><small>Leave out passwords, codes and account numbers.</small><button type="button" onClick={()=>edit(true)}>Clear</button></div>}
 {status&&<div role="status">{status} <button type="button" onClick={cancel}>Cancel</button></div>}
 {(error||tooLong)&&<div role="alert">{tooLong?'Use up to 120,000 characters.':error}</div>}
 <div className="finder-row"><label className="attach"><Paperclip size={17}/>Add file<input type="file" disabled={!!status} accept=".txt,.pdf,.png,.jpg,.jpeg,.webp,.heic,.heif" onChange={e=>{const file=e.target.files?.[0];if(file)void read(file);e.target.value=''}}/></label>
 <button className="go" disabled={!text.trim()||!!status||tooLong}>Check for scams <ArrowRight size={18}/></button></div>
 </form>
 <div className="home-trust"><a href="/privacy"><LockKeyhole/>On your device</a><span><UserCheck/>No signup</span><a href="#formats"><FileCheck2/>Supported files</a></div></>:<>
 <div>
 <span className="eyebrow">{scan.findings.length?<ShieldAlert size={18}/>:<Search size={18}/>}{scan.sample?'Fictional example':'Your scam check'}</span>
 <h1 ref={result} tabIndex={-1} className="verdict">{scan.verdict}</h1>
 <p>{advice[scan.verdict]}</p>
 <div className="next-action"><strong>What to do next</strong><p>{scan.nextStep}</p><a href="#help">Already clicked or paid? <ArrowUpRight size={15}/></a></div>
 <small>Huddle checks wording. It can’t verify senders or websites.</small>
 <div className="finder-row"><button className="go" onClick={()=>edit(!scan.sample)}>{scan.sample?'Check my message':'New check'} <ArrowRight size={17}/></button>
 {!scan.sample&&<button onClick={()=>edit()}>Edit message</button>}</div>
 </div>
 <article>
 <h2>{scan.findings.length?'What stood out':'What we checked'}{scan.findings.length>0&&<span>{scan.findings.length}</span>}</h2>
 {scan.sample&&<blockquote>{scan.sample}</blockquote>}
 {scan.findings.map(f=><section key={f.title}><strong>{f.title}</strong><div className="evidence">{f.before}<mark>{f.quote}</mark>{f.after}</div><p>{f.why}</p></section>)}
 {!scan.findings.length&&<p>We looked for common requests for codes or money, urgent threats, delivery problems and prize claims.</p>}
 {scan.link&&<p>Links were not opened or verified.</p>}
 <a href="/methodology">How Huddle checks messages <ArrowRight size={16}/></a>
 </article>
 </>}
 </div>
 </div>
 <ScamSections choose={trySample}/>
 </div>
}
