import {ArrowRight, BadgeCheck, BriefcaseBusiness, House, LockKeyhole, Repeat2, ReceiptText, UserRoundCheck} from 'lucide-react';

export const examples=[
 {id:'lease',label:'Lease',icon:House,term:'Cleaning fee',detail:'$180'},
 {id:'employment',label:'Job offer',icon:BriefcaseBusiness,term:'Bonus repayment',detail:'$2,000'},
 {id:'subscription',label:'Subscription',icon:Repeat2,term:'Renewal notice',detail:'30 days'},
 {id:'fees',label:'Invoice',icon:ReceiptText,term:'Late fee',detail:'$25'}
] as const;

export function HomeIntro(){
 return <div className="home-intro">
  <a className="announcement" href="#examples"><span className="new">Demo</span>See a sample scan <ArrowRight size={14}/></a>
  <h1>Know what you’re <em>signing.</em></h1>
  <p>Find fees, deadlines and tricky terms in your contract. Get clear explanations and questions to ask before you sign.</p>
  <div className="presets" aria-label="Explore examples">{examples.map(({id,label,icon:Icon})=><a className="preset" key={id} href={'#example-'+id}><Icon size={16}/>{label}</a>)}</div>
 </div>
}
export function TrustRow(){
 return <div className="home-trust"><a href="/privacy"><LockKeyhole/>On-device scan</a><span><UserRoundCheck/>No account</span><a href="#formats"><BadgeCheck/>Supported files</a></div>
}
