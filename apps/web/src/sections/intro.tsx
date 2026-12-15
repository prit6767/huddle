import {samples} from '@/lib/contracts/everyday';
import {LockKeyhole} from 'lucide-react';

export function HomeIntro({trySample}:{trySample:(text:string)=>void}){
 return <div className="home-intro">
  <h1>Make sense of anything<em>.</em></h1>
  <p>Paste a message, screenshot or document. See what changed, what’s due and how you could reply.</p>
  <div className="presets" aria-label="Try a fictional example"><span>Try an example</span>{samples.map(([label,text])=><button type="button" className="preset" key={label} onClick={()=>trySample(text)}>{label}</button>)}</div>
 </div>
}
export function TrustRow(){
 return <div className="home-trust"><a href="/privacy"><LockKeyhole/>Read on this device</a><span>Free · No signup</span><a href="#formats">File types</a></div>
}
