'use client';
import {useState} from 'react';
import {ArrowRight,ArrowLeft,Truck,Landmark,Gift,MessageCircle,Plus,ShieldCheck,FileText,Image as Picture,Mail,MessagesSquare,Link2,LockKeyhole,Smartphone,UserCheck,EyeOff,Monitor,Flag} from 'lucide-react';
import {checkScam,examples} from '@/lib/scam';

const icons=[Truck,Landmark,Gift,MessageCircle];
type Choose={choose:(i:number)=>void};
export function SampleButtons({choose,active}:{active?:number}&Choose){
 return <div className="sample-pills" role="group" aria-label="Fictional examples">{examples.map(({name},i)=>{
  const Icon=icons[i];
  return <button key={name} aria-pressed={active===undefined?undefined:active===i} onClick={()=>choose(i)}><Icon size={16}/>{name}</button>
 })}</div>
}
const questions=[
 ['How accurate is the checker?','Huddle looks for familiar English phrases and link patterns. A real alert can sound urgent, and a scam can sound friendly. No result guarantees safety.'],
 ['What can I paste?','Paste a text, email, direct message or link. Include the surrounding conversation if it helps explain the request. Remove passwords, codes and personal information first.'],
 ['Can Huddle open a suspicious link?','No. Huddle checks the address as text. It can spot some shortened or unusual addresses, but cannot check site reputation, follow redirects or detect malware.'],
 ['How do I check a screenshot?','Paste an image or choose Add file. Review the text Huddle reads from the image, correct any errors, then select Check for scams.'],
 ['Is my message private?','Your browser processes the wording and files on your device. Usage analytics record actions without the message.'],
 ['Does it cost anything?','Checking messages is free. You don’t need an account or payment details.']
];
const recovery=[
 ['I clicked a link','Close the page. If you downloaded something unexpected, update your security software and run a scan.'],
 ['I shared a password','Change it from the official app or website. Change it anywhere else you used it, too.'],
 ['I sent money','Contact your bank or payment provider immediately. Tell them what happened and ask if they can reverse the payment.']
];
const steps=[
 ['Add the message','Paste the wording or upload a screenshot. Check the extracted text and remove any private details.'],
 ['Look at the evidence','Read the exact words behind each warning. A small fee can be the hook for a fake payment form.'],
 ['Check the sender','Open the official app yourself or use a phone number you already trust to confirm the request.']
];
export function ScamSections({choose}:Choose){
 const [selected,setSelected]=useState(0);
 const [step,setStep]=useState(0);
 const [help,setHelp]=useState(0);
 const sample=examples[selected];
 const {verdict,findings}=checkScam(sample.text);
 return <div className="huddle-home scam-sections">
 <section className="trusted-by-business-teams-root wrap"><p>Check the messages you get every day</p>
 <div className="channel-row"><span><Smartphone/>Texts</span><span><Mail/>Emails</span><span><MessagesSquare/>DMs</span><span><Link2/>Links</span><span><Picture/>Screenshots</span></div></section>
 <section className="business-teams-build-on-root wrap" id="examples">
 <small><Flag/>Fictional examples</small><h2>Can you spot the scam?</h2>
 <SampleButtons choose={setSelected} active={selected}/>
 <div className="scam-stage"><div className="scam-window" key={selected}>
 <div><strong><MessageCircle/> {sample.name}</strong><blockquote>{sample.text}</blockquote>
 <button onClick={()=>choose(selected)}>See full check <ArrowRight size={17}/></button></div>
 <div aria-live="polite"><small>Huddle’s check</small><h3>{verdict}</h3>
 {findings.map(f=><p key={f.title}><mark>{f.quote}</mark> {f.why}</p>)}
 {!findings.length&&<p>We didn’t find a familiar warning sign. Verify any unexpected request independently.</p>}</div>
 </div></div></section>
 <section id="walkthrough" className="reshape-how-your-business-root wrap feature-pair">
 <div><small>How it works</small><h2>From message to next step.</h2>
 {steps.map(([title,copy],i)=><button key={title} aria-pressed={step===i} onClick={()=>setStep(i)}>{title}{step===i&&<span>{copy}</span>}</button>)}</div>
 <div className="illustration" aria-live="polite"><div key={step}><small>0{step+1} / 03</small><h3>{['Incoming message','Delivery problem','Verify the delivery'][step]}</h3>
 {[<blockquote key="message">{examples[0].text}</blockquote>,<p key="warning">Your <mark>package is on hold</mark>. Pay a $1.99 <mark>redelivery fee</mark> today at https://parcel.example/track</p>,<p key="verify">Check your order history in the store’s app. Look for a matching tracking number and carrier.</p>][step]}</div></div>
 </section>
 <section className="run-critical-work-without-root wrap feature-pair"><div><small>Payment requests</small><h2>What’s the catch?</h2><p>A prize sounds great. A fee to collect it changes the story. Huddle shows the words that triggered the warning.</p><button onClick={()=>choose(2)}>Check the giveaway <ArrowRight/></button></div>
 <div className="illustration"><div><Gift/><h3>“You won a gift card.”</h3><p>Pay a <mark>processing fee</mark> to claim your prize.</p><strong><Flag/>Unexpected fee</strong></div></div></section>
 <section className="get-more-work-done-with-ai-root wrap feature-pair"><div><small>Account alerts</small><h2>When a message sounds urgent.</h2><p>A bank alert can make you feel like there’s no time to think. Look at what the sender wants you to do.</p><button onClick={()=>choose(1)}>Check the bank alert <ArrowRight/></button></div>
 <div className="illustration"><div><Landmark/><h3>“Suspicious activity detected.”</h3><p>Move your money to a <mark>safe account</mark> immediately.</p><strong><Flag/>Request to move money</strong></div></div></section>
 <section className="why-softr-root wrap"><small>Reading the results</small><h2>What does the verdict mean?</h2>
 <dl>{[['Likely scam','A strong warning or combination of clues. Stop and verify independently.'],['Suspicious','Something deserves a closer look. Check who sent it before responding.'],['Not enough information','Add more of the message, especially what they want you to do.'],['No clear scam signs','No familiar pattern stood out. Huddle can still miss a scam.']].map(([title,copy])=><div key={title}><dt>{title}</dt><dd>{copy}</dd></div>)}</dl></section>
 <section className="security-built-into-every-root wrap"><small><ShieldCheck/>Privacy</small><h2>Your message stays on your device.</h2>
 <div className="channel-row"><span><Monitor/>Local checks</span><span><EyeOff/>No links opened</span><span><UserCheck/>No account</span></div>
 <a href="/privacy"><LockKeyhole/>How privacy works <ArrowRight/></a></section>
 <section id="formats" className="bring-your-data-and-tools-root wrap"><small>Supported files</small><h2>Paste it or drop it in.</h2>
 <div className="channel-row">{['PDF','TXT','JPG','PNG','WebP','HEIC*'].map((f,i)=><span key={f}>{i<2?<FileText/>:<Picture/>}{f}</span>)}</div><p>Up to 10 MB per file · 120,000 characters · *HEIC on supported devices</p></section>
 <section id="help" className="customer-stories-root wrap"><div className="row-head"><h2>Already clicked or paid?</h2><a href="https://consumer.ftc.gov/articles/what-do-if-you-were-scammed">FTC recovery guide ↗</a></div>
 <div className="recovery" aria-live="polite">{[0,1].map(offset=>{const i=(help+offset)%recovery.length;return <article key={i}><small>0{i+1} / 03</small><h3>{recovery[i][0]}</h3><p>{recovery[i][1]}</p></article>})}</div>
 <div className="controls"><button aria-label="Previous recovery step" onClick={()=>setHelp((help+2)%3)}><ArrowLeft/></button><button aria-label="Next recovery step" onClick={()=>setHelp((help+1)%3)}><ArrowRight/></button></div></section>
 <section id="faq" className="frequently-asked-questions-root wrap"><div className="faq-layout"><div className="faq-header"><h2>Frequently asked questions</h2></div>
 <div className="faq-list">{questions.map(([q,a])=><details className="faq-item" key={q}><summary><div className="question-wrap"><h3>{q}</h3><span className="faq-icon"><Plus/></span></div></summary><div className="answer"><p>{a}</p></div></details>)}</div></div></section>
 <section className="start-building-today-root wrap"><h2>Check before you click.</h2><a href="#checker">Check a message for free <ArrowRight size={18}/></a></section>
 </div>
}
