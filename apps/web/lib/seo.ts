import type {Metadata} from 'next';
export const siteUrl=(process.env.NEXT_PUBLIC_SITE_URL||'https://huddle-hq.com').replace(/\/$/,'');
export function pageMetadata(title:string,description:string,path:string):Metadata{
 return {title,description,alternates:{canonical:path,types:{'application/rss+xml':siteUrl+'/feed.xml'}},openGraph:{type:'website',locale:'en_US',siteName:'Huddle',title,description,url:siteUrl+path,images:[{url:siteUrl+'/opengraph-image',width:1200,height:630,alt:'Huddle — understand what you’re signing'}]},twitter:{card:'summary_large_image',title,description,images:[siteUrl+'/opengraph-image']}};
}
export function breadcrumbData(items:{name:string;path:string}[]){return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.name,item:siteUrl+item.path}))};}
export function jsonLd(data:unknown){return JSON.stringify(data).replace(/</g,'\\u003c');}
