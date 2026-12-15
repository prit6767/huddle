import {Check, ChevronDown, Flag, FileText, Bookmark, ArrowRight, CircleCheck, ListChecks} from 'lucide-react';
import {detailsIn,type Point} from '@/lib/contracts/scan';

export function ScanQueue({points,active,reviewed,choose,toggle,show,save,saved,flagsOnly,filter,pasted}:{
 points:Point[];active:number;reviewed:number[];choose:(n:number)=>void;toggle:(n:number)=>void;
 show:(point?:Point)=>void;save:(point:Point)=>void;saved:(point:Point)=>boolean;
 flagsOnly:boolean;filter:(value:boolean)=>void;pasted:boolean;
}){
 const indices=points.map((_,i)=>i).filter(i=>!flagsOnly||points[i].watch);
 const flags=points.filter(c=>c.watch).length;
 const remaining=indices.filter(i=>!reviewed.includes(i));
 const next=remaining.find(i=>i>active)??remaining.find(i=>i!==active);
 if(!points.length)return <div className="queue-empty"><button onClick={()=>show()}>Search the original</button></div>;
 return <section className="scan-queue" aria-label="Review checklist">
  <div className="queue-heading"><h2>What to check</h2><span role="status">{reviewed.length} of {points.length} reviewed</span></div>
  <progress max={points.length} value={reviewed.length} aria-label="Review progress"/>
  {flags>0&&flags<points.length&&<div className="queue-filters" role="group" aria-label="Show matches">
   <button aria-pressed={!flagsOnly} onClick={()=>filter(false)}>All {points.length}</button>
   <button aria-pressed={flagsOnly} onClick={()=>filter(true)}><Flag size={13}/>Flagged {flags}</button>
  </div>}
  {indices.map(i=>{
   const point=points[i],open=active===i,done=reviewed.includes(i);
   const Icon=done?CircleCheck:point.watch?Flag:FileText;
   return <article key={i} data-cue={i} data-open={open} data-watch={point.watch} data-done={done}>
    <button className="cue-toggle" aria-expanded={open} aria-controls={'point-'+i} onClick={()=>choose(open?-1:i)}>
     <span className="cue-icon"><Icon size={17} aria-label={done?'Reviewed':point.watch?'Flagged':'Detail'}/></span>
     <span>{point.title}</span>
     {detailsIn(point.excerpt).slice(0,1).map(v=><small key={v}>{v}</small>)}
     <ChevronDown size={17}/>
    </button>
    <div hidden={!open} id={'point-'+i} className="cue-detail">
     <p>{point.plain}</p>
     <button className="source-jump" onClick={()=>show(point)}><FileText size={14}/>{pasted?'Show original':'View page '+point.page}</button>
     <p className="cue-why"><strong>Why it matters</strong> {point.why}</p>
     <div className="cue-question"><p>{point.question}</p>
      <button onClick={()=>save(point)}>{saved(point)?<><Check size={15}/>View in Notes</>:<><Bookmark size={15}/>Save question</>}</button>
     </div>
     <div className="queue-actions">
      <button aria-pressed={done} onClick={()=>toggle(i)}><CircleCheck size={16}/>{done?'Reviewed':'Mark reviewed'}</button>
      {next!==undefined&&<button onClick={()=>choose(next)}>Next unchecked <ArrowRight size={15}/></button>}
     </div>
    </div>
   </article>
  })}
  {!remaining.length&&<p className="queue-complete"><ListChecks size={18}/>{flagsOnly?'Flagged passages reviewed.':'Checklist complete.'} Check the original for exceptions.</p>}
  <p className="queue-caption">Up to four matches per topic. Flags point to wording worth checking. They don’t measure legal risk.</p>
 </section>
}
