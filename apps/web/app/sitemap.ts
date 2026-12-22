import {landings} from '@/lib/contracts/landings';
import type {MetadataRoute} from 'next';
import {siteUrl} from '@/lib/seo';
import {contractTypes} from '@/lib/contracts/catalog';
import {contractPosts,articleDate} from '@/lib/contract-posts';
import {categoryPages} from '@/lib/project-types';
import {guides,information} from '@/lib/content';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{
 const paths=['','/scam-checker',...Object.keys(landings).map(k=>'/scan/'+k),'/contract-reader','/compare-contracts','/blog','/contract-examples','/contracts',...Object.keys(contractTypes).map(x=>`/contracts/${x}`),'/examples','/guides','/tools','/tools/quote-worksheet',...Object.keys(categoryPages).map(x=>`/compare/${x}`),...Object.keys(information).map(x=>`/${x}`),...guides.map(x=>`/guides/${x.slug}`)];
 return [...paths.map(path=>({url:siteUrl+path})),...contractPosts.map(p=>({url:siteUrl+'/blog/'+p.slug,lastModified:p.published??articleDate}))];
}
