import {createHmac} from 'node:crypto';
import {isIP} from 'node:net';
export function ipIdentity(request,env){
 if(!env.ANALYTICS_IP_KEY)return null;
 // Only Cloudflare's edge-provided address; never trust X-Forwarded-For.
 let ip=request.headers.get('cf-connecting-ipv6')||request.headers.get('cf-connecting-ip')||'';
 const version=isIP(ip);if(!version)return null;
 if(version===6)ip=new URL(`http://[${ip}]/`).hostname.slice(1,-1);
 return createHmac('sha256',env.ANALYTICS_IP_KEY).update('huddle-ip-v1:'+ip).digest('hex');
}
export async function recordIPVisitor(request,env,visitorHash,now=new Date()){
 const hash=ipIdentity(request,env);if(!hash)return;
 const day=now.toISOString().slice(0,10),cutoff=new Date(now.getTime()-89*86400000).toISOString().slice(0,10);
 await env.DB.batch([
 env.DB.prepare('INSERT OR IGNORE INTO website_ip_visitors_daily (day,ip_hash,visitor_hash) VALUES (?1,?2,?3)').bind(day,hash,visitorHash),
 env.DB.prepare('DELETE FROM website_ip_visitors_daily WHERE day < ?1').bind(cutoff)
 ]);
}
export async function ipVisitorStats(env,since){
 const [total,daily,first]=await env.DB.batch([
 env.DB.prepare('SELECT COUNT(DISTINCT ip_hash) AS visitors FROM website_ip_visitors_daily WHERE day >= ?1').bind(since),
 env.DB.prepare('SELECT day,COUNT(DISTINCT ip_hash) AS visitors FROM website_ip_visitors_daily WHERE day >= ?1 GROUP BY day ORDER BY day').bind(since),
 env.DB.prepare('SELECT MIN(day) AS day FROM website_ip_visitors_daily').bind()
 ]);
 return {enabled:!!env.ANALYTICS_IP_KEY,total:total.results[0].visitors,daily:daily.results,firstDay:first.results[0].day,definition:'Distinct public IP addresses across the selected period, not individual people. Shared networks count together; changing networks can count one person again. Daily totals cannot be summed for period uniques. Admin-excluded browsers, known bots and privacy opt-outs are omitted. Keyed IP hashes are retained for 90 reporting days; raw addresses are not stored in analytics.'};
}
