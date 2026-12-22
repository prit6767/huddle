'use client';
import {useState} from 'react';
import {ArrowRight,CalendarDays,FileText,Image as Photo,Mail,MessageCircle,Monitor,UserCheck,LockKeyhole,Plus,ShieldCheck,Languages,Paperclip,BookOpen,Reply} from 'lucide-react';
import {localAnswer,type Task} from '@/lib/assistant';
import {samples} from '@/lib/contracts/everyday';
import {Stories} from './showcase';

const demos=['Draft reply','Summarize','Explain','Check scam'] as const;
const steps=[
 ['Find the change','The interview moved to Thursday at 3 pm.','Thursday at 3 pm'],
 ['Catch the deadline','Sam needs to confirm by noon tomorrow, before the interview.','noon tomorrow'],
 ['Prepare a reply','Get a draft you can copy and edit before sending.','meeting link']
];
const questions=[
 ['Is Huddle free?','Yes. You can use the on-device tools without signing up. If you choose to connect your own AI key, your provider may charge for requests.'],
 ['Which languages can I use?','Select the language of your message. English has the most local rules. Spanish and French use smaller phrase lists. With a connected provider, choose from 12 answer languages.'],
 ['Can I paste a screenshot?','Yes. Paste it or choose Attach. Check names, amounts and dates in the extracted text before sending. Image recognition works best in English.'],
 ['Can Huddle tell if a message is real?','Huddle flags common warning signs. It cannot confirm who sent a message or guarantee a link is safe.'],
 ['Will Huddle send my reply?','No. Copy the draft into your messaging app and edit it before you send it.'],
 ['Where does my text go?','Local tools process text in your browser. When you connect AI, Huddle forwards the message and up to four recent exchanges to your provider. Leave out sensitive details.'],
 ['How do I clear a conversation?','Choose New chat to remove the conversation. Disconnect & clear also removes the active provider key. Reloading clears both.']
];
export function AssistantHome({open,connect,connected}:{open:(text:string,mode:Task)=>void,connect:()=>void,connected:boolean}){
 const [index,setIndex]=useState(0);
 const [step,setStep]=useState(0);
 const [label,text]=samples[index];
 const task=demos[index];
 const [before,after]=samples[0][1].split(steps[step][2]);
 return <div className="huddle-home scam-sections everyday-home">
  <section className="trusted-by-business-teams-root wrap">
   <p>For the things you read every day</p>
   <div className="channel-row"><span><Mail/>Emails</span><span><MessageCircle/>Texts</span><span><CalendarDays/>Invites</span><span><Photo/>Screenshots</span><span><FileText/>Documents</span></div>
  </section>
  <section className="business-teams-build-on-root wrap" id="examples">
   <small>Interactive examples</small><h2>See what Huddle picks up.</h2>
   <div className="sample-pills">{samples.map(([name],i)=><button key={name} aria-pressed={index===i} onClick={()=>setIndex(i)}>{name}</button>)}</div>
   <div className="scam-stage"><div className="scam-window" key={index} aria-live="polite">
    <div><strong><Mail/>Sample {label.toLowerCase()}</strong><blockquote>{text}</blockquote>
     <button onClick={()=>open(text,task)}>Try this in chat <ArrowRight size={17}/></button></div>
    <div><small>Huddle · {task}</small><p>{localAnswer(task,text,'English')}</p></div>
   </div></div>
  </section>
  <section id="walkthrough" className="reshape-how-your-business-root wrap feature-pair">
   <div><small>How it works</small><h2>Two dates. One thing to do.</h2>
    {steps.map(([title,copy],i)=><button key={title} aria-pressed={step===i} onClick={()=>setStep(i)}>{title}{step===i&&<span>{copy}</span>}</button>)}</div>
   <div className="illustration"><div key={step} aria-live="polite"><small><CalendarDays/>Interview update</small><p>{before}<mark>{steps[step][2]}</mark>{after}</p>
    {step===2&&<p><Reply/> {localAnswer('Draft reply',samples[0][1],'English')}</p>}</div></div>
  </section>
  <section className="run-critical-work-without-root wrap feature-pair">
   <div><small>Scam checker</small><h2>When a text feels off.</h2><p>Check the wording before you act. See what triggered each warning and how to double-check the sender.</p><a href="/scam-checker">Open scam checker <ArrowRight/></a></div>
   <div className="illustration"><div><MessageCircle/><p>Your account will be suspended today. Click this link <mark>immediately</mark> and send us your <mark>verification code</mark> to retain access.</p><strong><ShieldCheck/>Keep your code private</strong></div></div>
  </section>
  <section className="get-more-work-done-with-ai-root wrap feature-pair">
   <div><small>Optional AI chat</small><h2>Reply in their language.</h2><p>Connect Claude or Mistral with your own key to translate a message or refine a reply. Your provider may charge for usage.</p>
    {connected?<a href="#assistant">Return to chat <ArrowRight/></a>:<button onClick={connect}>Connect AI <ArrowRight/></button>}</div>
   <div className="illustration"><div><small><Languages/>Example translation</small><p>Could we meet on Friday instead?</p><strong>English → Español</strong><p>¿Podemos reunirnos el viernes en su lugar?</p></div></div>
  </section>
  <section className="why-softr-root wrap"><small>At a glance</small><h2>Choose how you want to work.</h2>
   <div className="compare-tools">{([
    [BookOpen,'On device','Pick out key sentences, simplify common phrases and draft a quick response.','Free · No setup','#assistant'],
    [FileText,'Document reader','Compare highlights with the original wording, collect questions and export notes.','Free · Local reader','/review'],
    [Languages,'Connected AI','Translate, ask follow-ups or adjust a draft’s tone with your provider.','Personal key · Provider rates apply',null]
   ] as const).map(([Icon,title,copy,note,url])=><article key={title}><Icon/><h3>{title}</h3><p>{copy}</p><b>{note}</b>
    {url||connected?<a href={url||'#assistant'}>Open {url?title:'chat'} <ArrowRight/></a>:<button onClick={connect}>Connect AI <ArrowRight/></button>}</article>)}</div>
  </section>
  <section className="security-built-into-every-root wrap"><small><LockKeyhole/>Privacy</small><h2>Start on your device.</h2>
   <div className="channel-row"><span><Monitor/>Local by default</span><span><UserCheck/>No Huddle account</span><span><LockKeyhole/>Optional AI sharing</span></div>
   <a href="/privacy">See how your data is handled <ArrowRight/></a>
  </section>
  <section id="formats" className="bring-your-data-and-tools-root wrap"><small>Supported files</small><h2>Paste, upload or drop it in.</h2>
   <div className="channel-row">{['PDF','TXT','JPG','PNG','WebP','HEIC'].map((f,i)=><span key={f}>{i<2?<FileText/>:<Photo/>}{f}</span>)}</div>
   <p>Up to 10 MB per file. HEIC support depends on your browser.</p><a href="#assistant"><Paperclip/>Add a message</a>
  </section>
  <Stories/>
  <section id="faq" className="frequently-asked-questions-root wrap">
   <div className="faq-layout"><div className="faq-header"><h2>Frequently asked questions</h2></div>
   <div className="faq-list">{questions.map(([q,a])=><details className="faq-item" key={q}><summary><div className="question-wrap"><h3>{q}</h3><span className="faq-icon"><Plus/></span></div></summary><div className="answer"><p>{a}</p></div></details>)}</div></div>
  </section>
  <section className="start-building-today-root wrap"><h2>What’s in your inbox?</h2><a href="#assistant">Try Huddle for free <ArrowRight size={18}/></a></section>
 </div>
}
