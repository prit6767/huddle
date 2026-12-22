'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    function close(event: PointerEvent) { if (!ref.current?.contains(event.target as Node)) setOpen(false); }
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  const scanning=pathname==='/'||pathname==='/review'||pathname.startsWith('/scan/');
  if(pathname==='/'||pathname==='/chat')return <div className="home-navigation" ref={ref} onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
    <button className="home-menu" aria-expanded={open} aria-controls="home-links" aria-label="Menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    <nav id="home-links" data-open={open} aria-label="Main navigation" onClick={()=>setOpen(false)}>
      <Link href="/scam-checker">Scam checker</Link><Link href="/review">Document reader</Link><a className="chat-tour" href="#walkthrough">How it works</a><Link href="/blog">Journal</Link><Link href="/privacy">Privacy</Link>
    </nav>
    <a className="home-demo" href="#examples">Try a sample</a>
    <a className="home-start" href="#assistant" onClick={()=>setOpen(false)}>Ask Huddle <ArrowUpRight size={16}/></a>
  </div>;
  if(pathname==='/scam-checker')return <div className="home-navigation" ref={ref} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);ref.current?.querySelector('button')?.focus()}}}>
    <button className="home-menu" aria-expanded={open} aria-controls="home-links" aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    <nav id="home-links" data-open={open} aria-label="Main navigation" onClick={()=>setOpen(false)}>
      <a href="#examples">Examples</a><a href="#walkthrough">How it works</a><a href="#faq">FAQ</a><a href="#help">Already clicked?</a><Link href="/privacy">Privacy</Link>
    </nav>
    <a className="home-demo" href="#formats">File types</a>
    <a className="home-start" href="#checker" onClick={()=>setOpen(false)}>Check for free <ArrowUpRight size={16}/></a>
    <nav className="scan-links" aria-label="Reading resources"><Link href="/how-it-works">Help</Link><Link href="/blog">Journal</Link></nav>
  </div>;
  if(scanning)return <nav aria-label="Main navigation" className="scan-links"><Link href="/how-it-works">Help</Link><Link href="/blog">Journal</Link><Link className="scan-privacy" href="/privacy">Privacy</Link></nav>;
  return <div className="navigation" ref={ref} onKeyDown={event => { if(event.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus(); } }}>
    <button className="nav-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
    <nav id="site-navigation" className={open ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
      {[['/how-it-works','How it works'],['/blog','Journal'],['/privacy','Privacy']].map(([href,label]) => <Link key={href} href={href} aria-current={(pathname === href || pathname.startsWith(href+'/')) ? 'page' : undefined} onClick={()=>setOpen(false)}>{label}</Link>)}
      <Link className="button small" href="/scam-checker#checker" onClick={()=>setOpen(false)}>Check a message <ArrowUpRight size={16}/></Link>
    </nav>
  </div>;
}
