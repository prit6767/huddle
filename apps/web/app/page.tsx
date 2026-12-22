import {FreeChat} from './chat/free-chat';
import './home.css';

import './chat/chat.css';
import {pageMetadata,jsonLd,siteUrl} from '@/lib/seo';

const description='Ask questions, explore ideas and get help writing in your language. Chat with Claude when available or connect your own Claude or Mistral key.';
export const metadata=pageMetadata('Huddle AI chat',description,'/');
export default function Home(){
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':siteUrl+'/#organization',name:'Huddle',url:siteUrl},{'@type':'WebSite',name:'Huddle',url:siteUrl,description,publisher:{'@id':siteUrl+'/#organization'}}]})}}/><FreeChat/></>;
}
