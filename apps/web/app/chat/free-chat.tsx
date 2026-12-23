'use client';
import {useEffect,useState} from 'react';
import {ChatGuide,topics} from './chat-guide';
import {z} from 'zod';
import {useRef} from 'react';
import {BookOpen,MapPin,PenLine,Lightbulb,Languages,RefreshCw,ArrowUp,Paperclip,Copy,Plus,LockKeyhole,X} from 'lucide-react';
import {moreStarters,starters,qualifiesForChat,languages,chatPrompt,withContext,type ChatTurn} from '@/lib/chat';
import {trackToolUse} from '@/lib/tool-usage';
type Provider='Huddle'|'Claude'|'Mistral';
type Quota={available:boolean,remaining:number,reset:string};
const response=z.object({available:z.boolean().optional(),remaining:z.number().int().min(0).max(5).optional(),reset:z.string().datetime().optional(),answer:z.string().optional(),error:z.string().optional()});
function quotaFrom(data:z.infer<typeof response>):Quota{
 return data.available&&data.reset&&data.remaining!==undefined?{available:true,remaining:data.remaining,reset:data.reset}:{available:false,remaining:0,reset:''};
}
const promptIcons=[BookOpen,MapPin,PenLine,Lightbulb,Languages];
export function FreeChat(){
 const [alternate,setAlternate]=useState(false);
 const [dragging,setDragging]=useState(false);

 const [history,setHistory]=useState<ChatTurn[]>([]);
 const [service,setService]=useState<Provider>('Huddle');
 const [language,setLanguage]=useState('Auto');
 const answered=useRef<Promise<boolean>|null>(null);
 const [quota,setQuota]=useState<Quota>();
 const [draft,setDraft]=useState('');
 const [status,setStatus]=useState('');
 const [error,setError]=useState('');
 const [copied,setCopied]=useState(-1);
 const [choice,setChoice]=useState<Provider>('Claude');
 const dialog=useRef<HTMLDialogElement>(null);
 const key=useRef('');
 const input=useRef<HTMLTextAreaElement>(null);
 const file=useRef<HTMLInputElement>(null);
 const work=useRef<AbortController|null>(null);
 const busy=!!status;

 const paused=service==='Huddle'&&(!quota?.available||quota.remaining===0);
 useEffect(()=>{
   if(!history.length)return;
   const node=document.getElementById('turn-'+(history.length-1));
   node?.scrollIntoView({block:'start'});
   const receipt=answered.current;
   if(!receipt)return;
   function displayed(){
     if(document.visibilityState!=='visible'||answered.current!==receipt)return;
     answered.current=null;
     void receipt?.then(ok=>{if(ok)void trackToolUse('chat_answered')});
   }
   displayed();
   document.addEventListener('visibilitychange',displayed);
   return ()=>document.removeEventListener('visibilitychange',displayed);
 },[history]);
 useEffect(()=>()=>{work.current?.abort()},[]);
 useEffect(()=>{
   if(busy)return;
   let alive=true;
   let timer:ReturnType<typeof setTimeout>;
   async function refresh(){
     if(document.visibilityState==='hidden')return;
     try{
       const res=await fetch('/api/chat',{cache:'no-store',signal:AbortSignal.timeout(10000)});
       const state=quotaFrom(response.parse(await res.json()));
       if(alive)setQuota(state);
     }catch{if(alive)setQuota({available:false,remaining:0,reset:''})}
   }
   if(!quota)void refresh();
   else if(quota.available)timer=setTimeout(refresh,Math.max(1000,Math.min(86400000,Date.parse(quota.reset)-Date.now()+1000)));
   else timer=setTimeout(refresh,60000);
   document.addEventListener('visibilitychange',refresh);
   window.addEventListener('online',refresh);
   return ()=>{alive=false;clearTimeout(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('online',refresh)}
 },[quota,busy]);
 function clear(){
  setHistory([]);setDraft('');setError('');setCopied(-1);
  answered.current=null;
  input.current?.focus();
 }
 function openConnection(){
  setChoice('Claude');
  dialog.current?.showModal();
 }
 function connect(next:Provider,secret=''){
  setHistory([]);answered.current=null;setCopied(-1);key.current=secret;setService(next);setError('');dialog.current?.close();
  input.current?.focus();
 }
 async function read(f:File){
  if(work.current)return;
  const job=new AbortController();work.current=job;setStatus('Reading on device…');setError('');
  void trackToolUse('entry_upload');
  try{
   const {readLocalDocument}=await import('@/lib/read-local-document');
   const pages=await readLocalDocument(f,setStatus,job.signal);
   if(job.signal.aborted)return;
   const text=pages.map(p=>p.text).join('\n').trim();
   if(!text)throw Error('No readable text. Try pasting the wording.');
   setDraft([draft,text].filter(Boolean).join('\n'));input.current?.focus();
  }catch(e){if(!job.signal.aborted){void trackToolUse('entry_failure');setError(e instanceof Error?e.message:'Could not read file.')}}
  finally{work.current=null;setStatus('')}
 }
 async function send(text:string,trusted:boolean){
  text=text.trim();
  if(!text||work.current||paused)return;
  if(!trusted)return;
  setError('');setCopied(-1);
  const job=new AbortController();work.current=job;setStatus('Working…');
  try{
   const hosted=service==='Huddle';
   const limit=hosted?11000:23000;
   const messages=withContext(history,chatPrompt(text,language),limit);
   if(new TextEncoder().encode(JSON.stringify(messages)).length>limit)throw Error('Message too long. Send a shorter excerpt.');
   const receipt=trusted&&qualifiesForChat(text)?trackToolUse('chat_sent'):null;
    const res=await fetch(hosted?'/api/chat':'/api/chat/personal',{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.any([job.signal,AbortSignal.timeout(35000)]),body:JSON.stringify({messages,consent:true,...(hosted?{}:{service,key:key.current})})});
    const data=response.parse(await res.json());
    if(hosted&&data.available!==undefined)setQuota(quotaFrom(data));
    if(hosted&&res.status===429&&data.remaining===0)return;
    if(hosted&&res.status===502)throw Error('Claude could not reply. This attempt counts toward the limit. Your draft is still here.');
    if(!res.ok||!data.answer?.trim())throw Error([401,403].includes(res.status)?'Check your provider key and permissions.':res.status===429||res.status===402?'Provider limit reached. Try again later.':'No answer received. Your draft is still here.');
   if(job.signal.aborted)return;
   answered.current=receipt;
   setHistory([...history,{text,answer:data.answer,prompt:messages[messages.length-1].content}]);setDraft('');
   input.current?.focus({preventScroll:true});
  }catch(e){if(!job.signal.aborted)setError(e instanceof Error&&e.name==='Error'?e.message:'Connection failed. Your draft is still here.')}
  finally{work.current=null;setStatus('')}
 }
 function usePrompt(text:string){
  if(work.current||draft.trim()&&!window.confirm('Replace your draft with this example?'))return;
  setDraft(text);setError('');input.current?.focus();input.current?.scrollIntoView({block:'center'});
  void trackToolUse('demo_interacted');
 }
 const last=history.at(-1);
 return <><div className="home-intro assistant build-what-runs-your-root" id="chat-top">
  <section className={last?'conversation':'welcome'}>
   {last?<div className="chat-title"><h1>Huddle<span>.</span></h1><button disabled={busy} onClick={clear}><Plus/>New chat</button></div>:<>
    <a href="#examples" className="demo-link"><b>Examples</b> See Huddle in action <ArrowUp style={{transform:'rotate(90deg)'}}/></a>
    <h1>What’s on <em>your mind?</em></h1>
    <p>Ask a question, draft a message or plan a trip in your language. {service==='Huddle'?'Claude is built in. No sign-up needed.':service+' is connected with your key.'}</p>
    <div className="prompts" role="group" aria-label="Try a prompt">
     {topics.map((name,i)=>{
       const label=alternate?['Quiz me','Day trip','Text a friend','Get ideas','French'][i]:name; const Icon=promptIcons[i], prompt=(alternate?moreStarters:starters)[i];
       return <button key={name} type="button" title={prompt} aria-label={label+' — '+prompt} disabled={busy} onClick={()=>usePrompt(prompt)}><Icon aria-hidden/>{label}</button>
     })}
     <button type="button" aria-label="Switch prompt suggestions" title="Switch prompt suggestions" aria-pressed={alternate} disabled={busy} onClick={()=>setAlternate(!alternate)}><RefreshCw aria-hidden/></button>
    </div>
   </>}
   <div role="log" aria-label="Conversation">{history.map((turn,i)=><article key={i} id={'turn-'+i}>
    <div dir="auto" className="question">{turn.text}</div>
    <strong>Huddle</strong>
    <p dir="auto">{turn.answer}</p>
    <button onClick={async()=>{try{await navigator.clipboard.writeText(turn.answer);setCopied(i)}catch{setError('Select the answer and copy it manually.')}}}><Copy/>{copied===i?'Copied':'Copy'}</button>
   </article>)}</div>
   <form className="composer" data-dragging={dragging} onSubmit={e=>{e.preventDefault();void send(draft,e.nativeEvent.isTrusted)}} onDragOver={e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();setDragging(true)}}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setDragging(false)}} onDrop={e=>{setDragging(false);if(e.dataTransfer.files.length){e.preventDefault();if(e.dataTransfer.files.length>1)setError('Attach one file at a time.');else void read(e.dataTransfer.files[0])}}}>
    {dragging&&<div className="drop-hint"><Paperclip/>Drop one PDF, text file or image here</div>}
    <textarea id="assistant" ref={input} aria-label="Message" dir="auto" rows={3} spellCheck={false} autoComplete="off" value={draft} readOnly={busy} placeholder={last?"Ask a follow-up…":"Ask anything or drop a file here…"} aria-describedby="chat-sharing" onPaste={e=>{if(e.clipboardData.files[0]){e.preventDefault();void read(e.clipboardData.files[0])}}} onKeyDown={e=>{if(!e.shiftKey&&e.key==='Enter'&&(!window.matchMedia('(pointer: coarse)').matches||e.metaKey||e.ctrlKey)&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}}} onChange={e=>{setDraft(e.target.value);setError('');if(e.nativeEvent.isTrusted&&e.target.value.trim())void trackToolUse('entry_paste')}}/>
    <div className="controls">
     <input hidden ref={file} type="file" accept=".pdf,.txt,.png,.jpg,.jpeg,.webp,.heic,.heif" onChange={e=>{const f=e.target.files?.[0];if(f)void read(f);e.target.value=''}}/>
     <button type="button" disabled={busy} aria-label="Attach file" title="PDF, TXT or image up to 10 MB" onClick={()=>file.current?.click()}><Paperclip/><span>Attach</span></button>
     <select disabled={busy} aria-label="Answer language" value={language} onChange={e=>setLanguage(e.target.value)}><option value="Auto">Auto language</option>{languages.map(l=><option key={l}>{l}</option>)}</select>
     {busy?<button type="button" className="send" onClick={()=>work.current?.abort()}>Stop</button>:<button className="send" disabled={paused||!draft.trim()} type="submit">Send<ArrowUp/></button>}
    </div>
   </form>
   <div className="source"><span id="chat-sharing"><LockKeyhole/>By sending, you share your message and up to four recent exchanges with {service==='Huddle'?'Claude':service}.</span>
    {service==='Huddle'?<button disabled={busy} onClick={openConnection}>Use my key</button>:<button disabled={busy} onClick={()=>{clear();key.current='';setService('Huddle')}}>Disconnect & clear</button>}</div>
   <div role="status" className="chat-allowance">
    {!status&&service==='Huddle'&&quota?.available&&<span className="allowance-bars" aria-hidden>{[1,2,3,4,5].map(i=><i key={i} data-left={i<=quota.remaining}/>)}</span>}
    {status || (service==='Huddle'?(!quota?'Checking free chat availability…':!quota.available?'Free chat unavailable. Try again shortly or use your own key.':paused?'Chat paused until '+new Date(quota.reset).toLocaleString():'Up to '+quota.remaining+' free '+(quota.remaining===1?'request':'requests')+' left on this network today') : service+' · Personal key')}</div>
   {error&&<p role="alert">{error}</p>}
  </section>
  <dialog ref={dialog} aria-labelledby="connect-heading" onClose={e=>{e.currentTarget.querySelector('form')?.reset();setChoice('Claude')}}>
   <form autoComplete="off" onSubmit={e=>{e.preventDefault();connect(choice,String(new FormData(e.currentTarget).get('key')??'').trim())}}>
    <button type="button" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button>
    <h2 id="connect-heading">Use your own key</h2>
    <p>Switching starts a new conversation and keeps your unsent draft.</p>
    <label>Provider<select value={choice} onChange={e=>setChoice(e.target.value as Provider)}><option>Claude</option><option>Mistral</option></select></label>
    {choice!=='Huddle'&&<label>Personal API key<input key={choice} name="key" required type="password" autoComplete="new-password" pattern="[A-Za-z0-9._\-]{16,512}" placeholder="Enter your provider key"/></label>}
    {choice==='Huddle'&&quota?.remaining===0&&<p>Free chat paused until {new Date(quota.reset).toLocaleString()}.</p>}
    <label key={'consent-'+choice}><input type="checkbox" required/> {choice==='Huddle'?'I agree to share my messages and recent chat with Claude. Free usage pauses at the limit.':'I agree to send my key, messages and recent chat through Huddle to '+choice+'. My provider may charge me. Huddle keeps the key in memory until I disconnect or reload.'}</label>
    <button className="send" disabled={choice==='Huddle'&&!quota?.remaining}>Connect {choice}</button>
   </form>
  </dialog>
 </div>
 {!last&&<ChatGuide open={usePrompt} disabled={busy}/>}
 </>
}
