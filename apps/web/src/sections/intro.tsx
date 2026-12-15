import {BriefcaseBusiness, House, LockKeyhole, Repeat2, ReceiptText} from 'lucide-react';

export const examples=[
 {id:'lease',label:'Lease',icon:House,term:'Cleaning fee',detail:'$180'},
 {id:'employment',label:'Job offer',icon:BriefcaseBusiness,term:'Bonus repayment',detail:'$2,000'},
 {id:'subscription',label:'Subscription',icon:Repeat2,term:'Renewal notice',detail:'30 days'},
 {id:'fees',label:'Invoice',icon:ReceiptText,term:'Late fee',detail:'$25'}
] as const;

export function HomeIntro(){
 return <div className="home-intro">

  <h1>Know what you’re signing<em>.</em></h1>
  <p>Paste a clause or add a document to find fees, deadlines and terms worth a second look.</p>
  <div className="presets" aria-label="Explore examples"><span>Examples</span>{examples.map(({id,label})=><a className="preset" key={id} href={'#example-'+id}>{label}</a>)}</div>
 </div>
}
export function TrustRow(){
 return <div className="home-trust"><a href="/privacy"><LockKeyhole/>On-device scan</a><span>No account</span><a href="#formats">Supported files</a></div>
}
