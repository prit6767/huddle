import {contractTypes,reviewTopics} from './catalog';
import {exampleFor} from './examples';
import {trial,scan} from './scan';

function normalize(text:string){
 return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
import {landings} from './landings';
import {samples} from './everyday';
const examples=[
 ...samples.map(([,text])=>text),
 ...Object.values(landings).map(page=>page.example),
 trial,...Object.values(contractTypes).map(t=>t.example),
 ...['employment','lease','nda','subscription','freelance'].map(k=>exampleFor(k).doc.pages.map(p=>p.text).join(' '))
].map(normalize);

// Analytics only. Never block a scan or transmit text, length, or a document fingerprint.
export function eligibleSource(text:string,requireSignal=true){
 if(!text.trim())return false;
 const words=normalize(text).split(' ');
 if(words.length<2||new Set(words).size<2)return false;
 if(!words.some(w=>/^\p{L}{3,}$/u.test(w)&&! /^(?:test(?:ing)?|demo|sample|hello|world|asdf|foo|bar|example|placeholder|lorem|ipsum|fake|dummy|document|text|contract)$/.test(w)))return false;
 if(requireSignal&&!(text.includes("?")&&words.length>=5)&&!reviewTopics.some(topic=>topic.pattern.test(text))&&!scan({pages:[{page:1,text}]}).length)return false;
 const normalized=words.join(' ');
 return !examples.some(example=>example===normalized||(normalized.length>=20&&(' '+example+' ').includes(' '+normalized+' ')));
}
