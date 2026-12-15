'use client';
import {useEffect,useRef} from 'react';
import {trackToolUse} from '@/lib/tool-usage';
import {itemsFor,moneyCents,questionsFor,type WorksheetQuote} from '@/lib/worksheet';
import {ComparisonOverview} from './comparison-overview';
import {projectLabels,type ProjectType} from '@/lib/project-types';
const currency=(cents:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
export function WorksheetReport({quotes,project,projectType,onBack,demo=false}:{demo?:boolean;quotes:WorksheetQuote[];project:string;projectType:ProjectType;onBack:()=>void}){
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus();},[]);
 const items=itemsFor(projectType);
 const reviewed=quotes.reduce((count,q)=>count+items.filter(item=>q.items[item.id]?.status&&q.items[item.id].status!=='Unreviewed').length,0);
 const total=quotes.length*items.length;
 const unresolved=quotes.reduce((count,q)=>count+questionsFor(q,projectType).length,0);
 return <section className="worksheet-report" aria-labelledby="report-heading">
  <div className="report-actions"><button className="button secondary" onClick={onBack}>← Back to editing</button><button className="button" onClick={()=>{trackToolUse(demo?'demo_interacted':'print_opened');window.print();}}>Print / save as PDF</button></div>
  <header className="report-heading"><span className="eyebrow">{demo?'HUDDLE · FICTIONAL DEMO':'HUDDLE · MANUAL COMPARISON'}</span><h2 id="report-heading" tabIndex={-1} ref={heading}>{project||'Your quote comparison'}</h2><p>{projectLabels[projectType]} · {quotes.length} contractor quotes</p><p className="fine">User-entered information, not verified analysis or a contractor recommendation. This report includes only the selected project checklist.</p></header>
  <div className="report-metrics"><div><strong>{reviewed} / {total}</strong><span>Scope checks reviewed</span></div><div><strong>{total-reviewed}</strong><span>Checks still unreviewed</span></div><div><strong>{unresolved}</strong><span>Clarification questions</span></div></div>
  <p className="report-caution">{reviewed<total?'This worksheet is unfinished. Unreviewed checks are not confirmed inclusions.':'All checks have a selected status. This does not confirm that the quotes are complete or accurate.'} Lower prices may reflect different work, allowances, taxes, or pricing models.</p>
  <ComparisonOverview quotes={quotes} type={projectType}/>
  <h3>Stated prices</h3><div className="report-prices">{quotes.map((q,i)=>{const price=moneyCents(q.price);return <article key={q.id}><span>QUOTE {i+1}</span><h4>{q.name||`Quote ${i+1}`}</h4><strong>{price!==null?currency(price):q.price?'Needs correction':'Not entered'}</strong><p>{q.pricing}</p>{q.priceSource&&<p>Price source: {q.priceSource}</p>}</article>;})}</div>
  <h3>Scope and source notes</h3><p className="fine">“Not specified” means the document is silent; “Excluded” means explicit exclusion. Notes below are your entries, not independently verified citations.</p>
  {items.map(item=><section className="report-scope" key={item.id}><h4>{item.label}</h4><div>{quotes.map((q,i)=><article key={q.id}><strong>{q.name||`Quote ${i+1}`}</strong><span data-status={q.items[item.id]?.status||'Unreviewed'} className={`report-status ${['Unclear','Not specified','Excluded'].includes(q.items[item.id]?.status)?'needs-clarity':''}`}>{q.items[item.id]?.status||'Unreviewed'}</span><p>{q.items[item.id]?.evidence||'No source note entered.'}</p></article>)}</div></section>)}
  <h3>Questions for your next conversation</h3>{quotes.map((q,i)=><section className="report-questions" key={q.id}><h4>{q.name||`Quote ${i+1}`}</h4>{questionsFor(q,projectType).length?<ol>{questionsFor(q,projectType).map(question=><li key={question}>{question}</li>)}</ol>:<p>No clarification questions generated from selected statuses. Review any unreviewed checks and confirm the details yourself.</p>}</section>)}
  <footer className="report-footer">Prepared with Huddle · huddle-hq.com · Keep reports containing your quote details private.</footer>
 </section>;
}
