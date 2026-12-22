import {personalChat} from './personal-chat.mjs';
import {chat} from "./chat.mjs";
import {articleFeedback} from './article-feedback.mjs';
import {recordIPVisitor} from './ip-visitors.mjs';
import {contractReview,contractStatus} from './contracts.mjs';
import {excludeAdminBrowser} from './analytics-exclusion.mjs';
import {toolUse} from './tool-users.mjs';
import {visitorIdentity,recordVisitor} from './visitors.mjs';
import {extract} from './extract.ts';
import legacy from '../.deployment/legacy-worker.mjs';
import {authorized, privateHeaders, consoleStats, recordPage, shouldCount} from './console.mjs';

export default {
  async fetch(request,env,ctx) {
    const url=new URL(request.url);
    let path; try {path=decodeURIComponent(url.pathname);}catch{return new Response('Bad request',{status:400});}
    if(path==="/api/chat/personal")return personalChat(request);
    if(path==="/api/chat")return chat(request,env);
    if(path==='/api/articles/feedback')return articleFeedback(request,env);
    if(path==='/api/contracts/status')return contractStatus(env);
    if(path==='/api/contracts/review')return contractReview(request,env);
    if(path==='/api/analytics/tool-use')return toolUse(request,env);
    if(path==='/api/quotes/status')return Response.json({available:env.QUOTE_ANALYSIS_ENABLED==='true'&&!!env.QUOTE_MODEL&&!!env.ANTHROPIC_API_KEY&&!!env.QUOTE_LIMITER},{headers:{'Cache-Control':'no-store'}});
    if(path==='/api/quotes/extract')return extract(request,env);
    const admin=/^\/admin(?:[/.]|$)/i.test(path)||path.startsWith('/api/console/');
    if(admin) {
      if(!authorized(request,env)) {
        let allowed;
        try {allowed=await env.ADMIN_LOGIN_LIMITER.limit({key:'huddle-admin:'+ (request.headers.get('cf-connecting-ip')||'unknown')});}
        catch {return new Response('Sign-in is temporarily unavailable. Please retry.',{status:503,headers:privateHeaders});}
        if(!allowed.success)return new Response('Too many login attempts. Try again in a minute.',{status:429,headers:{...privateHeaders,'Retry-After':'60'}});
        return new Response('Sign in with your existing Huddle admin username and password.',{status:401,headers:{...privateHeaders,'WWW-Authenticate':'Basic realm="Huddle Admin", charset="UTF-8"'}});
      }
      if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{...privateHeaders,Allow:'GET, HEAD'}});
      try {
        if(path==='/api/console/stats'){const response=await excludeAdminBrowser(request,new Response(null),env);const stats=await consoleStats(request,env);const combined=new Response(stats.body,stats);for(const cookie of response.headers.getSetCookie())combined.headers.append('Set-Cookie',cookie);combined.headers.set('X-Huddle-Analytics-Exclusion',response.headers.get('X-Huddle-Analytics-Exclusion'));return combined;}
        if(path.startsWith('/api/console/'))return new Response('Not found',{status:404,headers:privateHeaders});
        const response=await env.ASSETS.fetch(request);
        const secured=new Response(response.body,response);
        for(const [key,value] of Object.entries(privateHeaders))secured.headers.set(key,value);
        return await excludeAdminBrowser(request,secured,env);
      } catch {return Response.json({error:'Dashboard data is temporarily unavailable. Please retry.'},{status:503,headers:privateHeaders});}
    }
    if(/^\/(api|slack|google|telegram|h)(\/|$)/.test(path))return legacy.fetch(request,env,ctx);
    const response=await env.ASSETS.fetch(request);
    if(shouldCount(request,response)){
      const visitor=visitorIdentity(request);
      ctx.waitUntil(Promise.allSettled([recordPage(request,env),recordVisitor(env,visitor.hash),recordIPVisitor(request,env,visitor.hash)]).then(results=>{if(results.some(r=>r.status==='rejected'))console.error('homeowner_analytics_write_failed');}));
      const tracked=new Response(response.body,response);
      tracked.headers.append('Set-Cookie',visitor.cookie);
      tracked.headers.set('Cache-Control','private, no-store');
      return tracked;
    }
    return response;
  }
};
