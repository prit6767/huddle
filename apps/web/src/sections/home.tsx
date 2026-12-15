import {ArrowRight,Plus} from 'lucide-react';
import {Examples,Stories,type OpenSample} from './showcase';

const questions=[
 ['Can I paste part of a conversation?','Yes. Include the lines around the request so you can check who said what. Huddle looks for familiar phrases and can’t infer someone’s intentions.'],
 ['What happens to my screenshots?','Your browser reads the text on this device. Before you continue, compare it with the image and correct any misread names, amounts or dates.'],
 ['Will Huddle send my reply?','No. Reply gives you editable templates. Copy the one you like into your own messaging app when you’re ready.'],
 ['Can Huddle tell if a message is a scam?','Huddle flags some wording, like a request for a verification code. It can miss suspicious messages and cannot verify who sent one.'],
 ['Can I check just one sentence?','Yes. Paste the sentence and choose Explain. If it refers to an earlier message, include that line too so you can read both together.'],
 ['How do I keep my work?','Use Save to notes for a draft reply, then Export to download your notes before leaving. Saving the source in your browser keeps only the text and document details.'],
 ['What does it cost?','The reader is free. You can use all four modes without signing up or entering payment details.']
];
export function HomeSections({open}:{open:OpenSample}){return <div className="huddle-home">
 <Examples open={open}/>
 <section id="walkthrough" className="wrap reader-steps">
  <small>How it works</small><h2>From the first read to your reply.</h2>
  <div>{[
   ['Start with one line','Paste the part that’s hard to follow, or drop in a screenshot or file. Check the extracted text before you continue.'],
   ['Read it in context','Explain simplifies familiar phrases. Summarize picks up to three key sentences. Select View source to read the surrounding lines.'],
   ['Decide what to ask','Use Check for deadlines, fees and requests. Choose Reply to edit a draft, then copy it or keep it with your notes.']
  ].map(([title,copy],i)=><article key={title}><small>0{i+1}</small><h3>{title}</h3><p>{copy}</p></article>)}</div>
  <a href="/methodology">How the reader selects passages <ArrowRight size={16}/></a>
 </section>
 <section id="formats" className="wrap reader-details">
  <div><h2>Your text stays on this device.</h2><p>The reader works in your browser. No account is required. You choose whether to save a copy.</p><a href="/privacy">Privacy and storage <ArrowRight size={16}/></a></div>
  <div><h3>What you can add</h3><dl><dt>Text</dt><dd>English · Up to 120,000 characters</dd><dt>Files</dt><dd>PDF or TXT · Up to 10 MB</dd><dt>Images</dt><dd>JPG, PNG, WebP or supported HEIC · Up to 10 MB</dd></dl></div>
 </section>
 <Stories/>
 <section id="faq" className="frequently-asked-questions-root wrap">
  <div className="faq-layout"><div className="faq-header"><h2>Common questions</h2></div>
  <div className="faq-list">{questions.map(([q,a])=><details className="faq-item" key={q}><summary><div className="question-wrap"><h3>{q}</h3><span className="faq-icon"><Plus/></span></div></summary><div className="answer"><p>{a}</p></div></details>)}</div></div>
 </section>
 <section className="start-building-today-root wrap"><h2>What’s sitting in your inbox?</h2><a href="#contract-text">Paste a message <ArrowRight size={18}/></a></section>
</div>}
