'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {useEffect,useState} from 'react';
import { SiteNav } from './site-nav';
export function SiteHeader() {
  const path = usePathname();
  const [scrolled,setScrolled]=useState(false);
  useEffect(()=>{const update=()=>setScrolled(window.scrollY>12);update();window.addEventListener('scroll',update,{passive:true});return()=>window.removeEventListener('scroll',update);},[]);
  if(path.startsWith('/admin'))return null;
  return <header className={`header ${['/','/chat','/scam-checker'].includes(path)?'navigation-root':''} ${scrolled?'is-scrolled':''}`}><Link className="brand" href="/" aria-label="Huddle home"><span className="brand-mark" aria-hidden><i/><i/><i/></span>huddle<span className="brand-dot">.</span></Link><SiteNav/></header>;
}
