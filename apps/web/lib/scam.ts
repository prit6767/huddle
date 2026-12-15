export const examples = [
  {name:'Delivery', text:'Your package is on hold. Pay a $1.99 redelivery fee today at https://parcel.example/track'},
  {name:'Bank alert', text:'Suspicious activity detected. Move your money to a safe account immediately.'},
  {name:'Giveaway', text:'Congratulations! You won a gift card. Pay a processing fee to claim your prize.'},
  {name:'Everyday text', text:'I picked up the groceries. Can you bring the bags inside when you get home?'},
];

const rules = {
  code: [/\b(?:send|tell|forward|share|provide|reply with|give|read|confirm|enter)\b[^,;]{0,45}?\b(?:(?:verification|one[ -]?time|security|login|authentication|6[ -]?digit|sms) (?:pass)?code|otp|password|pin|seed phrase|recovery phrase)\b/i,'Request for private information','Someone could use these details to access your account.'],
  transfer: [/\b(?:send|transfer|move|wire)\b.{0,55}\b(?:safe|secure|holding|protected|temporary) account\b/i,'Request to move money','A supposed protective transfer could put your money under someone else’s control.'],
  gift: [/\b(?:pay (?:by|in|using|with)|send (?:me |us )?|buy |purchase |get )(?:.{0,25})gift cards?\b|\bgift card (?:codes?|numbers?|pins?)\b/i,'Gift card request','Someone with the card number and PIN can spend the balance.'],
  prize: [/\b(?:you(?:'ve| have)? (?:won|been selected)|claim (?:your |a )?(?:prize|reward|winnings)|lottery winner|guaranteed returns?)\b/i,'Unexpected reward','Promises of winnings can be used to get money or personal details.'],
  payment: [/\b(?:pay (?!day\b)(?:(?:an? |the )?(?:\$\d+(?:\.\d{1,2})?(?: [a-z-]+ fee)?|[a-z-]+ fee))?|send (?:money|funds|\$)|wire (?:money|funds)|transfer (?:money|funds)|processing fee|redelivery fee|upfront fee|deposit required|make a payment|bitcoin|crypto(?:currency)?)\b/i,'Payment request or fee','Check the amount and recipient independently before paying.'],
  parcel: [/\b(?:package|delivery|shipment|parcel|usps|fedex|ups)\b.{0,65}\b(?:held|hold|failed|undeliverable|incomplete|address|delayed|pending|could not|cannot|couldn.t|unpaid|redelivery)\b|\b(?:failed delivery|redelivery fee)\b/i,'Delivery problem','A small delivery charge or address correction can lead to a fake payment form.'],
  account: [/\b(?:account|card|access|banking)\b.{0,48}\b(?:locked|blocked|suspended|disabled|restricted|closed|frozen|compromised|deactivated)\b|\b(?:verify (?:your )?(?:account|identity)|suspicious activity|unusual (?:activity|sign.in)|unauthorized (?:payment|transaction))\b/i,'Account warning','A warning about losing access can pressure you into using a fake sign-in page.'],
  hurry: [/\b(?:urgent(?:ly)?|immediately|act now|final (?:warning|notice)|within \d+ (?:hours?|minutes?)|last chance|right now)\b/i,'Pressure to act quickly','A short deadline can leave little time to verify a request.'],
  secret: [/\b(?:keep (?:this|it) (?:a secret|confidential|between us)|don.t tell anyone|do not tell anyone)\b/i,'Request for secrecy','This can discourage you from checking with someone you trust.'],
  hidden: [/(?:\b(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|shorturl\.at)\/|https?:\/\/(?:[^\s/]{1,100}@|(?:\d{1,3}\.){3}\d|[^/\s]{0,80}xn--))/i,'Hard-to-identify link','The destination may be difficult to recognize. A shortened link alone doesn’t prove fraud.'],
} as const;

// Show only short excerpts. Never turn incoming URLs into clickable links.
function excerpt(value:string){
  return value.replace(/(?:https?:\/\/|www\.)\S+/gi,'[link]')
    .replace(/\S+@\S+\.\S+/g,'[email]').replace(/\d{4,}/g,'••••');
}
export function checkScam(input:string){
  const text=input.normalize('NFKC').replace(/[\u200b-\u200f\ufeff]/g,'').replace(/\s+/g,' ').trim();
  const link=/(?:https?:\/\/|www\.|\b[\w-]+\.(?:com|net|org|info|xyz|top|example|co|io|us|ly|app)\b)/i.test(text);
  const hits=new Map<keyof typeof rules,{before:string,quote:string,after:string,title:string,why:string}>();
  for(const part of text.split(/(?<=[.!?;])\s+/)){
    for(const key of Object.keys(rules) as (keyof typeof rules)[]){
      if(hits.has(key)) continue;
      const [pattern,title,why]=rules[key];
      if(!pattern.test(part))continue;
      for(const match of part.matchAll(new RegExp(pattern.source,'gi'))){
        const start=match.index;
        if(/\b(?:never|don.t|do not|won.t|will not|shouldn.t|avoid|not to)\b[^,;.!?]{0,25}$/i.test(part.slice(Math.max(0,start-45),start)))continue;
        const phrase=match[0].trimEnd(),end=start+phrase.length;
        const before=part.slice(Math.max(0,start-50),start),after=part.slice(end,end+55);
        // Avoid revealing URL parameters or extra private context on link findings.
        hits.set(key,{title,why,
          before:key==='hidden'?'':(start>50?'…':'')+excerpt(before),
          quote:key==='hidden'?'Unverified link':excerpt(phrase),
          after:key==='hidden'?'':excerpt(after)+(part.length>end+55?'…':'')
        });
        break;
      }
    }
  }
  const has=(key:keyof typeof rules)=>hits.has(key);
  const likely=has('transfer') || (has('code') && (link || !/^enter\b/i.test(hits.get('code')!.quote))) ||
    (has('gift') && (has('hurry') || has('secret') || /\b(?:pay (?:with|using|by|in)|send|share|provide|give)\b.{0,45}gift card/i.test(text))) ||
    (has('payment') && (has('prize')||has('secret')||has('parcel')||has('account'))) ||
    (link && (has('account')||has('parcel')||has('prize')) && (has('hurry')||has('hidden')||/\b(?:verify|confirm|update|log in|sign in|claim)\b/i.test(text)));
  const sparse=text.replace(/(?:https?:\/\/|www\.)\S+/gi,'').split(/\s+/).length<5 || !/[a-z]{2}/i.test(text);
  const verdict=likely?'Likely scam':hits.size?'Suspicious':sparse||link?'Not enough information':'No clear scam signs';
  const nextStep=has('transfer')?'Call your bank using the number on your card. Ask about the alert before moving any money.'
    :has('code')?'Keep your code private. Open the official app yourself and check recent sign-ins.'
    :has('parcel')?'Open your order history in the store’s app. Compare the carrier and tracking number there.'
    :has('prize')?'Leave the fee unpaid. Look up the organizer independently and check the official prize rules.'
    :has('gift')?'Keep the card number and PIN private. Contact the person who asked using a number you already have.'
    :has('account')?'Open the official app yourself and check for alerts in your account.'
    :has('payment')?'Compare the amount and recipient with your own records. Confirm the request using a known contact.'
    :link?'Find the organization’s website independently or open its official app to check the request.'
    :'Use a contact you already know to confirm who sent the message and what they need.';
  return {verdict,nextStep,findings:[...hits.values()],link} as const;
}
