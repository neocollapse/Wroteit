'use client';
import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import {createClient} from '@/utils/supabase/client';
type Chapter={id:string;title:string;chapter_number:number};
export default function Studio(){
 const {id}=useParams<{id:string}>();
 const [story,setStory]=useState('');
 const [chapters,setChapters]=useState<Chapter[]>([]);
 const [title,setTitle]=useState('');
 const [content,setContent]=useState('');
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [ready,setReady]=useState(false);
 async function load(){
  const db=createClient();
  const {data:{user}}=await db.auth.getUser();
  if(!user){setError('Sign in first.');return;}
  const {data:p}=await db.from('profiles').select('author_enabled').eq('id',user.id).single();
  const {data:s}=await db.from('stories').select('title').eq('id',id).eq('author_id',user.id).single();
  if(!p?.author_enabled||!s){setError('Only the owner can manage this story.');return;}
  const {data,error}=await db.from('chapters').select('id,title,chapter_number').eq('story_id',id).order('chapter_number');
  if(error){setError(error.message);return;}
  setStory(s.title);setChapters(data||[]);setReady(true);
 }
 useEffect(()=>{setReady(false);void load();},[id]);
 async function publish(e:React.FormEvent){
  e.preventDefault();if(!ready||busy||!title.trim()||!content.trim())return;
  setBusy(true);setError('');
  try{
   const db=createClient();
   const {error}=await db.from('chapters').insert({story_id:id,title:title.trim(),content:content.trim(),chapter_number:Math.max(0,...chapters.map(c=>c.chapter_number))+1,is_locked:false});
   if(error)throw error;
   setTitle('');setContent('');await load();
  }catch(e){setError(e instanceof Error?e.message:String((e as {message?:string})?.message||'Publishing failed.'));}
  finally{setBusy(false);}
 }
 return <main className="max-w-3xl mx-auto p-6 min-h-screen bg-[#0a0a0a] text-[#f0ece4]">
 <Link href="/dashboard">← Author Studio</Link><h1 className="text-3xl my-6">{story||'Chapter studio'}</h1>
 {error&&<p role="alert" className="text-red-400">{error}</p>}
 {ready&&<><h2>Published chapters</h2>{chapters.map(c=><p key={c.id}>{c.chapter_number}. {c.title}</p>)}
 <form onSubmit={publish} className="grid gap-4 mt-8"><h2 className="text-xl">Publish a free chapter</h2>
 <label>Chapter title<input required value={title} onChange={e=>setTitle(e.target.value)} className="block w-full border border-gray-600 rounded p-3"/></label>
 <label>Chapter text<textarea required rows={18} value={content} onChange={e=>setContent(e.target.value)} className="block w-full border border-gray-600 rounded p-3"/></label>
 <button disabled={busy} className="bg-[#c0392b] rounded p-3">{busy?'Publishing…':'Publish chapter'}</button></form></>}
 </main>;
}
