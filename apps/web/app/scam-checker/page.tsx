import {ScamChecker} from '@/components/scam-checker';

import '../home.css';
import '../scam.css';

import {pageMetadata} from '@/lib/seo';

export const metadata=pageMetadata('Free scam checker for texts, emails and screenshots','Is this a scam? Check a suspicious message, email or screenshot for warning signs and see what to do next. Free and private, with no account required.','/scam-checker');
export default function Home(){return <ScamChecker/>;}
