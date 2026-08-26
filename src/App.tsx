import { useEffect, useRef, useState } from 'react';
import { LocalAudioEngine, type AudioMode } from './lib/audio';
import { demoAudio, smoothFrame, type AudioFrame } from './lib/visualMath';
import { VisualCanvas, type VisualCanvasHandle } from './VisualCanvas';
import { defaultSettings, type Palette, type Settings, type VisualFamily } from './types';

const STORAGE_KEY = '13os:bassliquid:settings:v1';
const emptyFrame: AudioFrame = { bass: 0, mids: 0, highs: 0, energy: 0, beat: 0 };

function loadSettings(): Settings {
  try { return { ...defaultSettings, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }; } catch { return defaultSettings; }
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [mode, setMode] = useState<AudioMode>('demo');
  const [status, setStatus] = useState('DEMO SIGNAL ACTIVE');
  const frameRef = useRef<AudioFrame>({ ...emptyFrame });
  const engineRef = useRef(new LocalAudioEngine());
  const canvasRef = useRef<VisualCanvasHandle>(null);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); }, [settings]);
  useEffect(() => {
    let id = 0;
    const tick = (now: number) => {
      const next = mode === 'demo' ? demoAudio(now / 1000, settings.intensity) : engineRef.current.read() ?? emptyFrame;
      frameRef.current = smoothFrame(frameRef.current, next, settings.smoothing);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [mode, settings.intensity, settings.smoothing]);
  useEffect(() => () => engineRef.current.stop(), []);

  const patch = <K extends keyof Settings>(key: K, value: Settings[K]) => setSettings((current) => ({ ...current, [key]: value }));
  const enableMic = async () => {
    try { await engineRef.current.useMicrophone(); setMode('microphone'); setStatus('MICROPHONE // LOCAL ONLY'); }
    catch { setStatus('MICROPHONE BLOCKED — USING DEMO'); setMode('demo'); }
  };
  const loadFile = async (file?: File) => {
    if (!file) return;
    try { await engineRef.current.useFile(file); setMode('file'); setStatus(`${file.name.toUpperCase()} // LOCAL`); }
    catch { setStatus('FILE COULD NOT PLAY — USING DEMO'); setMode('demo'); }
  };
  const useDemo = () => { engineRef.current.stop(); setMode('demo'); setStatus('DEMO SIGNAL ACTIVE'); };

  return <main className="shell">
    <header><div className="brand"><span className="sigil">13</span><div><p>13OS EXPERIMENTAL INSTRUMENT</p><h1>BASS<span>LIQUID</span></h1></div></div><div className="status"><i />{status}</div></header>
    <section className="workspace">
      <aside className="panel">
        <Section title="01 // SIGNAL">
          <div className="button-grid"><button className={mode === 'demo' ? 'active' : ''} onClick={useDemo}>DEMO</button><button className={mode === 'microphone' ? 'active' : ''} onClick={enableMic}>MIC</button></div>
          <label className={`file-button ${mode === 'file' ? 'active' : ''}`}>LOAD AUDIO<input type="file" accept="audio/*" onChange={(event) => void loadFile(event.target.files?.[0])} /></label>
          <small>Audio never leaves this device.</small>
        </Section>
        <Section title="02 // MATERIAL">
          <Choice label="RIPPLE TANK" active={settings.family === 'ripple'} onClick={() => patch('family', 'ripple')} />
          <Choice label="FERRO BLOOM" active={settings.family === 'ferro'} onClick={() => patch('family', 'ferro')} />
        </Section>
        <Section title="03 // RESPONSE">
          <Range label="INTENSITY" value={settings.intensity} onChange={(value) => patch('intensity', value)} />
          <Range label="SMOOTHING" value={settings.smoothing} onChange={(value) => patch('smoothing', value)} />
        </Section>
      </aside>
      <section className="stage"><div className="preview"><VisualCanvas ref={canvasRef} settings={settings} frameRef={frameRef} /><div className="scanline" /></div><p>1080 × 1920 // LIVE CANVAS</p></section>
      <aside className="panel right-panel">
        <Section title="04 // SPECTRUM"><div className="palettes">{(['acid','blood','ice','mono'] as Palette[]).map((palette) => <button key={palette} aria-label={palette} title={palette} className={`palette ${palette} ${settings.palette === palette ? 'active' : ''}`} onClick={() => patch('palette', palette)} />)}</div></Section>
        <Section title="05 // SEED"><label className="field"><span>IDENTIFIER</span><input value={settings.seed} maxLength={32} onChange={(event) => patch('seed', event.target.value.toUpperCase())} /></label><button className="wide" onClick={() => patch('seed', Math.random().toString(36).slice(2, 10).toUpperCase())}>REROLL SEED</button></Section>
        <Section title="06 // OUTPUT"><button className="export" onClick={() => canvasRef.current?.snapshot()}>CAPTURE PNG <b>↗</b></button><small>Full-resolution 9:16 snapshot.</small></Section>
        <div className="system-note"><strong>LOCAL PROCESS</strong><p>No cloud. No account. No bullshit.</p></div>
      </aside>
    </section>
    <footer><span>BASSLIQUID v0.1</span><span>13TH ONI // SIGNAL LAB</span><span>CANVAS2D FALLBACK</span></footer>
  </main>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) { return <section className="control-section"><h2>{title}</h2>{children}</section>; }
function Choice({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) { return <button className={`choice ${active ? 'active' : ''}`} onClick={onClick}><span>{label}</span><i /></button>; }
function Range({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) { return <label className="range"><span>{label}<b>{Math.round(value * 100)}</b></span><input type="range" min="0" max="1" step="0.01" value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>; }
