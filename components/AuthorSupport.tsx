'use client';
import TestPayments from '@/components/TestPayments';
import {useEffect,useRef,useState} from 'react';

export default function AuthorSupport({storyId,authorId,reader=false,final=false}:{storyId?:string;authorId?:string;reader?:boolean;final?:boolean}){
 const end=useRef<HTMLElement>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  if(!final||!storyId||!end.current)return;
  const key='wroteit:final-support:'+storyId;
  const observer=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return;
   try{if(!localStorage.getItem(key)){localStorage.setItem(key,'1');setOpen(true);}}catch{/* No repeated prompt when storage is unavailable. */}
   observer.disconnect();
  },{threshold:0.5});
  observer.observe(end.current);
  return ()=>observer.disconnect();
 },[storyId,final]);
 useEffect(()=>{if(open&&!dialog.current?.open)dialog.current?.showModal();},[open]);
 return <section ref={end} className="my-8 rounded-lg border border-neutral-700 p-5">
 <h2 className="text-lg">Support the author</h2>
 <p className="my-2">Enjoyed their work? Tips are entirely optional. Authors receive 90% before processing fees and taxes.</p>
 <TestPayments key={storyId ?? authorId} placement={reader?'reader':'support'} storyId={storyId} authorId={authorId}/>
 <dialog ref={dialog} onClose={()=>setOpen(false)} className="m-auto w-[min(90vw,28rem)] rounded-xl bg-[#141414] text-[#f0ece4] p-6 backdrop:bg-black/70">
 <h2 className="text-xl">Thank you for reading!</h2><p className="my-4">You reached the final chapter. You can close this message to see author support options.</p>
 <button className="rounded border border-neutral-500 px-4 py-2" onClick={()=>dialog.current?.close()}>Close</button>
 </dialog></section>;
}
