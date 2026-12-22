'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link';

export default function BrowsePage() {
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStories = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('stories')
        .select('id, title, description, cover_url, genre, author_id, profiles(username)')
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
        <Link href="/" style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.5rem', fontWeight: 700, color: '#c0392b', textDecoration: 'none' }}>
          Wroteit
        </Link>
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
                <div style={{ height: '160px', background: '#1e1e1e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {story.cover_url
                    ? <img src={story.cover_url} alt={story.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                    by {Array.isArray(story.profiles) ? story.profiles[0]?.username : story.profiles?.username ?? 'Unknown'}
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
