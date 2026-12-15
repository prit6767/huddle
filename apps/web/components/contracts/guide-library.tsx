'use client';
import Link from 'next/link';
import {useState} from 'react';
import {ArrowUpRight,Search} from 'lucide-react';
import {contractTypes} from '@/lib/contracts/catalog';
import {scannerPath} from '@/lib/contracts/landings';
const synonyms:Record<string,string>={
 lease:'apartment landlord tenant rental housing',
 employment:'job offer employer employee salary bonus',
 nda:'nda secrecy privacy',subscription:'trial gym recurring cancellation',
 freelance:'client designer',contractor:'repairs building roofing renovation',
 services:'invoice provider'
};
export function GuideLibrary(){
 const [query,setQuery]=useState('');
 const words=query.trim().toLowerCase().split(/\s+/);
 const matches=Object.entries(contractTypes).filter(([id,t])=>{
  const text=[id,t.name,t.description,...t.topics,t.question,synonyms[id]].join(' ').toLowerCase();
  return words.every(word=>text.includes(word));
 });
 return <>
  <label className="guide-search"><Search size={19}/><input aria-label="Search guides" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search for a lease, job offer, NDA…"/></label>
  <p role="status" className="guide-count">{matches.length} {matches.length===1?'guide':'guides'}{query&&<button onClick={()=>setQuery('')}>Clear search</button>}</p>
  {!matches.length&&<p>Try a shorter term or <Link href="/review">scan your document directly</Link>.</p>}
  <div className="guide-list">{matches.map(([id,t])=><article key={id}>
   <Link href={'/contracts/'+id}><h2>{t.name} <ArrowUpRight size={17}/></h2><p>{t.topics.join(' · ')}</p></Link>
   <Link href={scannerPath(id)} aria-label={'Scan a document for '+t.name}>Scan now</Link>
  </article>)}</div>
 </>;
}
