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
  if(pathname==='/')return <div className="home-navigation" ref={ref} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);ref.current?.querySelector('button')?.focus()}}}>
    <button className="home-menu" aria-expanded={open} aria-controls="home-links" aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    <nav id="home-links" data-open={open} aria-label="Main navigation" onClick={()=>setOpen(false)}>
      <a href="#examples">Examples</a><a href="#walkthrough">How it works</a><Link href="/contracts">Guides</Link><Link href="/blog">Journal</Link><Link href="/privacy">Privacy</Link>
    </nav>
    <Link className="home-demo" href="/demo">Try a sample</Link>
    <a className="home-start" href="#contract-text" onClick={()=>setOpen(false)}>Scan for free <ArrowUpRight size={16}/></a>
    <nav className="scan-links" aria-label="Reading resources"><Link href="/contracts">Guides</Link><Link href="/blog">Journal</Link></nav>
  </div>;
  if(scanning)return <nav aria-label="Main navigation" className="scan-links"><Link href="/contracts">Guides</Link><Link href="/blog">Journal</Link><Link className="scan-privacy" href="/privacy">Privacy</Link></nav>;
  return <div className="navigation" ref={ref} onKeyDown={event => { if(event.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus(); } }}>
    <button className="nav-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
    <nav id="site-navigation" className={open ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
      {[['/contracts','Guides'],['/blog','Journal'],['/demo','Example']].map(([href,label]) => <Link key={href} href={href} aria-current={(pathname === href || pathname.startsWith(href+'/')) ? 'page' : undefined} onClick={()=>setOpen(false)}>{label}</Link>)}
      <Link className="button small" href="/review" aria-current={pathname==='/review'?'page':undefined} onClick={()=>setOpen(false)}>Scan a document <ArrowUpRight size={16}/></Link>
    </nav>
  </div>;
}
