'use client';
import {useState} from 'react';
import {modes,type Mode,type everyday} from '@/lib/contracts/everyday';

export function ModePicker({value,change}:{value:Mode;change:(m:Mode)=>void}){
 return <div className="read-choice" role="group" aria-label="Reading goal">
  {modes.map(m=><button type="button" key={m} aria-pressed={value===m} onClick={()=>change(m)}>{m}</button>)}
 </div>
}
export function EverydayReader({brief,mode,show,copy,save}:{brief:ReturnType<typeof everyday>;mode:Mode;show:(c:{page:number;excerpt:string})=>void;copy:(s:string,label:string)=>void;save:(s:string)=>void}){
 const [index,setIndex]=useState(0);
 const [drafts,setDrafts]=useState(brief.replies);
 const draft=drafts[index];
 if(mode==='Check')return <p className="read-hint">These are wording matches. They can miss issues and can’t verify the sender.</p>;
 if(mode==='Reply')return <div className="read-brief">
  <h2>Draft a reply</h2>
  <p>{brief.risk?'Verify the sender separately. Use these questions with a trusted contact.':'Edit a template before copying. Huddle never sends messages.'}</p>
  <div className="reply-actions">{(brief.risk?['Verify request','Check account']:['Ask a question','Ask for time']).map((name,i)=><button key={name} aria-pressed={i===index} onClick={()=>setIndex(i)}>{name}</button>)}</div>
  <textarea aria-label="Reply draft" rows={5} value={draft} maxLength={3000} onChange={e=>setDrafts(drafts.map((d,i)=>i===index?e.target.value:d))}/>
  <div className="reply-actions"><button disabled={!draft.trim()} onClick={()=>copy(draft,'Reply copied.')}>Copy reply</button><button disabled={!draft.trim()} onClick={()=>save(draft)}>Save to notes</button></div>
 </div>;
 const explain=mode==='Explain';
 return <div className="read-brief">
  <h2>{explain?'In plain English':'Key sentences'}</h2>
  <p>{brief.kind} · {explain?'Common phrases simplified where possible.':'Selected from the original wording.'}</p>
  {brief.selected.map((line,i)=><article key={i}>
   <button onClick={()=>show(line)}>{line.label} · View source ↗</button>
   <p>{explain?line.wording:line.short}</p>
  </article>)}
  {brief.count>brief.selected.length&&<p>Showing {brief.selected.length} of {brief.count} passages. Read the source for exceptions.</p>}
  <button onClick={()=>copy(explain?brief.selected.map(x=>x.wording).join('\n'):brief.summary,'Copied.')}>{explain?'Copy explanation':'Copy summary'}</button>
 </div>
}
