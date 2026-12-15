import {contractPosts} from '../lib/contract-posts.ts';
import {boundedJson} from './contracts.mjs';
import {analyticsExcluded} from './analytics-exclusion.mjs';
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff'};
export async function articleFeedback(request,env){
 if(request.method!=='POST')return Response.json({error:'Use POST.'},{status:405,headers:{...headers,Allow:'POST'}});
 if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({error:'Submit from Huddle.'},{status:403,headers});
 if(!request.headers.get('content-type')?.startsWith('application/json'))return Response.json({error:'Expected JSON.'},{status:415,headers});
 let body;try{body=await boundedJson(request,4096);}catch{return Response.json({error:'Feedback could not be read. Keep it under 500 characters.'},{status:400,headers});}
 if(!body||typeof body!=='object'||Array.isArray(body)||!contractPosts.some(p=>p.slug===body.slug)||typeof body.helpful!=='boolean'||typeof body.reason!=='string'||body.reason.length>500||Object.keys(body).some(k=>!['slug','helpful','reason'].includes(k)))return Response.json({error:'Choose a rating and use no more than 500 characters.'},{status:400,headers});
 if(analyticsExcluded(request)||request.headers.has('authorization'))return Response.json({recorded:false,ownerPreview:true},{headers});
 try{
  const limit=await env.TOOL_USAGE_LIMITER.limit({key:'feedback:'+ (request.headers.get('cf-connecting-ip')||'unknown')});
  if(!limit.success)return Response.json({error:'Please wait a minute before trying again.'},{status:429,headers:{...headers,'Retry-After':'60'}});
  const now=new Date();const cutoff=new Date(now.getTime()-90*86400000).toISOString();
  await env.DB.batch([
   env.DB.prepare('INSERT INTO article_feedback (id,created_at,slug,helpful,reason) VALUES (?1,?2,?3,?4,?5)').bind(crypto.randomUUID(),now.toISOString(),body.slug,body.helpful?1:0,body.reason.trim()),
   env.DB.prepare('DELETE FROM article_feedback WHERE created_at < ?1').bind(cutoff)
  ]);
  return Response.json({recorded:true},{headers});
 }catch{return Response.json({error:'Feedback could not be sent. Your note is still here; please retry.'},{status:503,headers});}
}
export async function feedbackStats(env,since){
 const retentionCutoff=new Date(Date.now()-90*86400000).toISOString();since=since>retentionCutoff?since:retentionCutoff;
 try{const [counts,recent]=await env.DB.batch([
  env.DB.prepare('SELECT slug, COUNT(*) AS responses, SUM(helpful) AS helpful FROM article_feedback WHERE created_at >= ?1 GROUP BY slug ORDER BY responses DESC').bind(since),
  env.DB.prepare("SELECT created_at,slug,helpful,reason FROM article_feedback WHERE created_at >= ?1 AND reason != '' ORDER BY created_at DESC LIMIT 25").bind(since)
 ]);return {counts:counts.results,recent:recent.results};}catch{return null;}
}
