import Link from 'next/link';
import {breadcrumbData,jsonLd} from '@/lib/seo';
export function Breadcrumbs({items}:{items:{name:string;path:string}[]}){return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(breadcrumbData(items))}}/><nav aria-label="Breadcrumb" className="search-breadcrumbs"><ol>{items.map((item,index)=><li key={item.path}>{index===items.length-1?<span aria-current="page">{item.name}</span>:<Link href={item.path}>{item.name}</Link>}</li>)}</ol></nav></>;}
