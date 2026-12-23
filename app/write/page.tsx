'use client';
import type { User } from '@supabase/supabase-js';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

export default function WritePage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const getUser = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) router.push('/auth');
      else {
        const {data:p}=await supabase.from('profiles').select('author_enabled').eq('id',data.user.id).single();
        if(!p?.author_enabled){router.replace('/dashboard');return;}
        setUser(data.user);
      }
    };
    getUser();
  }, [router]);

  useEffect(() => {
    if (coverPreview) return () => URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2*1024*1024) { alert('Choose a JPG, PNG or WebP under 2 MB.'); return; }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!title.trim()) return alert('Title required');
    setSaving(true);
    const supabase = createClient();
    try {
      if(!user) throw new Error('Sign in as an author first.');
      const {data:story,error}=await supabase.from('stories').insert({title:title.trim(),description,genre,author_id:user.id}).select('id').single();
      if(error||!story)throw new Error(error?.message||'Story creation failed.');
      if(coverFile){
        const ext=coverFile.type==='image/jpeg'?'jpg':coverFile.type==='image/png'?'png':'webp';
        const path=story.id+'/'+crypto.randomUUID()+'.'+ext;
        const bucket=supabase.storage.from('story-covers');
        const {error:uploadError}=await bucket.upload(path,coverFile,{upsert:false});
        if(uploadError){alert('Story created, but cover upload failed: '+uploadError.message);}
        else{
          const {error:updateError}=await supabase.from('stories').update({cover_url:bucket.getPublicUrl(path).data.publicUrl}).eq('id',story.id).eq('author_id',user.id);
          if(updateError){await bucket.remove([path]);alert('Story created, but cover could not be saved: '+updateError.message);}
        }
      }
      router.push('/studio/'+story.id);
    }catch(e){alert(e instanceof Error?e.message:'Story creation failed.');}
    finally{setSaving(false);}
  };

  const genres = ['Fantasy','Isekai','LitRPG','Xianxia','Sci-Fi','Romance','Horror','Mystery','Action','Thriller','Fan Fiction','Historical','Comedy'];

  const inputStyle = {
    width:'100%', padding:'0.9rem 1rem',
    background:'rgba(255,255,255,0.05)',
    border:'1.5px solid rgba(255,255,255,0.1)',
    borderRadius:'10px', color:'#ffffff',
    fontFamily:'Lora, serif', fontSize:'0.95rem',
    outline:'none', marginBottom:'1rem',
    boxSizing:'border-box' as const,
  };

  return (
    <main style={{background:'#0a0a0a',minHeight:'100vh',color:'#f0ece4',padding:'2rem',maxWidth:'700px',margin:'0 auto'}}>
      <h1 style={{fontFamily:'Lora, Georgia, serif',fontSize:'1.8rem',fontWeight:600,marginBottom:'0.3rem'}}>New Story</h1>
      <p style={{fontFamily:'Lora, Georgia, serif',fontSize:'0.82rem',color:'#6a6460',marginBottom:'2rem'}}>Fill in the details and upload a cover to get started.</p>

      <div style={{display:'flex',gap:'2rem',marginBottom:'1.5rem',flexWrap:'wrap'}}>
        {/* Cover Upload */}
        <div
          onClick={() => fileRef.current?.click()}
          style={{width:'130px',minWidth:'130px',aspectRatio:'2/3',background:'#141414',border:'2px dashed rgba(255,255,255,0.1)',borderRadius:'10px',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',overflow:'hidden',position:'relative',transition:'border-color 0.2s'}}
          onMouseEnter={e=>(e.currentTarget.style.borderColor='#c0392b')}
          onMouseLeave={e=>(e.currentTarget.style.borderColor='rgba(255,255,255,0.1)')}
        >
          {coverPreview
            ? <Image src={coverPreview} alt="Cover" fill unoptimized style={{objectFit:'cover'}} />
            : <>
                <span style={{fontSize:'2rem',marginBottom:'0.5rem'}}>📖</span>
                <span style={{fontFamily:'Lora, Georgia, serif',fontSize:'0.65rem',color:'#6a6460',textAlign:'center',padding:'0 0.5rem'}}>Upload Cover</span>
                <span style={{fontFamily:'Lora, Georgia, serif',fontSize:'0.58rem',color:'#444',marginTop:'0.2rem'}}>JPG/PNG/WEBP</span>
                <span style={{fontFamily:'Lora, Georgia, serif',fontSize:'0.58rem',color:'#444'}}>Max 2MB</span>
              </>
          }
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" style={{display:'none'}} onChange={handleCoverChange} />
        </div>

        {/* Basic Fields */}
        <div style={{flex:1,minWidth:'200px'}}>
          <input style={inputStyle} placeholder="Story title *" value={title} onChange={e=>setTitle(e.target.value)} />
          <select
            style={{...inputStyle, cursor:'pointer'}}
            value={genre}
            onChange={e=>setGenre(e.target.value)}
          >
            <option value="">Select genre *</option>
            {genres.map(g=><option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>

      <textarea
        style={{...inputStyle,minHeight:'140px',resize:'vertical'}}
        placeholder="Synopsis — hook your readers from the first line..."
        value={description}
        onChange={e=>setDescription(e.target.value)}
      />

      <button
        onClick={handleSubmit}
        disabled={saving||!user}
        style={{background:'#c0392b',color:'#fff',border:'none',borderRadius:'10px',padding:'0.9rem 2rem',fontFamily:'Lora, Georgia, serif',fontWeight:600,fontSize:'1rem',cursor:saving?'not-allowed':'pointer',opacity:saving?0.7:1,width:'100%',transition:'all 0.2s'}}
      >
        {saving ? 'Creating...' : 'Create Story →'}
      </button>
    </main>
  );
}
