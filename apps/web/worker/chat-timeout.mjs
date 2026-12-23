// Keep the deadline active until the response body has been read.
export function chatDeadline(){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),30000);
 return {signal:controller.signal,clear:()=>clearTimeout(timer)};
}
