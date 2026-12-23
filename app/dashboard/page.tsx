'use client';
import TestPayments from '@/components/TestPayments';
import type { Tables } from '@/utils/supabase/database.types';
import type { User } from '@supabase/supabase-js';
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Wordmark from '@/components/Wordmark';

export default function DashboardPage() {
  const [stories, setStories] = useState<Pick<Tables<'stories'>, 'id' | 'title' | 'genre'>[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [author, setAuthor] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/auth'); return; }
      setUser(user);
      const { data: profile, error: profileError } = await supabase.from('profiles').select('author_enabled').eq('id', user.id).single();
      if (profileError) setError(profileError.message);
      setAuthor(profile?.author_enabled === true);
      const { data } = await supabase.from('stories').select('id,title,genre').eq('author_id', user.id).order('created_at', {ascending:false});
      setStories(data || []);
      setLoading(false);
    };
    load();
  }, [router]);

  const activateAuthor = async () => {
    if (!user || busy) return;
    setBusy(true);
    setError('');
    try {
      const supabase = createClient();
      const { data, error } = await supabase.from('profiles').update({ author_enabled: true }).eq('id', user.id).select('author_enabled').single();
      if (error || !data?.author_enabled) throw new Error(error?.message || 'Author activation failed.');
      setAuthor(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Activation failed.'); }
    finally { setBusy(false); }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
  };

  if (loading) return <div style={{background:'#0a0a0a',minHeight:'100vh',color:'#fff',padding:'2rem'}}>Loading...</div>;

  return (
    <main style={{background:'#0a0a0a',minHeight:'100vh',color:'#f0ece4',padding:'2rem'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'1rem',maxWidth:'900px',margin:'0 auto 2rem'}}>
        <Wordmark variant="dashboard" />
        <span style={{marginLeft:'auto',fontFamily:'Lora, Georgia, serif',fontSize:'0.85rem',color:'#888'}}>{user?.email}</span>
        <div style={{display:'flex',flexWrap:'wrap',gap:'1rem',alignItems:'center'}}>
          {author && <Link href="/write" style={{background:'#c0392b',color:'#fff',padding:'0.5rem 1.2rem',borderRadius:'6px',textDecoration:'none',fontFamily:'Lora, Georgia, serif',fontSize:'0.85rem'}}>+ New Story</Link>}
          <button onClick={handleSignOut} style={{background:'transparent',border:'1px solid #333',color:'#888',padding:'0.5rem 1rem',borderRadius:'6px',cursor:'pointer',fontFamily:'Lora, Georgia, serif',fontSize:'0.85rem'}}>Sign Out</button>
        </div>
      </div>
      <div style={{maxWidth:'900px',margin:'0 auto'}}>
        <h1 style={{fontFamily:'Lora, Georgia, serif',fontSize:'1.8rem',fontWeight:600,marginBottom:'0.5rem'}}>{author ? "Author Studio" : "Your Dashboard"}</h1>
        {error && <p role="alert" style={{color:"#ff9388"}}>{error}</p>}
        {!author && <section style={{padding:"1.5rem",border:"1px solid #333",borderRadius:10,marginBottom:"2rem"}}><h2>Become an author</h2><p>Publish and manage your own stories. This does not grant access to other authors’ work.</p><button disabled={busy} onClick={activateAuthor} style={{background:"#c0392b",padding:"0.7rem 1rem",borderRadius:6,color:"white",marginTop:12}}>{busy ? "Activating…" : "Become an author"}</button><p><Link href="/browse">Browse stories</Link></p></section>}
        {author && user && <TestPayments placement="dashboard" authorId={user.id}/> }
        {author && user && <Link href={`/profile/${user.id}`}>Your public author page</Link>}
        {author && <>
        <p style={{color:'#666',fontFamily:'Lora,serif',marginBottom:'2rem'}}>{stories.length} {stories.length === 1 ? 'story' : 'stories'} published</p>
        {stories.length === 0 ? (
          <div style={{background:'#141414',border:'1px solid #222',borderRadius:'10px',padding:'3rem',textAlign:'center'}}>
            <p style={{fontFamily:'Lora,serif',color:'#666',marginBottom:'1rem'}}>No stories yet.</p>
            <Link href="/write" style={{background:'#c0392b',color:'#fff',padding:'0.7rem 1.5rem',borderRadius:'6px',textDecoration:'none',fontFamily:'Lora, Georgia, serif'}}>Write your first story</Link>
          </div>
        ) : stories.map(s => (
          <div key={s.id} style={{background:'#141414',border:'1px solid #222',borderRadius:'10px',padding:'1.2rem',marginBottom:'0.8rem',display:'flex',flexWrap:'wrap',gap:'0.75rem',justifyContent:'space-between',alignItems:'center'}}>
            <div className="max-sm:basis-full">
              <p style={{fontFamily:'Lora, Georgia, serif',fontWeight:600,marginBottom:'0.2rem'}}>{s.title}</p>
              <p style={{fontFamily:'Lora, Georgia, serif',fontSize:'0.75rem',color:'#c0392b'}}>{s.genre || 'No genre'}</p>
            </div>
            <Link href={`/studio/${s.id}`} style={{color:"#f0ece4"}}>Manage chapters</Link>
            <Link href={`/story/${s.id}`} style={{color:'#c0392b',textDecoration:'none',fontFamily:'Lora, Georgia, serif',fontSize:'0.85rem'}}>View →</Link>
          </div>
        ))}
        </>}
      </div>
    </main>
  );
}
