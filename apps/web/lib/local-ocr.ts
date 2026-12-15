import type {Worker,ImageLike} from 'tesseract.js';
export function abortable<T>(promise:Promise<T>,signal:AbortSignal):Promise<T>{
 if(signal.aborted){void promise.catch(()=>{});return Promise.reject(new Error('Reading canceled.'));}
 return new Promise((resolve,reject)=>{const abort=()=>reject(new Error('Reading canceled.'));signal.addEventListener('abort',abort,{once:true});promise.then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort));});
}
/** Assets and language data are first-party; document pixels never leave the browser. */
export async function createLocalOcr(signal:AbortSignal,onProgress:(message:string)=>void){
 const {createWorker}=await import('tesseract.js');
 if(signal.aborted)throw Error('Reading canceled.');
 let worker:Worker|undefined;let closed=false;
 const stop=()=>{closed=true;if(worker)void worker.terminate();};
 signal.addEventListener('abort',stop,{once:true});
 const pending=createWorker('eng',1,{workerPath:'/ocr/worker.min.js',corePath:'/ocr',langPath:'/ocr',workerBlobURL:false,cacheMethod:'none',logger:m=>{if(!closed)onProgress(m.status==='recognizing text'?`Reading image text · ${Math.round(m.progress*100)}%`:'Preparing local text reader…');}}).then(w=>{worker=w;if(closed)void w.terminate();return w;});
 try{await abortable(pending,signal);}catch(e){stop();signal.removeEventListener('abort',stop);throw e;}
 return {
  async read(image:ImageLike){if(closed||!worker)throw Error('Reading canceled.');const {data}=await abortable(worker.recognize(image),signal);return {text:data.text.trim(),confidence:data.confidence};},
  async close(){signal.removeEventListener('abort',stop);if(!closed){closed=true;await worker?.terminate();}}
 };
}
