import {ArrowRight,Check,FileImage,FileText,LockKeyhole,Plus,ShieldCheck,UserRoundCheck,ScanLine,BookOpen,ClipboardList,CalendarDays,Wallet,RotateCw,MessageCircleQuestion,Highlighter} from 'lucide-react';
import {examples} from './intro';
import {Examples,Stories,Walkthrough} from './showcase';

const questions=[
 ['What can I scan?','Try a lease, job offer, subscription, invoice or service agreement. You can also paste just the paragraph you want to understand.'],
 ['How much does it cost?','The local scanner is free. You don’t need an account or a payment card.'],
 ['Where does my document go?','Local scans run in your browser. You can choose to save the source in this browser or export a copy. If an optional online review becomes available, it requires separate consent.'],
 ['Does Huddle use AI?','The local scanner uses phrase matching and plain-English substitutions. The sample deeper reviews are written examples.'],
 ['Can I scan a photo or PDF?','Yes. Add a file up to 10 MB. Check the extracted wording against the original, especially amounts and dates in photographs.'],
 ['What does a flag mean?','A flag marks wording worth another look. Read the surrounding sentences for exceptions. Unflagged text can still contain important terms.'],
 ['Can Huddle tell me whether to sign?','No. Huddle helps you prepare questions. It can miss terms and cannot give legal advice or decide whether an agreement is right for you.'],
 ['How do I keep my questions?','Open Notes to edit and copy your questions. Use Export to download text or print to PDF before closing the tab. Saving a source alone does not save your notes.']
];
export function HomeSections(){return <div className="huddle-home">
 <section className="trusted-by-business-teams-root wrap"><p>What to look for in everyday paperwork</p><div>
 {([[Wallet,'Extra fees'],[CalendarDays,'Deadlines'],[RotateCw,'Renewals'],[Highlighter,'Exceptions'],[ClipboardList,'Obligations'],[MessageCircleQuestion,'Questions']] as const).map(([Icon,name])=><span key={String(name)}><Icon/>{String(name)}</span>)}</div></section>
 <Examples/>
 <Walkthrough/>
 <section className="why-softr-root wrap">
  <span className="eyebrow"><BookOpen/>Why Huddle</span><h2>From a quick search to a closer read</h2>
  <table><thead><tr><td/><th>Find in document</th><th>huddle<span>.</span></th></tr></thead><tbody>
  {[['Starting point','Type a keyword','Paste a clause or add a file'],['Matching','Search for a specific word','Check for common contract phrases'],['Context','Read around each result','Jump from a finding to the highlighted wording'],['Follow-up','Write questions separately','Edit, save and export questions']].map(([label,a,b])=><tr key={label}><th scope="row">{label}</th><td>{a}</td><td>{b}</td></tr>)}
  </tbody></table>
 </section>
 <section className="security-built-into-every-root wrap">
  <span className="eyebrow"><ShieldCheck/>Privacy</span><h2>Your local scan stays on your device</h2>
  <div className="privacy-grid">{([[LockKeyhole,'Local processing','Your browser checks the text on your device.'],[UserRoundCheck,'No sign-up','Start without a name, email or password.'],[Check,'Optional saving','You choose whether to save the source in this browser.']] as const).map(([Icon,title,copy])=><div key={String(title)}><Icon/><h3>{String(title)}</h3><p>{String(copy)}</p></div>)}</div>
  <a href="/privacy">Read our privacy policy <ArrowRight size={16}/></a>
 </section>
 <section id="formats" className="bring-your-data-and-tools-root wrap"><span className="eyebrow"><FileImage/>Supported files</span><h2>Bring the document you have</h2>
  <div className="formats">{['PDF','TXT','JPG','PNG','WebP','HEIC*','Pasted text'].map(x=><span key={x}><FileText size={19}/>{x}</span>)}</div>
  <p>English only · 10 MB per file · Up to 120,000 characters<br/>*HEIC support depends on your browser.</p>
 </section>
 <Stories/>
 <section id="faq" className="frequently-asked-questions-root wrap">
  <div className="faq-layout"><div className="faq-header"><h2>Frequently asked questions</h2></div>
  <div className="faq-list">{questions.map(([q,a])=><details className="faq-item" key={q}><summary><div className="question-wrap"><h3>{q}</h3><span className="faq-icon"><Plus/></span></div></summary><div className="answer"><p>{a}</p></div></details>)}</div></div>
 </section>
 <section className="start-building-today-root wrap"><ScanLine size={40}/><h2>What does your document say?</h2><nav aria-label="Scan by topic">{examples.map(x=><a key={x.id} href={'/scan/'+x.id}>{x.label}</a>)}</nav><a href="#contract-text">Scan a document for free <ArrowRight size={18}/></a></section>
</div>}
