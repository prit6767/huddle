import {createHash,randomUUID} from 'node:crypto';
export const visitorCookie='__Host-huddle-visitor';
export function visitorIdentity(request){
 const value=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(visitorCookie+'='))?.slice(visitorCookie.length+1);
 const id=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value||'')?value.toLowerCase():randomUUID();
 return {existing:!!value&&value.toLowerCase()===id,hash:createHash('sha256').update(id).digest('hex'),cookie:`${visitorCookie}=${id}; Path=/; Max-Age=7776000; HttpOnly; Secure; SameSite=Lax`};
}
export async function recordVisitor(env,hash,now=new Date()){
 const day=now.toISOString().slice(0,10);const cutoff=new Date(now.getTime()-89*86400000).toISOString().slice(0,10);
 await env.DB.batch([
  env.DB.prepare('INSERT OR IGNORE INTO homeowner_visitors_daily (day,visitor_hash) VALUES (?1,?2)').bind(day,hash),
  env.DB.prepare('DELETE FROM homeowner_visitors_daily WHERE day < ?1').bind(cutoff)
 ]);
}
export async function visitorStats(env,since){
 const [total,daily]=await env.DB.batch([
  env.DB.prepare('SELECT COUNT(DISTINCT visitor_hash) AS visitors FROM homeowner_visitors_daily WHERE day >= ?1').bind(since),
  env.DB.prepare('SELECT day,COUNT(*) AS visitors FROM homeowner_visitors_daily WHERE day >= ?1 GROUP BY day ORDER BY day').bind(since)
 ]);
 return {total:total.results[0].visitors,daily:daily.results,trackingStarted:'2026-12-06',definition:'Distinct browsers identified by a first-party cookie, deduplicated across the selected period. Not verified individual people. Daily counts must not be added to calculate period uniques.'};
}
