'use client';
import {useEffect,useMemo,useState} from 'react';
import {suggestScopeEvidence,type ScopeEvidence} from '@/lib/scope-evidence';
import {statuses,type Status} from '@/lib/worksheet';
import type {SourcePage} from '@/lib/local-quotes';
import type {ProjectType} from '@/lib/project-types';

export function ScopeEvidenceSuggestions({pages,type,disabled,onView,onApply}:{pages:SourcePage[];type:ProjectType;disabled:boolean;onView:(page:number)=>void;onApply:(evidence:ScopeEvidence,status:Status)=>void}){
 const groups=useMemo(()=>suggestScopeEvidence(pages,type),[pages,type]);
 const [selected,setSelected]=useState('permits');const [choices,setChoices]=useState<Record<string,Status>>({});
 useEffect(()=>setChoices({}),[pages,type]);
 const group=groups.find(g=>g.id===selected)||groups[0];
 const count=groups.filter(g=>g.matches.length).length;
 return <details className="scope-suggestions"><summary>Find evidence for scope ({count} topics with matches)</summary><p className="fine">Local keyword matches, not conclusions. Wording may describe exclusions, options or conditions. Read the original page and choose the status yourself. No match does not mean an item is absent.</p><label>Scope topic<select disabled={disabled} value={group.id} onChange={e=>setSelected(e.target.value)}>{groups.map(g=><option key={g.id} value={g.id}>{g.label} · {g.matches.length?`${g.matches.length} match${g.matches.length===1?'':'es'}`:'no matches'}</option>)}</select></label>
 {group.matches.length?group.matches.map(match=><article className="scope-match" key={match.id}><div className="quote-input-head"><strong>Page {match.page}{match.ocr?' · Read from image':''}</strong><button type="button" className="text-button" onClick={()=>onView(match.page)}>View source page</button></div><blockquote>{match.start>0?'…':''}{match.excerpt}{pages.find(p=>p.page===match.page)?.text.length!==match.end?'…':''}</blockquote><label>Your status for {group.label.toLowerCase()}<select disabled={disabled} value={choices[match.id]||'Unreviewed'} onChange={e=>setChoices({...choices,[match.id]:e.target.value as Status})}>{statuses.map(status=><option key={status}>{status}</option>)}</select></label><p className="fine">Adding this wording appends to existing notes and sets the topic to your selected status. Leave Unreviewed if you have not checked it.</p><button type="button" className="button secondary" disabled={disabled} onClick={()=>onApply(match,choices[match.id]||'Unreviewed')}>Add to scope notes</button></article>):<p className="notice">No keyword matches for this topic. Check the original quote and its attachments before choosing a status.</p>}
 {group.matches.length===3&&<p className="fine">Showing up to three excerpts per topic. Search the source for other mentions and check for conflicting terms.</p>}</details>;
}
