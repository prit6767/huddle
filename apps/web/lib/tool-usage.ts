import type {ToolEvent} from './tool-events';
// Send only fixed action names. A completed scan must follow its source, even on slow connections.
declare global {interface Window {huddleVisible?:Promise<boolean>}}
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
 const early=event==='entry_visible'?window.huddleVisible:undefined;
 if(early)delete window.huddleVisible;
 const task=prerequisite.then(async ready=>{
  if(early&&await early){if(currentDay===day)sent.add(event);return true;}
  if(!ready)return false;
  const send=()=>fetch('/api/analytics/tool-use',{method:'POST',headers:{'X-Huddle-Event':event},credentials:'same-origin',keepalive:true});
  let response=await send().catch(()=>null);
  // Retry transient failures and visits still being written. Server inserts deduplicate retries.
  for(const delay of [350,1200]){
   if(currentDay!==day||response&&response.status!==409&&response.status<500)break;
   await new Promise(resolve=>setTimeout(resolve,delay));
   if(currentDay!==day)return false;
   response=await send().catch(()=>null);
  }
  if(response?.ok&&currentDay===day)sent.add(event);
  return response?.ok??false;
 }).catch(()=>false).finally(()=>{if(currentDay===day)pending.delete(event)});
 pending.set(event,task);
 return task;
}
