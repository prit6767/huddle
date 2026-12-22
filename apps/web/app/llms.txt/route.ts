import {siteUrl} from '@/lib/seo';
import {contractPosts} from '@/lib/contract-posts';
export const dynamic='force-static';
export function GET(){return new Response(`# Huddle

> Huddle is a multilingual AI chatbot. Free hosted chat has usage limits and may be unavailable. Users can connect a personal Claude or Mistral key. Provider charges may apply.

- [Chat](${siteUrl}/)
- [How chat works](${siteUrl}/how-it-works)
- [Privacy](${siteUrl}/privacy)
- [Terms](${siteUrl}/terms)

## Original reading articles
${contractPosts.map(p=>`- [${p.title}](${siteUrl}/blog/${p.slug}): ${p.description}`).join('\n')}

## Discovery
- [Sitemap](${siteUrl}/sitemap.xml)
- [Article feed](${siteUrl}/feed.xml)
`,{headers:{'Content-Type':'text/plain; charset=utf-8','X-Content-Type-Options':'nosniff'}});}
