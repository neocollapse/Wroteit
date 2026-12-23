'use client';
import type { Tables } from '@/utils/supabase/database.types';
import Image from 'next/image';

import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link';
import Wordmark from '@/components/Wordmark';

type BrowseStory = Pick<Tables<'stories'>, 'id' | 'title' | 'genre' | 'cover_url'> & {
  profiles: Pick<Tables<'profiles'>, 'username'> | null;
};

export default function BrowsePage() {
  const [stories, setStories] = useState<BrowseStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStories = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('stories')
        .select('id, title, cover_url, genre, profiles(username)')
        .order('created_at', { ascending: false })
        .limit(20);

      if (!error && data) setStories(data);
      setLoading(false);
    };
    fetchStories();
  }, []);

  return (
    <main style={{ background: '#0a0a0a', minHeight: '100vh', padding: '2rem', color: '#f0f0f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <Wordmark />
        <Link href="/auth" style={{ background: '#c0392b', color: '#fff', padding: '0.5rem 1.2rem', borderRadius: '6px', textDecoration: 'none', fontFamily: 'Lora, Georgia, serif', fontSize: '0.9rem' }}>
          Sign In
        </Link>
      </div>

      <h1 style={{ fontFamily: 'Lora, Georgia, serif', fontSize: '2rem', fontWeight:600, marginBottom: '0.5rem' }}>Browse Stories</h1>
      <p style={{ fontFamily: 'Lora, serif', color: '#888', marginBottom: '2rem' }}>Discover new worlds written by independent authors.</p>

      {loading ? (
        <p style={{ fontFamily: 'Lora, serif', color: '#666' }}>Loading stories...</p>
      ) : stories.length === 0 ? (
        <p style={{ fontFamily: 'Lora, serif', color: '#666' }}>No stories yet. Be the first to publish!</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem' }}>
          {stories.map((story) => (
            <Link key={story.id} href={`/story/${story.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ background: '#141414', borderRadius: '10px', overflow: 'hidden', border: '1px solid #222' }}>
                <div style={{ position: 'relative', height: '160px', background: '#1e1e1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {story.cover_url
                    ? <Image src={story.cover_url} alt={story.title} fill
                        sizes="(max-width: 511px) 100vw, (max-width: 771px) 50vw, (max-width: 1015px) 33vw, 25vw"
                        style={{ objectFit: 'cover' }} />
                    : <span style={{ color: '#444', fontSize: '2.5rem' }}>📖</span>
                  }
                </div>
                <div style={{ padding: '1rem' }}>
                  {story.genre && (
                    <span style={{ fontSize: '0.7rem', color: '#c0392b', fontFamily: 'Lora, Georgia, serif', textTransform: 'uppercase' as const }}>
                      {story.genre}
                    </span>
                  )}
                  <h3 style={{ fontFamily: 'Lora, Georgia, serif', fontSize: '1rem', fontWeight: 600, margin: '0.3rem 0' }}>
                    {story.title}
                  </h3>
                  <p style={{ fontFamily: 'Lora, serif', fontSize: '0.8rem', color: '#888', margin: 0 }}>
                    by {story.profiles?.username ?? 'Unknown'}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
