'use client';
import {ModePicker} from './everyday-reader';
import {samples,type Mode} from '@/lib/contracts/everyday';
import {z} from 'zod';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowUpRight,Paperclip,Check,ArrowLeft,LockKeyhole} from 'lucide-react';
import {contractTypes,type ContractType} from '@/lib/contracts/catalog';
import {analyticalReviewSchema,documentSchema,localReview,parseContractDraft,sampleDocument,validateAIReview,type ContractDocument,type AIReview} from '@/lib/contracts/review';
import {trackToolUse} from '@/lib/tool-usage';
import {useUnsavedWork} from '@/lib/use-unsaved-work';
import {ReadingRoom} from './reading-room';
import {emptyReadingSession,reconcileSession} from '@/lib/contracts/workspace';
import {sampleAnalysis} from '@/lib/contracts/sample-analysis';
import {HomeSections} from '@/src/sections/home';
import {HomeIntro,TrustRow} from '@/src/sections/intro';
import {HuddleHero,ScanExample} from '@/components/marketing/huddle-hero';
import {landings,type Topic} from '@/lib/contracts/landings';
import {Examples} from './entry-tools';
import {exampleFor} from '@/lib/contracts/examples';
import {reviewInput,type Scope} from '@/lib/contracts/hybrid';
import {scan} from '@/lib/contracts/scan';
import {eligibleSource} from '@/lib/contracts/usage';
import {suggestType} from '@/lib/contracts/quick';
const KEY='huddle-contract-v1';
export function ReviewWorkspace({demo=false,embedded=false,topic}:{demo?:boolean;embedded?:boolean;topic?:Topic}){
 const [goal,setGoal]=useState<Mode>('Explain');
 const [doc,setDoc]=useState<ContractDocument|null>(demo?structuredClone(sampleDocument):null);
 const [stage,setStage]=useState<'input'|'context'|'report'>(demo?'report':'input');
 const [session,setSession]=useState(emptyReadingSession);
 const [original,setOriginal]=useState<File>();
 const [fileMeta,setFileMeta]=useState<{size:number;format:string}|null>(null);const [dragging,setDragging]=useState(false);const fileInput=useRef<HTMLInputElement>(null);const stageHeading=useRef<HTMLDivElement>(null);
 const [text,setText]=useState('');const [type,setType]=useState<ContractType>(topic?landings[topic].type:'other');const [role,setRole]=useState('');
 const [busy,setBusy]=useState('');const [error,setError]=useState('');const [notice,setNotice]=useState('');
 const [checked,setChecked]=useState(false);const [saved,setSaved]=useState(false);const [savedAvailable,setSavedAvailable]=useState(false);const [ai,setAI]=useState<AIReview|null>(demo?sampleAnalysis:null);const [available,setAvailable]=useState(false);const [aiScope,setAiScope]=useState<Scope>('flags');
 const reviewing=useRef<AbortController|null>(null);
 function cancelReview(){reviewing.current?.abort();reviewing.current=null;setBusy('')}
 const requested=useRef(false);
 useEffect(()=>{
  if(stage!=='report'||demo||!doc||!requested.current)return;
  requested.current=false;
  const input=doc.pages.map(p=>p.text).join(' ');
  if(!eligibleSource(input))return;
  // Only a mounted result reached through the real scan button qualifies.
  const visible=()=>{
   if(document.visibilityState!=='visible')return;
   document.removeEventListener('visibilitychange',visible);
   void trackToolUse('contract_scanned');
  };
  document.addEventListener('visibilitychange',visible);
  visible();
  return()=>document.removeEventListener('visibilitychange',visible);
 },[stage,doc,demo]);
 const controller=useRef<AbortController|null>(null);
 useUnsavedWork(!demo&&((!saved&&(!!doc||!!text))||!!session.general||!!session.questions.length||Object.values(session.findingNotes).some(Boolean)));
 useEffect(()=>{try{setSavedAvailable(!!localStorage.getItem(KEY));}catch{}const c=new AbortController();void fetch('/api/contracts/status',{signal:c.signal}).then(r=>r.ok?r.json():null).then(x=>setAvailable(z.object({available:z.boolean()}).safeParse(x).data?.available===true)).catch(()=>{});if(demo){
 const sample=exampleFor(new URLSearchParams(location.search).get('sample')||'freelance');
 setDoc(sample.doc);setAI(sample.analysis);trackToolUse('demo_opened');
 }else if(!embedded)trackToolUse('entry_workspace');return()=>{c.abort();controller.current?.abort();};},[demo]);
 useEffect(()=>{if(stage==='context'){const heading=stageHeading.current?.querySelector('h1');if(heading){heading.tabIndex=-1;heading.focus();}}},[stage]);
 function event(name:'contract_saved_question'|'contract_read'|'contract_ai_completed'|'contract_question'|'contract_export'){trackToolUse(demo||samples.some(([,s])=>s===text)?'demo_interacted':name);}
 function confirmReplace(){return !(session.questions.length||session.general||Object.values(session.findingNotes).some(Boolean))||window.confirm('Replacing the document clears this tab’s questions and notes. Export them first if you want to keep them. Continue?');}
 function reset(){if(!demo&&!window.confirm('Clear this review from this tab? Saved browser copies remain until you delete them.'))return;controller.current?.abort();setGoal("Explain");setDoc(null);setOriginal(undefined);setFileMeta(null);setText('');setRole('');setType(topic?landings[topic].type:'other');setAI(null);setStage('input');setSaved(false);setError('');setNotice('');setSession(emptyReadingSession());setChecked(false);cancelReview();}
 async function read(file:File){trackToolUse('entry_upload');if(!confirmReplace())return;if(text.trim()&&!window.confirm('Replace the pasted text with this file if it opens successfully?'))return;setError('');setNotice('');setBusy('Opening document…');const c=new AbortController();controller.current?.abort();controller.current=c;try{const {readLocalDocument}=await import('@/lib/read-local-document');const pages=await readLocalDocument(file,setBusy,c.signal);if(c.signal.aborted)return;const next=documentSchema.parse({pages,type,role:'Not specified',filename:file.name,pasted:false});if(!pages.some(p=>p.text.trim()))throw Error('No readable text was found. Try a clearer image or paste the text.');if(type==='other')setType(suggestType(pages.map(p=>p.text).join(' ')));setText('');setOriginal(/\.txt$/i.test(file.name)?undefined:file);setFileMeta({size:file.size,format:file.name.split('.').pop()?.toUpperCase()||'FILE'});setAI(null);setDoc(next);setSession(emptyReadingSession());setStage('context');setChecked(false);setSaved(false);event('contract_read');}catch(e){if(!c.signal.aborted){trackToolUse('entry_failure');setError(e instanceof Error?e.message:'Could not read this document.');}}finally{if(controller.current===c)setBusy('');}}
 function paste(value=text){if(!confirmReplace())return;try{const next=documentSchema.parse({pages:[{page:1,text:value,method:'text'}],type,role:'Not specified',filename:samples.some(([,s])=>s===value)?'Fictional sample':'Pasted document',pasted:true});if(!value.trim())return;setText(value);const suggested=type==='other'?suggestType(value):type;setType(suggested);next.type=suggested;next.role=role.trim()||'Not specified';setOriginal(undefined);setFileMeta(null);setAI(null);setDoc(next);setSession(emptyReadingSession());setChecked(false);setSaved(false);trackToolUse(samples.some(([,s])=>s===value)?'demo_interacted':'contract_read');setStage('report');setError('');}catch{setError('Paste up to 120,000 characters of readable text.');}}
 function prepare(){if(!doc||!checked||doc.pages.reduce((n,p)=>n+p.text.trim().length,0)<1)return;setDoc({...doc,type,role:role.trim()||'Not specified'});setAI(null);setSession(s=>reconcileSession(s,doc));setStage('report');setSaved(false);setError('');trackToolUse('entry_context');}
 function save(){if(!doc)return;try{localStorage.setItem(KEY,JSON.stringify({version:1,kind:'huddle-contract',document:doc}));setSaved(true);setSavedAvailable(true);setNotice('Source and context saved on this browser. AI output and temporary notes are not saved.');}catch{setError('This browser cannot save the document. Download your report instead.');}}
 function restore(){if(!confirmReplace())return;try{const next=parseContractDraft(localStorage.getItem(KEY)||'');setOriginal(undefined);setFileMeta(null);setDoc(next);if(next.pasted)setText(next.pages.map(p=>p.text).join('\n\n'));setSession(emptyReadingSession());setRole(next.role);setType(next.type);setChecked(false);setAI(null);setStage('context');setSaved(true);setNotice('Saved source restored. Confirm the text again before continuing.');event('contract_read');}catch{setError('The saved document could not be restored. Delete the saved copy and start again.');}}
 function deleteSaved(){if(!window.confirm('Delete the saved contract text from this browser?'))return;try{localStorage.removeItem(KEY);setSavedAvailable(false);setSaved(false);setNotice('Saved browser copy deleted.');}catch{setError('Could not delete browser storage. Clear this site’s data in browser settings.');}}
 async function analyze(scope:Scope){
  if(!doc||!available||ai||demo||busy||reviewing.current||stage!=='report')return;
  const submission=reviewInput(doc,scan(doc),scope);
  if(!submission.pages.length)return;
  const c=new AbortController();
  reviewing.current=controller.current=c;
  stageHeading.current?.scrollIntoView({block:"start"});setBusy('Claude is reviewing your wording…');setError('');setNotice('');
  try{
   const response=await fetch('/api/contracts/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({document:submission,consent:true,scope}),signal:c.signal});
   const raw=await response.json();
   if(c.signal.aborted||reviewing.current!==c)return;
   if(!response.ok){setError(response.status===429?'Review limit reached. Your local scan is still available.':'Claude could not complete this request. Your local scan is still available.');return}
   const data=z.object({scope:z.enum(["flags","full"]),review:analyticalReviewSchema}).parse(raw);
   if(data.scope!==scope)throw Error('Scope mismatch');
   const verified=validateAIReview(data.review,submission);
   setAI(validateAIReview(verified,doc));setAiScope(scope);event('contract_ai_completed');
  }catch{
   if(!c.signal.aborted)setError('Could not verify this review. Your local results and notes are unchanged.');
  }finally{
   if(reviewing.current===c){reviewing.current=null;setBusy('')}
  }
 }
 const home=embedded&&!topic;
 const review=stage==='context'&&doc?localReview(doc):null;
 function trySample(sample:string,mode=goal){
  if(busy||(text.trim()&&!samples.some(([,s])=>s===text)&&!window.confirm('Replace your text with a fictional sample?')))return;
  requested.current=false;setGoal(mode);paste(sample);
 }
 return <><div className="cr-workspace"  ref={stageHeading} id="start-review">
  {demo&&<><Examples/><p className="entry-demo">Fictional report · Handwritten explanations for practice. <Link href="/review">Review your own wording ↗</Link></p></>}
  {error&&<div className="cr-alert" role="alert"><p>{error}</p>{stage==='input'&&<button onClick={()=>{setError('');document.getElementById('contract-text')?.focus()}}>Paste text instead</button>}</div>}{notice&&<p className="cr-notice" role="status">{notice}</p>}
  {busy&&<div className="cr-progress" role="status"><span className="cr-pulse"/>{busy}<button onClick={()=>{controller.current?.abort();setNotice(reviewing.current?'Stopped waiting for Claude. Text already sent cannot be recalled.':'Reading canceled. Your previous input is still available.');cancelReview();}}>Cancel</button></div>}
  {stage==='input'&&<div className="entry-layout scan-hero">
  {home?<HomeIntro trySample={trySample}/>:<HuddleHero topic={topic}/>}
  <div className="cr-input-card" onDragOver={e=>{if(e.dataTransfer.types.includes("Files")){e.preventDefault();setDragging(true)}}} onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setDragging(false)}} data-drag={dragging} onDrop={e=>{if(!e.dataTransfer.files.length)return;e.preventDefault();setDragging(false);if(e.dataTransfer.files.length>1){setError('Choose one file at a time.');return}if(!busy&&e.dataTransfer.files[0])void read(e.dataTransfer.files[0]);}} onFocusCapture={()=>{if(embedded)trackToolUse('entry_workspace')}} onPaste={e=>{
   if(busy)return;
   const image=Array.from(e.clipboardData.files).find(file=>file.type.startsWith('image/'));
   if(image){e.preventDefault();void read(image);return}
   if(e.target instanceof HTMLTextAreaElement)return;
   const value=e.clipboardData.getData('text/plain');if(!value)return;
   e.preventDefault();if(text&& !window.confirm('Replace your current text?'))return;
   setText(value);setSaved(false);setError('');trackToolUse('entry_paste');
   requestAnimationFrame(()=>document.getElementById('contract-text')?.focus());
  }}>
  {dragging&&<div className="scan-drop" role="status">Drop one document here</div>}
  {!topic&&<ModePicker value={goal} change={setGoal}/>}
  <label htmlFor="contract-text"  className="sr-only">Paste document text</label>
  <textarea aria-keyshortcuts="Control+Enter Meta+Enter" onKeyDown={e=>{if(!e.nativeEvent.isComposing&&!e.repeat&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&text.trim()&&text.length<=120000&&!busy){e.preventDefault();requested.current=e.isTrusted;paste()}}} id="contract-text" value={text} disabled={!!busy} spellCheck={false} onChange={e=>{setText(e.target.value);setSaved(false);setError('');if(e.target.value.trim())trackToolUse('entry_paste')}} placeholder={home?"Paste text or a screenshot here…":"Paste your text here or drop a file…"} rows={5}/>
  {text.length>0&&<div className="scan-count">{text.length>120000?<span role="alert">Remove {(text.length-120000).toLocaleString()} characters to scan.</span>:<>{text.length.toLocaleString()} / 120,000 characters <span>Ctrl or ⌘ + Enter to scan</span></>}</div>}
  <div className="scan-actions">
    <label className="pick-file">
     <Paperclip size={17}/>Add file
     <input ref={fileInput} aria-label="Choose document file" type="file" accept=".txt,.pdf,.jpg,.jpeg,.png,.webp,.heic,.heif" disabled={!!busy} onChange={e=>{const f=e.target.files?.[0];if(f)void read(f);e.target.value='';}}/>
    </label>
    {text&&<button disabled={!!busy} onClick={()=>{setText('');setError('')}}>Clear</button>}
    <button className="cr-button" disabled={!text.trim()||text.length>120000||!!busy} onClick={e=>{requested.current=e.isTrusted;paste()}}>{topic?"Scan text":"Make sense of it"} <ArrowUpRight size={16}/></button>
  </div>
  </div>
  {home?<TrustRow/>:<><p className="scan-trust"><LockKeyhole size={14}/>Free · No account · <Link href="/privacy">Local scan stays on your device</Link></p>
  <ScanExample topic={topic}/>
  <details className="scan-formats"><summary>Supported files</summary><p>PDF, TXT, JPG, PNG, WebP or supported HEIC up to 10 MB. English text only. Local phrase checks can miss terms.</p></details></>}
  {savedAvailable&&<div className="cr-actions"><button onClick={restore}>Open saved document</button><button onClick={deleteSaved}>Delete saved document</button></div>}
  </div>}
  {stage==='context'&&doc&&<div className="cr-context rr-context"><div><button className="cr-back" onClick={()=>{if(doc.pasted){setText(doc.pages.map(p=>p.text).join('\n\n'));}setStage('input');}}><ArrowLeft size={16}/> Back to input</button><h1>Check the text</h1><p className="ux-file-meta">{doc.filename}{fileMeta&&<> · {fileMeta.format} · {(fileMeta.size/1024/1024).toFixed(2)} MB</>} · {doc.pages.length} {doc.pasted?'text section':'page'}{doc.pages.length!==1?'s':''}</p><details className="scan-options"><summary>Contract details (optional)</summary><label className="cr-label" htmlFor="contract-type">Agreement type <small>Optional</small></label><select id="contract-type" value={type} onChange={e=>{setType(e.target.value as ContractType);setSaved(false);}}>{Object.entries(contractTypes).map(([id,t])=><option value={id} key={id}>{id==='other'?'Other text or document':t.name}</option>)}</select><label className="cr-label" htmlFor="contract-role">Your role / party name <small>Optional</small></label><input id="contract-role" value={role} maxLength={120} onChange={e=>{setRole(e.target.value);setSaved(false);}} placeholder="For example: tenant, employee, or designer"/><p className="cr-fine">Your role labels the checklist. Local keyword matching does not infer which obligations belong to you.</p></details>{review?.warnings.length?<details className="rr-attachments"><summary>Source quality notices · {review.warnings.length}</summary>{doc.pages.filter(p=>!p.text.trim()||p.method==='ocr'||(p.confidence!==undefined&&p.confidence<70)).map(p=><p key={p.page}>Check {doc.pasted?'text':'page'} {p.page}: {!p.text.trim()?'no readable text':p.method==='ocr'?'OCR may contain reading errors':'low confidence'}. <button onClick={()=>document.getElementById('source-edit-'+p.page)?.focus()}>Check page {p.page}</button></p>)}</details>:null}<div className="cr-source-edit"><p>Correct any mistakes, especially dates and amounts.</p>{doc.pages.map(p=><label key={p.page}><span>{doc.pasted?'Text section':'Page'} {p.page}{p.method==='ocr'?' · OCR':''}</span><textarea id={'source-edit-'+p.page} aria-label={`Edit source page ${p.page}`} rows={10} value={p.text} maxLength={120000-(doc.pages.reduce((n,x)=>n+x.text.length,0)-p.text.length)} onChange={e=>{setAI(null);const updated={...doc,pages:doc.pages.map(x=>x.page===p.page?{...x,text:e.target.value}:x)};setDoc(updated);setChecked(false);setSaved(false);}}/></label>)}</div><label className="cr-check"><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/>I’ve checked the text against my document.</label><button className="cr-button" disabled={!checked||doc.pages.reduce((n,p)=>n+p.text.trim().length,0)<1} onClick={e=>{requested.current=e.isTrusted;prepare()}}>Scan this document <ArrowUpRight size={17}/></button></div></div>}
  {stage==='report'&&doc&&<ReadingRoom initialGoal={goal} file={original} doc={doc} ai={ai} demo={demo} session={session} setSession={setSession} onEdit={page=>{cancelReview();setAI(null);setStage('context');setRole(doc.role);setType(doc.type);setChecked(false);if(page)requestAnimationFrame(()=>document.getElementById('source-edit-'+page)?.focus());}} onSave={save} onClear={reset} saved={saved} savedAvailable={savedAvailable} onDelete={deleteSaved} available={available} busy={!!busy} aiScope={aiScope} onAnalyze={analyze} onEvent={event}/>}
 </div>{home&&stage==='input'&&<HomeSections open={trySample}/>}</>;
}
