'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link';

export default function ProfilePage({ params }: { params: { id: string } }) {
  const [profile, setProfile] = useState<any>(null);
  const [stories, setStories] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: p } = await supabase.from('profiles').select('*').eq('id', params.id).single();
      const { data: s } = await supabase.from('stories').select('*').eq('author_id', params.id);
      setProfile(p); setStories(s || []);
    };
    load();
  }, [params.id]);

  if (!profile) return <div style={{background:'#0a0a0a',minHeight:'100vh',color:'#fff',padding:'2rem'}}>Loading...</div>;

  return (
    <main style={{background:'#0a0a0a',minHeight:'100vh',color:'#f0ece4',padding:'2rem',maxWidth:'800px',margin:'0 auto'}}>
      <Link href="/browse" style={{color:'#c0392b',textDecoration:'none',fontFamily:'Syne,sans-serif',fontSize:'0.85rem'}}>← Browse</Link>
      <div style={{marginTop:'2rem',marginBottom:'2rem'}}>
        <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'2rem',fontWeight:700}}>{profile.username}</h1>
        {profile.bio && <p style={{fontFamily:'Lora,serif',color:'#c8c0b4',marginTop:'0.5rem'}}>{profile.bio}</p>}
      </div>
      <h2 style={{fontFamily:'Syne,sans-serif',color:'#c0392b',marginBottom:'1rem'}}>Stories</h2>
      {stories.map(s => (
        <Link key={s.id} href={`/story/${s.id}`} style={{textDecoration:'none',color:'inherit'}}>
          <div style={{background:'#141414',border:'1px solid #222',borderRadius:'8px',padding:'1rem',marginBottom:'0.5rem'}}>
            <p style={{fontFamily:'Syne,sans-serif',fontWeight:600}}>{s.title}</p>
            <p style={{fontFamily:'Syne,sans-serif',fontSize:'0.75rem',color:'#c0392b'}}>{s.genre}</p>
          </div>
        </Link>
      ))}
    </main>
  );
}
