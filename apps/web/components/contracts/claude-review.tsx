import {useMemo,useState} from 'react';
import {Sparkles} from 'lucide-react';
import type {Point} from '@/lib/contracts/scan';
import type {ContractDocument} from '@/lib/contracts/review';
import {contractTypes} from '@/lib/contracts/catalog';
import {reviewInput,type Scope} from '@/lib/contracts/hybrid';

export function ClaudeReview({doc,cues,busy,onAnalyze}:{doc:ContractDocument;cues:Point[];busy:boolean;onAnalyze:(scope:Scope)=>void}){
 const hasFlags=cues.some(c=>c.watch);
 const [scope,setScope]=useState<Scope>(hasFlags?'flags':'full');
 const [consent,agree]=useState(false);
 const input=useMemo(()=>reviewInput(doc,cues,scope),[doc,cues,scope]);
 const count=input.pages.reduce((n,p)=>n+p.text.length,0);
 const unreadable=input.pages.some(p=>!p.text.trim());
 return <details className="claude-review" onToggle={e=>{if(!e.currentTarget.open)agree(false)}}>
  <summary><Sparkles size={16}/> Get a second look with Claude <small>Optional</small></summary>
  <p>Get explanations and questions tied to the original wording. Claude can make mistakes. Check the cited passages.</p>
  <fieldset disabled={busy}>
   <legend>What should Claude read?</legend>
   {(['flags','full'] as const).map(mode=><label key={mode}>
    <input type="radio" name="scope" checked={scope===mode} disabled={mode==='flags'&&!hasFlags} onChange={()=>{agree(false);setScope(mode)}}/>
    <span>{mode==='flags'?'Flagged passages only':'All scanned text'}
     <small>{mode==='flags'?hasFlags?'Shares less text. Other clauses may change the meaning.':'No flagged passages in this scan.':'Includes surrounding terms for cross-checking.'}</small>
    </span>
   </label>)}
  </fieldset>
  <details><summary>Preview what will be sent · {count.toLocaleString('en-US')} characters</summary>
   <p>{contractTypes[doc.type].name} · Role: {doc.role}</p>
   <div className="payload" tabIndex={0}>{input.pages.map(p=><div key={p.page}><b>Page {p.page}</b><pre>{p.text}</pre></div>)}</div>
  </details>
  <p>Huddle sends the selected text, page numbers, agreement type and role to Anthropic. Files, filenames and private notes stay here. Remove sensitive details first. <a target="_blank" rel="noopener noreferrer" href="/privacy">Privacy details ↗</a></p>
  {unreadable||count<12?<p role="alert">Check the source. Each selected page needs readable text and the review needs at least 12 characters.</p>:<>
   <label><input type="checkbox" disabled={busy} checked={consent} onChange={e=>agree(e.target.checked)}/>I agree to send this selection to Anthropic for this review.</label>
   <button className="rr-primary" disabled={busy||!consent} onClick={()=>{if(consent){agree(false);onAnalyze(scope)}}}>{busy?'Reviewing…':'Review with Claude'}</button>
  </>}
 </details>;
}
