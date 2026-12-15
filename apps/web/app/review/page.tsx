import type {Metadata} from 'next';
import {ReviewWorkspace} from '@/components/contracts/review-workspace';
export const metadata:Metadata={title:'Free contract and document scanner',description:'Scan a lease, bill or contract privately for costs, deadlines and terms worth questioning.',robots:{index:false,follow:true}};
export default function Review(){return <ReviewWorkspace/>;}
