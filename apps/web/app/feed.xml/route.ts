import {contractPosts,articleDate} from '@/lib/contract-posts';
import {siteUrl} from '@/lib/seo';
export const dynamic='force-static';
const escape=(text:string)=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
export function GET(){return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Huddle Journal</title><link>${siteUrl}/blog</link><description>Practical guides to messages, screenshots and paperwork.</description><language>en-us</language>${contractPosts.map(p=>`<item><title>${escape(p.title)}</title><link>${siteUrl}/blog/${p.slug}</link><guid isPermaLink="true">${siteUrl}/blog/${p.slug}</guid><description>${escape(p.description)}</description><pubDate>${new Date((p.published??articleDate)+'T12:00:00Z').toUTCString()}</pubDate></item>`).join('')}</channel></rss>`,{headers:{'Content-Type':'application/rss+xml; charset=utf-8','X-Content-Type-Options':'nosniff'}});}
