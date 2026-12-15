import {useEffect,useRef,useState} from 'react';
import type {PDFDocumentProxy,TextLayer,RenderTask} from 'pdfjs-dist';
import type {ContractDocument} from '@/lib/contracts/review';

type Page=ContractDocument['pages'][number];
export type Passage={start:number;end:number;cue?:number;flag?:boolean;active:boolean};

export function OriginalPage({file,page,ranges,onPick,onError}:{file:File;page:Page;ranges:Passage[];onPick:(index:number)=>void;onError:()=>void}){
 const pdf=/\.pdf$/i.test(file.name);
 const [documentPdf,setDocumentPdf]=useState<PDFDocumentProxy>();
 const [ready,setReady]=useState(false);
 const [unmapped,setUnmapped]=useState(false);
 const box=useRef<HTMLDivElement>(null);
 const pick=useRef(onPick);
 useEffect(()=>{pick.current=onPick},[onPick]);
 useEffect(()=>{
  if(!pdf)return;
  let stopped=false,task:ReturnType<typeof import('pdfjs-dist').getDocument>|undefined;
  async function open(){
   const lib=await import('pdfjs-dist');
   const data=await file.arrayBuffer();
   if(stopped)return;
   lib.GlobalWorkerOptions.workerSrc='/pdf/pdf.worker.'+lib.version+'.mjs';
   task=lib.getDocument({data,useSystemFonts:true});
   const doc=await task.promise;
   if(!stopped)setDocumentPdf(doc);
  }
  open().catch(()=>{if(!stopped)onError()});
  return ()=>{stopped=true;void task?.destroy()};
 },[file,pdf,onError]);

 // Keep one rendered page. Search and selection only update the highlight layer.
 const mapping=useRef<{layer:TextLayer;starts:number[]}|null>(null);
 useEffect(()=>{
  const root=box.current!;
  let stopped=false,render:RenderTask|undefined,layer:TextLayer|undefined;
  const canvas=document.createElement('canvas');
  setReady(false);mapping.current=null;
  async function draw(){
   if(!pdf){
    const image=await createImageBitmap(file);
    try{
     if(stopped)return;
     const scale=Math.min(1,3200/Math.max(image.width,image.height));
     canvas.width=image.width*scale;canvas.height=image.height*scale;
     canvas.getContext('2d')!.drawImage(image,0,0,canvas.width,canvas.height);
     root.appendChild(canvas);
    }finally{image.close()}
   }else{
    if(!documentPdf)return;
    const lib=await import('pdfjs-dist');
    const p=await documentPdf.getPage(page.page);
    if(stopped)return;
    const base=p.getViewport({scale:1});
    const viewport=p.getViewport({scale:2800/Math.max(base.width,base.height)});
    canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
    render=p.render({canvas,viewport});
    await render.promise;
    if(stopped)return;
    root.appendChild(canvas);
    if(page.method==='text'&&!base.rotation){
     const content=await p.getTextContent();
     if(stopped)return;
     let raw='';
     const starts:number[]=[];
     for(const item of content.items)if('str' in item){
      starts.push(raw.length);raw+=item.str+(item.hasEOL?'\n':' ');
     }
     // Only map unchanged wording using the same offsets as readLocalPdf.
     if(raw.trim()===page.text){
      const offset=raw.length-raw.trimStart().length;
      const container=document.createElement('div');
      container.className='pdf-map';container.style.setProperty('--total-scale-factor','1');
      root.appendChild(container);
      layer=new lib.TextLayer({textContentSource:content,container,viewport:base});
      await layer.render();container.style.width=base.width+"px";container.style.height=base.height+"px";
      if(stopped)return;
      if(layer.textDivs.length===starts.length)mapping.current={layer,starts:starts.map(n=>n-offset)};
     }
    }
   }
   if(!stopped)setReady(true);
  }
  draw().catch(()=>{if(!stopped)onError()});
  return ()=>{stopped=true;render?.cancel();layer?.cancel();root.replaceChildren();canvas.width=canvas.height=0};
 },[documentPdf,file,page,pdf,onError]);
 useEffect(()=>{
  if(!ready)return;
  const root=box.current!,map=mapping.current;
  const active=ranges.find(r=>r.active);
  setUnmapped(!!active);
  if(!map)return;
  const overlay=document.createElement('div');
  root.appendChild(overlay);
  const origin=root.querySelector(".pdf-map")!.getBoundingClientRect();
  const coords=map.layer.textDivs.map((span,i)=>({span,start:map.starts[i],len:span.textContent?.length||0}));
  let first:HTMLElement|undefined;
  for(const r of ranges){
   for(const {span,start,len} of coords){
    if(!span.firstChild||!len||start>=r.end||start+len<=r.start)continue;
    const selection=document.createRange();
    selection.setStart(span.firstChild,Math.max(0,r.start-start));
    selection.setEnd(span.firstChild,Math.min(len,r.end-start));
    const rect=selection.getBoundingClientRect();
    if(!rect.width||!origin.width||!origin.height)continue;
    const bar=document.createElement('span');
    if(r.flag)bar.dataset.flag='true';
    bar.className=r.active?'pdf-hit selected':'pdf-hit';
    Object.assign(bar.style,{left:100*(rect.left-origin.left)/origin.width+'%',top:100*(rect.top-origin.top)/origin.height+'%',width:100*rect.width/origin.width+'%',height:100*rect.height/origin.height+'%'});
    if(r.cue!==undefined){bar.style.cursor='pointer';bar.onclick=()=>pick.current(r.cue!)}
    overlay.appendChild(bar);
    if(r.active)first??=bar;
   }
  }
  if(first){setUnmapped(false);centerPassage(first)}
  return ()=>{overlay.remove()};
 },[ready,ranges]);
 const active=ranges.find(r=>r.active);
 return <>
 {ready&&unmapped&&active&&<div className="paper-caption">Matched text · check against page {page.page}<blockquote>{page.text.slice(active.start,active.end)}</blockquote></div>}
 {!ready&&<div role="status">Opening page…</div>}
 <div ref={box} className="paper-original" role="img" aria-label={'Original page '+page.page+'. Switch to Text for accessible wording.'}/>
 </>;
}

export function centerPassage(el:HTMLElement){
 const scroller=el.closest<HTMLElement>('.paper-scroll');
 if(!scroller)return;
 const rect=el.getBoundingClientRect(),frame=scroller.getBoundingClientRect();
 scroller.scrollTop+=rect.top-frame.top-frame.height*.32;
 scroller.scrollLeft+=rect.left-frame.left-frame.width*.2;
}
