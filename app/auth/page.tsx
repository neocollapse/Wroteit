'use client';
import { useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleAuth = async () => {
    if (!email || !password) { setMessage('Please fill in all fields'); return; }
    setLoading(true);
    setMessage('');
    const supabase = createClient();

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
      else router.push('/dashboard');
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setMessage(error.message);
      else setMessage('Check your email to confirm your account!');
    }
    setLoading(false);
  };

  const inputStyle = {
    width: '100%', padding: '0.9rem 1rem',
    background: 'rgba(255,255,255,0.05)',
    border: '1.5px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', color: '#ffffff',
    fontFamily: 'Lora, serif', fontSize: '0.95rem',
    outline: 'none', marginBottom: '1rem',
    boxSizing: 'border-box' as const,
  };

  return (
    <main style={{ background: '#0a0a0a', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <Link href="/" style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.8rem', fontWeight: 800, color: '#f0ece4', textDecoration: 'none', marginBottom: '2rem', letterSpacing: '-1px' }}>
        Wrote<span style={{ color: '#c0392b' }}>it</span>
      </Link>

      <div style={{ background: '#141414', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '2.2rem', width: '100%', maxWidth: '420px' }}>
        <h2 style={{ fontFamily: 'Lora, Georgia, serif', fontSize: '1.1rem', fontWeight:600, color: '#f0ece4', marginBottom: '0.3rem' }}>
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h2>
        <p style={{ fontFamily: 'Lora, Georgia, serif', fontSize: '0.82rem', color: '#6a6460', marginBottom: '1.8rem' }}>
          {isLogin ? 'Sign in to continue writing.' : 'Start publishing for free.'}
        </p>

        {/* Tabs */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '4px', marginBottom: '1.8rem', gap: '4px' }}>
          <button onClick={() => setIsLogin(true)} style={{ flex: 1, padding: '0.55rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontFamily: 'Lora, Georgia, serif', fontSize: '0.8rem', fontWeight:600, background: isLogin ? '#c0392b' : 'transparent', color: isLogin ? 'white' : '#6a6460', transition: 'all 0.2s' }}>
            Log In
          </button>
          <button onClick={() => setIsLogin(false)} style={{ flex: 1, padding: '0.55rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontFamily: 'Lora, Georgia, serif', fontSize: '0.8rem', fontWeight:600, background: !isLogin ? '#c0392b' : 'transparent', color: !isLogin ? 'white' : '#6a6460', transition: 'all 0.2s' }}>
            Sign Up
          </button>
        </div>

        <input style={inputStyle} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} />
        <input style={inputStyle} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />

        {message && (
          <p style={{ fontFamily: 'Lora, Georgia, serif', fontSize: '0.8rem', color: message.includes('Check') ? '#2ecc71' : '#e74c3c', marginBottom: '1rem', textAlign: 'center' }}>
            {message}
          </p>
        )}

        <button onClick={handleAuth} disabled={loading} style={{ width: '100%', padding: '0.85rem', background: '#c0392b', border: 'none', borderRadius: '10px', color: 'white', fontFamily: 'Lora, Georgia, serif', fontSize: '0.88rem', fontWeight:600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'all 0.2s' }}>
          {loading ? 'Please wait...' : isLogin ? 'Log In →' : 'Create Account →'}
        </button>
      </div>
    </main>
  );
}
