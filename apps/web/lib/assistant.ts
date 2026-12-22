import {everyday} from './contracts/everyday';
import {checkScam} from './scam';

export const tasks=['Explain','Summarize','Draft reply','Check scam','Translate','Ask'] as const;
export type Task=typeof tasks[number];
export type Service='Local'|'Claude'|'Mistral'|'Huddle';
export const languages=['English','Español','Français','Deutsch','Português','हिन्दी','中文','日本語','العربية','한국어','Italiano','বাংলা'] as const;
export type Language=typeof languages[number];
export type Turn={task:Task,text:string,answer:string,prompt:string};
const instructions={
 Explain:'Explain this in simple terms and point out next steps.',
 Summarize:'Summarize the key points, dates and amounts.',
 'Draft reply':'Draft a short polite reply without inventing facts or commitments. If suspicious, suggest independent verification instead.',
 'Check scam':'Point out possible scam signs, uncertainties and independent verification steps.',
 Translate:'Translate the following text faithfully.',
 Ask:'Help with this everyday communication question.'
};
export function messagesFor(history:Turn[],task:Task,text:string,language:Language,limit:number){
 const content=instructions[task]+' Respond in '+language+'.\n\n'+text;
 const messages=[{role:'user',content}];
 for(const t of history.slice(-4).reverse()){
  const pair=[{role:'user',content:t.prompt},{role:'assistant',content:t.answer}];
  if(new TextEncoder().encode(JSON.stringify([...pair,...messages])).length>limit)break;
  messages.unshift(...pair);
 }
 return messages;
}
const copy={
 Español:{
  important:/\b(?:antes|fecha|pago|debe|por favor|plazo|enviar|confirma|mañana|hoy|vence)\b/i,
  risk:/contraseña|código de verificación|tarjeta de regalo|urgente|cuenta bloqueada/i,
  warning:'Posible fraude. Verifica el mensaje por otro medio antes de responder. No compartas códigos.',
  neutral:'No encontré señales claras. Esto no garantiza que sea seguro. Verifica el remitente por otro medio.',
  reply:'Gracias por el mensaje. ¿Podrías confirmar qué necesitas de mí y para cuándo?',
  plain:(s:string)=>s.replace(/con el fin de/gi,'para').replace(/a la mayor brevedad posible/gi,'pronto').replace(/en el caso de que/gi,'si'),
  heading:'Puntos clave'
 },
 Français:{
  important:/\b(?:avant|date|paiement|devez|merci de|délai|envoyer|confirmer|demain|expire)\b/i,
  risk:/mot de passe|code de vérification|carte cadeau|urgent|compte bloqué/i,
  warning:'Fraude possible. Vérifiez la demande par un autre moyen avant de répondre. Ne partagez aucun code.',
  neutral:'Aucun signe évident. Cela ne garantit pas la sécurité du message. Vérifiez son origine par un autre moyen.',
  reply:'Merci pour votre message. Pourriez-vous préciser ce que je dois faire et pour quand ?',
  plain:(s:string)=>s.replace(/afin de/gi,'pour').replace(/dans les plus brefs délais/gi,'rapidement').replace(/dans le cas où/gi,'si'),
  heading:'Points clés'
 }
};
export function localAnswer(task:Task,text:string,language:Language){
 if(task==='Translate'||task==='Ask')throw Error('Connect a provider for this task.');
 if(language==='Español'||language==='Français'){
  const c=copy[language];
  const hit=text.match(c.risk);
  if(task==='Check scam'||(task==='Draft reply'&&hit))return hit?'“'+hit[0]+'” — '+c.warning:c.neutral;
  if(task==='Draft reply')return c.reply;
  const lines=text.split(/\n+|(?<=[.!?])\s+/).filter(Boolean);
  const key=lines.filter(s=>c.important.test(s)||/\d/.test(s));
  return c.heading+'\n'+(key.length?key:lines).slice(0,task==='Summarize'?2:4).map(s=>'• '+(task==='Explain'?c.plain(s):s)).join('\n');
 }
 if(language!=='English')throw Error('Choose a supported local language.');
 const scam=checkScam(text);
 if(task==='Check scam'||(task==='Draft reply'&&scam.findings.length)){
  return [scam.verdict,...scam.findings.slice(0,4).map(f=>'“'+f.quote+'” — '+f.why),scam.nextStep,'Pattern check only. Huddle cannot verify safety or the sender.'].join('\n\n');
 }
 const result=everyday({pages:[{text,page:1}]},[]);
 if(task==='Draft reply')return result.replies[0];
 if(task==='Summarize')return result.selected.slice().sort((a,b)=>b.score-a.score).slice(0,2).sort((a,b)=>a.i-b.i).map(s=>'• '+s.short).join('\n');
 return result.selected.map(s=>s.label+' — '+s.wording).join('\n\n');
}
