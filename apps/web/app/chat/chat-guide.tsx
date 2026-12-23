'use client';
import {useState} from 'react';
import {ArrowUpRight,Plus,Paperclip,Languages,MessageCircle,KeyRound,LockKeyhole,Clock3} from 'lucide-react';
import {starters} from '@/lib/chat';

export const topics=['Learn','Plan a trip','Write','Brainstorm','Translate'];
const answers=[
 'The Moon passes between Earth and the Sun, casting a shadow on Earth. If you stand in the darkest part of that shadow, the Moon covers the whole Sun. Outside that area, you might see only part of the Sun covered.',
 'What’s your budget for the whole weekend, including transportation and a place to stay?',
 'Thank you for taking the extra time to walk me through the parts I found difficult. I felt much more confident trying again on my own.',
 'Try a one-color photo walk, a book swap with friends, or a picnic where everyone brings a dish from their childhood.',
 '“¿Te viene bien mañana por la tarde?” It’s a friendly way to ask if tomorrow afternoon works for someone.'
];
const features=[
 ['Start with a rough idea','Give Huddle a goal, a constraint and a detail that matters to you.','I have 20 minutes and a few friends coming over. What can we play without a board game?','Try a drawing relay. Fold paper into thirds and let each person draw a different part of a character without seeing the rest.'],
 ['Bring your own context','Attach a photo, PDF or text file. Review the extracted wording in your draft before sharing it.','From this invitation, what should I bring on Saturday?','The invitation asks everyone to bring a picnic blanket and a snack to share.'],
 ['Keep the conversation going','Change the tone, ask for a shorter version or switch languages. Huddle includes up to four recent exchanges.','Can you turn that into a quick reminder in French?','Petit rappel pour samedi : pensez à apporter une couverture et un goûter à partager !']
];
const faq=[
 ['Can I chat without an account?','Yes. Built-in Claude chat works without signing up or adding a key, while the free allowance lasts.'],
 ['What happens at the limit?','Free chat pauses after five requests per network per UTC day or when Huddle reaches a shared daily or monthly limit. The chat shows the reset time. People on the same network share the allowance. Failed requests can count.'],
 ['Can I use my own key?','Choose Use my key to connect Claude or Mistral. Your provider may charge your account. Disconnect & clear removes the key and the current conversation.'],
 ['Can I add a screenshot?','Yes. Attach a PDF, TXT file or supported image up to 10 MB. Huddle reads it on this device. Check the extracted text and shorten it if needed before sending.'],
 ['Where does my message go?','Huddle forwards your message and up to four recent exchanges to the named provider. The chat stays in this tab until you clear it, reload or leave. Avoid sharing sensitive information.'],
 ['Can I change the language?','Choose a language beside Attach or ask in your preferred language. Auto follows the language you use.']
];
export function ChatGuide({open,disabled}:{open:(text:string)=>void;disabled:boolean}){
 const [index,setIndex]=useState(0);
 const [step,setStep]=useState(0);
 return <div className="huddle-home chat-guide">
  <section className="trusted-by-business-teams-root wrap signals">
   <span><MessageCircle/>No sign-up</span><span><Languages/>Multilingual chat</span><span><Paperclip/>PDF, text & images</span>
  </section>
  <section id="examples" className="business-teams-build-on-root wrap">
   <small>Sample conversations</small><h2>Where will you start?</h2>
   <div className="choices" role="group" aria-label="Sample conversations">{topics.map((title,i)=><button key={title} aria-pressed={index===i} onClick={()=>setIndex(i)}>{title}</button>)}</div>
   <div className="example-stage"><div className="chat-paper" aria-live="polite" key={index}>
    <blockquote>{starters[index]}</blockquote><strong>huddle<span>.</span></strong><p>{answers[index]}</p>
    <button disabled={disabled} onClick={()=>open(starters[index])}>Edit this prompt <ArrowUpRight/></button>
   </div></div>
  </section>
  <section className="reshape-how-your-business-root wrap walkthrough" id="walkthrough">
   <div><small>How it works</small><h2>Make it a conversation.</h2>
    {features.map(([title,copy],i)=><button key={title} aria-pressed={step===i} onClick={()=>setStep(i)}>{title}{step===i&&<span>{copy}</span>}</button>)}</div>
   <div className="example-stage"><div className="chat-paper" aria-live="polite" key={step}><small>Example</small><blockquote>{features[step][2]}</blockquote><strong>huddle<span>.</span></strong><p>{features[step][3]}</p></div></div>
  </section>
  <section className="security-built-into-every-root wrap"><h2>Before you send</h2><div>
   <article><LockKeyhole/><h3>Review your text</h3><p>File reading happens on your device. Only send details you’re comfortable sharing with the provider.</p></article>
   <article><Clock3/><h3>Know your limit</h3><p>Check the counter under your message. Free chat pauses at network or shared limits.</p></article>
   <article><KeyRound/><h3>Choose your provider</h3><p>Use built-in Claude or connect a personal Claude or Mistral key. Your own provider’s rates apply.</p></article>
  </div></section>
  <section className="frequently-asked-questions-root wrap" id="faq"><div className="faq-layout">
   <h2 className="faq-header">Frequently asked questions</h2><div className="faq-list">{faq.map(([title,answer])=><details className="faq-item" key={title}><summary><span className="question-wrap">{title}<Plus className="faq-icon"/></span></summary><div className="answer"><p>{answer}</p></div></details>)}</div>
  </div></section>
  <section className="start-building-today-root wrap"><h2>What’s on your mind?</h2><a href="#assistant">Start chatting <ArrowUpRight/></a></section>
 </div>
}
