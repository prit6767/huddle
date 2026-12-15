import type {SourcePage} from './local-quotes';
import {createLocalOcr} from './local-ocr';
export async function readLocalPdf(file:File,onProgress:(page:number,total:number)=>void,signal:AbortSignal,onOcrProgress:(message:string)=>void=()=>{}):Promise<SourcePage[]>{
 if(!/\.pdf$/i.test(file.name)||file.size===0||file.size>10*1024*1024)throw Error('Choose a PDF up to 10 MB. For photos or scans, paste the text or enter details manually.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('This file does not appear to be a PDF. Choose the original PDF or paste its text.');
 if(signal.aborted)throw Error('Reading canceled.');
 const pdfjs=await import('pdfjs-dist');
 if(signal.aborted)throw Error('Reading canceled.');
 pdfjs.GlobalWorkerOptions.workerSrc=`/pdf/pdf.worker.${pdfjs.version}.mjs`;
 const task=pdfjs.getDocument({data:bytes,stopAtErrors:true,useSystemFonts:true});
 const abort=()=>{void task.destroy();};signal.addEventListener('abort',abort,{once:true});
 let ocr:Awaited<ReturnType<typeof createLocalOcr>>|undefined;let scanned=0;let ocrPage=0;
 try{
  const doc=await task.promise;if(doc.numPages>40)throw Error('This PDF has more than 40 pages. Split it into a shorter quote, or paste the relevant text.');
  const pages:SourcePage[]=[];let count=0;
  for(let page=1;page<=doc.numPages;page++){
   if(signal.aborted)throw Error('Reading canceled.');
   const p=await doc.getPage(page);const content=await p.getTextContent();let text='';
   for(const item of content.items){if('str' in item)text+=item.str+(item.hasEOL?'\n':' ');}
   let result:SourcePage={page,text:text.trim(),method:'text'};
   if(text.trim().length<20){
    if(++scanned>10)throw Error('This PDF needs more than 10 pages of image reading. Split it into smaller PDFs to keep your browser responsive.');
    ocrPage=page;onOcrProgress(`Reading scanned page ${page} of ${doc.numPages}…`);
    ocr??=await createLocalOcr(signal,message=>onOcrProgress(`Page ${ocrPage} · ${message}`));
    const base=p.getViewport({scale:1});const viewport=p.getViewport({scale:Math.min(2,2400/Math.max(base.width,base.height))});
    const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
    const render=p.render({canvas,viewport});const stop=()=>render.cancel();signal.addEventListener('abort',stop,{once:true});
    try{await render.promise;result={page,...await ocr.read(canvas),method:'ocr'};}finally{signal.removeEventListener('abort',stop);canvas.width=canvas.height=0;}
   }
   count+=result.text.length;if(count>200000)throw Error('This document contains too much text. Split it into smaller quotes.');
   pages.push(result);onProgress(page,doc.numPages);p.cleanup();
  }
  return pages;
 }catch(error){if(signal.aborted)throw Error('Reading canceled.');if(error instanceof Error&&error.name==='PasswordException')throw Error('This PDF is password-protected. Save an unlocked copy or paste the text.');throw error;
 }finally{signal.removeEventListener('abort',abort);try{await ocr?.close();}finally{await task.destroy();}}
}
