import {FreeChat} from './chat/free-chat';
import './home.css';
import './scam.css';
import './chat/chat.css';
import {pageMetadata,jsonLd,siteUrl} from '@/lib/seo';

const description='Summarize a long email, understand a notice, draft a reply or spot scam signs. Free everyday message tools with optional multilingual AI chat.';
export const metadata=pageMetadata('Free everyday message assistant',description,'/');
export default function Home(){
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':siteUrl+'/#organization',name:'Huddle',url:siteUrl},{'@type':'WebSite',name:'Huddle',url:siteUrl,description,publisher:{'@id':siteUrl+'/#organization'}}]})}}/><FreeChat/></>;
}
