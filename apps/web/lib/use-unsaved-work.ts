 'use client';
import {useEffect,useId} from 'react';
// One warning even when source review and comparison are both mounted.
const dirtyForms=new Set<string>();
function unload(event:BeforeUnloadEvent){event.preventDefault();event.returnValue='';}
function navigate(event:MouseEvent){
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const anchor=event.target instanceof Element?event.target.closest('a'):null;
 if(!anchor||anchor.hasAttribute('download')||anchor.target==='_blank')return;
 const target=new URL(anchor.href,window.location.href);
 if(!['https:','http:'].includes(target.protocol))return;
 if(target.origin===location.origin&&target.pathname===location.pathname&&target.search===location.search)return;
 if(!window.confirm('You have work that has not been saved or exported. Leave this page and discard those changes?')){event.preventDefault();event.stopPropagation();}
}
export function useUnsavedWork(dirty:boolean){
 const id=useId();
 useEffect(()=>{
  if(!dirty)return;
  if(dirtyForms.size===0){window.addEventListener('beforeunload',unload);document.addEventListener('click',navigate,true);}
  dirtyForms.add(id);
  return()=>{dirtyForms.delete(id);if(dirtyForms.size===0){window.removeEventListener('beforeunload',unload);document.removeEventListener('click',navigate,true);}};
 },[dirty,id]);
}
