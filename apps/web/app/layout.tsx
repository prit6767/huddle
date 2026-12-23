import {earlyVisibility} from '@/lib/early-visibility';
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
  title: { default: 'Huddle — AI chat', template: '%s | Huddle' },
  description: 'Chat with Huddle to explore ideas, ask questions and get writing help.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><script dangerouslySetInnerHTML={{__html:earlyVisibility}}/><a className="skip" href="#main">Skip to content</a><EntryTracking/><SiteHeader/><main id="main">{children}</main><footer className="footer-root"><div><Link className="brand" href="/">huddle<span>.</span></Link></div><nav className="footer-links" aria-label="Footer"><div><strong>CHAT</strong><Link href="/">Ask Huddle</Link><Link href="/how-it-works">Chat help</Link></div><div><strong>HUDDLE</strong><Link href="/about">About</Link><Link href="/blog">Journal</Link></div><div><strong>POLICIES</strong><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></nav></footer></body></html>;
}
