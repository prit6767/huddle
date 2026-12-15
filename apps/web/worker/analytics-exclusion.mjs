import {visitorIdentity,visitorCookie} from './visitors.mjs';
export const exclusionCookie='__Host-huddle-analytics-excluded';
export function analyticsExcluded(request){
 return (request.headers.get('cookie')||'').split(';').some(part=>part.trim()===`${exclusionCookie}=1`);
}
// This preference never authorizes admin access. It only disables analytics.
export async function excludeAdminBrowser(request,response,env){
 const result=new Response(response.body,response);
 result.headers.append('Set-Cookie',`${exclusionCookie}=1; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
 const visitor=visitorIdentity(request);
 let cleaned=true;
 if(visitor.existing){
  try{
   await env.DB.batch([
    env.DB.prepare('DELETE FROM website_ip_visitors_daily WHERE visitor_hash = ?1').bind(visitor.hash),
    env.DB.prepare('DELETE FROM homeowner_visitors_daily WHERE visitor_hash = ?1').bind(visitor.hash),
    env.DB.prepare("DELETE FROM homeowner_tool_users WHERE visitor_hash IN (?1, 'qualified:' || ?1)").bind(visitor.hash),
    env.DB.prepare("DELETE FROM homeowner_tool_users_daily WHERE visitor_hash IN (?1, 'qualified:' || ?1)").bind(visitor.hash),
    env.DB.prepare('DELETE FROM homeowner_tool_outcomes_daily WHERE visitor_hash = ?1').bind(visitor.hash)
   ]);
  }catch{cleaned=false;console.error('admin_analytics_cleanup_failed');}
 }
 // Retain the identifier on cleanup failure so the next admin request retries.
 if(cleaned)result.headers.append('Set-Cookie',`${visitorCookie}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
 result.headers.set('Cache-Control','private, no-store');
 result.headers.set('X-Huddle-Analytics-Exclusion',analyticsExcluded(request)?'confirmed':'issued');
 return result;
}

// Same eligibility for navigation and events. Never identify people by IP.
export function eligibleBrowser(request){
 const h=request.headers,agent=h.get('user-agent')||'';
 const bots=request.cf?.botManagement;
 return new URL(request.url).origin==='https://huddle-hq.com'
   && !analyticsExcluded(request)&&!h.has('authorization')&&h.get('dnt')!=='1'&&h.get('sec-gpc')!=='1'
   && !bots?.verifiedBot&&bots?.score!==1
   && !/prefetch|prerender/i.test([h.get('purpose'),h.get('sec-purpose'),h.get('x-purpose')].join(' '))
   && /^Mozilla\/5\.0\b/i.test(agent)
   && !/bot|crawler|spider|headless|preview|lighthouse|pagespeed|facebookexternalhit|monitoring|synthetic|phantomjs|uptime|scrapy|selenium/i.test(agent);
}
