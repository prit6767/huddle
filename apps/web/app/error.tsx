
'use client';
import Link from 'next/link';
export default function ErrorPage({reset}:{reset:()=>void}){return <section className="page prose"><span className="eyebrow">SOMETHING WENT WRONG</span><h1>Let’s try that again.</h1><p>We couldn’t display this page. If you have unsaved quote details, copy any visible notes before retrying.</p><div className="actions"><button className="button" onClick={reset}>Try again</button><Link className="button secondary" href="/">Back to Huddle</Link></div></section>}
