'use client';
import {everyday,type Mode} from '@/lib/contracts/everyday';
import {ModePicker,EverydayReader} from './everyday-reader';
import {ScanQueue} from './scan-queue';
import type {Point} from '@/lib/contracts/scan';
import {ClaudeReview} from './claude-review';
import {reviewMarkers,type Scope} from '@/lib/contracts/hybrid';
import {SourceSearch} from './source-search';
import {trackToolUse} from '@/lib/tool-usage';
import {scan,digest,detailsIn} from '@/lib/contracts/scan';
import {terms} from '@/lib/contracts/quick';
import {useMemo,useEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import Link from 'next/link';
import {ArrowDown,ArrowUp,ArrowUpRight,BookOpen,Check,ChevronRight,Copy,Download,FileText,ListChecks,MessageSquare,Search,X} from 'lucide-react';
import {contractTypes,reviewTopics} from '@/lib/contracts/catalog';
import {localReview,type AIReview,type ContractDocument} from '@/lib/contracts/review';
import {questionsOnly,moveQuestion,reviewExport,sessionNotes,type ReadingSession} from '@/lib/contracts/workspace';
import {useUnsavedWork} from '@/lib/use-unsaved-work';
type View='Overview'|'Findings'|'Notes';
type Citation={page:number;excerpt:string};
const priorities={review_first:'Review first',clarify:'Clarify',understand:'Understand'};
const kinds={possible_inconsistency:'Possible inconsistency',ambiguity:'Needs clarification',missing_reference:'Missing reference',important_term:'Important term',possible_error:'Possible error'};
export function ReadingRoom({initialGoal,file,doc,ai:analysis,demo,session,setSession,onEdit,onSave,onClear,saved,savedAvailable,onDelete,available,busy,aiScope,onAnalyze,onEvent}:{initialGoal?:Mode;file?:File;doc:ContractDocument;ai:AIReview|null;demo:boolean;session:ReadingSession;setSession:Dispatch<SetStateAction<ReadingSession>>;onEdit:(page?:number)=>void;onSave:()=>void;onClear:()=>void;saved:boolean;savedAvailable:boolean;onDelete:()=>void;available:boolean;busy:boolean;aiScope:Scope;onAnalyze:(scope:Scope)=>void;onEvent:(name:'contract_saved_question'|'contract_question'|'contract_export')=>void}){
 const [localMode,setLocalMode]=useState(false);
 const ai=localMode?null:analysis;
 const markers=useMemo(()=>ai?reviewMarkers(ai):[],[ai]);
 function mode(localOnly:boolean){
  setLocalMode(localOnly);setActive(-1);setOnlyFlags(false);setView('Overview');setCitation(null);setExportOpen(false);
  setFilter('all');setGroup('all');setCategoryFilter('all');setQuery('');positions.current={};
 }
 useEffect(()=>{
  if(analysis&&!demo){
   setMobileOpen(false);mode(false);
   requestAnimationFrame(()=>heading.current?.closest('.rr-room')?.scrollIntoView({block:'start'}));
  }
 },[analysis,demo]);
 const [mobile,setMobile]=useState(false);
 const [collapsed,collapse]=useState(false);
 const [mobileOpen,setMobileOpen]=useState(false);
 const [split,setSplit]=useState(37);
 const grid=useRef<HTMLDivElement>(null);
 const showing=mobile?mobileOpen:!collapsed;
 useEffect(()=>{
  const small=window.matchMedia('(max-width: 959px)');
  const update=()=>{setMobile(small.matches);setMobileOpen(false)};
  update();small.addEventListener('change',update);
  return ()=>small.removeEventListener('change',update);
 },[]);
 function resize(value:number){setSplit(Math.round(Math.max(32,Math.min(59,value))))}
 useEffect(()=>{
  if(mobile||!showing)return;
  const el=grid.current!;
  function fit(){
   const top=Math.max(76,el.getBoundingClientRect().top);
   el.style.setProperty('--paper-height',Math.max(320,innerHeight-top-12)+'px');
  }
  const observer=new ResizeObserver(fit);
  observer.observe(el.closest('.rr-room')!);
  fit();window.addEventListener('scroll',fit,{passive:true});window.addEventListener('resize',fit);
  return ()=>{observer.disconnect();window.removeEventListener('scroll',fit);window.removeEventListener('resize',fit)};
 },[mobile,showing]);
 const [onlyFlags,setOnlyFlags]=useState(false);
 const [categoryFilter,setCategoryFilter]=useState('all');const [expandAll,setExpandAll]=useState(false);const [agendaGroup,setAgendaGroup]=useState('all');
 const [view,setView]=useState<View>('Overview');const [filter,setFilter]=useState('all');const [group,setGroup]=useState('all');const [query,setQuery]=useState('');const [topic,setTopic]=useState('');const [openFinding,setOpenFinding]=useState<string|null>(null);const [notice,setNotice]=useState('');const [citation,setCitation]=useState<Citation|null>(null);const [exportKind,setExportKind]=useState<'summary'|'complete'|'questions'>('complete');const [exportOpen,setExportOpen]=useState(false);const [printText,setPrintText]=useState('');const [printRequest,setPrintRequest]=useState(0);const [wording,setWording]=useState<Record<string,boolean>>({});
 const returnFocus=useRef<HTMLElement|null>(null);const heading=useRef<HTMLHeadingElement>(null);const positions=useRef<Partial<Record<View,number>>>({});
 const cues=useMemo(()=>scan(doc),[doc]);const summary=ai?.summary||digest(cues);
 const [goal,setGoal]=useState<Mode>(initialGoal??'Explain');
 const brief=useMemo(()=>everyday(doc,cues),[doc,cues]);
 const [active,setActive]=useState(-1);
 const [checked,setChecked]=useState<number[]>([]);
 const figures=useMemo(()=>{
  const values=new Map<string,number>();
  cues.forEach((point,i)=>detailsIn(point.excerpt).forEach(value=>{if(!values.has(value))values.set(value,i)}));
  return [...values].slice(0,5);
 },[cues]);
 const questionId=(c:Point)=>'scan-'+c.page+'-'+c.title+'-'+c.excerpt;
 const isSaved=(c:Point)=>session.questions.some(q=>q.id===questionId(c)&&q.evidence?.[0]?.excerpt===c.excerpt);
 useEffect(()=>{
  if(!notice)return;
  const timer=setTimeout(()=>setNotice(''),4200);
  return ()=>clearTimeout(timer);
 },[notice]);
 function choose(i:number,focus=false){
  setActive(i);
  if(i<0){setCitation(null);return}
  if(!cues[i].watch)setOnlyFlags(false);
  setCitation({...cues[i]});
  requestAnimationFrame(()=>{
   const item=grid.current?.querySelector<HTMLElement>('[data-cue="'+i+'"]');
   if(focus)item?.querySelector('button')?.focus({preventScroll:true});
   if(item&&(focus||item.getBoundingClientRect().top<146||item.getBoundingClientRect().top>innerHeight-260))item.scrollIntoView({block:'start'});
  });
 }
 const questions=questionsOnly(session);
 const definitions=useMemo(()=>terms.filter(([term])=>doc.pages.some(p=>p.text.toLowerCase().includes(term.toLowerCase()))),[doc]);
 const local=useMemo(()=>localReview(doc),[doc]),findings=ai?.findings||[],currentTopic=local.topics.find(t=>t.id===topic)||local.topics.find(t=>t.matches.length)||local.topics[0];
 const hasNotes=!!session.general||!!session.questions.length||Object.values(session.findingNotes).some(Boolean);
 useUnsavedWork(!demo&&hasNotes);
 useEffect(()=>{if(!demo){heading.current?.focus({preventScroll:true});heading.current?.closest('.rr-room')?.scrollIntoView({block:'start',behavior:'instant'});}},[demo]);
 useEffect(()=>{if(printRequest){window.print();onEvent('contract_export');setNotice('Print dialog requested. Choose Save as PDF to keep a copy.');}},[printRequest]); // Print content is prepared before opening the dialog.
 function switchView(next:View){positions.current[view]=window.scrollY;setView(next);if(demo)trackToolUse('demo_interacted');requestAnimationFrame(()=>{document.querySelector<HTMLElement>(`.rr-view:not([hidden])`)?.focus({preventScroll:true});window.scrollTo({top:positions.current[next]??Math.max(0,(heading.current?.closest(".rr-room")?.getBoundingClientRect().top??0)+window.scrollY-85),behavior:'instant'});});}
 function showSource(e?:Citation){
  returnFocus.current=document.activeElement as HTMLElement;
  if(e)setCitation({...e});
  collapse(false);
  if(mobile){positions.current[view]=window.scrollY;setMobileOpen(true)}
  requestAnimationFrame(()=>{
   const pane=grid.current?.querySelector<HTMLElement>('.paper');
   if(mobile){pane?.querySelector('button')?.focus({preventScroll:true})}
   else if(!e){const input=pane?.querySelector("input");if(input)input.focus();else pane?.querySelector<HTMLButtonElement>('[aria-label="Find in document"]')?.click()}
  });
 }
 function closePreview(){
  if(!mobile){collapse(true);requestAnimationFrame(()=>grid.current?.querySelector<HTMLElement>('.rr-source-nav')?.focus());return}
  setMobileOpen(false);
  requestAnimationFrame(()=>{window.scrollTo({top:positions.current[view]??0,behavior:'instant'});returnFocus.current?.focus({preventScroll:true})});
 }
 function goToFinding(i:number){
  if(ai){
   const marker=markers[i];if(!marker)return;
   setMobileOpen(false);setView('Findings');setOpenFinding(marker.findingId);setCitation({...marker});
   setFilter('all');setGroup('all');setCategoryFilter('all');setQuery('');
   requestAnimationFrame(()=>document.getElementById('rr-finding-'+marker.findingId)?.scrollIntoView({block:'center'}));
   return;
  }
  setMobileOpen(false);setGoal('Check');setView('Overview');choose(i,true);
 }
 function addQuestion(id:string,title:string,text:string,evidence:Citation[]=[],category='General'){setAgendaGroup('all');setSession(s=>s.questions.some(q=>q.id===id)?s:{...s,questions:[...s.questions,{id,title,text,note:'',evidence,category}]});onEvent('contract_saved_question');setNotice('Saved to your questions. Edit or reorder it in Notes.');}
 async function copy(text:string,label='Questions copied.'){try{await navigator.clipboard.writeText(text);setNotice(label);onEvent('contract_question');}catch{setNotice('Clipboard unavailable. Select the text to copy it.');}}
 function download(){const text=reviewExport(exportKind,doc,ai,session,demo);const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=`huddle-${demo?'fictional-':''}${exportKind}.txt`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setExportOpen(false);setNotice(`${exportKind==='questions'?'Conversation notes':exportKind==='summary'?'Summary':'Complete review'} download requested.`);onEvent('contract_export');}
 function citations(items:Citation[]){return <div className="rr-citations">{items.map((e,i)=><button key={i} onClick={()=>showSource(e)}><FileText size={13}/>{doc.pasted?'Show original':`View page ${e.page}`}{items.length>1?` · excerpt ${i+1}`:''}</button>)}</div>;}
 const ordered=findings.map((f,i)=>({...f,id:String(i)})).sort((a,b)=>['review_first','clarify','understand'].indexOf(a.priority||'clarify')-['review_first','clarify','understand'].indexOf(b.priority||'clarify'));
 const visible=ordered.filter(f=>(categoryFilter==='all'||f.category===categoryFilter)&&(filter==='all'||(filter==='unreviewed'?!session.reviewed.includes(f.id):f.priority===filter))&&(group==='all'||(group==='questions'?f.kind!=='important_term':f.kind==='important_term'))&&(!query||`${f.title} ${f.explanation} ${f.plainLanguage}`.toLowerCase().includes(query.toLowerCase())));
 const TopicPanel=ai?'details':'div';
 const dependencies=ordered.filter(f=>f.kind==='missing_reference');

 return <div className="rr-room">
  <header className="rr-header"><div><h1 ref={heading} tabIndex={-1}>Your reading</h1><details className="rr-document"><summary><FileText size={14}/>{doc.filename}</summary><div><p>{doc.type==='other'?brief.kind:contractTypes[doc.type].name}{doc.role!=='Not specified'?' · '+doc.role:''} · {doc.pages.length} {doc.pasted?'text section(s)':'pages'}</p>{!demo&&<button onClick={()=>onEdit()}>Edit document & context</button>}<button onClick={()=>showSource()}>Open source</button></div></details></div><div className="rr-toolbar">{!demo&&<><button onClick={()=>onEdit()}>Edit document</button><button onClick={onClear}>Start over</button></>}<button className="rr-primary" onClick={()=>setExportOpen(v=>!v)} aria-expanded={exportOpen}><Download size={15}/> Export</button></div></header>
  {exportOpen&&<section className="rr-export" aria-label="Export options"><label>What to export<select value={exportKind} onChange={e=>setExportKind(e.target.value as typeof exportKind)}><option value="summary">Summary</option><option value="complete">Complete review</option><option value="questions">Questions & notes only</option></select></label><button className="rr-primary" onClick={download}>Download text</button><button onClick={()=>{setPrintText(reviewExport(exportKind,doc,ai,session,demo)+'\n');setPrintRequest(n=>n+1);setExportOpen(false);}}>Print / save PDF</button><button onClick={()=>setExportOpen(false)} aria-label="Close export options"><X size={16}/></button><details className="ux-export-preview"><summary>Preview what’s included</summary><p>This download contains extracted text and your notes. Share it only with people you choose.</p><pre>{reviewExport(exportKind,doc,ai,session,demo)}</pre></details></section>}
  {notice&&<div className="rr-notice" role="status">{notice}<button aria-label="Dismiss notification" onClick={()=>setNotice('')}><X size={14}/></button></div>}
  <div className="review-split" ref={grid} data-preview={showing} style={{gridTemplateColumns:showing&&!mobile?split+'% 20px minmax(0,1fr)':'minmax(0,1fr)'}}>
  <div className="analysis-pane" hidden={mobile&&showing}>
  {analysis&&<div className="review-modes" role="group" aria-label="Review mode">
   <button aria-pressed={!ai} onClick={()=>mode(true)}>Local scan</button>
   <button aria-pressed={!!ai} onClick={()=>mode(false)}>{demo?'Example review':'Claude review'}</button>
  </div>}
  <nav className="rr-nav"  aria-label="Review views">{([{name:'Overview',icon:BookOpen},{name:'Findings',icon:ListChecks},{name:'Notes',icon:MessageSquare}] as const).map(({name,icon:Icon})=><button key={name} aria-current={view===name?'page':undefined} onClick={()=>switchView(name)}><Icon size={16}/>{name==='Findings'&&!ai?'Topics':name==='Overview'?(demo||ai?'Summary':'Reader'):name}{name==='Notes'&&session.questions.length>0&&<b>{session.questions.length}</b>}</button>)}{(mobile||collapsed)&&<button className="rr-source-nav" onClick={()=>showSource()}><FileText size={16}/>Document</button>}</nav>
  <section hidden={view!=='Overview'} className="rr-view" tabIndex={-1} aria-label="Review overview">
   {!ai&&!demo&&<>
    <ModePicker value={goal} change={setGoal}/>
    <EverydayReader mode={goal} brief={brief} show={showSource} copy={copy} save={draft=>{
     const next=[session.general,draft].filter(Boolean).join('\n\n');
     if(next.length>10000){setNotice('Notes are full. Copy your reply instead.');return}
     setSession(s=>({...s,general:next}));switchView('Notes');setNotice('Reply added to your private notes.');
    }}/>
   </>}
   {(ai||demo)&&<div className="rr-overview rr-simple"><div><div className="brief-label"><BookOpen size={16}/>{ai?'Summary':'At a glance'}<span>{demo?'Example':ai?'Claude':'Local scan'}</span></div><p className="rr-summary">{summary}</p>
   </div></div>}
   {!ai&&figures.length>0&&goal!=='Reply'&&<div className="brief-figures">{figures.map(([value,i])=><button key={value} title={cues[i].title} onClick={()=>choose(i,true)}>{value}<ArrowUpRight size={13}/></button>)}</div>}
   {ai&&!demo&&<p className="ai-source">Claude reviewed {aiScope==='flags'?'only flagged passages':'all scanned text'}. Verify its explanations against the original. This is reading help, not legal advice.</p>}
   {!ai&&goal!=='Reply'&&<ScanQueue points={cues} active={active} reviewed={checked} flagsOnly={onlyFlags} pasted={doc.pasted}
    choose={i=>choose(i,i>=0&&active!==-1)} filter={v=>{setOnlyFlags(v);choose(-1)}}
    toggle={i=>setChecked(prev=>prev.includes(i)?prev.filter(n=>n!==i):[...prev,i])}
    show={showSource} saved={isSaved} save={c=>{
     if(isSaved(c)){setAgendaGroup('all');switchView('Notes');requestAnimationFrame(()=>grid.current?.querySelector<HTMLElement>('[data-note="'+session.questions.findIndex(q=>q.id===questionId(c))+'"]')?.scrollIntoView({block:'center'}));return}
     addQuestion(questionId(c),c.title,c.question,[{page:c.page,excerpt:c.excerpt}],c.title);
    }}/>}
   {!analysis&&!demo&&available&&<ClaudeReview doc={doc} cues={cues} busy={busy} onAnalyze={onAnalyze}/> }
   {ai&&<><div className="rr-brief">{ai.overview?.map((item,i)=><article key={i}><h3>{item.title}</h3><p>{item.plainLanguage}</p>{citations(item.evidence)}</article>)}</div><div className="rr-section-title"><h2>Start here</h2><button onClick={()=>switchView('Findings')}>View all {findings.length} points <ArrowUpRight size={14}/></button></div><div className="rr-top-findings">{ordered.slice(0,3).map(f=><button key={f.id} onClick={()=>{setOpenFinding(f.id);if(!mobile)setCitation(f.evidence[0]);setFilter('all');setGroup('all');setCategoryFilter('all');setQuery('');switchView('Findings');requestAnimationFrame(()=>document.getElementById('rr-finding-'+f.id)?.scrollIntoView({block:'center'}));}}><span className="rr-priority" data-priority={f.priority}>{priorities[f.priority||'clarify']}</span><strong>{f.title}</strong><ChevronRight size={17}/></button>)}</div></>}
   {!!local.warnings.length&&<details className="rr-attachments"><summary>Check source quality · {local.warnings.length} notices</summary>{doc.pages.filter(p=>!p.text.trim()||p.method==='ocr'||(p.confidence!==undefined&&p.confidence<70)).map(p=><p key={p.page}>{doc.pasted?'Text':'Page'} {p.page}: {!p.text.trim()?'No readable text.':p.confidence!==undefined&&p.confidence<70?'Low reading confidence.':'OCR text: check dates, amounts, and punctuation.'} <button onClick={()=>onEdit(p.page)}>Check {doc.pasted?'text':'page'} {p.page}</button></p>)}</details>}
   {!!dependencies.length&&<details className="rr-attachments"><summary>Referenced documents to check · {dependencies.length}</summary>{dependencies.map(f=><article key={f.id}><label><input type="checkbox" checked={session.reviewed.includes(f.id)} onChange={e=>setSession(s=>({...s,reviewed:e.target.checked?[...new Set([...s.reviewed,f.id])]:s.reviewed.filter(id=>id!==f.id)}))}/>Reference checked: {f.title}</label><p>{f.explanation}</p><small>This finding depends on resolving the referenced material. Checking it does not analyze a new attachment.</small>{citations(f.evidence)}</article>)}</details>}
  <details className="rr-status"><summary><span className="rr-status-dot"/>{demo?'Fictional demonstration':ai?'AI-assisted review':analysis?'Local scan · Claude review available':'On-device reader'}<span className="rr-status-more">About this review</span></summary><div>{demo?<p>This is a hand-authored example, not a live AI review of your document. <Link href="/review">Use my contract</Link>.</p>:!ai?<p>Huddle picks out sentences and simplifies common phrases on this device. Some lines stay unchanged. Check the original for conditions, exceptions and OCR errors. <Link href="/demo">See a contract example</Link>.</p>:<p>Source excerpts are checked against the supplied text. Interpretations can still be wrong or incomplete.</p>}{(demo||ai||brief.kind==='Agreement')&&<p>Read the complete agreement and attachments. Huddle cannot decide whether you should sign.</p>}{ai?.limitations.map((l,i)=><p key={i}>{l}</p>)}</div></details>
  </section>
  <section hidden={view!=='Findings'} className="rr-view" tabIndex={-1} aria-label="Findings and reading topics">
   <div className="rr-section-title"><div><h2>{ai?'Findings':'Reading topics'}</h2><p>{ai?'Open a point for reasoning, source wording, and a question.':'These are keyword matches, not analytical findings.'}</p></div>{ai&&<small>{session.reviewed.length}/{findings.length} reviewed</small>}</div>
   {ai&&<><details className="ux-priority-help"><summary>What do the priorities mean?</summary><p><strong>Review first:</strong> an illustrated point that deserves closer attention. <strong>Clarify:</strong> a question to resolve. <strong>Understand:</strong> wording to be aware of. These are reading priorities, not legal severity or safety ratings.</p></details><div className="rr-filters"><label><span>Search findings</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a term or topic…"/></label><label>Priority<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All priorities</option><option value="unreviewed">Not reviewed</option>{Object.entries(priorities).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><label>Topic<select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}><option value="all">All topics</option>{reviewTopics.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>Type<select value={group} onChange={e=>setGroup(e.target.value)}><option value="all">All points</option><option value="questions">Potential issues & questions</option><option value="terms">Important terms</option></select></label></div><div className="ux-filter-summary"><span role="status">{visible.length} of {findings.length} points</span>{(filter!=='all'||group!=='all'||categoryFilter!=='all'||query)&&<button onClick={()=>{setFilter('all');setGroup('all');setCategoryFilter('all');setQuery('');}}>Reset filters</button>}<button aria-pressed={expandAll} onClick={()=>setExpandAll(v=>!v)}>{expandAll?'Collapse all':'Expand all details'}</button></div>
   {reviewTopics.map(category=>{const related=visible.filter(f=>f.category===category.id);return related.length?<div className="rr-finding-group" key={category.id}><h3>{category.name} <small>{related.length}</small></h3>{related.map(f=><article className="rr-finding" key={f.id} id={'rr-finding-'+f.id}><button className="rr-finding-toggle" aria-expanded={expandAll||openFinding===f.id} aria-controls={'rr-detail-'+f.id} onClick={()=>{setExpandAll(false);setOpenFinding(openFinding===f.id?null:f.id);if(!mobile&&openFinding!==f.id&&f.evidence[0])setCitation(f.evidence[0]);}}><span><span className="rr-priority" data-priority={f.priority}>{priorities[f.priority||'clarify']}</span><span className="rr-kind">{kinds[f.kind||'important_term']}</span><strong>{f.title}</strong><span className="rr-one-line">{f.plainLanguage||f.explanation}</span></span>{session.reviewed.includes(f.id)?<Check size={18}/>:<ChevronRight size={18}/>}</button><div hidden={!expandAll&&openFinding!==f.id} id={'rr-detail-'+f.id} className="rr-detail"><h4>Why it matters</h4><p>{f.explanation}</p><div className="rr-original"><div className="rr-wording-toggle" role="group" aria-label="Clause wording"><button aria-pressed={!wording[f.id]} onClick={()=>setWording(s=>({...s,[f.id]:false}))}>Plain English</button><button aria-pressed={!!wording[f.id]} onClick={()=>setWording(s=>({...s,[f.id]:true}))}>Original wording</button></div>{wording[f.id]?<div className={f.kind==='possible_inconsistency'?'rr-contrast':''}>{f.evidence.map((e,i)=><blockquote key={i}>“{e.excerpt}”{citations([e])}</blockquote>)}</div>:<p>{f.plainLanguage||f.explanation}</p>}</div>{citations(f.evidence)}{ai.glossary?.filter(g=>`${f.explanation} ${f.evidence.map(e=>e.excerpt).join(' ')}`.toLowerCase().includes(g.term.toLowerCase())).map(g=><details className="rr-term" key={g.term}><summary>{g.term} · definition</summary><p>{g.meaning}</p>{citations(g.evidence)}</details>)}<div className="rr-question"><h4>A question to raise</h4><p>{f.question}</p><button className="rr-primary" disabled={session.questions.some(q=>q.id===f.id)} onClick={()=>addQuestion(f.id,f.title,f.question,f.evidence,category.name)}>{session.questions.some(q=>q.id===f.id)?'Saved to questions':'Save to my questions'}</button></div><label className="rr-field">Your note about this point<textarea rows={3} maxLength={3000} value={session.findingNotes[f.title]||''} onChange={e=>setSession(s=>({...s,findingNotes:{...s.findingNotes,[f.title]:e.target.value}}))} placeholder="What would you like to clarify?"/></label><label className="rr-check"><input type="checkbox" checked={session.reviewed.includes(f.id)} onChange={e=>setSession(s=>({...s,reviewed:e.target.checked?[...new Set([...s.reviewed,f.id])]:s.reviewed.filter(id=>id!==f.id)}))}/>Mark as reviewed</label></div></article>)}</div>:null;})}{!visible.length&&<p className="rr-empty">No points match this view. That does not establish that the agreement is free of issues.</p>}</>}
   {!ai&&<div className="topic-choices" role="group" aria-label="Matched topics">{local.topics.filter(t=>t.matches.length).map(t=><button key={t.id} aria-pressed={currentTopic.id===t.id} onClick={()=>{setTopic(t.id);if(!mobile&&!collapsed&&t.matches[0].excerpts[0])setCitation({page:t.matches[0].page,excerpt:t.matches[0].excerpts[0]})}}>{t.name} <b>{t.matches.length}</b></button>)}</div>}
   <TopicPanel className="rr-keywords">{ai&&<summary>Keyword checklist · secondary reading aid</summary>}<label className="rr-field">{ai?'Reading topic':'Browse all topics'}<select value={currentTopic.id} onChange={e=>{setTopic(e.target.value);const first=local.topics.find(t=>t.id===e.target.value)?.matches[0];setCitation(first?.excerpts[0]?{page:first.page,excerpt:first.excerpts[0]}:null)}}>{local.topics.map(t=><option key={t.id} value={t.id}>{t.name} · {t.matches.length} {t.matches.length===1?'match':'matches'}</option>)}</select></label><p>{currentTopic.explanation}</p><div className="rr-question"><p>{currentTopic.question}</p><button disabled={session.questions.some(q=>q.id==='topic-'+currentTopic.id)} onClick={()=>addQuestion('topic-'+currentTopic.id,currentTopic.name,currentTopic.question,currentTopic.matches.flatMap(p=>p.excerpts.map(excerpt=>({page:p.page,excerpt}))).slice(0,5),currentTopic.name)}>{session.questions.some(q=>q.id==='topic-'+currentTopic.id)?'Saved to questions':'Save to my questions'}</button></div>{currentTopic.matches.map(p=><article className="rr-local-match" key={p.id}>{p.excerpts.map((excerpt,i)=><div key={i}><blockquote>{excerpt}</blockquote>{citations([{page:p.page,excerpt}])}</div>)}<details><summary>Full passage and exceptions</summary><p>{p.text}</p></details></article>)}{!currentTopic.matches.length&&<p>No keyword match. The topic may still appear under different wording.</p>}</TopicPanel>
  </section>

  <section hidden={view!=='Notes'} className="rr-view" tabIndex={-1} aria-label="Questions and notes"><div className="rr-section-title"><div><h2>Questions and notes</h2><p>Edit questions, arrange their order, and add your own notes.</p></div><div className="note-actions">{questions&&<button className="rr-primary" onClick={()=>void copy(questions,'Questions copied without sources or notes.')}>Copy questions only</button>}<button disabled={!hasNotes} onClick={()=>void copy(sessionNotes(session),'Conversation notes copied.')}><Copy size={14}/> Copy all notes</button></div></div>{session.questions.length>1&&<label className="rr-field">Show question topic<select value={agendaGroup} onChange={e=>setAgendaGroup(e.target.value)}><option value="all">All topics · custom order</option>{[...new Set(session.questions.map(q=>q.category||'General'))].map(c=><option key={c} value={c}>{c}</option>)}</select></label>}{session.questions.length?session.questions.map((q,i)=><article className="rr-agenda" data-note={i} key={q.id} hidden={agendaGroup!=='all'&&(q.category||'General')!==agendaGroup}><div className="rr-agenda-top"><span>{String(i+1).padStart(2,'0')} · {q.title}</span><div><button aria-label={`Move question ${i+1} up`} disabled={i===0} onClick={()=>setSession(s=>({...s,questions:moveQuestion(s.questions,i,-1)}))}><ArrowUp size={15}/></button><button aria-label={`Move question ${i+1} down`} disabled={i===session.questions.length-1} onClick={()=>setSession(s=>({...s,questions:moveQuestion(s.questions,i,1)}))}><ArrowDown size={15}/></button><button aria-label={`Remove question ${i+1}`} onClick={()=>{setAgendaGroup('all');setSession(s=>({...s,questions:s.questions.filter(x=>x.id!==q.id)}))}}><X size={15}/></button></div></div>{q.evidence?.length?citations(q.evidence):<p className="rr-small">General reading prompt · no specific source passage linked.</p>}<label className="rr-field">Question {i+1}<textarea rows={3} maxLength={2000} value={q.text} onChange={e=>setSession(s=>({...s,questions:s.questions.map(x=>x.id===q.id?{...x,text:e.target.value}:x)}))}/></label><label className="rr-field">Conversation note<input maxLength={3000} value={q.note} onChange={e=>setSession(s=>({...s,questions:s.questions.map(x=>x.id===q.id?{...x,note:e.target.value}:x)}))} placeholder="A reply, follow-up, or reminder…"/></label><button onClick={()=>void copy(q.text,'Question copied.')}><Copy size={14}/> Copy question</button></article>):<div className="rr-empty"><MessageSquare size={22}/><p>No saved questions yet.</p><button className="rr-primary" onClick={()=>switchView('Findings')}>Find a question to raise</button></div>}<details className="rr-attachments"><summary>Add a category question</summary><p>{contractTypes[doc.type].question}</p><button disabled={session.questions.some(q=>q.id==='category')} onClick={()=>addQuestion('category',contractTypes[doc.type].name,contractTypes[doc.type].question)}>Save category question</button></details><label className="rr-field">Private notes for yourself<textarea rows={5} value={session.general} maxLength={10000} onChange={e=>setSession(s=>({...s,general:e.target.value}))} placeholder="Anything else you want to discuss…"/></label>{Object.entries(session.findingNotes).filter(([,text])=>text.trim()).map(([title,text])=><label className="rr-field" key={title}>Note: {title}<textarea rows={3} value={text} maxLength={3000} onChange={e=>setSession(s=>({...s,findingNotes:{...s.findingNotes,[title]:e.target.value}}))}/></label>)}<p className="rr-small">Questions and notes stay in this tab only. Exports include notes; review the preview before sharing.</p><details className="ux-completion"><summary>Before you finish · {session.completion?.length||0}/5</summary><p>These are your own checks, not a certification of the agreement.</p>{['Checked source text against the original','Located referenced attachments or recorded gaps','Reviewed relevant topics and exceptions','Prepared questions for unresolved points','Exported the notes I want to keep'].map(label=><label className="rr-check" key={label}><input type="checkbox" checked={session.completion?.includes(label)||false} onChange={e=>setSession(s=>({...s,completion:e.target.checked?[...(s.completion||[]),label]:(s.completion||[]).filter(x=>x!==label)}))}/>{label}</label>)}<span role="status">{session.completion?.length||0} of 5 personal checks complete</span></details></section>
  {!demo&&<details className="rr-storage"><summary>Save & manage this document</summary><p>Save stores only the source text and context in this browser. Questions, review progress, notes, and AI results are not saved. Export your work before leaving.</p><button onClick={onSave}>{saved?'Save source again':'Save source on this browser'}</button>{savedAvailable&&<button onClick={onDelete}>Delete saved source</button>}<button onClick={onClear}>Clear this tab</button></details>}
  <details className="rr-glossary"><summary>Key terms in this text{ai?.glossary?` · ${ai.glossary.length}`:''}</summary>{ai?.glossary?.length?ai.glossary.map((g,i)=><article key={i}><h3>{g.term}</h3><p>{g.meaning}</p>{citations(g.evidence)}</article>):definitions.length?definitions.map(([term,meaning])=><p key={term}><strong>{term}</strong> — {meaning}</p>):<p>No matching glossary entries. Check the definitions in your agreement.</p>}</details>
  </div>
  {showing&&!mobile&&<div role="separator" tabIndex={0} aria-label="Resize document preview" aria-orientation="vertical" aria-valuenow={split} aria-valuemin={32} aria-valuemax={59} className="paper-divider"
    onDoubleClick={()=>resize(37)}
    onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();resize(split+(e.key==='ArrowLeft'?-2:2))}}}
    onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
    onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){const r=grid.current!.getBoundingClientRect();resize(100*(e.clientX-r.left)/r.width)}}}/>}
  {showing&&<SourceSearch doc={doc} file={file} mobile={mobile} target={citation} key={ai?'analysis':'local'} cues={ai?markers:cues} onPick={goToFinding} onClose={closePreview}/>}
  </div>
  <section className="rr-print"><pre>{printText||reviewExport('complete',doc,ai,session,demo)}</pre></section>
 </div>;
}
