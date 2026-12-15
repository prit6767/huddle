 'use client';
import {useEffect} from 'react';
import Link from 'next/link';
import QuoteWorksheet from './quote-worksheet';
import {demoQuotes} from '@/lib/demo-quotes';
import {trackToolUse} from '@/lib/tool-usage';
export function SampleDemo(){
 useEffect(()=>{trackToolUse('demo_opened');},[]);
 return <><div className="demo-banner"><div><strong>Fictional sample · editable demo</strong><p>The $1,600 lower estimate leaves cleanup, permits and tax unanswered. Edit a scope status below to see the questions change. This is not a market-price guide.</p></div><Link className="button" href="/compare">Use my own quotes ↗</Link></div><QuoteWorksheet initialType="roofing" initialQuotes={demoQuotes} sourceMode="demo"/><div className="start-demo"><strong>Ready to check your own estimates?</strong><Link className="button" href="/compare">Start a fresh comparison ↗</Link></div></>;
}
