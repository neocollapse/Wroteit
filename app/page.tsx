import Link from 'next/link'

export default function Home() {
  return (
    <main style={{background:'#0a0a0a',color:'#f0ece4',fontFamily:"'Lora', serif",overflowX:'hidden'}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;700;800&family=Lora:ital,wght@0,400;0,600;1,400;1,600&display=swap');
        *{margin:0;padding:0;box-sizing:border-box}
        :root{--accent:#c0392b;--accent2:#e74c3c;--bg2:#111;--ink2:#c8c0b4;--muted:#6a6460;--border:rgba(255,255,255,0.08);--surface:#1a1a1a}
        a{text-decoration:none;color:inherit}
        nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:1.2rem 4rem;background:rgba(10,10,10,0.92);backdrop-filter:blur(16px);border-bottom:1px solid var(--border)}
        .logo{font-family:'Syne',sans-serif;font-size:1.5rem;font-weight:800;letter-spacing:-1px}
        .logo span{color:var(--accent)}
        .nav-links{display:flex;gap:2.5rem;list-style:none}
        .nav-links a{font-family:'Lora',Georgia,serif;font-size:0.82rem;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:var(--muted)}
        .nav-links a:hover{color:#f0ece4}
        .btn-outline{padding:0.5rem 1.3rem;border:1.5px solid rgba(255,255,255,0.25);border-radius:2px;background:transparent;font-family:'Lora',Georgia,serif;font-size:0.8rem;font-weight:600;color:#f0ece4;cursor:pointer;letter-spacing:0.5px}
        .btn-fill{padding:0.5rem 1.3rem;border:1.5px solid var(--accent);border-radius:2px;background:var(--accent);font-family:'Lora',Georgia,serif;font-size:0.8rem;font-weight:600;color:white;cursor:pointer}
        .hero{display:grid;grid-template-columns:1fr 1fr;min-height:100vh;padding-top:64px}
        .hero-left{padding:7rem 4rem 5rem;display:flex;flex-direction:column;justify-content:center;border-right:1px solid var(--border)}
        .eyebrow{font-family:'Lora',Georgia,serif;font-size:0.75rem;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:var(--accent);margin-bottom:1.5rem}
        .hero-title{font-family:'Lora',Georgia,serif;font-size:clamp(2.5rem,5vw,4rem);font-weight:400;line-height:1.05;letter-spacing:-0.04em;margin-bottom:1.5rem}
        .hero-title em{font-family:'Lora',serif;font-style:italic;font-weight:400;color:var(--accent)}
        .hero-desc{color:#c8c0b4;font-size:1.05rem;line-height:1.7;max-width:480px;margin-bottom:2.5rem}
        .hero-actions{display:flex;gap:1rem;flex-wrap:wrap}
        .btn-hero-fill{padding:0.85rem 2rem;background:var(--accent);border:none;border-radius:2px;font-family:'Lora',Georgia,serif;font-size:0.9rem;font-weight:600;color:white;cursor:pointer;letter-spacing:0.5px}
        .btn-hero-outline{padding:0.85rem 2rem;background:transparent;border:1.5px solid rgba(255,255,255,0.2);border-radius:2px;font-family:'Lora',Georgia,serif;font-size:0.9rem;font-weight:600;color:#f0ece4;cursor:pointer}
        .hero-right{padding:7rem 3rem 5rem;display:flex;flex-direction:column;justify-content:center;background:#0d0d0d}
        .trending-label{font-family:'Lora',Georgia,serif;font-size:0.7rem;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:var(--muted);margin-bottom:1.5rem}
        .story-card{padding:1.2rem;border:1px solid var(--border);border-radius:4px;margin-bottom:0.75rem;background:var(--surface);display:flex;gap:1rem;align-items:flex-start}
        .story-rank{font-family:'Lora',Georgia,serif;font-size:1.5rem;font-weight:600;color:var(--accent);opacity:0.4;min-width:2rem}
        .story-title{font-family:'Lora',Georgia,serif;font-size:0.9rem;font-weight:600;margin-bottom:0.25rem}
        .story-meta{font-size:0.75rem;color:var(--muted);font-family:'Lora',Georgia,serif}
        .stats-bar{display:flex;justify-content:center;gap:4rem;padding:3rem 4rem;border-top:1px solid var(--border);border-bottom:1px solid var(--border);background:#111}
        .stat-num{font-family:'Lora',Georgia,serif;font-size:2rem;font-weight:600;letter-spacing:-1px}
        .stat-num span{color:var(--accent)}
        .stat-label{font-family:'Lora',Georgia,serif;font-size:0.7rem;letter-spacing:2px;text-transform:uppercase;color:var(--muted);margin-top:0.25rem}
        .section{padding:6rem 4rem;max-width:1300px;margin:0 auto}
        .section-tag{font-family:'Lora',Georgia,serif;font-size:0.7rem;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:var(--accent);margin-bottom:1rem}
        .section-title{font-family:'Lora',Georgia,serif;font-size:clamp(1.8rem,3vw,2.8rem);font-weight:600;letter-spacing:-1px;margin-bottom:1rem}
        .section-title em{font-family:'Lora',serif;font-style:italic;font-weight:400;color:var(--accent)}
        .features-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5rem;margin-top:3rem}
        .feature-card{padding:2rem;border:1px solid var(--border);border-radius:4px;background:#1a1a1a}
        .feature-icon{font-size:1.5rem;margin-bottom:1rem}
        .feature-title{font-family:'Lora',Georgia,serif;font-size:1rem;font-weight:600;margin-bottom:0.5rem}
        .feature-desc{font-size:0.875rem;color:#c8c0b4;line-height:1.6}
        .compare-section{background:#111;padding:6rem 4rem}
        .compare-grid{display:grid;grid-template-columns:1fr 1fr;gap:2rem;max-width:900px;margin:3rem auto 0}
        .compare-card{padding:2rem;border-radius:4px}
        .compare-card.them{background:#1a1a1a;border:1px solid var(--border);opacity:0.6}
        .compare-card.us{background:var(--accent);border:1px solid var(--accent)}
        .compare-title{font-family:'Lora',Georgia,serif;font-size:0.75rem;font-weight:600;letter-spacing:2px;text-transform:uppercase;margin-bottom:1rem}
        .compare-fee{font-family:'Lora',Georgia,serif;font-size:3rem;font-weight:600;letter-spacing:-2px}
        .compare-desc{font-size:0.875rem;margin-top:0.5rem;opacity:0.7;line-height:1.5}
        .cta-section{padding:8rem 4rem;text-align:center;background:linear-gradient(135deg,#0d0d0d 0%,#1a0a0a 100%)}
        .cta-title{font-family:'Lora',Georgia,serif;font-size:clamp(2rem,4vw,3.5rem);font-weight:600;letter-spacing:-2px;margin-bottom:1rem}
        .cta-title em{font-family:'Lora',serif;font-style:italic;font-weight:400;color:var(--accent)}
        .cta-desc{color:#c8c0b4;font-size:1rem;margin-bottom:2.5rem}
        .cta-btns{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap}
        footer{padding:2rem 4rem;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center}
        footer p{font-family:'Lora',Georgia,serif;font-size:0.75rem;color:var(--muted)}
        @media(max-width:768px){nav{padding:1rem 1.5rem}.nav-links{display:none}.hero{grid-template-columns:1fr}.hero-left{padding:6rem 1.5rem 3rem}.hero-right{padding:3rem 1.5rem}.stats-bar{gap:2rem;flex-wrap:wrap}.section{padding:4rem 1.5rem}.features-grid{grid-template-columns:1fr}.compare-grid{grid-template-columns:1fr}.cta-section{padding:5rem 1.5rem}footer{flex-direction:column;gap:1rem;text-align:center}}
        .logo{display:inline-block;white-space:nowrap;line-height:1.15;flex-shrink:0}
        .hero-left,.hero-right,.feature-card,.compare-card{min-width:0}
        .hero-title{line-height:1.12}
        .story-meta{line-height:1.5}
        @media(max-width:1050px){nav{padding:1rem 2rem}.nav-links{gap:1rem}.hero-left,.hero-right{padding:5rem 2rem 3rem}.features-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:850px){nav{position:sticky;flex-wrap:wrap;gap:.8rem;padding:1rem clamp(1rem,4vw,2rem)}.nav-links{display:none}.hero{grid-template-columns:minmax(0,1fr);min-height:0;padding-top:0}.hero-left{padding:3.5rem clamp(1rem,5vw,2rem);border-right:0}.hero-right{padding:2.5rem clamp(1rem,5vw,2rem)}.hero-title{font-size:clamp(2rem,7vw,3.5rem)}.stats-bar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:2rem 1rem;gap:1.5rem}.stat-label{letter-spacing:1px}.compare-section{padding:4rem 1.25rem}.compare-grid{grid-template-columns:minmax(0,1fr)}.features-grid{grid-template-columns:minmax(0,1fr)}.section{padding:3.5rem 1.25rem}.feature-card{padding:1.5rem}.hero-actions a{flex:1 1 12rem;text-align:center}.btn-outline,.btn-fill{padding:.65rem .85rem}.cta-section{padding:4rem 1.25rem}footer{padding:2rem 1.25rem}}
      `}</style>

      <nav>
        <Link href="/" className="logo">WROTE<span>IT</span></Link>
        <ul className="nav-links">
          <li><Link href="/browse">Browse</Link></li>
          <li><a href="#">Writers</a></li>
          <li><a href="#">Pricing</a></li>
        </ul>
        <div style={{display:'flex',gap:'0.8rem'}}>
          <Link href="/auth" className="btn-outline">Log In</Link>
          <Link href="/auth" className="btn-fill">Start Writing</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-left">
          <p className="eyebrow">The writer-first platform</p>
          <h1 className="hero-title">Read what<br/>they <em>wrote.</em><br/>Keep what<br/>you <em>earned.</em></h1>
          <p className="hero-desc">Wroteit takes a flat 10% — so your readers support actually reaches you. Publish your novel, grow your audience, earn fairly.</p>
          <div className="hero-actions">
            <Link href="/auth" className="btn-hero-fill">Start Writing Free</Link>
            <Link href="/browse" className="btn-hero-outline">Browse Stories</Link>
          </div>
        </div>
        <div className="hero-right">
          <p className="trending-label">Trending Now</p>
          {[
            {rank:'01',title:'No Gods, Just Thrones',meta:'Fantasy · Mafia Isekai · 847k views'},
            {rank:'02',title:'The Last Sovereign',meta:'LitRPG · Adventure · 612k views'},
            {rank:'03',title:'Echoes of the Abyss',meta:'Dark Fantasy · 498k views'},
            {rank:'04',title:'Steel & Silence',meta:'Sci-Fi · Mecha · 341k views'},
          ].map(s => (
            <div key={s.rank} className="story-card">
              <span className="story-rank">{s.rank}</span>
              <div>
                <p className="story-title">{s.title}</p>
                <p className="story-meta">{s.meta}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="stats-bar">
        {[
          {num:'2.4',unit:'M+',label:'Stories Published'},
          {num:'18',unit:'M+',label:'Active Readers'},
          {num:'10',unit:'%',label:'Platform Fee'},
          {num:'140',unit:'+',label:'Countries'},
        ].map(s => (
          <div key={s.label} style={{textAlign:'center'}}>
            <div className="stat-num">{s.num}<span>{s.unit}</span></div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="section">
        <p className="section-tag">Why Wroteit</p>
        <h2 className="section-title">Built for writers,<br/>not <em>corporations.</em></h2>
        <div className="features-grid">
          {[
            {icon:'✍️',title:'Keep Your Earnings',desc:'We charge a flat 10%. Competitors take 40–70%. Your readers support belongs to you.'},
            {icon:'📖',title:'Locked Chapters',desc:'Offer free chapters to hook readers, then let them unlock the rest. You set the price.'},
            {icon:'🌍',title:'Global Payments',desc:'Accept tips and unlocks via UPI in India and PayPal worldwide. No friction.'},
            {icon:'🔍',title:'Real Discoverability',desc:'New writers get featured. We surface quality, not just popularity.'},
            {icon:'📱',title:'Mobile First',desc:'Your readers are on phones. Our app is built for them from day one.'},
            {icon:'🤝',title:'Writer Community',desc:'Connect with readers, get feedback, build your audience from chapter one.'},
          ].map(f => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <p className="feature-title">{f.title}</p>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="compare-section">
        <div style={{maxWidth:'900px',margin:'0 auto'}}>
          <p className="section-tag" style={{textAlign:'center'}}>The Honest Comparison</p>
          <h2 className="section-title" style={{textAlign:'center',color:'white'}}>What they take vs what <em>we</em> take.</h2>
          <div className="compare-grid">
            <div className="compare-card them">
              <p className="compare-title">Royal Road / Wattpad / Webnovel</p>
              <p className="compare-fee">40–70%</p>
              <p className="compare-desc">Platform takes the majority. Plus lock-in contracts and content restrictions.</p>
            </div>
            <div className="compare-card us">
              <p className="compare-title">Wroteit</p>
              <p className="compare-fee">10%</p>
              <p className="compare-desc">We cover hosting and payments. You keep the rest. No contracts. No restrictions.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <p className="section-tag" style={{textAlign:'center'}}>Ready?</p>
        <h2 className="cta-title">Your story deserves<br/>a fair <em>platform.</em></h2>
        <p className="cta-desc">Join thousands of writers already publishing on Wroteit.</p>
        <div className="cta-btns">
          <Link href="/auth" className="btn-hero-fill">Create Free Account</Link>
          <Link href="/browse" className="btn-hero-outline">Explore Stories</Link>
        </div>
      </div>

      <footer>
        <Link href="/" className="logo" style={{fontSize:'1.1rem'}}>WROTE<span style={{color:'#c0392b'}}>IT</span></Link>
        <p>© 2025 Wroteit. Built for writers.</p>
        <p>Flat 10% fee · Fair for creators</p>
      </footer>
    </main>
  )
}
