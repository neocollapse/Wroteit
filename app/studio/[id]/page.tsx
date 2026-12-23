'use client';
import TestPayments from '@/components/TestPayments';
import Image from 'next/image';
import {useCallback,useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import {createClient} from '@/utils/supabase/client';
type Chapter={id:string;title:string;chapter_number:number;is_final:boolean};
export default function Studio(){
 const {id}=useParams<{id:string}>();
 return <StoryStudio key={id} id={id} />;
}

function StoryStudio({id}:{id:string}){
 const [story,setStory]=useState('');
 const [cover,setCover]=useState<string|null>(null);
 const [storyTitle,setStoryTitle]=useState('');
 const [description,setDescription]=useState('');
 const [genre,setGenre]=useState('');
 const [notice,setNotice]=useState('');
 const [chapters,setChapters]=useState<Chapter[]>([]);
 const [editing,setEditing]=useState<string|null>(null);
 const [title,setTitle]=useState('');
 const [content,setContent]=useState('');
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [ready,setReady]=useState(false);
 const load = useCallback(async () => {
  const db=createClient();
  const {data:{user}}=await db.auth.getUser();
  if(!user){setError('Sign in first.');return;}
  const {data:p}=await db.from('profiles').select('author_enabled').eq('id',user.id).single();
  const {data:s}=await db.from('stories').select('title,description,genre,cover_url').eq('id',id).eq('author_id',user.id).single();
  if(!p?.author_enabled||!s){setError('Only the owner can manage this story.');return;}
  const {data,error}=await db.from('chapters').select('id,title,chapter_number,is_final').eq('story_id',id).order('chapter_number');
  if(error){setError(error.message);return;}
  setStory(s.title);setCover(s.cover_url??null);setStoryTitle(s.title);setDescription(s.description??'');setGenre(s.genre??'');setChapters(data||[]);setReady(true);
 }, [id]);
 useEffect(()=>{void load();},[load]);
 async function replaceCover(file:File){
  if(!ready||busy)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2097152){setError('Choose JPG, PNG or WebP up to 2 MB.');return;}
  setBusy(true);setError('');setNotice('');
  try{
   const db=createClient();const {data:{user}}=await db.auth.getUser();
   if(!user)throw new Error('Sign in first.');
   const ext=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp';
   const path=id+'/'+crypto.randomUUID()+'.'+ext;
   const bucket=db.storage.from('story-covers');
   const {error:uploadError}=await bucket.upload(path,file,{upsert:false});
   if(uploadError)throw new Error(uploadError.message);
   const url=bucket.getPublicUrl(path).data.publicUrl;
   const {data,error}=await db.from('stories').update({cover_url:url}).eq('id',id).eq('author_id',user.id).select('cover_url').single();
   if(error||!data){await bucket.remove([path]);throw new Error(error?.message||'Cover update failed.');}
   setCover(data.cover_url);setNotice('Cover updated.');
  }catch(e){setError(e instanceof Error?e.message:'Cover update failed.');}
  finally{setBusy(false);}
 }
 async function saveStory(e:React.FormEvent){
  e.preventDefault();if(!ready||busy||!storyTitle.trim())return;
  setBusy(true);setError('');setNotice('');
  try{
   const db=createClient();
   const {data:{user}}=await db.auth.getUser();
   if(!user)throw new Error('Sign in first.');
   const {data,error}=await db.from('stories').update({title:storyTitle.trim(),description:description.trim(),genre:genre.trim()}).eq('id',id).eq('author_id',user.id).select('title').single();
   if(error||!data)throw new Error(error?.message||'Unable to save story.');
   setStory(data.title);setNotice('Story details saved.');
  }catch(e){setError(e instanceof Error?e.message:'Unable to save story.');}
  finally{setBusy(false);}
 }
 async function markFinal(ch:Chapter){
  if(!ready||busy||!window.confirm(ch.is_final?'Remove final chapter designation?':'Confirm this is the final chapter of your story?'))return;
  setBusy(true);setError('');
  try{const {error}=await createClient().from('chapters').update({is_final:!ch.is_final}).eq('id',ch.id).eq('story_id',id).select('id').single();if(error)throw new Error(error.message);await load();}
  catch(e){setError(e instanceof Error?e.message:'Unable to update final chapter.');}finally{setBusy(false);}
 }
 async function edit(ch:Chapter){
  setBusy(true);setError('');
  try{
   const db=createClient();
   const {data,error}=await db.rpc('get_chapter_content',{p_chapter_id:ch.id});
   if(error||!data?.length)throw new Error(error?.message||'Chapter unavailable.');
   setEditing(ch.id);setTitle(ch.title);setContent(data[0].content??'');
  }catch(e){setError(e instanceof Error?e.message:'Unable to edit chapter.');}
  finally{setBusy(false);}
 }
 async function remove(ch:Chapter){
  if(busy||!window.confirm('Permanently delete this chapter?'))return;
  setBusy(true);setError('');
  try{
   const {data,error}=await createClient().from('chapters').delete().eq('id',ch.id).eq('story_id',id).select('id').single();
   if(error||!data)throw new Error(error?.message||'Delete failed.');
   if(editing===ch.id){setEditing(null);setTitle('');setContent('');}
   await load();
  }catch(e){setError(e instanceof Error?e.message:'Delete failed.');}
  finally{setBusy(false);}
 }
 async function publish(e:React.FormEvent){
  e.preventDefault();if(!ready||busy||!title.trim()||!content.trim())return;
  setBusy(true);setError('');
  try{
   const db=createClient();
   const {error}=editing ? await db.from('chapters').update({title:title.trim(),content:content.trim()}).eq('id',editing).eq('story_id',id).select('id').single() : await db.from('chapters').insert({story_id:id,title:title.trim(),content:content.trim(),chapter_number:Math.max(0,...chapters.map(c=>c.chapter_number))+1,is_locked:false});
   if(error)throw error;
   setEditing(null);setTitle('');setContent('');await load();
  }catch(e){setError(e instanceof Error?e.message:String((e as {message?:string})?.message||'Publishing failed.'));}
  finally{setBusy(false);}
 }
 return <main className="max-w-3xl mx-auto p-6 min-h-screen bg-[#0a0a0a] text-[#f0ece4]">
 <Link href="/dashboard">← Author Studio</Link><h1 className="text-3xl my-6">{story||'Chapter studio'}</h1>
 {error&&<p role="alert" className="text-red-400">{error}</p>}
 {notice&&<p role="status">{notice}</p>}
 {ready&&<><form onSubmit={saveStory} className="grid gap-3 mb-8"><h2 className="text-xl">Story details</h2>{cover&&<Image src={cover} alt="Current story cover" width={128} height={192} className="w-32 h-auto rounded"/>}<label>Replace cover<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void replaceCover(file);}} className="block w-full"/></label>
 <label>Story title<input required value={storyTitle} onChange={e=>setStoryTitle(e.target.value)} className="block w-full border border-gray-600 rounded p-3"/></label>
 <label>Description<textarea rows={5} value={description} onChange={e=>setDescription(e.target.value)} className="block w-full border border-gray-600 rounded p-3"/></label>
 <label>Genre<input value={genre} onChange={e=>setGenre(e.target.value)} className="block w-full border border-gray-600 rounded p-3"/></label>
 <button disabled={busy} className="bg-[#c0392b] rounded p-3">Save story details</button></form><TestPayments placement="studio" storyId={id}/><h2>Published chapters</h2>{chapters.map(c=><div key={c.id} className="flex flex-wrap gap-4 py-3 border-b border-neutral-700"><span className="flex-1">{c.chapter_number}. {c.title}</span><button disabled={busy||(!c.is_final&&chapters.some(x=>x.is_final))} onClick={()=>markFinal(c)}>{c.is_final?"Remove final designation":"Mark as final"}</button><button disabled={busy} onClick={()=>edit(c)}>Edit</button><button disabled={busy} onClick={()=>remove(c)} className="text-red-400">Delete</button></div>)}
 <form onSubmit={publish} className="grid gap-4 mt-8"><h2 className="text-xl">{editing?'Edit chapter':'Publish a free chapter'}</h2>
 <label>Chapter title<input required value={title} onChange={e=>setTitle(e.target.value)} className="block w-full border border-gray-600 rounded p-3"/></label>
 <label>Chapter text<textarea required rows={18} value={content} onChange={e=>setContent(e.target.value)} className="block w-full border border-gray-600 rounded p-3"/></label>
 <button disabled={busy} className="bg-[#c0392b] rounded p-3">{busy?'Saving…':editing?'Save changes':'Publish chapter'}</button>{editing&&<button type="button" disabled={busy} onClick={()=>{setEditing(null);setTitle('');setContent('');}}>Cancel editing</button>}</form></>}
 </main>;
}
