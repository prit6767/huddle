import type {MetadataRoute} from 'next';
import {siteUrl} from '@/lib/seo';
import {contractTypes} from '@/lib/contracts/catalog';
import {contractPosts,articleDate} from '@/lib/contract-posts';
import {guides,information} from '@/lib/content';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{
 const paths=['','/blog','/contracts',...Object.keys(contractTypes).map(x=>'/contracts/'+x),'/guides',...Object.keys(information).map(x=>'/'+x),...guides.map(x=>'/guides/'+x.slug)];
 return [...paths.map(path=>({url:siteUrl+path})),...contractPosts.map(p=>({url:siteUrl+'/blog/'+p.slug,lastModified:p.published??articleDate}))];
}
