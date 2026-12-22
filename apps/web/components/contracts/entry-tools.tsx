'use client';
import {usePathname} from 'next/navigation';
import {useEffect,useState} from 'react';
import {contractTypes,type ContractType} from '@/lib/contracts/catalog';
import {checklist,noticeDate,terms} from '@/lib/contracts/quick';
import {trackToolUse} from '@/lib/tool-usage';

export const samples=['employment','lease','freelance','nda','subscription'] as const;
export function Examples(){
 return <nav className="entry-samples" aria-label="Fictional sample reports"><strong>Try a fictional contract</strong>{samples.map(k=><a key={k} href={'/demo?sample='+k}>{k==='lease'?'Lease':contractTypes[k].short} ↗</a>)}</nav>
}
export function EntryTracking(){
 const path=usePathname();
 useEffect(()=>{
  if(/^\/(admin|demo|quote-demo)(\/|$)/.test(path))return;
  function visible(){if(document.visibilityState==='visible')void trackToolUse('entry_visible')}
  visible();
  document.addEventListener('visibilitychange',visible);
  window.addEventListener('pageshow',visible);
  window.addEventListener('online',visible);
  function click(e:MouseEvent){
   const a=e.target instanceof Element?e.target.closest('a'):null;
   if(a?.origin===location.origin&& (a.pathname==='/review'||a.hash==='#start-review'||a.hash==='#checker'))trackToolUse('entry_click');
  }
  function engage(e:Event){
   if(!e.isTrusted||document.visibilityState!=='visible')return;
   visible();
   void trackToolUse('entry_active');
   if(path==='/')void trackToolUse('entry_engaged');
  }
  document.addEventListener('click',click,true);
  document.addEventListener('pointerdown',engage);
  document.addEventListener('keydown',engage);
  document.addEventListener('wheel',engage,{passive:true});
  return()=>{window.removeEventListener('pageshow',visible);window.removeEventListener('online',visible);document.removeEventListener('visibilitychange',visible);document.removeEventListener('click',click,true);document.removeEventListener('pointerdown',engage);document.removeEventListener('keydown',engage);document.removeEventListener('wheel',engage)};
 },[path]);
 return null;
}
export function ReadingTools({type='subscription'}:{type?:ContractType}){
 const [date,setDate]=useState(''),[days,setDays]=useState(''),[query,setQuery]=useState(''),[clause,setClause]=useState('');
 const result=noticeDate(date,days);
 const matches=terms.filter(([term,meaning])=>(term+' '+meaning).toLowerCase().includes(query.trim().toLowerCase()));
 const lines=clause.split(/(?<=[.!?;])\s+|\n+/).filter(line=>/\b(cancel\w*|renew\w*|notice|terminat\w*|refund\w*|billing|auto[- ]?renew\w*)\b/i.test(line));
 return <section className="entry-tools" id="reading-tools"><span className="cr-kicker">FREE READING TOOLS</span><h2>Check one detail.</h2>
 <details><summary>Find cancellation and renewal wording</summary><label>Paste your subscription terms<textarea rows={4} value={clause} maxLength={120000} onChange={e=>setClause(e.target.value)} placeholder="Paste a clause or the full terms…"/></label>
 {clause&&<><p role="status">{lines.length} matching passages. Check notice, delivery method, fees and refunds in the full agreement. Keyword matches can miss other wording.</p>{lines.slice(0,10).map((line,i)=><blockquote key={i}>{line}</blockquote>)}{lines.length>10&&<p>Showing the first ten matches.</p>}<button onClick={()=>setClause('')}>Clear text</button></>}</details>
 <details><summary>Calculate a renewal notice date</summary><label>Next renewal date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label>Calendar days of advance notice<input type="number" min="0" max="9999" placeholder="e.g. 30" value={days} onChange={e=>setDays(e.target.value)}/></label>
 <p role="status">{result?'Calendar reminder · '+result:'Enter a date and 0–9,999 whole days.'}</p><small>Subtracts calendar days only. Check receipt rules, time zones, weekends and holidays separately.</small></details>
 <details><summary>Look up contract terms in plain English</summary><label>Search terms<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try written notice"/></label>{matches.map(([term,meaning])=><p key={term}><strong>{term}</strong> — {meaning}</p>)}{!matches.length&&<p>No matching terms. Try a shorter phrase.</p>}</details>
 <a download={'huddle-'+type+'-checklist.txt'} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(checklist(type))}>Download the {contractTypes[type].short.toLowerCase()} checklist ↓</a><p>These tools run on your device. Bookmark this page to use them again.</p></section>
}
