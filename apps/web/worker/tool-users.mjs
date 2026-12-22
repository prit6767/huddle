import {eligibleBrowser} from './analytics-exclusion.mjs';
import {toolEvents} from '../lib/tool-events.ts';
import {visitorIdentity} from './visitors.mjs';
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex'};
const progression=new Map([
 ['checker_return',['checker_demo']],
 ['checker_input',['checker_return']],
 ['checker_submit',['checker_input','scam_submitted']],
 ['checker_result',['checker_submit','scam_checked']],
 ['scam_checked',['scam_submitted']],['chat_answered',['chat_sent']],['contract_scanned',['contract_read']]
]);
const completions=new Set(['chat_answered','scam_checked','contract_scanned','contract_versions','comparison_opened','report_opened','deposit_calculated']);
export async function recordToolUser(env,hash,now=new Date(),event='tool_used'){
 const day=now.toISOString().slice(0,10),cutoff=new Date(now.getTime()-89*86400000).toISOString().slice(0,10);
 await env.DB.batch([
  ...(!completions.has(event)?[]:[env.DB.prepare('INSERT OR IGNORE INTO homeowner_tool_users (visitor_hash,first_used) VALUES (?1,?2)').bind('qualified:'+hash,day),
  env.DB.prepare('INSERT OR IGNORE INTO homeowner_tool_users_daily (day,visitor_hash) VALUES (?1,?2)').bind(day,'qualified:'+hash),
  env.DB.prepare('DELETE FROM homeowner_tool_users_daily WHERE day < ?1').bind(cutoff)]),
  env.DB.prepare('INSERT OR IGNORE INTO homeowner_tool_outcomes_daily (day,visitor_hash,event) VALUES (?1,?2,?3)').bind(day,hash,event),
  env.DB.prepare('DELETE FROM homeowner_tool_outcomes_daily WHERE day < ?1').bind(cutoff)
 ]);
}
export async function toolUserStats(env,since){
 const [all,period,daily]=await env.DB.batch([
  env.DB.prepare('SELECT COUNT(*) AS users, MIN(first_used) AS firstDay FROM homeowner_tool_users WHERE visitor_hash GLOB \'qualified:*\'').bind(),
  env.DB.prepare('SELECT COUNT(DISTINCT visitor_hash) AS users FROM homeowner_tool_users_daily WHERE day >= ?1 AND visitor_hash GLOB ?2').bind(since,'qualified:*'),
  env.DB.prepare('SELECT day,COUNT(DISTINCT visitor_hash) AS users FROM homeowner_tool_users_daily WHERE day >= ?1 AND visitor_hash GLOB ?2 GROUP BY day ORDER BY day').bind(since,'qualified:*')
 ]);
 return {allTime:all.results[0].users,total:period.results[0].users,daily:daily.results,firstDay:all.results[0].firstDay};
}
export async function toolUse(request,env){
 if(request.method!=='POST')return new Response(null,{status:405,headers:{...headers,Allow:'POST'}});
 if(request.headers.get('origin')!==new URL(request.url).origin)return new Response(null,{status:403,headers});
 const event=request.headers.get('x-huddle-event');
 if(event&&!Object.hasOwn(toolEvents,event))return new Response(null,{status:400,headers});
 if(!eligibleBrowser(request))return new Response(null,{status:204,headers});
 if(!event||event==='contract_checklist')return new Response(null,{status:400,headers});
 if(request.headers.get('sec-fetch-site')!=='same-origin'||request.headers.get('sec-fetch-dest')!=='empty')return new Response(null,{status:204,headers});
 const ref=request.headers.get('referer');
 if(ref){
  let page;
  try{page=new URL(ref)}catch{return new Response(null,{status:204,headers})}
  if(page.origin!==new URL(request.url).origin||(!event.startsWith('demo_')&&/^\/(?:admin|demo|quote-demo)(?:[/.]|$)/i.test(page.pathname)))return new Response(null,{status:204,headers});
 }
 const visitor=visitorIdentity(request);
 if(!visitor.existing)return new Response(null,{status:204,headers});
 try{
  const allowed=await env.TOOL_USAGE_LIMITER.limit({key:(event.startsWith("entry_")?"entry:":event.startsWith("checker_")?"checker:":"")+visitor.hash});
  if(!allowed.success)return new Response(null,{status:429,headers:{...headers,'Retry-After':'60'}});
  const now=new Date();
  const [visit]=await env.DB.batch([env.DB.prepare('SELECT 1 FROM homeowner_visitors_daily WHERE visitor_hash=?1 AND day BETWEEN ?2 AND ?3 LIMIT 1').bind(visitor.hash,new Date(+now-86400000).toISOString().slice(0,10),now.toISOString().slice(0,10))]);
  if(!visit.results.length)return new Response(null,{status:409,headers});
  for(const prerequisite of progression.get(event)??[]){
   const [source]=await env.DB.batch([env.DB.prepare("SELECT 1 FROM homeowner_tool_outcomes_daily WHERE visitor_hash=?1 AND day BETWEEN ?2 AND ?3 AND event=?4 LIMIT 1").bind(visitor.hash,new Date(+now-86400000).toISOString().slice(0,10),now.toISOString().slice(0,10),prerequisite)]);
   if(!source.results.length)return new Response(null,{status:409,headers});
  }
  await recordToolUser(env,visitor.hash,now,event);
  return new Response(null,{status:204,headers});
 }catch{return new Response(null,{status:503,headers});}
}

export async function toolOutcomeStats(env,since){
 const [counts]=await env.DB.batch([
  env.DB.prepare('SELECT event,COUNT(DISTINCT visitor_hash) AS users FROM homeowner_tool_outcomes_daily WHERE day >= ?1 GROUP BY event ORDER BY event').bind(since)
 ]);
 return counts.results;
}
