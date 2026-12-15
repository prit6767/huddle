import type {ToolEvent} from './tool-events';
// Send only fixed action names. A completed scan must follow its source, even on slow connections.
const sent=new Set<ToolEvent>();
const pending=new Map<ToolEvent,Promise<boolean>>();
let currentDay='';
export function trackToolUse(event:ToolEvent='tool_used'):Promise<boolean>{
 if(typeof window==='undefined'||navigator.webdriver||document.visibilityState!=='visible'||navigator.doNotTrack==='1'||(navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl)return Promise.resolve(false);
 const day=new Date().toISOString().slice(0,10);
 if(currentDay!==day){sent.clear();pending.clear();currentDay=day;}
 if(sent.has(event))return Promise.resolve(true);
 const existing=pending.get(event);
 if(existing)return existing;
 const prerequisite=event==='contract_scanned'?trackToolUse('contract_read'):Promise.resolve(true);
 const task=prerequisite.then(async ready=>{
  if(!ready)return false;
  const send=()=>fetch('/api/analytics/tool-use',{method:'POST',headers:{'X-Huddle-Event':event},credentials:'same-origin',keepalive:true});
  let response=await send();
  // The initial navigation records its visit asynchronously. Retry only a missing prerequisite.
  if(response.status===409&&currentDay===day){
   await new Promise(resolve=>setTimeout(resolve,750));
   if(currentDay!==day)return false;
   response=await send();
  }
  if(response.ok&&currentDay===day)sent.add(event);
  return response.ok;
 }).catch(()=>false).finally(()=>{if(currentDay===day)pending.delete(event)});
 pending.set(event,task);
 return task;
}
