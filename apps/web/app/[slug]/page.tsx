import {pageMetadata} from '@/lib/seo';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {information} from '@/lib/content';
export function generateStaticParams(){return Object.keys(information).map(slug=>({slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const entry=information[slug];if(!entry)notFound();return pageMetadata(entry.title,entry.intro,`/${slug}`);}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const entry=information[slug];if(!entry)notFound();return <article className="page prose"><span className="eyebrow">THE HUDDLE APPROACH</span><h1>{entry.title}</h1><p className="lead">{entry.intro}</p>{entry.sections.map(([title,text])=><section key={title}><h2>{title}</h2><p>{text}</p></section>)}<Link className="button" href="/#examples">Try an example ↗</Link></article>}
