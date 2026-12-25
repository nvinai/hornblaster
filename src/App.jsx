import { useEffect, useRef, useState } from 'react'
import './App.css'

const tracks = [
  { id: 'classic', name: 'Classic Airhorn', category: 'Airhorn', duration: '0:06', color: '#f0ff54', icon: 'MEGAPHONE', src: '/sounds/Air-Horn-Sound-Effect.mp3' },
  { id: 'blast', name: 'Airhorn Blast', category: 'Airhorn', duration: '0:04', color: '#ffb85c', icon: 'MEGAPHONE', src: '/sounds/Air-Horn-Sound-Effect-02.mp3' },
  { id: 'long', name: 'Long Airhorn', category: 'Airhorn', duration: '0:10', color: '#61c9ff', icon: 'MEGAPHONE', src: '/sounds/Air-Horn-Sound-Effect-Long.mp3' },
  { id: 'short', name: 'Short Airhorn', category: 'Airhorn', duration: '0:02', color: '#ff6868', icon: 'MEGAPHONE', src: '/sounds/Air-Horn-Sound-Effect-Short.mp3' },
  { id: 'alarm1', name: 'Alarm Loop 01', category: 'Alarms', duration: '0:18', color: '#ff7d67', icon: 'SIREN', src: '/sounds/cc0/alarm_01.ogg' },
  { id: 'alarm2', name: 'Alarm Loop 02', category: 'Alarms', duration: '0:11', color: '#ffb85c', icon: 'SIREN', src: '/sounds/cc0/alarm_02.ogg' },
  { id: 'alarm3', name: 'Alarm Loop 03', category: 'Alarms', duration: '0:15', color: '#cda8ff', icon: 'SIREN', src: '/sounds/cc0/alarm_03.ogg' },
  { id: 'ambient1', name: 'Ambient Drone', category: 'Ambient', duration: '0:20', color: '#7edbc1', icon: 'SOUND', src: '/sounds/cc0/ambient_01.ogg' },
  { id: 'ambient2', name: 'Ambient Texture', category: 'Ambient', duration: '0:16', color: '#9bc8ff', icon: 'SOUND', src: '/sounds/cc0/ambient_02.ogg' },
  { id: 'machine1', name: 'Machine Loop', category: 'Machines', duration: '0:12', color: '#ff9e62', icon: 'TRUCK', src: '/sounds/cc0/machine_01.ogg' },
  { id: 'machine2', name: 'Motor Rhythm', category: 'Machines', duration: '0:08', color: '#d2b4ff', icon: 'TRUCK', src: '/sounds/cc0/machine_02.ogg' },
  { id: 'rain', name: 'Rain Loop', category: 'Nature', duration: '0:25', color: '#73bde8', icon: 'SOUND', src: '/sounds/cc0/rain.ogg' },
  { id: 'rolling', name: 'Rolling Loop', category: 'Machines', duration: '0:10', color: '#b8a28a', icon: 'TRUCK', src: '/sounds/cc0/rolling.ogg' },
  { id: 'saw', name: 'Saw Loop', category: 'Machines', duration: '0:14', color: '#f0ff54', icon: 'TRUCK', src: '/sounds/cc0/saw.ogg' },
  { id: 'boiling', name: 'Water Boiling', category: 'Nature', duration: '0:22', color: '#86d7ce', icon: 'POOF', src: '/sounds/cc0/water_boiling.ogg' },
  { id: 'flowing', name: 'Water Flowing', category: 'Nature', duration: '0:12', color: '#79cbe8', icon: 'POOF', src: '/sounds/cc0/water_flowing.ogg' },
]

const categories = ['All', 'Airhorn', 'Alarms', 'Ambient', 'Machines', 'Nature']

function Icon({ type, size = 34 }) {
  const common = { width: size, height: size, viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' }
  if (type === 'PLAY') return <svg {...common} fill="currentColor" stroke="none"><path d="M17 10v28l23-14z" /></svg>
  if (type === 'PAUSE') return <svg {...common} fill="currentColor" stroke="none"><rect x="11" y="9" width="9" height="30" rx="2"/><rect x="28" y="9" width="9" height="30" rx="2"/></svg>
  if (type === 'NEXT') return <svg {...common}><path d="M10 12l18 12-18 12z"/><path d="M34 12v24"/></svg>
  if (type === 'PREV') return <svg {...common}><path d="M38 12L20 24l18 12z"/><path d="M14 12v24"/></svg>
  if (type === 'SOUND') return <svg {...common}><path d="M20 16l-7 6H7v6h6l7 6z"/><path d="M26 18c4 3 4 9 0 12M31 13c8 6 8 16 0 22"/></svg>
  if (type === 'MEGAPHONE') return <svg {...common}><path d="M9 20h8l18-9v26l-18-9H9z"/><path d="M17 28l3 10h7l-4-12M39 20v8"/></svg>
  return <svg {...common}/>
}

function App() {
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState(tracks[0])
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(72)
  const [progress, setProgress] = useState(0)
  const [loop, setLoop] = useState(true)
  const audioRef = useRef(null)
  const audioCacheRef = useRef(new Map())
  const audioContextRef = useRef(null)
  const bufferCacheRef = useRef(new Map())
  const activeSourcesRef = useRef(new Set())

  const durationFromTrack = (track) => Number(track.duration.split(':')[1])

  const ensureContext = () => {
    if (!audioContextRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (!AudioContext) return null
      audioContextRef.current = new AudioContext()
    }
    if (audioContextRef.current.state === 'suspended') audioContextRef.current.resume()
    return audioContextRef.current
  }

  useEffect(() => {
    const preload = async () => {
      const ctx = ensureContext()
      if (!ctx) return
      await Promise.all(tracks.map(async track => {
        try {
          const response = await fetch(track.src)
          const encoded = await response.arrayBuffer()
          const buffer = await ctx.decodeAudioData(encoded.slice(0))
          bufferCacheRef.current.set(track.id, buffer)
        } catch (_) {}
      }))
    }
    preload()

    return () => {
      activeSourcesRef.current.forEach(source => { try { source.stop() } catch (_) {} })
    }
  }, [])

  const stopSources = () => {
    activeSourcesRef.current.forEach(source => { try { source.stop() } catch (_) {} })
    activeSourcesRef.current.clear()
  }

  const startTrack = (track) => {
    setSelected(track)
    setProgress(0)

    const ctx = ensureContext()
    if (!ctx) return

    stopSources()

    const startSource = () => {
      const buffer = bufferCacheRef.current.get(track.id)
      if (!buffer) {
        const audio = audioCacheRef.current.get(track.id) || new Audio(track.src)
        audioCacheRef.current.set(track.id, audio)
        audioRef.current = audio
        audio.loop = loop
        audio.volume = volume / 100
        audio.currentTime = 0
        audio.play().catch(() => {})
      } else {
        const source = ctx.createBufferSource()
        const gain = ctx.createGain()
        source.buffer = buffer
        source.loop = loop
        gain.gain.value = volume / 100
        source.connect(gain).connect(ctx.destination)
        source.onended = () => activeSourcesRef.current.delete(source)
        activeSourcesRef.current.add(source)
        source.start(0)
      }
    }

    startSource()
    setPlaying(true)
  }

  const togglePlay = () => {
    if (!playing) return startTrack(selected)
    stopSources()
    if (audioRef.current) audioRef.current.pause()
    setPlaying(false)
  }

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100
      audioRef.current.loop = loop
    }
  }, [volume, loop])

  useEffect(() => {
    if (!playing) return
    const interval = window.setInterval(() => {
      setProgress(value => value >= 99.5 ? 0 : value + 1)
    }, 100)
    return () => window.clearInterval(interval)
  }, [playing, selected])

  const filtered = category === 'All' ? tracks : tracks.filter(t => t.category === category)

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Icon type="MEGAPHONE" size={22}/></div><span>HORNBLASTER</span></div>
        <nav>{categories.map(cat => <button key={cat} className={category === cat ? 'active' : ''} onClick={() => setCategory(cat)}>{cat}</button>)}</nav>
        <button className="upload"><span>＋</span> Upload</button>
      </header>
      <section className="hero-panel"><div className="hero-copy"><p className="eyebrow">REAL <em>RECORDED</em> SOUNDS</p><h1>MAKE SOME<br/><span>NOISE.</span></h1></div><div className="hero-art"><div className="speed-lines"></div><div className="megaphone"><Icon type="MEGAPHONE" size={160}/></div></div></section>
      <section className="library"><div className="section-heading"><h2>{category === 'All' ? 'Licensed Sounds' : category}</h2><span>{filtered.length} TRACKS</span></div><div className="track-grid">{filtered.map(track => <article key={track.id} className={`track-card ${selected.id === track.id ? 'selected' : ''}`} style={{ '--card': track.color }} onClick={() => startTrack(track)}><div className="card-art"><div className="card-icon"><Icon type={track.icon} size={54}/></div><button className="card-play" aria-label={`Play ${track.name}`} onClick={(e) => { e.stopPropagation(); selected.id === track.id && playing ? togglePlay() : startTrack(track) }}><Icon type={selected.id === track.id && playing ? 'PAUSE' : 'PLAY'} size={26}/></button></div><div className="card-info"><div><h3>{track.name}</h3><p>{track.category} <b>•</b> {track.duration}</p></div></div></article>)}</div></section>
      <footer className="player"><button className="mini-art" style={{ background: selected.color }}><Icon type={selected.icon} size={38}/></button><div className="now-playing"><span>NOW PLAYING</span><strong>{selected.name}</strong></div><div className="controls"><button aria-label="Previous" onClick={() => { const i = tracks.findIndex(t => t.id === selected.id); startTrack(tracks[(i - 1 + tracks.length) % tracks.length]) }}><Icon type="PREV" size={22}/></button><button className="main-play" aria-label={playing ? 'Pause' : 'Play'} onClick={togglePlay}><Icon type={playing ? 'PAUSE' : 'PLAY'} size={24}/></button><button aria-label="Next" onClick={() => { const i = tracks.findIndex(t => t.id === selected.id); startTrack(tracks[(i + 1) % tracks.length]) }}><Icon type="NEXT" size={22}/></button></div><button className={`loop-toggle ${loop ? 'active' : ''}`} aria-label="Toggle loop" aria-pressed={loop} onClick={() => setLoop(v => !v)}>LOOP</button><div className="timeline"><span>0:00</span><input aria-label="Track progress" type="range" min="0" max="100" value={progress} onChange={e => { const v=Number(e.target.value); if(audioRef.current?.duration){audioRef.current.currentTime=audioRef.current.duration*v/100; setProgress(v)} }}/><span>{selected.duration}</span></div><div className="volume"><Icon type="SOUND" size={22}/><input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))}/></div></footer>
    </main>
  )
}

export default App