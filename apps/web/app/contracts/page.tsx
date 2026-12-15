import Link from 'next/link';
import {GuideLibrary} from '@/components/contracts/guide-library';
import {pageMetadata} from '@/lib/seo';
export const metadata=pageMetadata('Contract reading guides','Explore reading checklists and fictional examples for employment, freelance, leases, NDAs, and other agreements.','/contracts');
export default function Contracts(){return <div className="guide-hub">
 <h1>Contract <em>guides.</em></h1>
 <p>Pick an agreement to see what to check and which questions to ask.</p>
 <GuideLibrary/>
 <div className="guide-more"><Link href="/contract-examples">See a worked example ↗</Link><Link href="/scan/fees">Check a bill for extra fees ↗</Link><Link href="/blog">Read the journal ↗</Link></div>
</div>}
