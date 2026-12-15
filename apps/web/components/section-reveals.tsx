'use client';
import {useEffect} from 'react';
/** Decorative, once-only reveals. Content remains visible without JavaScript. */
export function SectionReveals(){
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const nodes=Array.from(document.querySelectorAll<HTMLElement>('.home-tool-paths>a,.process-list>li'));
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){(entry.target as HTMLElement).dataset.revealed='true';observer.unobserve(entry.target);}}},{threshold:.08});
  nodes.forEach((node,index)=>{node.style.setProperty('--reveal-delay',`${index%3*45}ms`);observer.observe(node);});
  return()=>{observer.disconnect();nodes.forEach(node=>{delete node.dataset.revealed;node.style.removeProperty('--reveal-delay');});};
 },[]);
 return null;
}
