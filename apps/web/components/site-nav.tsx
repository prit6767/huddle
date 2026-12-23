'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Menu, X } from 'lucide-react';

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
  if(pathname==='/'||pathname==='/chat')return <div className="home-navigation" ref={ref} onKeyDown={event=>{
    if(event.key==='Escape'&&open){setOpen(false);ref.current?.querySelector('button')?.focus()}
  }}>
    <button className="home-menu" aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="home-links" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    <nav id="home-links" data-open={open} aria-label="Main navigation" onClick={()=>setOpen(false)}>
      <a href="#examples">Examples</a><a href="#walkthrough">How it works</a><a href="#faq">FAQ</a>
      <Link href="/how-it-works">Help</Link><Link href="/privacy">Privacy</Link>
    </nav>
    <a className="home-start" href="#assistant" onClick={()=>setOpen(false)}>Chat now ↗</a>
  </div>;
  return <div className="navigation" ref={ref} onKeyDown={event => {
    if(event.key==='Escape'&&open){setOpen(false);ref.current?.querySelector('button')?.focus()}
  }}>
    <button className="nav-toggle" aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="site-navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    <nav id="site-navigation" className={open?'nav-links is-open':'nav-links'} aria-label="Main navigation">
      {[['/','Chat'],['/how-it-works','Help'],['/privacy','Privacy']].map(([href,label])=><Link key={href} href={href} aria-current={pathname===href?'page':undefined} onClick={()=>setOpen(false)}>{label}</Link>)}
    </nav>
  </div>;
}
