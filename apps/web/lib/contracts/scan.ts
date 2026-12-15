import type {ContractDocument} from './review';

type Rule = [RegExp,string,string,string];
const attention:Rule[]=[
 [/\b(?:send|share|provide|enter|reply with|tell (?:me|us))\b.{0,65}\b(?:password|pin|verification code|one[- ]time (?:code|password)|security code|bank details)\b/i,'Private information','This asks for sensitive details. Verify the request through a contact you already trust before sharing anything.','How can I verify this request independently?'],
 [/\b(?:pay|send|transfer|purchase|buy)\b.{0,55}\b(?:gift cards?|crypto(?:currency)?|bitcoin|wire transfer)\b/i,'Unusual payment','Check the recipient and the payment method independently.','Can I verify this payment through an official channel?'],
 [/\b(?:click|open|follow)\b.{0,40}\blink\b.{0,55}\b(?:now|immediately|urgent|today)\b/i,'Urgent link','This combines a link with time pressure. Check the source separately.','Can I check this through the official site?'],
 [/\b(?:TBD|TBC|TODO|insert (?:date|name|amount) here)\b|_{3,}|\[\s*\]/i,'Possible blank','A detail may still be open. Some blanks are just signature lines.','Which details still need to be filled in?'],
 [/\b(?:renew\w* automatically|automatic(?:ally)? (?:renew\w*|extend\w*)|auto[- ]?renew\w*|rolls? over)\b/i,'Automatic renewal','Another billing period could start if you miss the cancellation window.','What is the last day I can cancel, how do I cancel and what will the next term cost?'],
 [/\b(?:non[- ]?refundable|no refunds?|all sales (?:are )?final|cannot be refunded)\b/i,'Refund limits','You could lose money even if you stop using the service.','When can I get my money back, including if the provider cancels?'],
 [/\b(?:early (?:termination|exit|cancellation) (?:fee|charge|penalty)|cancellation fee|remaining (?:balance|payments) (?:becomes?|are) (?:due|payable))\b/i,'Cost to leave','Leaving early could cost extra.','If I cancel halfway through, what would I owe in total?'],
 [/\b(?:late (?:fees?|charges?|payment (?:fees?|penalties|penalty))|penalt(?:y|ies)|surcharges?|overdue interest)\b/i,'Extra charges','A delay or extra step could increase the bill.','When does the charge start, can it repeat and is there a cap?'],
 [/\b(?:without (?:prior |written )?notice|sole discretion|reserves? the right to (?:change|modify|increase|amend)|may (?:change|increase|modify|amend) (?:the |these |our )?(?:price|rate|fee|term|agreement)\w*)\b/i,'Control over changes','Look for who gets to decide, how much warning you get and whether you can leave.','Can I decline a change without paying a fee?'],
 [/\b(?:deemed (?:to have )?accepted|accepted unless|silence (?:means|constitutes)|failure to respond)\b/i,'Silence may count','Missing a reply deadline could be treated as agreement.','What do I need to send if I disagree, and by when?'],
 [/\b(?:indemnif\w+|hold harmless|unlimited liability)\b/i,'Covering someone else’s costs','This wording can shift costs from one party to another. Check which side pays.','Which losses are covered, who pays and is there a dollar limit?'],
 [/\b(?:binding arbitration|class action waiver|waiv\w* (?:your |the |any )?right to (?:sue|a jury))\b/i,'Dispute restrictions','This may limit how you can bring a complaint.','What options do I have if there is a dispute, and is there an opt-out date?'],
 [/\b(?:irrevocable|in perpetuity|perpetual licen[cs]e|all right[s]?,? title|exclusive worldwide)\b/i,'Long-lasting rights','Someone may keep rights to your work or content after the agreement ends.','Who can use the material, for how long and can permission be withdrawn?'],
 [/\b(?:non[- ]?compet\w*|non[- ]?solicitation|shall not compete)\b/i,'Future work','This wording could affect future jobs or clients.','Which work, locations and time period does this cover?'],
 [/\b(?:sell|share|disclose)\b.{0,45}\b(?:personal information|personal data|third parties)\b/i,'Sharing data','Look for who receives the information and why.','What information is shared and how can I opt out?'],
 [/\b(?:repay(?:ment)?|pay back|claw[- ]?back|reimburse)\b.{0,90}\b(?:bonus|training|relocation|tuition|advance|costs?)\b|\b(?:bonus|relocation|training)\b.{0,60}\b(?:repayable|claw[- ]?back)\b/i,'Repayment terms','You may have to return money you received. Check the trigger and whether the amount decreases over time.','What would I have to repay if I left after six months?'],
 [/\b(?:trial|introductory (?:offer|rate|period))\b.{0,100}\b(?:charged|billing|converts?|paid plan|regular price)\b/i,'After the trial','The price or billing schedule could change when the offer ends.','When is my first paid day and how much will I be charged?'],
 [/\b(?:personal(?:ly)? (?:guarantee|liable)|jointly and severally liable|joint and several liability)\b/i,'Shared or personal liability','Check whether one person could be asked to cover the whole amount.','Whose payments could I be responsible for, and is there a limit?'],
 [/\b(?:administrative|processing|convenience|service|cleaning|restocking) fees?\b/i,'Additional fees','The listed price may leave out this fee. Check when it applies and how often.','Is this fee included in the total and can it be waived?'],
];
const general:Rule[]=[
 [/\b(?:rescheduled|postponed|moved to|appointment|interview|meeting)\b/i,'Schedule','Check the latest time, location and time zone.','Could you confirm when and where we’ll meet?'],
 [/\b(?:submit|assignment|essay|upload|homework)\b/i,'Submission','Check the format, destination and deadline.','What should I submit, where and by when?'],
 [/\b(?:please|can you|could you|would you|let me know|confirm|rsvp|respond|reply|send me)\b/i,'Request','Look for what the sender needs and whether they gave a deadline.','What do you need from me and by when?'],
 [/\b(?:notice|cancel\w*|terminat\w*|renew\w*|ends?|expir\w+)\b/i,'Ending or renewing','Check the notice period and how to give notice.','When and how can I end this?'],
 [/[$£€]\s*\d|\b(?:salary|rent|invoice|deposit|payment|charge\w*|fees?|balance due|refund\w*)\b/i,'Money','Check whether this amount is one-time, recurring or conditional.','What is the full cost, including taxes and extra fees?'],
 [/\b(?:within|before|prior to|no later than|due|deadline|by (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow)|by \w+ \d+|business days?|calendar days?)\b|\d+\s+(?:days?|months?|weeks?)\b/i,'Timing','Check the event that starts the clock.','What date applies and do weekends count?'],
 [/\b(?:schedule|appendix|exhibit|attachment)\s+[A-Z0-9]+\b/i,'Other documents','Another document may contain more terms.','Can I have the version mentioned here?'],
 [/\b(?:must|shall|required to|responsible for|agrees to|will|obligated to|may not|prohibited|free of charge)\b/i,'Responsibilities','Look for who needs to take action and what happens if they cannot.','Who is responsible for this and how do we confirm it was done?'],
 [/\b(?:confidential\w*|proprietary|ownership|licen[cs]e|copyright|permission|consent)\b/i,'Rights and privacy','Check what you can keep, use or share.','Which restrictions continue after this ends?'],
];
const translations:[RegExp,string][]=[
 [/\b(you|we|they) shall not be required to\b/gi,'$1 do not have to'],
 [/\b(you|we|they) shall be entitled to\b/gi,'$1 have the right to'],
 [/\bshall not be required to\b/gi,'does not have to'],[/\bshall not\b/gi,'must not'],[/\bshall be entitled to\b/gi,'has the right to'],
 [/\bshall be deemed to be\b/gi,'will be treated as'],[/\bshall be\b/gi,'must be'],[/\bshall\b/gi,'must'],
 [/\bprior to\b/gi,'before'],[/\bno later than\b/gi,'by'],[/\bupon receipt of\b/gi,'on receipt of'],[/\bin the event that\b/gi,'if'],
 [/\bnotwithstanding\b/gi,'despite'],[/\bpursuant to\b/gi,'under'],[/\bat its sole discretion\b/gi,'by its own choice'],
 [/\b(?:remit|tender) payment\b/gi,'pay'],[/\bcommence(s?)\b/gi,'start$1'],[/\bterminate(s?)\b/gi,'end$1'],
 [/\bwritten notification\b/gi,'written notice'],[/\bin perpetuity\b/gi,'forever'],[/\bis required to\b/gi,'must'],
 [/\bautomatically renews\b/gi,'starts another term automatically'],[/\bnon[- ]?refundable\b/gi,'not refundable'],
];
export function simplify(text:string){
 const line=text.replace(/\s+/g,' ').trim();
 const notice=line.match(/^(?:the )?(tenant|landlord|employee|member|customer|client|provider|contractor|you) (?:shall|must|is required to) (?:give|provide) (?:at least )?(\d+) (calendar |business )?days?['’]? (?:prior )?written notice (?:before|prior to|to) (.+)$/i);
 if(notice){
  const who=notice[1].toLowerCase()==='you'?'You':'The '+notice[1].toLowerCase();
  return who+' must give '+(/\bat least\b/i.test(line)?'at least ':'')+notice[2]+' '+(notice[3]||'')+(notice[2]==='1'?'day':'days')+' of written notice '+(/\bnotice to\b/i.test(line)?'to ':'before ')+notice[4];
 }
 const renew=line.match(/^(it|(?:this|the|your) (?:membership|subscription|agreement|lease|contract)) (?:automatically renews|renews automatically|will automatically renew) for (another year|another month|\d+ (?:months|years)) unless you (?:give|provide) written notice at least (\d+) days (?:prior to|before) (?:the )?renewal(?: date)?\.?$/i);
 if(renew)return 'To stop the renewal, give written notice at least '+renew[3]+' days before renewal. Otherwise, it continues for '+renew[2]+'.';
 const repayment=line.match(/^(?:the )?employee (?:shall|must) repay (?:the )?([$£€][\d,.]*\d) signing bonus if they resign within (\d+) months?\.?$/i);
 if(repayment)return 'If the employee quits within '+repayment[2]+' months, they must pay back the '+repayment[1]+' signing bonus.';
 const late=line.match(/^A late fee of ([$£€][\d,.]*\d) (?:applies|shall be charged) (?:for|on) each overdue invoice\.?$/i);
 if(late)return 'Each overdue invoice adds a '+late[1]+' fee.';
 const fee=line.match(/^(?:an? )?(early cancellation|early termination|late payment) fee of ([$£€][\d,.]*\d) applies\.?$/i);
 if(fee)return (fee[1].toLowerCase()==='late payment'?'Paying late':'Ending early')+' costs an extra '+fee[2]+'.';
 const bill=line.match(/^(?:the )?(?:total )?(?:amount|balance) due(?: is|:)? ([$£€][\d,.]*\d) (?:on|by) (.{1,50}?)\.?$/i);
 if(bill)return bill[1]+' is due '+(/\sby\s/i.test(line)?'by ':'on ')+bill[2]+'.';
 if(/\b(?:shall (?:be (?:permitted|allowed)|have the right|mean)|not required to)\b/i.test(line))return line;
 const result=translations.reduce((s,[pattern,replacement])=>s.replace(pattern,replacement),line);
 return result.charAt(0).toUpperCase()+result.slice(1);
}
export type Point={page:number;excerpt:string;plain:string;title:string;why:string;question:string;watch:boolean};
export function scan(doc:Pick<ContractDocument,'pages'>){
 const groups=new Map<string,Point[]>();
 const rules=[...attention,...general];
 for(const {page,text} of doc.pages){
  // Keep conditions, decimals and wrapped PDF lines together. Quotes stay byte-for-byte intact.
  for(const part of text.split(/\n\s*\n|(?<=[.!?])\s+(?![a-z]\.)|(?<=;)\s+(?!(?:unless|except|provided|subject to|if|however|but|otherwise|only if)\b)/i)){
   const excerpt=part.trim();
   if(!excerpt)continue;
   const line=excerpt.replace(/\s+/g,' ');
   const qualifier=line.replace(/\b(?:if|when) (?:you|the (?:customer|member|tenant)) (?:do |does )?not (?:cancel|pay|respond|give notice)\b/gi,'');
   const negative=/\b(?:not|never|waives?|doesn’t|doesn't|won't|will not|waived|except|unless otherwise|prohibited|free of charge)\b|\bno (?!refunds?\b|later than\b)/i.test(qualifier);
   const matches=rules.map(([pattern],i)=>pattern.test(line)&&(!negative||rules[i][1]==='Possible blank'||i>=attention.length)?i:-1).filter(i=>i>=0);
   for(const index of matches){
   if(index>=attention.length&&index!==matches[0])break;
   const [,title,why,question]=rules[index];
   const entries=groups.get(title)??[];
   if(entries.length>=4||entries.some(e=>e.excerpt===excerpt))continue;
   const start=Math.max(0,line.search(rules[index][0])-120);
   const short=line.length>620;
   const plain=short?'… '+line.slice(start,start+380)+' … Read the original for full conditions.':simplify(excerpt);
   entries.push({title,why,question,watch:index<attention.length,page,excerpt,plain});
   groups.set(title,entries);
   }
  }
 }
 const ordered=rules.flatMap(([,title])=>groups.get(title)??[]);
 const points=ordered.filter(p=>groups.get(p.title)?.[0]===p);
 const more=ordered.filter(p=>groups.get(p.title)?.[0]!==p);
 return [...points,...more];
}

export const trial='Your membership costs $29 per month. It automatically renews for another year unless you give written notice at least 30 days prior to the renewal date. An early cancellation fee of $75 applies.';
export function digest(points:Point[]){
 const seen=new Set<string>();
 const lines:string[]=[];
 for(const point of points){
  if(seen.has(point.title)||lines.includes(point.plain)||point.plain.length>320||point.plain.startsWith("…"))continue;
  seen.add(point.title);
  lines.push(point.plain.replace(/;$/, '.'));
  if(lines.length===3)break;
 }
 return lines.join(' ')||(points.length?'The matched passages are long. Open each one below to check its conditions.':'No familiar wording stood out. Try a longer passage, check the extracted text or browse the original. Important terms may still be present.');
}

export function detailsIn(text:string){
 return [...new Set(text.match(/(?:[$£€]\s*[\d,]+(?:\.\d+)?(?:\s*(?:per |\/)(?:day|week|month|year))?|\b\d+(?:\.\d+)?%|\b\d+[- ](?:business |calendar |working )?(?:days?|weeks?|months?|years?)\b|\b\d{4}-\d{2}-\d{2}\b|\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?) \d{1,2}\b(?:,? \d{4})?)/gi)??[])].slice(0,5);
}
