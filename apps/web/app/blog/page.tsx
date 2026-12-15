import Link from 'next/link';
import {contractPosts} from '@/lib/contract-posts';
import {pageMetadata,jsonLd,siteUrl} from '@/lib/seo';
import {ArticleLibrary} from '@/components/journal/interactions';

export const metadata=pageMetadata('Reading guides for messages, screenshots and documents','Read a screenshot, answer a tricky email or check contract terms with practical examples, checklists and questions.','/blog');
export default function Blog(){return <div className="jn-shell"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@type':'CollectionPage',name:'Huddle Journal',url:siteUrl+'/blog',mainEntity:{'@type':'ItemList',itemListElement:contractPosts.map((p,i)=>({'@type':'ListItem',position:i+1,url:siteUrl+'/blog/'+p.slug,name:p.title}))}})}}/><div className="jn-masthead"><span className="jn-label">THE HUDDLE JOURNAL</span><a href="/feed.xml">Follow by RSS ↗</a></div><section className="journal-start"><h1>Read the <em>details.</em></h1><p>Practical guides for the messages, assignments and paperwork you get every day.</p></section>
 <ArticleLibrary posts={contractPosts}/>
 <div className="guide-more"><Link href="/contracts">Browse contract guides ↗</Link><Link href="/editorial-policy">How we write ↗</Link><Link href="/review">Open the reader ↗</Link></div>
 </div>}
