import {landings} from '@/lib/contracts/landings';
export const generateStaticParams=()=>Object.keys(landings).map(topic=>({topic}));
export {default,metadata} from '@/app/chat/page';
