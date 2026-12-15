import {ImageResponse} from 'next/og';
export const dynamic='force-static';
export const alt='Huddle — understand what you’re signing';
export const size={width:1200,height:630};
export const contentType='image/png';
export default function Image(){return new ImageResponse(<div style={{display:'flex',flexDirection:'column',justifyContent:'space-between',width:'100%',height:'100%',padding:70,background:'#f6f3ed',color:'#213c31'}}><div style={{display:'flex',fontSize:64,fontWeight:700}}>huddle<span style={{color:'#ff4a2a'}}>.</span></div><div style={{display:'flex',fontSize:70,fontWeight:700,maxWidth:1000,lineHeight:1.1}}>Understand what you’re signing.</div><div style={{display:'flex',fontSize:25,color:'#5d655f'}}>Read the wording · Keep the context · Ask better questions</div><div style={{display:'flex',fontSize:23,color:'#b6422b'}}>Free · No signup · huddle-hq.com</div></div>,size);}
