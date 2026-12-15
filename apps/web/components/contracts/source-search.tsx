'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {Search,Highlighter,FileText,X,ChevronLeft,ChevronRight,Maximize2,Minimize2,Minus,Plus,PanelRightClose,ArrowLeft} from 'lucide-react';
import type {Point} from '@/lib/contracts/scan';
import type {ContractDocument} from '@/lib/contracts/review';
import {locate,sourceMatches,type Citation} from '@/lib/contracts/search';
import {OriginalPage,centerPassage,type Passage} from './original-page';

type Props={
 doc:ContractDocument;file?:File;target:Citation|null;cues:Pick<Point,"page"|"excerpt"|"watch"|"title">[];
 onPick:(index:number)=>void;onClose:()=>void;mobile:boolean;
};
export function SourceSearch({doc,file,target,cues,onPick,onClose,mobile}:Props){
 const [finding,setFinding]=useState(false);
 const searchButton=useRef<HTMLButtonElement>(null);
 const flags=useMemo(()=>cues.map((c,i)=>({c,i})).filter(({c})=>c.watch).sort((a,b)=>a.c.page-b.c.page||(doc.pages.find(p=>p.page===a.c.page)?.text.indexOf(a.c.excerpt)??0)-(doc.pages.find(p=>p.page===b.c.page)?.text.indexOf(b.c.excerpt)??0)),[doc,cues]);
 const [query,setQuery]=useState('');
 const [index,setIndex]=useState(0);
 const [page,setPage]=useState(target?.page??doc.pages[0].page);
 const [selected,select]=useState(target);
 const flagIndex=flags.findIndex(({c})=>selected?.page===c.page&&selected.excerpt===c.excerpt);
 function visitFlag(direction:number){
  const next=flags[flagIndex<0?(direction>0?0:flags.length-1):(flagIndex+direction+flags.length)%flags.length];
  setQuery('');setIndex(0);select({...next.c});setPage(next.c.page);
  if(!mobile&&!full)onPick(next.i);
 }
 function toggleFind(){
  if(finding){setQuery('');setIndex(0);setPage(current.page);searchButton.current?.focus()}
  setFinding(!finding);
 }
 const [zoom,setZoom]=useState(100);
 const [text,setText]=useState(false);
 const [failed,setFailed]=useState(false);
 const [full,setFull]=useState(false);
 const panel=useRef<HTMLElement>(null);
 const scroller=useRef<HTMLDivElement>(null);
 const expand=useRef<HTMLButtonElement>(null);
 const results=useMemo(()=>sourceMatches(doc.pages,query),[doc,query]);
 const hit=results[index];
 const current=doc.pages.find(p=>p.page===(hit?.page??page))??doc.pages[0];
 const position=doc.pages.indexOf(current);
 const original=file&&!text&&!failed;
 const fail=useCallback(()=>setFailed(true),[]);
 useEffect(()=>{
  if(!target){select(null);return;}
  setQuery('');setIndex(0);select(target);setPage(target.page);
 },[target]);
 useEffect(()=>{
  if(!full)return;
  const parent=panel.current!.parentElement!;
  const others=Array.from(parent.children).filter((el):el is HTMLElement=>el instanceof HTMLElement&&el!==panel.current);
  for(let node:HTMLElement|null=parent;node&&node!==document.body;node=node.parentElement){
   for(const el of Array.from(node.parentElement?.children??[])){
    if(el!==node&&el instanceof HTMLElement&&!el.inert)others.push(el);
   }
  }
  others.forEach(el=>el.inert=true);
  const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')setFull(false)};
  window.addEventListener('keydown',esc);
  return ()=>{window.removeEventListener('keydown',esc);others.forEach(el=>el.inert=false);expand.current?.focus({preventScroll:true})};
 },[full]);
 const ranges=useMemo(()=>{
  const active=hit??locate(current,selected);
  const items:Passage[]=[];
  for(const [cue,c] of cues.entries()){
   const range=locate(current,c);
   if(!range||items.some(i=>range.start<i.end&&range.end>i.start))continue;
   if(active&&range.start<active.end&&range.end>active.start)continue;
   items.push({...range,cue,active:false,flag:c.watch});
  }
  if(active){
   const cue=cues.findIndex(c=>c.page===current.page&&c.excerpt===current.text.slice(active.start,active.end));
   items.push({...active,active:true,flag:cues[cue]?.watch,cue:cue<0?undefined:cue});
  }
  return items.sort((a,b)=>a.start-b.start);
 },[hit,current,selected,cues]);
 useEffect(()=>{
  const box=scroller.current!;
  box.scrollTop=box.scrollLeft=0;
  const mark=box.querySelector<HTMLElement>('.selected');
  if(mark)centerPassage(mark);
 },[ranges,original]);
 useEffect(()=>{const target=scroller.current?.querySelector<HTMLElement>('.selected');if(target)centerPassage(target)},[zoom,full]);
 function jump(n:number){setPage(n);setQuery('');setIndex(0);select(null)}
 function pick(n:number){setFull(false);onPick(n)}
 const ambiguous=selected&&!query&&!locate(current,selected);
 return <aside className="paper" aria-label="Document preview" data-full={full} ref={panel}>
  <div className="paper-head">
   {mobile&&!full?<button onClick={onClose}><ArrowLeft size={15}/> Analysis</button>:<strong title={doc.filename}><FileText size={19}/><span>{doc.filename}</span></strong>}
   {file&&!failed&&<button onClick={()=>setText(!text)}>{text?'Original':'Text'}</button>}
   <button ref={searchButton} aria-label="Find in document" title="Find in document" aria-expanded={finding} onClick={toggleFind}><Search size={17}/></button>
   <button aria-label="Zoom out" disabled={zoom<=60} onClick={()=>setZoom(zoom-20)}><Minus size={15}/></button>
   <button title="Fit to width" aria-label="Fit to width" onClick={()=>setZoom(100)}>{zoom}%</button>
   <button aria-label="Zoom in" disabled={zoom>=240} onClick={()=>setZoom(zoom+20)}><Plus size={15}/></button>
   <button ref={expand} aria-label={full?'Exit full screen':'Full screen'} onClick={()=>setFull(!full)}>{full?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button>
   {!mobile&&!full&&<button aria-label="Hide document" onClick={onClose}><PanelRightClose size={16}/></button>}
  </div>
  {finding&&<div className="paper-search">
   <input autoFocus onKeyDownCapture={e=>{if(e.key==="Escape"){e.stopPropagation();toggleFind()}}} type="search" aria-label="Find in document" placeholder="Find in document" maxLength={120} value={query} onChange={e=>{setQuery(e.target.value);setIndex(0);select(null);setPage(current.page)}} onKeyDown={e=>{if(e.key==='Enter'&&results.length)setIndex((index+(e.shiftKey?-1:1)+results.length)%results.length)}}/>
   {query.trim()&&<span role="status">{hit?`${index+1} of ${results.length}${results.length===500?'+':''}`:'No matches'}</span>}
   {results.length>1&&<><button aria-label="Previous match" onClick={()=>setIndex((index+results.length-1)%results.length)}><ChevronLeft size={16}/></button><button aria-label="Next match" onClick={()=>setIndex((index+1)%results.length)}><ChevronRight size={16}/></button></>}
   <button aria-label="Close search" onClick={toggleFind}><X size={15}/></button>
  </div>}
  {failed&&<small role="status">Original unavailable. Showing extracted text.</small>}
  {ambiguous&&<div className="paper-caption">Check the exact location on this page.<blockquote>{selected.excerpt}</blockquote></div>}
  <div className="paper-scroll" ref={scroller} tabIndex={0} aria-label="Document page">
   {original?<div style={{width:zoom+'%'}}><OriginalPage key={current.page} file={file} page={current} ranges={ranges} onPick={pick} onError={fail}/></div>:
   <div className="paper-text" style={{fontSize:(mobile&&!full?17:19)*zoom/100}}>
    {ranges.map((r,i)=><span key={r.start}>{current.text.slice(i?ranges[i-1].end:0,r.start)}<mark data-flag={r.flag||undefined} className={r.active?'selected':''}>{r.cue===undefined?current.text.slice(r.start,r.end):<button title={cues[r.cue].title+" · Go to finding"} onClick={()=>pick(r.cue!)}>{current.text.slice(r.start,r.end)}</button>}</mark></span>)}
    {current.text.slice(ranges.at(-1)?.end??0)||(!current.text?'No readable text on this page.':'')}
   </div>}
  </div>
  <div className="paper-pages">
   {flags.length>0&&<div className="flag-steps">
    <button onClick={()=>visitFlag(-1)} aria-label="Previous flag"><ChevronLeft size={16}/></button>
    <button onClick={()=>visitFlag(1)} title="Jump to next flag" aria-label="Jump to next flag"><Highlighter size={15}/><span aria-live="polite">{flagIndex<0?flags.length+' '+(flags.length===1?'flag':'flags'):'Flag '+(flagIndex+1)+' of '+flags.length}</span></button>
    <button onClick={()=>visitFlag(1)} aria-label="Next flag"><ChevronRight size={16}/></button>
   </div>}
   <div className="page-steps">
   {doc.pages.length>1?<><button aria-label="Previous page" disabled={!position} onClick={()=>jump(doc.pages[position-1].page)}><ChevronLeft size={16}/></button>
   <select aria-label="Source page" value={current.page} onChange={e=>jump(Number(e.target.value))}>{doc.pages.map(p=><option key={p.page} value={p.page}>Page {p.page}</option>)}</select> of {doc.pages.length}
   <button aria-label="Next page" disabled={position===doc.pages.length-1} onClick={()=>jump(doc.pages[position+1].page)}><ChevronRight size={16}/></button></>:'Page 1 of 1'}
   </div>
  </div>
 </aside>
}
