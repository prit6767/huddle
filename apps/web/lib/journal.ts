import type {ContractPost} from './contract-posts';
export function readingMinutes(p:ContractPost){const text=[p.title,p.description,p.answer,...p.sections.flatMap(s=>[s.title,...s.paragraphs]),p.example.text,p.example.reading,p.example.question,...p.checklist].join(' ');return Math.max(1,Math.ceil(text.trim().split(/\s+/).length/200));}
export function topic(p:ContractPost){if(p.category==='everyday')return 'Everyday reading';if(p.slug.includes('payment'))return 'Money & payments';if(p.slug.includes('cancellation')||p.slug.includes('renewal'))return 'Renewal & exit';if(p.slug.includes('freelance'))return 'Work & services';return 'Reading essentials';}

export function matchesArticle(p:ContractPost,query:string){
 const haystack=[p.title,p.description,p.answer,p.category,topic(p),...p.sections.flatMap(s=>[s.title,...s.paragraphs]),...p.checklist,...Object.values(p.example)].join(' ').toLowerCase();
 return query.toLowerCase().trim().split(/\s+/).every(word=>haystack.includes(word));
}
