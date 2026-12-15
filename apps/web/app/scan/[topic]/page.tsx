import Link from 'next/link';
import {notFound} from 'next/navigation';
import {landings,type Topic} from '@/lib/contracts/landings';
import {ReviewWorkspace} from '@/components/contracts/review-workspace';
import {pageMetadata} from '@/lib/seo';

type Props={params:Promise<{topic:Topic}>};
export const generateStaticParams=()=>Object.keys(landings).map(topic=>({topic}));
export async function generateMetadata({params}:Props){
 const {topic}=await params;
 if(!Object.hasOwn(landings,topic))notFound();
 const page=landings[topic];
 return pageMetadata('Free '+page.title.toLowerCase(),page.description,'/scan/'+topic);
}
export default async function Scanner({params}:Props){
 const {topic}=await params;
 if(!Object.hasOwn(landings,topic))notFound();
 const page=landings[topic];
 return <>
  <ReviewWorkspace embedded topic={topic}/>
  <details className="scanner-help scan-checks">
   <summary>What else should I check?</summary>
   <div>{page.checks.map(([title,text])=><article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>
   <Link href={topic==='fees'?'/contracts':'/contracts/'+topic}>Read the {topic==='fees'?'contract guides':topic+' guide'} ↗</Link>
   <Link href="/">Scan another document ↗</Link>
  </details>
 </>;
}
