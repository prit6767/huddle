import {siteUrl} from '@/lib/seo';
import {contractPosts} from '@/lib/contract-posts';
export const dynamic='force-static';
export function GET(){return new Response(`# Huddle

> Free everyday assistant for summaries, explanations, replies and scam checks for texts, emails and screenshots. Huddle flags common English scam patterns. It cannot verify senders or websites and never guarantees safety.

Huddle scans PDFs, images, plain text files and pasted text locally, simplifies common phrases and flags wording to check. Optional AI chat requires a connected provider. Huddle does not provide legal advice, determine enforceability, or recommend signing. Examples are fictional. Private document text is not published here. This index is a convenience for readers and tools, not an indexing requirement.

## Scam checker
- [Check a message](${siteUrl}/scam-checker)
- [How it works](${siteUrl}/how-it-works)
- [Reading guides](${siteUrl}/blog)

## Contract tools
- [Lease scanner](${siteUrl}/scan/lease)
- [Employment agreement scanner](${siteUrl}/scan/employment)
- [Subscription renewal scanner](${siteUrl}/scan/subscription)
- [Unexpected fee scanner](${siteUrl}/scan/fees)
- [Contract reader](${siteUrl}/contract-reader)
- [Contract version comparison](${siteUrl}/compare-contracts)
- [Methodology](${siteUrl}/methodology)
- [Privacy](${siteUrl}/privacy)
- [Editorial policy](${siteUrl}/editorial-policy)
- [Contract categories](${siteUrl}/contracts)
- [Complete fictional example](${siteUrl}/contract-examples)

## Original reading articles
${contractPosts.map(p=>`- [${p.title}](${siteUrl}/blog/${p.slug}): ${p.description}`).join('\n')}

## Discovery
- [Sitemap](${siteUrl}/sitemap.xml)
- [Article feed](${siteUrl}/feed.xml)
`,{headers:{'Content-Type':'text/plain; charset=utf-8','X-Content-Type-Options':'nosniff'}});}
