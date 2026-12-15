import type {Metadata} from 'next';
import {CompareStart} from '@/components/compare-start';
export const metadata:Metadata={title:'Prepare your contractor quotes',description:'Group two to five contractor quotes and prepare the details for a side-by-side comparison.',robots:{index:false,follow:true}};
export default function Page(){return <div className="page"><div className="page-heading"><span className="eyebrow">LET’S GET THE FULL PICTURE</span><h1>Your quotes.<br/><em>All in one place.</em></h1><p>Read PDFs, scans and quote photos on your device, check the details beside their source text, and compare 2–5 contractors. No signup or paid AI needed.</p></div><CompareStart/></div>}
