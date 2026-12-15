import type {Metadata} from 'next';
import {ReviewWorkspace} from '@/components/contracts/review-workspace';
export const metadata:Metadata={title:'Try a fictional contract review',description:'Explore a fictional freelance agreement with a source-linked local reading checklist.',robots:{index:false,follow:true}};
export default function Demo(){return <ReviewWorkspace demo/>;}
