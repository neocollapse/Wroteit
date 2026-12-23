'use client';
import type { Tables } from '@/utils/supabase/database.types';
import AuthorSupport from '@/components/AuthorSupport';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link';
import {useParams} from 'next/navigation';

type Story = Pick<Tables<'stories'>, 'title' | 'description' | 'author_id'> & {
  profiles: Pick<Tables<'profiles'>, 'username'> | null;
};
type Chapter = Pick<Tables<'chapters'>, 'id' | 'title' | 'chapter_number' | 'is_locked'>;

export default function StoryPage() {
  const params=useParams<{id:string}>();
  const [story, setStory] = useState<Story | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient();
      const { data: s } = await supabase.from('stories').select('title, description, author_id, profiles(username)').eq('id', params.id).single();
      const { data: c } = await supabase.from('chapters').select('id,title,chapter_number,is_locked').eq('story_id', params.id).order('chapter_number');
      setStory(s); setChapters(c || []); setLoading(false);
    };
    fetch();
  }, [params.id]);

  if (loading) return <div style={{background:'#0a0a0a',minHeight:'100vh',color:'#fff',padding:'2rem'}}>Loading...</div>;
  if (!story) return <div style={{background:'#0a0a0a',minHeight:'100vh',color:'#fff',padding:'2rem'}}>Story not found.</div>;

  return (
    <main style={{background:'#0a0a0a',minHeight:'100vh',color:'#f0ece4',padding:'2rem',maxWidth:'740px',margin:'0 auto'}}>
      <Link href="/browse" style={{color:'#c0392b',textDecoration:'none',fontFamily:'Lora, Georgia, serif',fontSize:'0.85rem'}}>← Browse</Link>
      <h1 style={{fontFamily:'Lora, Georgia, serif',fontSize:'2rem',fontWeight:600,margin:'1rem 0 0.3rem'}}>{story.title}</h1>
      <p style={{fontFamily:'Lora, Georgia, serif',color:'#888',marginBottom:'1rem'}}>by {story.profiles?.username ? <Link className="underline underline-offset-4" href={`/profile/${story.author_id}`}>{story.profiles.username}</Link> : 'Unknown'}</p>
      <p style={{fontFamily:'Lora,serif',color:'#c8c0b4',lineHeight:1.8,marginBottom:'2rem'}}>{story.description}</p>
      <h2 style={{fontFamily:'Lora, Georgia, serif',fontSize:'1rem',color:'#c0392b',marginBottom:'1rem'}}>Chapters</h2>
      {chapters.length === 0 ? <p style={{color:'#666'}}>No chapters yet.</p> : chapters.map(ch => (
        <div key={ch.id} style={{background:'#141414',border:'1px solid #222',borderRadius:'8px',padding:'1rem',marginBottom:'0.5rem'}}>
          <p style={{fontFamily:'Lora, Georgia, serif',fontWeight:600}}><Link href={`/story/${params.id}/chapter/${ch.id}`}>{ch.chapter_number}. {ch.title}{ch.is_locked ? ' · Locked' : ''}</Link></p>
        </div>
      ))}
      <AuthorSupport storyId={params.id}/>
    </main>
  );
}
