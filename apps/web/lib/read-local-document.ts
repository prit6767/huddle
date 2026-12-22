import {createLocalOcr} from './local-ocr';
import {readLocalPdf} from './read-local-pdf';
import type {SourcePage} from './local-quotes';
export function validateLocalDocument(name:string,size:number){
 if(size===0||size>10*1024*1024)throw Error('Choose a document between 1 byte and 10 MB.');
 if(/\.txt$/i.test(name))return 'text';
 if(!/\.(pdf|png|jpe?g|webp|heic|heif)$/i.test(name))throw Error('Choose a TXT, PDF, JPG, PNG, WebP or HEIC image.');
 return /\.pdf$/i.test(name)?'pdf':'image';
}
export async function readLocalDocument(file:File,onProgress:(message:string)=>void,signal:AbortSignal):Promise<SourcePage[]>{
 signal.throwIfAborted();
 const format=validateLocalDocument(file.name,file.size);
 if(format==='text'){
  if(file.size>480000)throw Error('Use a shorter text file of up to 120,000 characters.');
  const text=await file.text();
  signal.throwIfAborted();
  if(/[\u0000\uFFFD]/.test(text))throw Error('Use a UTF-8 text file or paste the wording instead.');
  if(text.length>120000)throw Error('Use up to 120,000 characters at a time.');
  return [{page:1,text,method:'text'}];
 }
 if(format==='pdf')return readLocalPdf(file,(n,total)=>onProgress(`Reading PDF page ${n} of ${total}…`),signal,onProgress);
 onProgress('Opening image on this device…');
 let bitmap:ImageBitmap;
 try{bitmap=await createImageBitmap(file);}catch{throw Error('This browser cannot open this image. For HEIC, export a JPG or PNG from Photos and try again.');}
 if(signal.aborted){bitmap.close();throw Error('Reading canceled.');}
 if(bitmap.width*bitmap.height>40_000_000){bitmap.close();throw Error('This image is too large to read safely on this device. Resize it below 40 megapixels.');}
 const scale=Math.min(1,2400/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
 const ctx=canvas.getContext('2d');if(!ctx){bitmap.close();throw Error('Image reading is unavailable. Paste the text instead.');}
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 let ocr:Awaited<ReturnType<typeof createLocalOcr>>|undefined;
 try{ocr=await createLocalOcr(signal,onProgress);const result=await ocr.read(canvas);if(result.text.length>200000)throw Error('This image contains too much text. Crop the image and try again.');return [{page:1,...result,method:'ocr'}];}
 finally{try{await ocr?.close();}finally{canvas.width=canvas.height=0;}}
}
