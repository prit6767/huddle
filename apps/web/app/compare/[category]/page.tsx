import {categoryPages} from '@/lib/project-types';
export const generateStaticParams=()=>Object.keys(categoryPages).map(category=>({category}));
export {default,metadata} from '@/app/chat/page';
