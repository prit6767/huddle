'use client';
import {useEffect,useState} from 'react';
import {z} from 'zod';
import {AssistantHome} from '@/src/sections/assistant-home';
import {useRef} from 'react';
import {ArrowUp,Paperclip,Copy,Plus,ShieldCheck,Languages,BookOpen,AlignLeft,Reply,MessagesSquare,LockKeyhole,SlidersHorizontal,X} from 'lucide-react';
import {languages,tasks,messagesFor,localAnswer,type Task,type Language,type Turn,type Service} from '@/lib/assistant';

import {eligibleSource} from '@/lib/contracts/usage';
import {trackToolUse} from '@/lib/tool-usage';
const icons=[BookOpen,AlignLeft,Reply,ShieldCheck,Languages,MessagesSquare];
const labels={
 English:['Explain','Summarize','Draft reply','Check scam','Translate','Ask'],
 Español:['Explicar','Resumir','Responder','Detectar fraude','Traducir','Preguntar'],
 Français:['Expliquer','Résumer','Répondre','Détecter une fraude','Traduire','Demander']
};
type Quota={available:boolean,remaining:number,reset:string};
const response=z.object({available:z.boolean().optional(),remaining:z.number().int().min(0).max(5).optional(),reset:z.string().datetime().optional(),answer:z.string().optional(),error:z.string().optional()});
function quotaFrom(data:z.infer<typeof response>):Quota{
 return data.available&&data.reset&&data.remaining!==undefined?{available:true,remaining:data.remaining,reset:data.reset}:{available:false,remaining:0,reset:''};
}
export function FreeChat(){

 const [history,setHistory]=useState<Turn[]>([]);
 const [service,setService]=useState<Service>('Local');
 const [language,setLanguage]=useState<Language>('English');
 const [task,setTask]=useState<Task>('Explain');
 const [quota,setQuota]=useState<Quota>();
 const [draft,setDraft]=useState('');
 const [status,setStatus]=useState('');
 const [error,setError]=useState('');
 const [copied,setCopied]=useState(-1);
 const [choice,setChoice]=useState<Service>('Claude');
 const dialog=useRef<HTMLDialogElement>(null);
 const key=useRef('');
 const input=useRef<HTMLTextAreaElement>(null);
 const file=useRef<HTMLInputElement>(null);
 const work=useRef<AbortController|null>(null);
 const busy=!!status;
 const local=service==='Local';
 const paused=service==='Huddle'&&(!quota?.available||quota.remaining===0);
 const names=language==='Español'||language==='Français'?labels[language]:labels.English;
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
  setTask(local?'Explain':'Ask');
 }
 function connect(next:Service,secret=''){
  clear();key.current=secret;setService(next);setLanguage('English');
  setTask(next==='Local'?'Explain':'Ask');dialog.current?.close();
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
  }catch(e){if(!job.signal.aborted)setError(e instanceof Error?e.message:'Could not read file.')}
  finally{work.current=null;setStatus('')}
 }
 async function send(text:string,mode:Task,trusted:boolean){
  text=text.trim();
  if(!text||work.current||paused)return;
  setError('');setCopied(-1);
  const job=new AbortController();work.current=job;setStatus('Working…');
  try{
   const messages=messagesFor(local?[]:history,mode,text,language,service==='Huddle'?11000:23000);
   let answer='';
   if(local)answer=localAnswer(mode,text,language);
   else{
    const hosted=service==='Huddle';
    if(new TextEncoder().encode(JSON.stringify(messages)).length>(hosted?11000:23000))throw Error('Send a shorter excerpt or use the on-device reader.');
    const res=await fetch(hosted?'/api/chat':'/api/chat/personal',{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.any([job.signal,AbortSignal.timeout(35000)]),body:JSON.stringify({messages,consent:true,...(hosted?{}:{service,key:key.current})})});
    const data=response.parse(await res.json());
    if(hosted)setQuota(quotaFrom(data));
    if(hosted&&res.status===429)return;
    if(!res.ok||!data.answer)throw Error([401,403].includes(res.status)?'Check your provider key and permissions.':res.status===429||res.status===402?'Provider limit reached. Try again later.':'No answer received. Your draft is still here.');
    answer=data.answer;
   }
   if(job.signal.aborted)return;
   setHistory([...history,{text,answer,task:mode,prompt:messages[messages.length-1].content}]);setDraft('');
   if(trusted&&eligibleSource(text,false))void trackToolUse('chat_sent').then(ok=>{if(ok)void trackToolUse('chat_answered')});
   requestAnimationFrame(()=>document.getElementById('turn-'+history.length)?.scrollIntoView({block:'start'}));
  }catch(e){if(!job.signal.aborted)setError(e instanceof Error&&e.name==='Error'?e.message:'Connection failed. Your draft is still here.')}
  finally{work.current=null;setStatus('')}
 }
 const last=history.at(-1);
 const available=local?tasks.slice(0,4):tasks;
 function openExample(text:string,mode:Task){
  if(work.current||draft.trim()&&!window.confirm('Replace your draft with this example?'))return;
  setDraft(text);setTask(mode);setError('');if(local)setLanguage('English');
  input.current?.focus({preventScroll:true});input.current?.scrollIntoView({block:'center'});
 }
 return <><div className="home-intro assistant build-what-runs-your-root" id="chat-top">
  <section className={last?'conversation':'welcome'}>
   {last?<div className="chat-title"><h1>Huddle<span>.</span></h1><button disabled={busy} onClick={clear}><Plus/>New chat</button></div>:<>
    <a href="#examples" className="demo-link"><b>Demo</b> See Huddle in action <ArrowUp style={{transform:'rotate(90deg)'}}/></a>
    <h1>Make sense of <em>any message.</em></h1>
    <p>Summarize an email, spot a suspicious text or draft a reply. Start with a message or screenshot.</p>
   </>}
   <div role="log" aria-label="Conversation">{history.map((turn,i)=><article key={i} id={'turn-'+i}>
    <div dir="auto" className="question">{turn.text}</div>
    <strong>{service==='Local'?'On device':service} · {turn.task}</strong>
    <p dir="auto">{turn.answer}</p>
    <button onClick={async()=>{try{await navigator.clipboard.writeText(turn.answer);setCopied(i)}catch{setError('Select the answer and copy it manually.')}}}><Copy/>{copied===i?'Copied':'Copy'}</button>
   </article>)}</div>
   {last&&local&&!draft&&<div className="reuse">Use the same text <span>→</span>{available.filter(t=>t!==last.task).map(t=><button key={t} disabled={busy} onClick={e=>void send(last.text,t,e.nativeEvent.isTrusted)}>{names[tasks.indexOf(t)]}</button>)}</div>}
   <div className="modes">{available.map((t,i)=>{const Icon=icons[i];return <button key={t} disabled={busy} aria-pressed={task===t} onClick={()=>{setTask(t);input.current?.focus()}}><Icon/>{names[i]}</button>})}</div>
   <form className="composer" onSubmit={e=>{e.preventDefault();void send(draft,task,e.nativeEvent.isTrusted)}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(e.dataTransfer.files[0])void read(e.dataTransfer.files[0])}}>
    <textarea id="assistant" ref={input} aria-label="Message" dir="auto" rows={last?3:4} spellCheck={false} autoComplete="off" value={draft} readOnly={busy} placeholder={language==='Español'?'Pega un mensaje aquí…':language==='Français'?'Collez un message ici…':task==='Ask'?'What do you need help with?':'Paste a message, email or notice here…'} onPaste={e=>{if(e.clipboardData.files[0]){e.preventDefault();void read(e.clipboardData.files[0])}}} onKeyDown={e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}}} onChange={e=>{setDraft(e.target.value);setError('');if(e.nativeEvent.isTrusted&&e.target.value.trim())void trackToolUse('entry_paste')}}/>
    <div className="controls">
     <input hidden ref={file} type="file" accept=".pdf,.txt,.png,.jpg,.jpeg,.webp,.heic,.heif" onChange={e=>{const f=e.target.files?.[0];if(f)void read(f);e.target.value=''}}/>
     <button type="button" disabled={busy} aria-label="Attach file" title="PDF, TXT or image up to 10 MB" onClick={()=>file.current?.click()}><Paperclip/><span>Attach</span></button>
     <select disabled={busy} aria-label={local?'Message language':'Answer language'} value={language} onChange={e=>setLanguage(e.target.value as Language)}>{(local?languages.slice(0,3):languages).map(l=><option key={l}>{l}</option>)}</select>
     {busy?<button type="button" className="send" onClick={()=>work.current?.abort()}>Stop</button>:<button className="send" disabled={paused||!draft.trim()} aria-label="Send">{names[tasks.indexOf(task)]}<ArrowUp/></button>}
    </div>
   </form>
   <div className="source"><span><LockKeyhole/>{local?'On device · Rule-based tools':service==='Huddle'?'Hosted Claude':service+' · Personal key'}</span>
    {local?<button disabled={busy} onClick={()=>dialog.current?.showModal()}><SlidersHorizontal/>Connect AI</button>:<button disabled={busy} onClick={()=>connect('Local')}>Disconnect & clear</button>}</div>
   {!local&&<small>Sending shares text and up to four recent exchanges with {service==='Huddle'?'Claude':service}. Leave out sensitive information.</small>}
   <div role="status">{status}{service==='Huddle'&&(paused?quota?.available?'Chat paused until '+new Date(quota.reset).toLocaleString():'Hosted chat unavailable.':quota?.remaining+' of 5 free messages left on this network.')}</div>
   {error&&<p role="alert">{error}</p>}
   {!last&&local&&<div className="home-trust"><span><LockKeyhole/>Private by default</span><span><ShieldCheck/>No sign-up</span><a href="#formats"><Paperclip/>Supported files</a></div>}
  </section>
  <dialog ref={dialog} aria-labelledby="connect-heading" onClose={e=>{e.currentTarget.querySelector('form')?.reset();setChoice('Claude')}}>
   <form autoComplete="off" onSubmit={e=>{e.preventDefault();connect(choice,String(new FormData(e.currentTarget).get('key')??'').trim())}}>
    <button type="button" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button>
    <h2 id="connect-heading">Connect AI</h2>
    <p>Translate, ask follow-ups and get tailored replies. Connecting starts a fresh chat and clears your current draft.</p>
    <label>Provider<select value={choice} onChange={e=>setChoice(e.target.value as Service)}><option>Claude</option><option>Mistral</option>{quota?.available&&<option value="Huddle">Huddle · Claude</option>}</select></label>
    {choice!=='Huddle'&&<label>Personal API key<input key={choice} name="key" required type="password" autoComplete="new-password" pattern="[A-Za-z0-9._\-]{16,512}" placeholder="Enter your provider key"/></label>}
    <label key={'consent-'+choice}><input type="checkbox" required/> {choice==='Huddle'?'I agree to share my messages and recent chat with Claude. Free usage pauses at the limit.':'I agree to send my key, messages and recent chat through Huddle to '+choice+'. My provider may charge me. Huddle keeps the key in memory until I disconnect or reload.'}</label>
    <button className="send">Connect {choice}</button>
   </form>
  </dialog>
 </div>
 {!last&&<AssistantHome open={openExample} connected={!local} connect={()=>{if(!busy)dialog.current?.showModal()}}/>}</>
}
