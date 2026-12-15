import type {Metadata} from 'next';
import {ReviewWorkspace} from '@/components/contracts/review-workspace';
export const metadata:Metadata={title:'Free message and document reader',description:'Read messages, screenshots and paperwork privately. Review the main points and prepare a reply.',robots:{index:false,follow:true}};
export default function Review(){return <ReviewWorkspace/>;}
