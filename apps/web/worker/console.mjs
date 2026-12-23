import {hostedChatStats} from './chat.mjs';
import {landings} from '../lib/contracts/landings.ts';
import {feedbackStats} from './article-feedback.mjs';
import {ipVisitorStats} from './ip-visitors.mjs';
import {contractPosts} from '../lib/contract-posts.ts';
import {contractAdminStats} from './contracts.mjs';
import {contractTypes} from '../lib/contracts/catalog.ts';
import {eligibleBrowser} from './analytics-exclusion.mjs';
import {toolUserStats,toolOutcomeStats} from './tool-users.mjs';
import {visitorStats} from './visitors.mjs';
import { createHash, timingSafeEqual } from 'node:crypto';

export const PUBLIC_PAGES = [...Object.keys(landings).map(k=>'/scan/'+k),'/chat','/scam-checker','/blog','/contract-reader','/compare-contracts','/editorial-policy',...contractPosts.map(p=>'/blog/'+p.slug),'/contract-examples','/review','/compare-versions','/quote-demo','/contracts',...Object.keys(contractTypes).map(x=>`/contracts/${x}`),'/terms','/demo', '/', '/compare/hvac-quotes', '/compare/roofing-quotes', '/tools', '/tools/quote-worksheet', '/examples', '/compare', '/guides', '/how-it-works', '/methodology', '/about', '/privacy', '/guides/compare-contractor-quotes', '/guides/understanding-allowances', '/guides/missing-scope'];
export const privateHeaders = {'Cache-Control':'private, no-store', 'Vary':'Authorization', 'X-Robots-Tag':'noindex, nofollow', 'X-Content-Type-Options':'nosniff'};
export function authorized(request, env) {
  if (!env.HUDDLE_ADMIN_USER || !env.HUDDLE_ADMIN_PASS) return false;
  const header=request.headers.get('authorization') || '';
  if (!header.startsWith('Basic ') || header.length>4096) return false;
  try {
    const value=atob(header.slice(6)); const colon=value.indexOf(':');
    if(colon<0)return false;
    const hash=x=>createHash('sha256').update(x).digest();
    const user=timingSafeEqual(hash(value.slice(0,colon)),hash(env.HUDDLE_ADMIN_USER));
    const pass=timingSafeEqual(hash(value.slice(colon+1)),hash(env.HUDDLE_ADMIN_PASS));
    return user && pass;
  } catch {return false;}
}
export function sourceChannel(referrer, origin) {
  try {
    const host=new URL(referrer).hostname.toLowerCase();
    if(host===new URL(origin).hostname)return 'Internal';
    if(/(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(host))return 'AI referral';
    if(/(^|\.)(google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host))return 'Search referral';
    if(/(^|\.)(facebook\.com|instagram\.com|linkedin\.com|reddit\.com|t\.co|x\.com)$/.test(host))return 'Social referral';
    return 'Other referral';
  } catch { return 'Direct / unknown'; }
}
export function shouldCount(request, response) {
  const path=new URL(request.url).pathname;
  return eligibleBrowser(request) && request.method==='GET' && PUBLIC_PAGES.includes(path) && response.status===200
    && request.headers.get('sec-fetch-dest')==='document'
    && (!request.headers.has('sec-fetch-mode')||request.headers.get('sec-fetch-mode')==='navigate');
}
export async function recordPage(request, env) {
  const url=new URL(request.url); const day=new Date().toISOString().slice(0,10);
  const country=/^[A-Z]{2}$/.test(request.cf?.country||'')?request.cf.country:'Unknown';
  await env.DB.prepare('INSERT INTO homeowner_daily (day,path,channel,country,views) VALUES (?1,?2,?3,?4,1) ON CONFLICT(day,path,channel,country) DO UPDATE SET views=views+1').bind(day,url.pathname,sourceChannel(request.headers.get('referer'),url.origin),country).run();
}
export async function consoleStats(request, env) {
  const days=Number(new URL(request.url).searchParams.get('days')||30);
  if(![7,30,90].includes(days))return Response.json({error:'Choose 7, 30, or 90 days.'},{status:400,headers:privateHeaders});
  const since=new Date(Date.now()-(days-1)*86400000).toISOString().slice(0,10);
  const result=await env.DB.prepare('SELECT day,path,channel,country,views FROM homeowner_daily WHERE day >= ?1 ORDER BY day').bind(since).all();
  return Response.json({funnel:await conversionFunnel(env,since),chat:await chatStats(env,since),hosted:await hostedChatStats(env,since),feedback:await feedbackStats(env,since),contracts:await contractAdminStats(env,since),days,since,updatedAt:new Date().toISOString(),rows:result.results,visitors:await visitorStats(env,since),ipVisitors:await ipVisitorStats(env,since),toolUsers:await toolUserStats(env,since),outcomes:await toolOutcomeStats(env,since),measurement:'Document page loads, not unique visitors. Internal client-side navigation is not counted. Known bots and privacy opt-outs are excluded; detection is imperfect.',trackingStarted:'2026-12-06',services:{analytics:'connected',searchConsole:'not connected'}},{headers:privateHeaders});
}

export async function conversionFunnel(env,since){
  const [funnel]=await env.DB.batch([env.DB.prepare(`
    WITH visits AS (SELECT visitor_hash,MAX(CASE WHEN day>='2026-12-13' THEN 1 END) AS tracked,MAX(CASE WHEN day>='2026-12-14' THEN 1 END) AS measurable,COUNT(DISTINCT day) AS days FROM homeowner_visitors_daily WHERE day>=?1 GROUP BY visitor_hash),
    actions AS (SELECT visitor_hash,
      MAX(CASE WHEN day>='2026-12-14' AND event IN ('checker_visible','entry_visible','entry_active','entry_upload','entry_paste','chat_sent','chat_answered','scam_submitted','scam_checked') THEN 1 END) AS visible,
      MAX(CASE WHEN day>='2026-12-14' AND event IN ('entry_active','entry_upload','entry_paste','chat_sent','chat_answered','scam_submitted','scam_checked') THEN 1 END) AS active,
      MAX(CASE WHEN day>='2026-12-14' AND event IN ('entry_upload','entry_paste','chat_sent','chat_answered') THEN 1 END) AS started,
      MIN(CASE WHEN day>='2026-12-13' AND event IN ('contract_read','contract_scanned','scam_submitted','scam_checked') THEN day END) AS added,
      MAX(CASE WHEN day>='2026-12-13' AND event IN ('contract_scanned','scam_checked') THEN day END) AS opened
      FROM homeowner_tool_outcomes_daily WHERE day>=?1 GROUP BY visitor_hash)
    SELECT COUNT(*) AS visitors,COUNT(tracked) AS trackedVisitors,COUNT(measurable) AS measurable,COUNT(CASE WHEN measurable=1 THEN visible END) AS visible,COUNT(CASE WHEN measurable=1 THEN active END) AS active,COUNT(CASE WHEN measurable=1 THEN started END) AS started,COUNT(CASE WHEN tracked=1 THEN added END) AS sources,COUNT(CASE WHEN tracked=1 AND opened>=added THEN 1 END) AS reports,
      COUNT(CASE WHEN days>1 THEN 1 END) AS returningVisitors
    FROM visits LEFT JOIN actions USING(visitor_hash)`).bind(since)]);
  return funnel.results[0];
}

export async function chatStats(env,since){
  const [totals,daily]=await env.DB.batch([
    env.DB.prepare(`WITH visitors AS (
      SELECT DISTINCT visitor_hash FROM homeowner_visitors_daily WHERE day>=?1
    ), steps AS (
      SELECT visitor_hash, MIN(CASE WHEN event='chat_sent' THEN day END) AS sent,
        MAX(CASE WHEN event='chat_answered' THEN day END) AS answered
      FROM homeowner_tool_outcomes_daily WHERE day>=?1 AND event IN ('chat_sent','chat_answered')
      GROUP BY visitor_hash
    ) SELECT COUNT(*) AS visitors, COUNT(sent) AS sent,
      COUNT(CASE WHEN answered>=sent THEN 1 END) AS answered
      FROM visitors LEFT JOIN steps USING(visitor_hash)`).bind(since),
    env.DB.prepare(`WITH senders AS (
      SELECT visitor_hash,MIN(day) AS sent FROM homeowner_tool_outcomes_daily
      WHERE day>=?1 AND event='chat_sent' GROUP BY visitor_hash
    ) SELECT a.day,COUNT(DISTINCT a.visitor_hash) AS users
      FROM homeowner_tool_outcomes_daily a JOIN senders s USING(visitor_hash)
      WHERE a.day>=?1 AND a.day>=s.sent AND a.event='chat_answered'
      AND EXISTS(SELECT 1 FROM homeowner_visitors_daily v WHERE v.visitor_hash=a.visitor_hash AND v.day>=?1)
      GROUP BY a.day ORDER BY a.day`).bind(since)
  ]);
  return {...totals.results[0],daily:daily.results};
}
