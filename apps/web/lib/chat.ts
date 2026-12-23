export const languages=['English','Español','Français','Deutsch','Português','हिन्दी','中文','日本語','العربية','한국어','Italiano','বাংলা'] as const;
export const starters = [
 'Explain how a solar eclipse works in three sentences.',
 'Help me plan a weekend trip. Ask me about my budget first.',
 'Write a short thank-you note to a teacher who helped me.',
 'Suggest three creative things to do with friends for free.',
 'How do I say “Does tomorrow afternoon work for you?” in casual Spanish?'
];
export function chatPrompt(text:string,language:string){
 return language==='Auto' ? text : 'Respond in '+language+'.\n\n'+text;
}
export function qualifiesForChat(text:string){
 const normalized=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu,'');
 const value=normalized(text);
 return /[\p{L}\p{N}]/u.test(value)&&! /^(test(ing)?|demo|sample|asdf|foo|placeholder|loremipsum|.)$/u.test(value)
   &&!starters.some(s=>normalized(s)===value);
}

export type ChatTurn={text:string;answer:string;prompt:string};
export function withContext(history:ChatTurn[],content:string,limit:number){
 const messages=[{role:'user',content}];
 for(const t of history.slice(-4).reverse()){
  const pair=[{role:'user',content:t.prompt},{role:'assistant',content:t.answer}];
  if(new TextEncoder().encode(JSON.stringify([...pair,...messages])).length>limit)break;
  messages.unshift(...pair);
 }
 return messages;
}
