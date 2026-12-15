import {ReviewWorkspace} from '@/components/contracts/review-workspace';
import {HomeSections} from '@/src/sections/home';
import './home.css';

import {pageMetadata,jsonLd,siteUrl} from '@/lib/seo';

export const metadata=pageMetadata('Free contract and document scanner for everyday paperwork','Scan a lease, bill or contract for costs, deadlines and tricky wording. Get plain-English explanations and questions to ask. Free and private.','/');
export default function Home(){return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':`${siteUrl}/#organization`,name:'Huddle',url:siteUrl},{'@type':'WebSite',name:'Huddle',url:siteUrl,description:'Private local contract reading tools and source-linked examples.',publisher:{'@id':`${siteUrl}/#organization`}}]})}}/><div className="build-what-runs-your-root"><ReviewWorkspace embedded/></div><HomeSections/></>;}
