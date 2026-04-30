'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

export default function WritePage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const getUser = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) router.push('/auth');
      else setUser(data.user);
    };
    getUser();
  }, []);

  const handleSubmit = async () => {
    if (!title.trim()) return alert('Title required');
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from('stories').insert({ title, description, genre, author_id: user.id });
    setSaving(false);
    if (error) alert(error.message);
    else { alert('Story created!'); router.push('/dashboard'); }
  };

  const inputStyle = {width:'100%',background:'#1a1a1a',border:'1px solid #333',borderRadius:'8px',padding:'0.8rem',color:'#f0ece4',fontFamily:'Lora,serif',fontSize:'1rem',marginBottom:'1rem',boxSizing:'border-box' as const};

  return (
    <main style={{background:'#0a0a0a',minHeight:'100vh',color:'#f0ece4',padding:'2rem',maxWidth:'600px',margin:'0 auto'}}>
      <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'1.8rem',fontWeight:700,marginBottom:'2rem'}}>New Story</h1>
      <input style={inputStyle} placeholder="Story title" value={title} onChange={e=>setTitle(e.target.value)} />
      <input style={inputStyle} placeholder="Genre (e.g. Fantasy, Isekai)" value={genre} onChange={e=>setGenre(e.target.value)} />
      <textarea style={{...inputStyle,minHeight:'150px',resize:'vertical'}} placeholder="Synopsis..." value={description} onChange={e=>setDescription(e.target.value)} />
      <button onClick={handleSubmit} disabled={saving} style={{background:'#c0392b',color:'#fff',border:'none',borderRadius:'8px',padding:'0.8rem 2rem',fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'1rem',cursor:'pointer',width:'100%'}}>
        {saving ? 'Saving...' : 'Create Story'}
      </button>
    </main>
  );
}
