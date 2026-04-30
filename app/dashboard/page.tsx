'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const [stories, setStories] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/auth'); return; }
      setUser(user);
      const { data } = await supabase.from('stories').select('*').eq('author_id', user.id).order('created_at', {ascending:false});
      setStories(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
  };

  if (loading) return <div style={{background:'#0a0a0a',minHeight:'100vh',color:'#fff',padding:'2rem'}}>Loading...</div>;

  return (
    <main style={{background:'#0a0a0a',minHeight:'100vh',color:'#f0ece4',padding:'2rem'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'2rem',maxWidth:'900px',margin:'0 auto 2rem'}}>
        <Link href="/" style={{fontFamily:'Syne,sans-serif',fontSize:'1.3rem',fontWeight:700,color:'#c0392b',textDecoration:'none'}}>Wroteit</Link>
        <div style={{display:'flex',gap:'1rem',alignItems:'center'}}>
          <span style={{fontFamily:'Syne,sans-serif',fontSize:'0.85rem',color:'#888'}}>{user?.email}</span>
          <Link href="/write" style={{background:'#c0392b',color:'#fff',padding:'0.5rem 1.2rem',borderRadius:'6px',textDecoration:'none',fontFamily:'Syne,sans-serif',fontSize:'0.85rem'}}>+ New Story</Link>
          <button onClick={handleSignOut} style={{background:'transparent',border:'1px solid #333',color:'#888',padding:'0.5rem 1rem',borderRadius:'6px',cursor:'pointer',fontFamily:'Syne,sans-serif',fontSize:'0.85rem'}}>Sign Out</button>
        </div>
      </div>
      <div style={{maxWidth:'900px',margin:'0 auto'}}>
        <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'1.8rem',fontWeight:700,marginBottom:'0.5rem'}}>Your Dashboard</h1>
        <p style={{color:'#666',fontFamily:'Lora,serif',marginBottom:'2rem'}}>{stories.length} {stories.length === 1 ? 'story' : 'stories'} published</p>
        {stories.length === 0 ? (
          <div style={{background:'#141414',border:'1px solid #222',borderRadius:'10px',padding:'3rem',textAlign:'center'}}>
            <p style={{fontFamily:'Lora,serif',color:'#666',marginBottom:'1rem'}}>No stories yet.</p>
            <Link href="/write" style={{background:'#c0392b',color:'#fff',padding:'0.7rem 1.5rem',borderRadius:'6px',textDecoration:'none',fontFamily:'Syne,sans-serif'}}>Write your first story</Link>
          </div>
        ) : stories.map(s => (
          <div key={s.id} style={{background:'#141414',border:'1px solid #222',borderRadius:'10px',padding:'1.2rem',marginBottom:'0.8rem',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div>
              <p style={{fontFamily:'Syne,sans-serif',fontWeight:600,marginBottom:'0.2rem'}}>{s.title}</p>
              <p style={{fontFamily:'Syne,sans-serif',fontSize:'0.75rem',color:'#c0392b'}}>{s.genre || 'No genre'}</p>
            </div>
            <Link href={`/story/${s.id}`} style={{color:'#c0392b',textDecoration:'none',fontFamily:'Syne,sans-serif',fontSize:'0.85rem'}}>View →</Link>
          </div>
        ))}
      </div>
    </main>
  );
}
