import {pageMetadata} from '@/lib/seo';
import QuoteWorksheet from '@/components/quote-worksheet';
import Link from 'next/link';
export const metadata=pageMetadata('Free contractor quote comparison worksheet','Compare two to five contractor quotes manually. Record prices, scope and source wording, then generate questions and download your worksheet. No signup.','/tools/quote-worksheet');
export default function Page(){return <div className="page"><Link className="text-link" href="/tools">← Homeowner tools</Link><div className="page-heading"><span className="eyebrow">FREE · PRIVATE · NO ACCOUNT</span><h1>Put the details<br/><em>side by side.</em></h1><p>A working manual worksheet for the estimates in front of you. Check what is written, keep gaps visible, and prepare your next conversation.</p></div><QuoteWorksheet/></div>}
