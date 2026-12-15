import {pageMetadata} from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Comparison } from '@/components/comparison';
export const metadata=pageMetadata('Example roofing and HVAC quote comparisons','Explore fictional roofing and HVAC quotes, their scope differences, source excerpts, and questions to ask each contractor.','/examples');
export default function Examples(){return <div className="page"><div className="page-heading"><span className="eyebrow">TAKE A LOOK INSIDE</span><h1>Three quotes.<br/><em>One clearer picture.</em></h1><p>Explore roofing or HVAC quotes with fictional companies and prices. Select any scope item to read the source behind it.</p><span className="pill">Illustrative example · not a market-price guide</span></div><Comparison/><div className="closing"><h2>Bring your own project into focus.</h2><Link className="button" href="/compare">Prepare your quotes ↗</Link></div></div>}
