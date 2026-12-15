import Link from 'next/link';
import {contractPosts} from '@/lib/contract-posts';
import {pageMetadata,jsonLd,siteUrl} from '@/lib/seo';
import {ArticleLibrary} from '@/components/journal/interactions';

export const metadata=pageMetadata('Contract reading journal: checklists, examples & questions','Practical articles on reading contracts, payment terms, cancellation, renewals, freelance work, and comparing revisions. Original fictional examples from Huddle.','/blog');
export default function Blog(){return <div className="jn-shell"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@type':'CollectionPage',name:'Huddle contract reading journal',url:siteUrl+'/blog',mainEntity:{'@type':'ItemList',itemListElement:contractPosts.map((p,i)=>({'@type':'ListItem',position:i+1,url:siteUrl+'/blog/'+p.slug,name:p.title}))}})}}/><div className="jn-masthead"><span className="jn-label">THE HUDDLE JOURNAL</span><a href="/feed.xml">Follow by RSS ↗</a></div><section className="journal-start"><h1>Read the <em>fine print.</em></h1><p>Find a checklist, see an example or get a question to ask before signing.</p></section>
 <ArticleLibrary posts={contractPosts}/>
 <div className="guide-more"><Link href="/contracts">Browse contract guides ↗</Link><Link href="/editorial-policy">How we write ↗</Link><Link href="/review">Scan a document ↗</Link></div>
 </div>}
