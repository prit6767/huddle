'use client';
import { useState, useRef, useEffect, useId } from 'react';
import { ArrowUpRight, Check, Minus, FileText, X, Copy, Printer, House, Info, HelpCircle, AlertTriangle } from 'lucide-react';
import { sampleQuotes, hvacQuotes, scopeDiffers, money, statusLabels, questionsFor, type ScopeItem } from '@/lib/quotes';

export function Comparison({compact=false}:{compact?:boolean}) {
  const [source,setSource] = useState<{company:string;item:ScopeItem}|null>(null);
  const [copied,setCopied] = useState('');
  const [differences,setDifferences] = useState(false);
  const [project,setProject]=useState<'roofing'|'hvac'>('roofing');
  const [pair,setPair]=useState([0,1]);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(()=>{ if(source) dialog.current?.showModal(); },[source]);
  async function copy(id:string,text:string) {try {await navigator.clipboard.writeText(text);setCopied(id);}catch {setCopied('error');}}
  const quotes=project==='roofing'?sampleQuotes:hvacQuotes;
  const changeProject=(next:'roofing'|'hvac')=>{setProject(next);setCopied('');setPair([0,1]);};
  const colClass=(i:number)=>pair.includes(i)?'selected-contractor':'other-contractor';
  const rows=quotes[0].scope.map((row,index)=>({row,index})).filter(({index})=>!differences || scopeDiffers(quotes,index));
  return <>
    <div className="example-projects segmented" role="group" aria-label="Example project"><button aria-pressed={project==='roofing'} onClick={()=>changeProject('roofing')}>Roofing</button><button aria-pressed={project==='hvac'} onClick={()=>changeProject('hvac')}>Heating & cooling</button></div>
    <div className={`comparison ${compact?'home-comparison':''}`}>
      <div className="comparison-bar"><div className="project-title"><House size={22}/><span><strong>{project==='roofing'?'Roof replacement':'Heat pump replacement'}</strong><small>3 quotes · Scope comparison</small></span></div><span className="sample-label">Fictional example</span></div>
      <div className="comparison-toolbar"><div className="segmented" role="group" aria-label="Filter scope rows"><button aria-pressed={!differences} onClick={()=>setDifferences(false)}>All scope</button><button aria-pressed={differences} onClick={()=>setDifferences(true)}>Show differences only</button></div><span className="table-hint"><Info size={14}/> Select a detail to see its source</span></div>
      <div className="mobile-pair" aria-label="Choose contractors to compare">{pair.map((selected,slot)=><label key={slot}>Contractor {slot+1}<select value={selected} onChange={e=>{const next=Number(e.target.value);setPair(current=>current.map((value,index)=>index===slot?next:value===next?current[slot]:value));}}>{quotes.map((q,i)=><option key={q.id} value={i}>{q.company}</option>)}</select></label>)}</div><p className="scroll-cue">Swipe the table to see every detail →</p>
      <div className="table-scroll" role="region" aria-label="Quote comparison, scroll horizontally for all contractors" tabIndex={0}>
        <table><caption className="sr-only">Three fictional contractor quotes. Prices, scope, and source excerpts. {differences?'Only rows with different scope details or statuses are shown.':'All scope rows are shown.'}</caption><thead><tr><th scope="col"><span className="eyebrow">YOUR PROJECT</span><strong>What’s in<br/>each quote</strong></th>{quotes.map((q,i)=><th scope="col" key={q.id} className={colClass(i)}><span className="contractor">QUOTE {String.fromCharCode(65+i)}</span><span className="company">{q.company}</span><span className="price">{money(q.priceCents)}</span><span className="quote-note">{q.note}</span></th>)}</tr></thead>
        <tbody key={project} className="example-scope-body">{rows.map(({row,index})=><tr key={row.label}><th scope="row">{row.label}{scopeDiffers(quotes,index)&&<small className="difference-marker">Different details</small>}</th>{quotes.map((q,i)=>{const item=q.scope[index];return <td key={q.id} className={colClass(i)}><button className={`scope ${item.status}`} aria-label={`${q.company}: ${row.label}, ${statusLabels[item.status]}. View details`} onClick={()=>setSource({company:q.company,item})}><span className="status">{item.status==='included'?<Check size={15}/>:item.status==='excluded'?<X size={15}/>:item.status==='allowance'?<AlertTriangle size={15}/>:<HelpCircle size={15}/>} {statusLabels[item.status]}</span><span className="scope-detail">{item.detail}</span>{item.evidence&&<span className="source-link">Page {item.evidence.page} <ArrowUpRight size={12}/></span>}</button></td>;})}</tr>)}</tbody></table>
      </div>
      <div className="finding"><Info size={20}/><div><strong>{project==='roofing'?'A lower price. A few details to confirm.':'Same equipment size. Different scope.'}</strong><p>{project==='roofing'?'Summit costs less than Oak & Ridge, but doesn’t mention disposal or permits. Decking repairs are excluded.':'Comfort Works leaves disposal and permit fees unmentioned, excludes duct repairs, and does not state the labor warranty duration.'} These fictional prices are not market benchmarks.</p></div></div>
    </div>
    {!compact&&<section className="questions"><div className="section-heading"><div><span className="eyebrow">YOUR NEXT CONVERSATION</span><h2>Questions for each contractor.</h2></div><button className="button secondary" onClick={()=>window.print()}><Printer size={16}/> Print / save PDF</button></div><div className="cards three">{quotes.map(q=><article className="card" key={q.id}><FileText size={22}/><h3>{q.company}</h3><ul>{questionsFor(q).map(question=><li key={question}>{question}</li>)}</ul><button className="text-button" onClick={()=>copy(q.id,`Hi ${q.company},\n\nThanks for your quote. Could you clarify:\n\n${questionsFor(q).map((x,i)=>`${i+1}. ${x}`).join('\n\n')}`)}><Copy size={15}/> {copied===q.id?'Copied':'Copy questions'}</button></article>)}</div><p role="status" className="fine">{copied==='error'?'Clipboard unavailable. You can select and copy the questions above.':copied?'Questions copied to your clipboard.':''}</p></section>}
    <dialog ref={dialog} aria-labelledby={titleId} onClose={()=>setSource(null)} className="source-dialog"><button className="close" onClick={()=>dialog.current?.close()} aria-label="Close source"><X/></button>{source&&<><span className="eyebrow">QUOTE EVIDENCE · FICTIONAL EXAMPLE</span><h2 id={titleId}>{source.item.label}</h2><p>{source.company}{source.item.evidence?` · Page ${source.item.evidence.page}`:''}</p>{source.item.evidence?<blockquote>{source.item.evidence.text}</blockquote>:<div className="notice">No statement about this item appears in this sample quote. This means “not mentioned,” not “excluded.” Ask the contractor to confirm.</div>}<p className="fine">These sample companies and excerpts demonstrate Huddle. They are not real offers or market-price benchmarks.</p></>}</dialog>
  </>;
}
