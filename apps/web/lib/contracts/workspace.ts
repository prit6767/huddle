import {everyday} from './everyday';
import {scan} from './scan';
import {type AIReview,type ContractDocument,reportText} from './review';
export type SavedQuestion={id:string;title:string;text:string;note:string;category?:string;evidence?:{page:number;excerpt:string}[]};
export type ReadingSession={questions:SavedQuestion[];general:string;reviewed:string[];findingNotes:Record<string,string>;completion?:string[]};
export const emptyReadingSession=():ReadingSession=>({questions:[],general:'',reviewed:[],findingNotes:{}});
export function moveQuestion(items:SavedQuestion[],index:number,direction:-1|1){const target=index+direction;if(index<0||index>=items.length||target<0||target>=items.length)return items;const next=[...items];[next[index],next[target]]=[next[target],next[index]];return next;}
export function sessionNotes(session:ReadingSession){return [session.questions.length?'QUESTIONS TO RAISE\n'+session.questions.map((q,i)=>`${i+1}. ${q.title}\n${q.text}${q.evidence?.length?'\nSource: '+q.evidence.map(e=>`Page/text ${e.page}: ${e.excerpt}`).join('\n'):''}${q.note?'\nNote: '+q.note:''}`).join('\n\n'):'',session.general?'GENERAL NOTES\n'+session.general:'',...Object.entries(session.findingNotes).filter(([,text])=>text.trim()).map(([title,text])=>`NOTE — ${title}\n${text}`)].filter(Boolean).join('\n\n');}
export function reviewExport(kind:'summary'|'complete'|'questions',doc:ContractDocument,ai:AIReview|null,session:ReadingSession,demo:boolean){
 const points=ai?[]:scan(doc);
 const prompts=ai?'':points.map(c=>(c.watch?'CHECK · ':'')+c.title+' · '+(doc.pasted?'Text ':'Page ')+c.page+'\n'+c.excerpt+'\n'+c.plain+'\n'+c.why+'\n'+c.question).join('\n\n');
 const label=demo?'FICTIONAL DEMONSTRATION — hand-authored, not a live AI review.\n\n':'';
 if(kind==='questions')return label+'HUDDLE — CONVERSATION NOTES\n\n'+(sessionNotes(session)||'No questions or notes have been saved.');
 if(kind==='summary')return label+'HUDDLE — REVIEW SUMMARY\n'+doc.filename+'\n\n'+(ai?[ai.summary,...(ai.overview||[]).map(x=>`${x.title}\n${x.plainLanguage}\n${x.evidence.map(e=>`Source ${e.page}: ${e.excerpt}`).join('\n')}`),...ai.limitations].join('\n\n'):'Local phrase scan. No interpretation by AI or legal advice. Verify each point against the source.\n\n'+everyday(doc,points).summary)+'\n\n'+prompts+'\n\n'+sessionNotes(session);
 const full=reportText(doc,ai||undefined);return label+(demo?full.replace('AI-assisted explanation:','Illustrated explanation:'):full)+'\n\n'+prompts+'\n\n'+sessionNotes(session);
}

// A quote elsewhere in the document cannot validate an old page reference.
export function reconcileSession(session:ReadingSession,doc:ContractDocument):ReadingSession{
 return {...session,reviewed:[],completion:[],questions:session.questions.map(q=>{
  if(!q.evidence?.some(e=>!doc.pages.some(p=>p.page===e.page&&p.text.includes(e.excerpt))))return q;
  return {...q,evidence:[],title:q.title+' (source edited, check again)'};
 })};
}
export function questionsOnly(session:ReadingSession){
 return session.questions.map(q=>q.text.trim()).filter(Boolean).map((text,i)=>(i+1)+'. '+text).join('\n');
}
