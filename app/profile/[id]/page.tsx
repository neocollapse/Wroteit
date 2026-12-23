'use client';
import type { Tables } from '@/utils/supabase/database.types';
import AuthorSupport from '@/components/AuthorSupport';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function ProfilePage() {
  const params = useParams<{id:string}>();
  const [loading,setLoading]=useState(true);
  const [own,setOwn]=useState(false);
  const [pen,setPen]=useState('');
  const [bio,setBio]=useState('');
  const [message,setMessage]=useState('');
  const [saving,setSaving]=useState(false);
  const [profile, setProfile] = useState<Pick<Tables<'profiles'>, 'username' | 'bio' | 'author_enabled'> | null>(null);
  const [stories, setStories] = useState<Pick<Tables<'stories'>, 'id' | 'title' | 'genre'>[]>([]);

  useEffect(() => {
    let active=true;
    setLoading(true);
    const load = async () => {
      const supabase = createClient();
      const {data:{user}}=await supabase.auth.getUser();
      const { data: p } = await supabase.from('profiles').select('username,bio,author_enabled').eq('id', params.id).single();
      const { data: s } = await supabase.from('stories').select('id,title,genre').eq('author_id', params.id);
      if(active){setProfile(p); setStories(s || []);setOwn(user?.id===params.id);setPen(p?.username??'');setBio(p?.bio??'');setLoading(false);}
    };
    void load();
    return ()=>{active=false;};
  }, [params.id]);

  async function save(e:React.FormEvent){
    e.preventDefault();if(!own||saving||!pen.trim()||pen.includes('@'))return;
    setSaving(true);setMessage('');
    try{
      const db=createClient();const {data:{user}}=await db.auth.getUser();
      if(user?.id!==params.id)throw new Error('Not authorized.');
      const {data,error}=await db.from('profiles').update({username:pen.trim(),bio:bio.trim()}).eq('id',user.id).select('username,bio,author_enabled').single();
      if(error||!data)throw new Error(error?.message||'Save failed.');
      setProfile(data);setMessage('Profile saved.');
    }catch(e){setMessage(e instanceof Error?e.message:'Save failed.');}
    finally{setSaving(false);}
  }
  if (loading) return <div style={{background:'#0a0a0a',minHeight:'100vh',color:'#fff',padding:'2rem'}}>Loading...</div>;

  if(!profile) return <main className="p-8"><Link href="/browse">Back to browse</Link><p>Author profile unavailable.</p></main>;
  return (
    <main style={{background:'#0a0a0a',minHeight:'100vh',color:'#f0ece4',padding:'2rem',maxWidth:'800px',margin:'0 auto'}}>
      <Link href="/browse" style={{color:'#c0392b',textDecoration:'none',fontFamily:'Lora, Georgia, serif',fontSize:'0.85rem'}}>← Browse</Link>
      <div style={{marginTop:'2rem',marginBottom:'2rem'}}>
        <h1 style={{fontFamily:'Lora, Georgia, serif',fontSize:'2rem',fontWeight:600}}>{profile.username}</h1>
        {profile.bio && <p style={{fontFamily:'Lora,serif',color:'#c8c0b4',marginTop:'0.5rem'}}>{profile.bio}</p>}
      </div>
      {own&&<form onSubmit={save} className="grid gap-3 mb-8">
      <h2>Edit public profile</h2><label>Pen name<input required maxLength={80} value={pen} onChange={e=>setPen(e.target.value)} className="block w-full border rounded p-2"/></label>
      <p className="text-sm">Choose a public name, not your email address.</p>
      <label>Biography<textarea maxLength={2000} value={bio} onChange={e=>setBio(e.target.value)} className="block w-full border rounded p-2"/></label>
      <button disabled={saving||!pen.trim()||pen.includes('@')} className="bg-[#c0392b] rounded p-3">Save profile</button>
      {message&&<p role="status">{message}</p>}</form>}
      <h2 style={{fontFamily:'Lora, Georgia, serif',color:'#c0392b',marginBottom:'1rem'}}>Stories</h2>
      {stories.map(s => (
        <Link key={s.id} href={`/story/${s.id}`} style={{textDecoration:'none',color:'inherit'}}>
          <div style={{background:'#141414',border:'1px solid #222',borderRadius:'8px',padding:'1rem',marginBottom:'0.5rem'}}>
            <p style={{fontFamily:'Lora, Georgia, serif',fontWeight:600}}>{s.title}</p>
            <p style={{fontFamily:'Lora, Georgia, serif',fontSize:'0.75rem',color:'#c0392b'}}>{s.genre}</p>
          </div>
        </Link>
      ))}
      {profile.author_enabled&&!own&&<AuthorSupport authorId={params.id}/>}
    </main>
  );
}
