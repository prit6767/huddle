import type {Metadata} from 'next';
import {SampleDemo} from '@/components/sample-demo';
export const metadata:Metadata={title:'Try Huddle with sample quotes',description:'Explore an editable fictional contractor quote comparison before using your own estimates.',robots:{index:false,follow:true}};
export default function Demo(){return <div className="page"><div className="page-heading"><span className="eyebrow">NO FILES NEEDED</span><h1>A smaller price.<br/><em>A different scope.</em></h1><p>See how Huddle keeps missing details visible. Two sample quotes are ready to explore.</p></div><SampleDemo/></div>;}
