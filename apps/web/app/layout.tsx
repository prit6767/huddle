import {EntryTracking} from '@/components/contracts/entry-tools';

import {siteUrl} from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import '@fontsource/inter/900.css';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import './refinement.css';
import './tools.css';
import './huddle-theme.css';
import './design-system.css';
import './contracts.css';
import './ux-polish.css';
import './entry.css';
import './reading.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},
  alternates:{types:{'application/rss+xml':siteUrl+'/feed.xml'}},
  title: { default: 'Huddle — Understand what you’re signing', template: '%s | Huddle' },
  description: 'Read contracts privately, explore relevant wording, and prepare better questions. Free local tools, with no account required.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><a className="skip" href="#main">Skip to content</a><EntryTracking/><SiteHeader/><main id="main">{children}</main><footer className="footer-root"><div><Link className="brand" href="/">huddle<span>.</span></Link><p>A little clarity before you commit.</p></div><nav className="footer-links" aria-label="Footer"><div><strong>PRODUCT</strong><Link href="/contract-reader">Contract reader</Link><Link href="/contract-examples">Example review</Link><Link href="/compare-contracts">Compare contract versions</Link><Link href="/how-it-works">How it works</Link></div><div><strong>RESOURCES</strong><Link href="/blog">Contract journal</Link><Link href="/contracts">Contract guides</Link><Link href="/guides">Homeowner guides</Link><Link href="/tools">Free tools</Link><Link href="/methodology">Our approach</Link><Link href="/editorial-policy">Editorial policy</Link></div><div><strong>HUDDLE</strong><Link href="/about">About us</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/compare">Contractor quote tool</Link></div></nav><p className="fine">Huddle · Free to explore. No account required.</p></footer></body></html>;
}
