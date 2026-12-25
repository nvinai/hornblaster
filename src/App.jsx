import { useEffect, useRef, useState } from 'react'
import './App.css'

const tracks = [
  { id: 'classic', name: 'Classic Airhorn', category: 'Airhorn', duration: '0:06', color: '#f0ff54', icon: 'MEGAPHONE', scene: 'airhorn' },
  { id: 'train', name: 'Freight Train Horn', category: 'Vehicles', duration: '0:08', color: '#ffb85c', icon: 'TRAIN', scene: 'train' },
  { id: 'ship', name: 'Ocean Liner', category: 'Vehicles', duration: '0:10', color: '#61c9ff', icon: 'SHIP', scene: 'ship' },
  { id: 'siren', name: 'Emergency Siren', category: 'Sirens', duration: '0:07', color: '#ff6868', icon: 'SIREN', scene: 'siren' },
  { id: 'party', name: 'Party Blast', category: 'Party', duration: '0:05', color: '#cda8ff', icon: 'PARTY', scene: 'party' },
  { id: 'fart', name: 'Classic Fart', category: 'Funny', duration: '0:03', color: '#9df1bb', icon: 'POOF', scene: 'fart' },
  { id: 'burp', name: 'Big Burp', category: 'Funny', duration: '0:02', color: '#f7a8cb', icon: 'BURP', scene: 'burp' },
  { id: 'truck', name: 'Diesel Truck', category: 'Vehicles', duration: '0:09', color: '#ff885e', icon: 'TRUCK', scene: 'truck' },
]

const categories = ['All', 'Airhorn', 'Vehicles', 'Sirens', 'Funny', 'Party']

function Icon({ type, size = 34 }) {
  const common = { width: size, height: size, viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' }
  if (type === 'PLAY') return <svg {...common} fill="currentColor" stroke="none"><path d="M17 10v28l23-14z" /></svg>
  if (type === 'PAUSE') return <svg {...common} fill="currentColor" stroke="none"><rect x="11" y="9" width="9" height="30" rx="2"/><rect x="28" y="9" width="9" height="30" rx="2"/></svg>
  if (type === 'NEXT') return <svg {...common}><path d="M10 12l18 12-18 12z"/><path d="M34 12v24"/></svg>
  if (type === 'PREV') return <svg {...common}><path d="M38 12L20 24l18 12z"/><path d="M14 12v24"/></svg>
  if (type === 'SOUND') return <svg {...common}><path d="M20 16l-7 6H7v6h6l7 6z"/><path d="M26 18c4 3 4 9 0 12M31 13c8 6 8 16 0 22"/></svg>
  if (type === 'MEGAPHONE') return <svg {...common}><path d="M9 20h8l18-9v26l-18-9H9z"/><path d="M17 28l3 10h7l-4-12M39 20v8"/></svg>
  if (type === 'TRAIN') return <svg {...common}><rect x="13" y="8" width="22" height="27" rx="8"/><circle cx="20" cy="28" r="2"/><circle cx="28" cy="28" r="2"/><path d="M17 35l-4 6M31 35l4 6M18 8l-2-4M30 8l2-4M18 14h12"/></svg>
  if (type === 'SHIP') return <svg {...common}><path d="M8 30c5 5 9 5 14 0 5 5 10 5 18 0l-4 10H12z"/><path d="M15 30V17h18v13M20 17V9h8v8M24 9V4"/></svg>
  if (type === 'SIREN') return <svg {...common}><path d="M14 34h20l-3-8H17zM24 26V13M18 17l-6-4M30 17l6-4"/><circle cx="24" cy="11" r="4"/></svg>
  if (type === 'PARTY') return <svg {...common}><path d="M10 38l28-28-6 24zM28 20l6-6M20 28l-6 6M33 28l7 1M18 17l-7-2M24 12l-1-7"/></svg>
  if (type === 'POOF') return <svg {...common}><path d="M24 38c-9 0-15-5-15-12 0-6 5-10 11-10-2-7 3-12 9-12 5 0 9 4 9 9 5 1 8 5 8 10 0 8-7 15-22 15z"/><circle cx="18" cy="25" r="1.5" fill="currentColor"/><circle cx="30" cy="22" r="1.5" fill="currentColor"/></svg>
  if (type === 'BURP') return <svg {...common}><circle cx="24" cy="24" r="12"/><circle cx="20" cy="21" r="1.5" fill="currentColor"/><circle cx="28" cy="21" r="1.5" fill="currentColor"/><path d="M18 29c4-3 8-3 12 0M31 12c4-2 7-6 6-10M38 14c5 0 8-2 10-5"/></svg>
  return <svg {...common}><rect x="7" y="15" width="34" height="19" rx="3"/><path d="M14 15V8h14v7M41 20h4v9h-4M10 34v5M35 34v5M15 24h8"/></svg>
}

function App() {
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState(tracks[0])
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(72)
  const [progress, setProgress] = useState(0)
  const ctxRef = useRef(null)
  const timerRef = useRef(null)
  const nodesRef = useRef([])

  const durationFromTrack = (track) => Number(track.duration.split(':')[1])

  const ensureCtx = async () => {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)()
    if (ctxRef.current.state === 'suspended') await ctxRef.current.resume()
    return ctxRef.current
  }

  const oscillator = (ctx, dest, type, freq, endFreq, start, duration, gain = 0.2) => {
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, start)
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration)
    amp.gain.setValueAtTime(gain * volume / 100, start)
    amp.gain.exponentialRampToValueAtTime(0.001, start + duration)
    osc.connect(amp).connect(dest)
    osc.start(start)
    osc.stop(start + duration)
    nodesRef.current.push(osc)
  }

  const noise = (ctx, dest, start, duration, gain = 0.12, filterFreq = 400) => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'; filter.frequency.value = filterFreq
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(gain * volume / 100, start)
    amp.gain.exponentialRampToValueAtTime(0.001, start + duration)
    src.connect(filter).connect(amp).connect(dest)
    src.start(start); src.stop(start + duration)
    nodesRef.current.push(src)
  }

  const playSound = async (track) => {
    const ctx = await ensureCtx()
    const dest = ctx.createGain(); dest.gain.value = 1.25; dest.connect(ctx.destination)
    const now = ctx.currentTime
    nodesRef.current.forEach(n => { try { n.stop() } catch {} }); nodesRef.current = []

    if (track.scene === 'airhorn' || track.scene === 'party') {
      for (const f of [185, 190, 277]) oscillator(ctx, dest, 'square', f, f * 0.96, now, 2.8, 0.09)
      oscillator(ctx, dest, 'sawtooth', 170, 165, now, 3.1, 0.09)
    } else if (track.scene === 'train' || track.scene === 'ship' || track.scene === 'truck') {
      const f = track.scene === 'truck' ? 58 : track.scene === 'train' ? 95 : 75
      oscillator(ctx, dest, 'sawtooth', f, f * 0.9, now, track.scene === 'ship' ? 5 : 3.5, 0.18)
      oscillator(ctx, dest, 'square', f * 1.5, f * 1.35, now + 0.05, 3.2, 0.07)
      noise(ctx, dest, now, 2.5, 0.08, 300)
    } else if (track.scene === 'siren') {
      for (let i = 0; i < 7; i++) oscillator(ctx, dest, 'sine', i % 2 ? 720 : 480, i % 2 ? 720 : 480, now + i * 0.75, 0.75, 0.16)
    } else if (track.scene === 'fart') {
      noise(ctx, dest, now, 1.8, 0.2, 240)
      oscillator(ctx, dest, 'sawtooth', 115, 48, now, 1.8, 0.13)
    } else if (track.scene === 'burp') {
      oscillator(ctx, dest, 'sine', 160, 55, now, 1.5, 0.22)
      noise(ctx, dest, now, 1.2, 0.08, 180)
    }
  }

  const startTrack = (track) => {
    setSelected(track); setProgress(0); setPlaying(true); playSound(track)
  }

  const togglePlay = () => {
    if (playing) {
      setPlaying(false)
      nodesRef.current.forEach(n => { try { n.stop() } catch {} })
      nodesRef.current = []
    } else startTrack(selected)
  }

  useEffect(() => {
    clearInterval(timerRef.current)
    if (!playing) return
    const duration = durationFromTrack(selected)
    timerRef.current = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          setPlaying(false)
          return 0
        }
        return p + 100 / (duration * 10)
      })
    }, 100)
    return () => clearInterval(timerRef.current)
  }, [playing, selected])

  const filtered = category === 'All' ? tracks : tracks.filter(t => t.category === category)
  const elapsed = Math.round(durationFromTrack(selected) * progress / 100)

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Icon type="MEGAPHONE" size={22}/></div><span>HORNBLASTER</span></div>
        <nav>
          {categories.map(cat => <button key={cat} className={category === cat ? 'active' : ''} onClick={() => setCategory(cat)}>{cat}</button>)}
        </nav>
        <button className="upload"><span>＋</span> Upload</button>
      </header>

      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">THE SOUND OF <em>GOOD TIMES</em></p>
          <h1>MAKE SOME<br/><span>NOISE.</span></h1>
        </div>
        <div className="hero-art">
          <div className="speed-lines"></div>
          <div className="megaphone"><Icon type="MEGAPHONE" size={160}/></div>
        </div>
      </section>

      <section className="library">
        <div className="section-heading"><h2>{category === 'All' ? 'Popular Sounds' : category}</h2><span>{filtered.length} TRACKS</span></div>
        <div className="track-grid">
          {filtered.map(track => (
            <article key={track.id} className={`track-card ${selected.id === track.id ? 'selected' : ''}`} style={{ '--card': track.color }} onClick={() => startTrack(track)}>
              <div className="card-art">
                <div className="card-icon"><Icon type={track.icon} size={54}/></div>
                <button className="card-play" aria-label={`Play ${track.name}`} onClick={(e) => { e.stopPropagation(); selected.id === track.id && playing ? togglePlay() : startTrack(track) }}>
                  <Icon type={selected.id === track.id && playing ? 'PAUSE' : 'PLAY'} size={26}/>
                </button>
              </div>
              <div className="card-info"><div><h3>{track.name}</h3><p>{track.category} <b>•</b> {track.duration}</p></div></div>
            </article>
          ))}
        </div>
      </section>

      <footer className="player">
        <button className="mini-art" style={{ background: selected.color }}><Icon type={selected.icon} size={38}/></button>
        <div className="now-playing"><span>NOW PLAYING</span><strong>{selected.name}</strong></div>
        <div className="controls">
          <button aria-label="Previous" onClick={() => { const i = tracks.findIndex(t => t.id === selected.id); startTrack(tracks[(i - 1 + tracks.length) % tracks.length]) }}><Icon type="PREV" size={22}/></button>
          <button className="main-play" aria-label={playing ? 'Pause' : 'Play'} onClick={togglePlay}><Icon type={playing ? 'PAUSE' : 'PLAY'} size={24}/></button>
          <button aria-label="Next" onClick={() => { const i = tracks.findIndex(t => t.id === selected.id); startTrack(tracks[(i + 1) % tracks.length]) }}><Icon type="NEXT" size={22}/></button>
        </div>
        <div className="timeline"><span>0:{String(elapsed).padStart(2, '0')}</span><input aria-label="Track progress" type="range" min="0" max="100" value={progress} onChange={e => setProgress(Number(e.target.value))}/><span>{selected.duration}</span></div>
        <div className="volume"><Icon type="SOUND" size={22}/><input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))}/></div>
      </footer>
    </main>
  )
}

export default App