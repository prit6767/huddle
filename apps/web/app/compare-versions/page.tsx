import {VersionComparison} from '@/components/contracts/version-comparison';
import {pageMetadata} from '@/lib/seo';
export const metadata={...pageMetadata('Compare two contract versions','See paragraph wording added or removed between two agreements. Free local comparison, with no document upload.','/compare-versions'),robots:{index:false,follow:true}};
export default function Versions(){return <div className="cr-public"><span className="cr-kicker">BEFORE / AFTER</span><h1>Find the changes.<br/><em>Keep the context.</em></h1><p>Compare the wording of an earlier and revised agreement privately on your device.</p><VersionComparison/></div>;}
