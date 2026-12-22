import {ImageResponse} from 'next/og';
export const dynamic='force-static';
export const alt='Huddle — AI chat';
export const size={width:1200,height:630};
export const contentType='image/png';
export default function Image(){return new ImageResponse(<div style={{display:'flex',flexDirection:'column',justifyContent:'space-between',width:'100%',height:'100%',padding:70,background:'#f6f3ed',color:'#211c19'}}><div style={{display:'flex',fontSize:64,fontWeight:700}}>huddle<span style={{color:'#ff4a2a'}}>.</span></div><div style={{display:'flex',fontSize:70,fontWeight:700,maxWidth:1000,lineHeight:1.1}}>Ask Huddle.</div><div style={{display:'flex',fontSize:25,color:'#5d655f'}}>Ask questions, explore ideas and write together.</div><div style={{display:'flex',fontSize:23,color:'#b6422b'}}>huddle-hq.com</div></div>,size);}
