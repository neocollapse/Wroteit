'use client'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function handleSignUp() {
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) setMessage(error.message)
    else setMessage('Check your email to confirm your account!')
  }

  async function handleLogin() {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage(error.message)
    else setMessage('Logged in!')
  }

  return (
    <div style={{background:'#0a0a0a',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{background:'#111',padding:'2rem',borderRadius:'8px',width:'320px'}}>
        <h1 style={{color:'#c0392b',marginBottom:'1.5rem'}}>Wroteit</h1>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}
          style={{width:'100%',padding:'0.75rem',marginBottom:'1rem',background:'#222',color:'white',border:'1px solid #333',borderRadius:'4px'}}/>
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)}
          style={{width:'100%',padding:'0.75rem',marginBottom:'1rem',background:'#222',color:'white',border:'1px solid #333',borderRadius:'4px'}}/>
        <button onClick={handleLogin}
          style={{width:'100%',padding:'0.75rem',background:'#c0392b',color:'white',border:'none',borderRadius:'4px',marginBottom:'0.5rem',cursor:'pointer'}}>
          Log In
        </button>
        <button onClick={handleSignUp}
          style={{width:'100%',padding:'0.75rem',background:'transparent',color:'#c0392b',border:'1px solid #c0392b',borderRadius:'4px',cursor:'pointer'}}>
          Sign Up
        </button>
        {message && <p style={{color:'#aaa',marginTop:'1rem',fontSize:'0.875rem'}}>{message}</p>}
      </div>
    </div>
  )
}
