import {ScamChecker} from '@/components/scam-checker';

import './home.css';
import './scam.css';

import {pageMetadata,jsonLd,siteUrl} from '@/lib/seo';

export const metadata=pageMetadata('Free scam checker for texts, emails and screenshots','Is this a scam? Check a suspicious message, email or screenshot for warning signs and see what to do next. Free and private, with no account required.','/');
export default function Home(){return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':`${siteUrl}/#organization`,name:'Huddle',url:siteUrl},{'@type':'WebSite',name:'Huddle',url:siteUrl,description:'On-device scam checks for everyday messages.',publisher:{'@id':`${siteUrl}/#organization`}}]})}}/><ScamChecker/></>;}
