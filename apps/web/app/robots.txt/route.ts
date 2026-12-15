import {siteUrl} from '@/lib/seo';
export const dynamic='force-static';
export function GET(){return new Response(`# Public educational content may be indexed and used for AI search answers.
# Admin access is separately authenticated; robots directives are not security.
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
Disallow: /admin
Disallow: /api/

# Workspaces use noindex in HTML. Do not block their crawl: bots must see it.
Sitemap: ${siteUrl}/sitemap.xml
`,{headers:{'Content-Type':'text/plain; charset=utf-8','X-Content-Type-Options':'nosniff'}});}
