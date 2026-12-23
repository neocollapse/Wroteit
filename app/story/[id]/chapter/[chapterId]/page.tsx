'use client';
import AuthorSupport from '@/components/AuthorSupport';
import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import {createClient} from '@/utils/supabase/client';
type Chapter={id:string;title:string;chapter_number:number;is_locked:boolean|null;is_final:boolean};
export default function Reader(){
 const {id,chapterId}=useParams<{id:string;chapterId:string}>();
 return <ChapterReader key={id + '/' + chapterId} id={id} chapterId={chapterId} />;
}

function ChapterReader({id,chapterId}:{id:string;chapterId:string}){
 const [result,setResult]=useState<{chapters:Chapter[];content:string|null;error:string}|null>(null);
 useEffect(()=>{
  let active=true;
  async function load(){
   const db=createClient();
   const {data,error}=await db.from('chapters').select('id,title,chapter_number,is_locked,is_final').eq('story_id',id).order('chapter_number');
   if(!active)return;
   if(error||!data?.some(c=>c.id===chapterId)){setResult({chapters:[],content:null,error:error?.message||'Chapter not found.'});return;}
   const response=await db.rpc('get_chapter_content',{p_chapter_id:chapterId});
   if(active)setResult({chapters:data,content:response.data?.[0]?.content??null,error:response.error?.message||''});
  }
  void load();return()=>{active=false;};
 },[id,chapterId]);
 const index=result?.chapters.findIndex(c=>c.id===chapterId)??-1;
 const current=result?.chapters[index];
 const previous=result?.chapters[index-1],next=result?.chapters[index+1];
 return <main className="min-h-screen bg-[#0a0a0a] text-[#f0ece4] max-w-3xl mx-auto px-6 py-10">
 <Link href={`/story/${id}`}>← Story and chapters</Link>
 {!result?<p>Loading chapter…</p>:result.error?<p role="alert">{result.error}</p>:<>
 <h1 className="text-3xl my-8">{current?.title}</h1>
 {result.content===null?<p>This chapter is unavailable or requires access.</p>:<article className="whitespace-pre-wrap leading-loose text-lg" style={{fontFamily:'Lora,serif'}}>{result.content}</article>}
 <nav className="flex justify-between gap-4 border-t border-neutral-700 mt-12 py-6">
 {previous?<Link href={`/story/${id}/chapter/${previous.id}`}>← Previous chapter</Link>:<span/>}
 {next&&<Link href={`/story/${id}/chapter/${next.id}`}>Next chapter →</Link>}
 </nav><AuthorSupport reader storyId={id} final={current?.is_final===true&&result.content!==null&&!next}/></>}
 </main>;
}
