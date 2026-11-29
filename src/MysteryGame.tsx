import { useEffect, useMemo, useRef, useState } from 'react';

type Progress = {
  heard947: boolean;
  heard1013: boolean;
  puzzleSolved: boolean;
  hasKey: boolean;
  boxOpened: boolean;
  firstFrequency: string;
  secondFrequency: string;
  finalImageRevealed: boolean;
  soundEnabled: boolean;
  reducedMotion: boolean;
};

type EndingPhase = 'idle' | 'flicker' | 'darken' | 'blackout' | 'lost';
type Channel = '947' | '1013';

const SAVE_KEY = 'last-transmission-mystery-v1';
const KNOWN_ROUTES = ['/', '/puzzle', '/evidence-room', '/final'];
const FRESH_PROGRESS: Progress = {
  heard947: false, heard1013: false, puzzleSolved: false, hasKey: false,
  boxOpened: false, firstFrequency: '', secondFrequency: '',
  finalImageRevealed: false, soundEnabled: true, reducedMotion: false,
};
const TRANSMISSIONS: Record<Channel, string> = {
  '947': 'Mara. If the needle lands on nine four seven, do not call the station. I broke the red dial before he came back. The boy’s photograph is under the clock. Something is caught in its crease. Please do not say my name.',
  '1013': 'I heard her at two thirteen. The clock stopped before the line went dead. Two frequencies. One room. Look at who was still inside when the signal ended.',
};
const EVIDENCE = [
  { id: 'heard947', label: '94.7 MHz / Mara’s warning', detail: 'A broken red dial. A photograph under the stopped clock.' },
  { id: 'heard1013', label: '101.3 MHz / The second voice', detail: 'Someone was still inside the station when the transmission ended.' },
  { id: 'puzzleSolved', label: 'The lost boy / recovered photograph', detail: 'Eight pieces restored. A faint writing mark appears on the reverse.' },
  { id: 'hasKey', label: 'Old iron key', detail: 'Recovered from behind the photograph.' },
  { id: 'boxOpened', label: 'Handwritten box note', detail: 'Someone in the station knows what happened.' },
  { id: 'finalImageRevealed', label: 'Final station photograph', detail: 'The stopped clock reads 2:13. The night engineer was still there.' },
] as const;

function readProgress(): Progress {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SAVE_KEY) || '{}') as Partial<Progress>;
    return { ...FRESH_PROGRESS, ...saved };
  } catch {
    return { ...FRESH_PROGRESS };
  }
}

function allTransmissionsHeard(progress: Progress) {
  return progress.heard947 && progress.heard1013;
}

function canOpenRoute(path: string, progress: Progress) {
  if (path === '/' || !KNOWN_ROUTES.includes(path)) return true;
  if (path === '/puzzle') return allTransmissionsHeard(progress);
  if (path === '/evidence-room') return progress.puzzleSolved && progress.hasKey;
  if (path === '/final') return progress.boxOpened;
  return false;
}

function lastUnlockedRoute(progress: Progress) {
  if (progress.boxOpened) return '/final';
  if (progress.puzzleSolved && progress.hasKey) return '/evidence-room';
  if (allTransmissionsHeard(progress)) return '/puzzle';
  return '/';
}

function initialRoute(progress: Progress) {
  const requested = window.location.pathname;
  return canOpenRoute(requested, progress) ? requested : lastUnlockedRoute(progress);
}

function shufflePieces() {
  const pieces = [0, 1, 2, 3, 4, 5, 6, 7];
  for (let i = pieces.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }
  if (pieces.every((piece, index) => piece === index)) [pieces[0], pieces[1]] = [pieces[1], pieces[0]];
  return pieces;
}

function CaseMark() {
  return <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4v32M4 20h32M8.7 8.7l22.6 22.6m0-22.6L8.7 31.3" /><circle cx="20" cy="20" r="5.5" /><circle className="brand-core" cx="20" cy="20" r="1.5" /></svg>;
}

function CaseMasthead({ progress, onSound, onMotion }: {
  progress: Progress;
  onSound: () => void;
  onMotion: () => void;
}) {
  const found = EVIDENCE.filter((item) => progress[item.id]).length;
  return <header className="masthead mystery-masthead">
    <a className="brand" href="/" aria-label="Return to the radio station"><CaseMark /><span className="brand-type"><strong>NAO</strong><small>NIGHT ADDRESS OFFICE</small></span></a>
    <div className="masthead-center"><span className="micro-label">COLD CASE / FILE 04—A</span><span className="masthead-rule" /></div>
    <div className="mystery-tools">
      <details className="evidence-inventory">
        <summary aria-label={'Open evidence inventory, ' + found + ' of 6 recovered'}><span className="inventory-stamp">CASE FILE</span><span className="inventory-count">{found}/6</span></summary>
        <div className="inventory-panel"><div className="inventory-heading"><span>PROPERTY ROOM / EVIDENCE LOG</span><span>{found} RECOVERED</span></div>
          <ol>{EVIDENCE.map((item) => {
            const collected = progress[item.id];
            return <li key={item.id} className={collected ? 'evidence-collected' : ''}><span className="evidence-status">{collected ? '✓' : '—'}</span><div><strong>{collected ? item.label : 'SEALED EVIDENCE'}</strong><small>{collected ? item.detail : 'Recover this item to open its record.'}</small></div></li>;
          })}</ol>
        </div>
      </details>
      <button className="utility-button" type="button" onClick={onSound} aria-pressed={!progress.soundEnabled}>{progress.soundEnabled ? 'SOUND ON' : 'MUTED'}</button>
      <button className="utility-button motion-toggle" type="button" onClick={onMotion} aria-pressed={progress.reducedMotion}>{progress.reducedMotion ? 'CALM' : 'MOTION'}</button>
    </div>
  </header>;
}

function NewspaperIntro({ onEnter }: { onEnter: () => void }) {
  return <div className="case-intro mystery-intro" role="dialog" aria-modal="true" aria-labelledby="case-title">
    <article className="newspaper">
      <div className="paper-topline"><span>THE NIGHT EDITION</span><span>EXTRA • NOVEMBER 04, 1993 • ONE PAGE</span></div><div className="paper-rule" />
      <p className="paper-kicker">MUNICIPAL RECORD / MISSING PERSONS & PLACES</p>
      <h2 id="case-title">AN ENTIRE<br /><em>STREET VANISHES</em></h2>
      <p className="paper-deck">Bellwether Lane erased from every map. A ten-year-old boy and the station’s night clerk are still missing.</p>
      <div className="paper-columns"><div className="paper-photo" aria-label="Illustration of an empty street at night"><span>WARD 7 / 2:13 A.M.</span><i>NO ROAD<br />NO RECORD<br />NO RETURN</i></div><div className="paper-story">
        <p><b>WARD 7, 2:13 A.M.</b> — Residents heard a broadcast beneath the storm. By sunrise, the street, its signs, and the municipal file had disappeared.</p>
        <p>Ten-year-old Eli Bell was last seen near the old radio station. Night clerk Mara Vale left a shift log that ends mid-sentence.</p>
        <blockquote>“If anyone can hear this, find the narrow band that holds.”</blockquote>
        <p className="paper-byline">FILE 04—A / THE LAST TRANSMISSION</p>
      </div></div>
      <div className="paper-rule paper-rule-bottom" />
      <button className="enter-broadcast" type="button" autoFocus onClick={onEnter}>OPEN THE CASE FILE <span aria-hidden="true">→</span></button>
      <p className="paper-footnote">THE RECEIVER IS SILENT UNTIL YOU TURN IT ON. HEADPHONES RECOMMENDED.</p>
    </article>
  </div>;
}

function EvidenceDrawer({ progress }: { progress: Progress }) {
  const found = EVIDENCE.filter((item) => progress[item.id]).length;
  return <details className="case-evidence-drawer"><summary>OPEN CASE INVENTORY <span>{found} / 6 RECOVERED</span></summary><ol>
    {EVIDENCE.map((item) => <li key={item.id} className={progress[item.id] ? 'evidence-collected' : ''}><b>{progress[item.id] ? '✓' : '—'}</b><div><strong>{progress[item.id] ? item.label : 'SEALED EVIDENCE'}</strong><span>{progress[item.id] ? item.detail : 'Not recovered yet.'}</span></div></li>)}
  </ol></details>;
}

function MysteryGame() {
  const initialProgress = useMemo(readProgress, []);
  const [progress, setProgress] = useState<Progress>(initialProgress);
  const [route, setRoute] = useState(() => initialRoute(initialProgress));
  const [notice, setNotice] = useState(() => {
    const requested = window.location.pathname;
    return KNOWN_ROUTES.includes(requested) && !canOpenRoute(requested, initialProgress) ? 'THIS FILE IS SEALED. THE EVIDENCE IS INCOMPLETE.' : '';
  });
  const [introOpen, setIntroOpen] = useState(() => window.location.pathname === '/');
  const [radioOn, setRadioOn] = useState(false);
  const [frequency, setFrequency] = useState(880);
  const [voiceStatus, setVoiceStatus] = useState('RECEIVER POWERED DOWN');
  const [endingPhase, setEndingPhase] = useState<EndingPhase>(initialProgress.finalImageRevealed ? 'lost' : 'idle');
  const audioContextRef = useRef<AudioContext | null>(null);
  const staticRef = useRef<{ source: AudioBufferSourceNode; filter: BiquadFilterNode; gain: GainNode } | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const speechActiveRef = useRef(false);
  const currentChannelRef = useRef<Channel | ''>('');
  const screamPlayedRef = useRef(false);

  const isMissing = route !== '/' && !KNOWN_ROUTES.includes(route);
  const signal = Math.max(3, Math.round(100 * Math.exp(-((Math.abs(frequency - 947) / 28) ** 2))));
  const currentChannel: Channel | '' = Math.abs(frequency - 947) <= 1 ? '947' : Math.abs(frequency - 1013) <= 1 ? '1013' : '';

  function updateProgress(change: Partial<Progress>) {
    setProgress((current) => ({ ...current, ...change }));
  }

  useEffect(() => {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    if (KNOWN_ROUTES.includes(window.location.pathname) && window.location.pathname !== route) {
      window.history.replaceState({}, '', route);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const requested = window.location.pathname;
      if (KNOWN_ROUTES.includes(requested) && !canOpenRoute(requested, progress)) {
        const safePath = lastUnlockedRoute(progress);
        window.history.replaceState({}, '', safePath);
        setRoute(safePath);
        setNotice('THIS FILE IS SEALED. THE EVIDENCE IS INCOMPLETE.');
      } else {
        setRoute(requested);
        setNotice('');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [progress]);

  function navigate(path: string) {
    if (!canOpenRoute(path, progress)) {
      setNotice('THIS FILE IS SEALED. RECOVER THE MISSING EVIDENCE FIRST.');
      return;
    }
    window.history.pushState({}, '', path);
    setRoute(path);
    setNotice('');
    setIntroOpen(false);
    window.scrollTo({ top: 0, behavior: progress.reducedMotion ? 'instant' : 'smooth' });
  }

  function getAudioContext() {
    if (audioContextRef.current) {
      if (audioContextRef.current.state === 'suspended') void audioContextRef.current.resume();
      return audioContextRef.current;
    }
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      audioContextRef.current = new AudioContextClass();
      return audioContextRef.current;
    } catch {
      return null;
    }
  }

  function startStatic() {
    if (!progress.soundEnabled || staticRef.current) return;
    const context = getAudioContext();
    if (!context) {
      setVoiceStatus('AUDIO UNAVAILABLE / TRANSCRIPT READY');
      return;
    }
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = (Math.random() * 2 - 1) * 0.4;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = 700 + ((frequency - 880) / 200) * 2200;
    filter.Q.value = 0.65;
    gain.gain.value = 0.035;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start();
    staticRef.current = { source, filter, gain };
  }

  function stopStatic() {
    const current = staticRef.current;
    if (!current || !audioContextRef.current) return;
    const context = audioContextRef.current;
    current.gain.gain.setTargetAtTime(0, context.currentTime, 0.06);
    window.setTimeout(() => { try { current.source.stop(); } catch { /* already stopped */ } }, 260);
    staticRef.current = null;
  }

  function playSound(kind: 'key' | 'unlock' | 'solve' | 'reveal' | 'scream') {
    if (!progress.soundEnabled) return;
    const context = getAudioContext();
    if (!context) return;
    if (kind === 'scream') {
      const now = context.currentTime;
      const duration = 2.65;
      const voice = context.createGain();
      const master = context.createGain();
      const compressor = context.createDynamicsCompressor();
      const shaper = context.createWaveShaper();
      const curve = new Float32Array(257);
      for (let index = 0; index < curve.length; index += 1) {
        const sample = (index * 2) / (curve.length - 1) - 1;
        curve[index] = Math.tanh(sample * 2.8);
      }
      shaper.curve = curve;
      compressor.threshold.value = -23;
      compressor.ratio.value = 5;
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.42, now + 0.24);
      master.gain.setValueAtTime(0.36, now + 1.35);
      master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      voice.gain.setValueAtTime(0.0001, now);
      voice.gain.linearRampToValueAtTime(0.9, now + 0.16);
      voice.gain.setValueAtTime(0.75, now + 1.42);
      voice.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      // Harmonic vocal source and moving formants make a strained open-vowel cry.
      const source = context.createOscillator();
      const subharmonic = context.createOscillator();
      const vibrato = context.createOscillator();
      const vibratoDepth = context.createGain();
      const sourceMix = context.createGain();
      source.type = 'sawtooth';
      source.frequency.setValueAtTime(285, now);
      source.frequency.exponentialRampToValueAtTime(760, now + 0.62);
      source.frequency.exponentialRampToValueAtTime(515, now + 1.48);
      source.frequency.exponentialRampToValueAtTime(330, now + duration);
      subharmonic.type = 'triangle';
      subharmonic.frequency.setValueAtTime(142, now);
      subharmonic.frequency.exponentialRampToValueAtTime(380, now + 0.62);
      subharmonic.frequency.exponentialRampToValueAtTime(165, now + duration);
      vibrato.type = 'sine';
      vibrato.frequency.setValueAtTime(5.4, now);
      vibratoDepth.gain.setValueAtTime(7, now);
      vibratoDepth.gain.linearRampToValueAtTime(24, now + 0.5);
      vibrato.connect(vibratoDepth);
      vibratoDepth.connect(source.detune);
      vibratoDepth.connect(subharmonic.detune);
      source.connect(sourceMix);
      subharmonic.connect(sourceMix);
      sourceMix.gain.value = 0.7;
      const formants = [
        { frequency: 780, q: 2.6, gain: 1 },
        { frequency: 1280, q: 3.2, gain: 0.72 },
        { frequency: 2680, q: 4.5, gain: 0.28 },
      ];
      for (const formant of formants) {
        const filter = context.createBiquadFilter();
        const layer = context.createGain();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(formant.frequency, now);
        filter.frequency.linearRampToValueAtTime(formant.frequency * 1.28, now + 0.6);
        filter.frequency.linearRampToValueAtTime(formant.frequency * 0.86, now + 1.5);
        filter.Q.value = formant.q;
        layer.gain.value = formant.gain;
        sourceMix.connect(filter);
        filter.connect(layer);
        layer.connect(voice);
      }

      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) samples[index] = (Math.random() * 2 - 1) * (0.55 + Math.random() * 0.45);
      const breath = context.createBufferSource();
      const breathFilter = context.createBiquadFilter();
      const breathGain = context.createGain();
      breath.buffer = buffer;
      breathFilter.type = 'bandpass';
      breathFilter.frequency.setValueAtTime(1850, now);
      breathFilter.frequency.exponentialRampToValueAtTime(720, now + duration);
      breathFilter.Q.value = 0.8;
      breathGain.gain.setValueAtTime(0.0001, now);
      breathGain.gain.linearRampToValueAtTime(0.2, now + 0.18);
      breathGain.gain.setValueAtTime(0.1, now + 1.5);
      breathGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      breath.connect(breathFilter);
      breathFilter.connect(breathGain);
      breathGain.connect(master);
      voice.connect(shaper);
      shaper.connect(master);
      master.connect(compressor);
      compressor.connect(context.destination);
      source.start(now); source.stop(now + duration);
      subharmonic.start(now); subharmonic.stop(now + duration);
      vibrato.start(now); vibrato.stop(now + duration);
      breath.start(now); breath.stop(now + duration);
      return;
    }
    const notes = kind === 'solve' ? [440, 554, 659] : kind === 'unlock' ? [196, 294] : kind === 'key' ? [440, 370] : [730, 510];
    notes.forEach((note, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = kind === 'reveal' ? 'square' : 'sine';
      oscillator.frequency.value = note;
      const start = context.currentTime + index * 0.12;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(start); oscillator.stop(start + 0.32);
    });
  }

  function speakChannel(channel: Channel) {
    if (!progress.soundEnabled || !('speechSynthesis' in window)) {
      setVoiceStatus('TRANSCRIPT AVAILABLE / SOUND REQUIRED TO LOG');
      return;
    }
    stopStatic();
    window.speechSynthesis.cancel();
    speechActiveRef.current = true;
    currentChannelRef.current = channel;
    const voices = window.speechSynthesis.getVoices();
    const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'));
    const firstVoice = english.find((voice) => /female|samantha|victoria|karen|zira|aria|jenny|susan|moira|fiona/i.test(voice.name)) ?? english[0] ?? voices[0];
    const secondVoice = english.find((voice) => voice !== firstVoice && /male|david|mark|daniel|george|james|guy/i.test(voice.name)) ?? english.find((voice) => voice !== firstVoice) ?? firstVoice;
    const utterance = new SpeechSynthesisUtterance(TRANSMISSIONS[channel]);
    utterance.rate = channel === '947' ? 0.91 : 0.82;
    utterance.pitch = channel === '947' ? 1.2 : 0.76;
    utterance.volume = 0.95;
    const voice = channel === '947' ? firstVoice : secondVoice;
    if (voice) utterance.voice = voice;
    setVoiceStatus(channel === '947' ? 'INCOMING / VOICE 01' : 'INCOMING / VOICE 02');
    utterance.onend = () => {
      speechActiveRef.current = false;
      currentChannelRef.current = '';
      setVoiceStatus('TRANSMISSION COMPLETE');
      updateProgress(channel === '947' ? { heard947: true } : { heard1013: true });
    };
    utterance.onerror = () => {
      speechActiveRef.current = false;
      currentChannelRef.current = '';
      setVoiceStatus('TRANSMISSION INTERRUPTED / RETUNE TO REPLAY');
    };
    speechTimerRef.current = window.setTimeout(() => {
      speechTimerRef.current = null;
      if (radioOn && progress.soundEnabled) window.speechSynthesis.speak(utterance);
    }, 120);
  }

  useEffect(() => {
    if (route !== '/' || !radioOn) return;
    const heard = currentChannel === '947' ? progress.heard947 : currentChannel === '1013' ? progress.heard1013 : false;
    if (currentChannel && !heard) {
      if (currentChannelRef.current !== currentChannel) speakChannel(currentChannel);
      return;
    }
    if (!currentChannel && speechActiveRef.current) {
      if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
      window.speechSynthesis.cancel();
      speechActiveRef.current = false;
      currentChannelRef.current = '';
      setVoiceStatus('STATIC / SEARCHING');
      startStatic();
    } else if (!currentChannel) {
      if (progress.soundEnabled && !speechActiveRef.current) startStatic();
      setVoiceStatus(progress.soundEnabled ? 'STATIC / SEARCHING' : 'MUTED / TRANSCRIPT READY');
    }
  }, [route, radioOn, frequency, progress.heard947, progress.heard1013, progress.soundEnabled]);

  useEffect(() => {
    if (staticRef.current && audioContextRef.current) {
      const sweep = 700 + ((frequency - 880) / 200) * 2200;
      staticRef.current.filter.frequency.setTargetAtTime(sweep, audioContextRef.current.currentTime, 0.08);
    }
  }, [frequency]);

  useEffect(() => {
    if (progress.soundEnabled) return;
    stopStatic();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speechActiveRef.current = false;
    currentChannelRef.current = '';
    if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = null;
    setVoiceStatus('MUTED / TRANSCRIPT READY');
  }, [progress.soundEnabled]);

  useEffect(() => () => {
    stopStatic();
    if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (audioContextRef.current) void audioContextRef.current.close();
  }, []);

  useEffect(() => {
    if (route !== '/final' || endingPhase === 'idle' || endingPhase === 'lost') return;
    const next: Record<Exclude<EndingPhase, 'idle' | 'lost'>, { phase: EndingPhase; delay: number }> = {
      flicker: { phase: 'darken', delay: 1750 },
      darken: { phase: 'blackout', delay: 1450 },
      blackout: { phase: 'lost', delay: 3100 },
    };
    if (endingPhase === 'blackout' && !screamPlayedRef.current) {
      screamPlayedRef.current = true;
      playSound('scream');
    }
    const timer = window.setTimeout(() => setEndingPhase(next[endingPhase].phase), next[endingPhase].delay);
    return () => window.clearTimeout(timer);
  }, [route, endingPhase]);

  function togglePower() {
    if (radioOn) {
      stopStatic();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      speechActiveRef.current = false;
      currentChannelRef.current = '';
      if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
      setRadioOn(false);
      setVoiceStatus('RECEIVER POWERED DOWN');
    } else {
      setRadioOn(true);
      if (progress.soundEnabled) startStatic();
      setVoiceStatus(progress.soundEnabled ? 'STATIC / SEARCHING' : 'MUTED / TRANSCRIPT READY');
    }
  }

  function tune(nextFrequency: number) {
    if (!radioOn) return;
    setFrequency(nextFrequency);
  }

  const missingMessage = isMissing ? 'We couldn’t find ' + route + '. The Night Address Office has one carrier left. It may know the way home.' : '';
  const transcript = currentChannel ? TRANSMISSIONS[currentChannel] : '';
  const noticeNode = notice && <p className="game-notice" role="status">{notice}</p>;
  const isEnding = route === '/final' && endingPhase !== 'idle';
  if (isEnding && endingPhase === 'lost') return <main className="mystery-blackout" aria-label="Signal lost"><span>SIGNAL LOST.</span><button type="button" onClick={() => window.location.assign('/lost-signal')}>FOLLOW THE SIGNAL OUT <b aria-hidden="true">↗</b></button></main>;

  return <main className={'page-shell mystery-shell' + (progress.reducedMotion ? ' reduced-motion' : '') + (isEnding ? ' ending ending-' + endingPhase : '')}>
    {isEnding ? <>
      {['flicker', 'darken'].includes(endingPhase) && <div className="final-corruption" role="status"><p>404-ERROR-U LOST</p><small>CASE IDENTIFICATION / ELIAS VENN / NIGHT ENGINEER</small></div>}
      <div className="ending-fuzz" aria-hidden="true" />
    </> : <>
      <CaseMasthead progress={progress} onSound={() => updateProgress({ soundEnabled: !progress.soundEnabled })} onMotion={() => updateProgress({ reducedMotion: !progress.reducedMotion })} />
      {noticeNode}
      {(route === '/' || isMissing) && <section className="intro mystery-introduction" aria-labelledby="page-title">
        <div className="intro-kicker"><span className="red-slash" /> FILE 04—A <span className="kicker-divider">/</span> THE LAST TRANSMISSION</div>
        {isMissing ? <>
          <p className="eyebrow"><span className="error-index">404</span> ROUTE NOT IN THE NIGHT LEDGER</p>
          <h1 id="page-title">This address<br /><em>fell off the map.</em></h1>
          <p className="intro-copy">{missingMessage}</p>
        </> : <>
          <p className="eyebrow"><span className="home-index">OPEN CASE</span> AFTER-HOURS INVESTIGATION</p>
          <h1 id="page-title">The office is gone.<br /><em>The signal stayed.</em></h1>
          <p className="intro-copy">A child and a night clerk vanished with Bellwether Lane. The station log stops at 2:13 A.M. Power up the receiver. Find the voices the official record erased.</p>
        </>}
      </section>}

      {(route === '/' || isMissing) && <section className="console-layout mystery-console" aria-label="Night Address Office receiver">
        <div className="receiver-wrap">
          <div className="receiver-topline"><span>NAO // FIELD RECEIVER 07</span><span className="serial">NO. 11–04–93</span></div>
          <div className="receiver">
            <div className="receiver-screw screw-one" /><div className="receiver-screw screw-two" />
            <div className="receiver-head">
              <div className="receiver-title"><span className="receiver-emblem">N</span><div><strong>THE NIGHT OFFICE</strong><small>PUBLIC WAYFINDING / EST. 1948</small></div></div>
              <div className={'recording' + (radioOn ? ' recording-on' : '')}><span className="recording-light" />{!radioOn ? 'POWER OFF' : currentChannel ? 'INCOMING' : 'LISTENING'}</div>
            </div>
            <div className="receiver-body">
              <div className="meter-column">
                <div className="meter-heading"><span>FIELD STRENGTH</span><span>{String(signal).padStart(2, '0')}%</span></div>
                <div className="meter" role="meter" aria-label="Signal strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={signal}>{Array.from({ length: 16 }, (_, index) => <span key={index} className={index < Math.round(signal / 100 * 16) ? 'meter-bar lit' : 'meter-bar'} />)}</div>
                <div className="meter-caption"><span>NOISE</span><span>LOCK</span></div>
                <div className="signal-note"><span className="signal-note-mark">{radioOn ? currentChannel ? '●' : '◌' : '○'}</span><span>{!radioOn ? 'NO POWER' : currentChannel ? 'CARRIER FOUND' : 'SCANNING'}</span></div>
              </div>
              <div className={'dial-window' + (currentChannel ? ' dial-locked' : '')}>
                <div className="dial-head"><span>SHORTWAVE / BAND A</span><span>MHz</span></div>
                <div className="dial-scale" aria-hidden="true"><div className="scale-numbers"><span>88</span><span>92</span><span>96</span><span>100</span><span>104</span><span>108</span></div><div className="scale-track"><div className="scale-ticks" /><div className="scale-needle" style={{ left: ((frequency - 880) / 200 * 100) + '%' }} /></div><div className="scale-markers"><span>FM / NIGHT SERVICE</span><span>88—108</span></div></div>
                <div className="frequency-readout"><span className="frequency-label">TUNED FREQUENCY</span><div><span className="frequency-digits">{(frequency / 10).toFixed(1)}</span><span className="frequency-unit">MHz</span></div></div>
                <label className="sr-only" htmlFor="frequency">Tune from 88.0 to 108.0 MHz. Important signals are at 94.7 and 101.3 MHz.</label>
                <input id="frequency" className="frequency-slider" type="range" min="880" max="1080" step="1" value={frequency} disabled={!radioOn} onChange={(event) => tune(Number(event.target.value))} aria-describedby="tuning-help" />
                <div className="dial-hint" id="tuning-help"><span className="hint-arrow">↔</span> {radioOn ? currentChannel ? 'THE CARRIER HOLDS. LISTEN TO THE END.' : 'FOLLOW THE NEEDLE. STOP WHEN THE CARRIER HOLDS.' : 'POWER ON THE RECEIVER TO BEGIN LISTENING.'}</div>
              </div>
            </div>
            <div className="receiver-controls">
              <button className={'tune-button' + (radioOn ? ' radio-powered' : '')} type="button" onClick={togglePower} aria-pressed={radioOn}><span className="button-icon" aria-hidden="true">{radioOn ? '◉' : '⏻'}</span><span>{radioOn ? 'TURN RADIO OFF' : 'TURN RADIO ON'}</span><span className="button-arrow" aria-hidden="true">{radioOn ? '◌' : '↗'}</span></button>
              <button className="reset-button" type="button" onClick={() => { stopStatic(); if ('speechSynthesis' in window) window.speechSynthesis.cancel(); setFrequency(880); setRadioOn(false); setVoiceStatus('RECEIVER POWERED DOWN'); }}>RESET DIAL <span aria-hidden="true">↺</span></button>
              <div className="control-caption"><span>{radioOn ? 'TURN THE FREQUENCY' : 'RECEIVER POWERED DOWN'}</span><span>{voiceStatus}</span></div>
            </div>
            <div className="receiver-screw screw-three" /><div className="receiver-screw screw-four" />
          </div>
          <div className="receiver-foot"><span>PROPERTY OF THE MUNICIPAL NIGHT ADDRESS OFFICE</span><span>IF FOUND, LEAVE THE LIGHT ON</span></div>
        </div>

        <aside className="transmission mystery-transmission" aria-labelledby="transmission-title">
          <div className="transmission-head"><div><span className="micro-label">{currentChannel ? 'INCOMING / LIVE CARRIER' : 'INCOMING / ARCHIVE 01'}</span><h2 id="transmission-title">{currentChannel === '947' ? 'Mara’s last warning' : currentChannel === '1013' ? 'The voice at 2:13' : 'Last known message'}</h2></div><span className={'archive-stamp' + (currentChannel ? ' stamp-open' : '')}>{currentChannel ? 'LIVE' : 'SEALED'}</span></div>
          <div className={'waveform' + (radioOn ? ' waveform-live' : '')} aria-hidden="true">{Array.from({ length: 44 }, (_, index) => <span key={index} style={{ height: (11 + ((index * 19 + 7) % 26) + (index % 5 === 0 ? 8 : 0)) + 'px', animationDelay: ((index % 11) * -0.12) + 's' }} />)}</div>
          <div className="message-meta"><span>{currentChannel === '947' ? '94.7 MHz' : currentChannel === '1013' ? '101.3 MHz' : '— —.— MHz'}</span><span>{currentChannel ? 'LISTEN TO THE END' : 'AWAITING LOCK'}</span></div>
          <div className="message-copy" aria-live="polite" aria-atomic="true"><span className="message-mark">{currentChannel ? '“' : '···'}</span><p>{!radioOn ? 'The receiver is cold. Turn it on to hear the night band.' : currentChannel ? transcript : 'Carrier drift. The office log ends mid-sentence. Find the narrow band that holds.'}</p></div>
          {currentChannel && (currentChannel === '947' ? progress.heard947 : progress.heard1013) && <p className="heard-stamp">TRANSMISSION LOGGED / {currentChannel} MHz</p>}
          <div className="transmission-bottom"><span><i className="tiny-square" /> {progress.heard947 ? '94.7 LOGGED' : '94.7 UNHEARD'} <b>·</b> {progress.heard1013 ? '101.3 LOGGED' : '101.3 UNHEARD'}</span><span>LOCAL SET / 07</span></div>
        </aside>
      </section>}

      {(route === '/' || isMissing) && <section className="escape-row mystery-next-row" aria-label="Investigation progression">
        <div className="escape-copy"><div><strong>{allTransmissionsHeard(progress) ? 'Both voices are in the log.' : 'The case is not closed.'}</strong><span>{allTransmissionsHeard(progress) ? 'A photograph surfaced behind the station clock.' : 'Tune both 94.7 and 101.3 MHz and listen until each recording ends.'}</span></div></div>
        {allTransmissionsHeard(progress) ? <div className="unlocked-evidence"><img src="/assets/lost-boy-evidence.png" alt="Recovered monochrome photograph of a boy standing alone in the abandoned station" /><button className="home-link" type="button" onClick={() => navigate('/puzzle')}>NEXT TRANSMISSION <span aria-hidden="true">→</span></button></div> : <button className="home-link" type="button" disabled aria-describedby="both-required">EVIDENCE SEALED <span aria-hidden="true">· ·</span></button>}
      </section>}
      {!allTransmissionsHeard(progress) && (route === '/' || isMissing) && <p className="locked-hint" id="both-required">BOTH VOICES MUST FINISH BEFORE THE PHOTOGRAPH CAN BE RECOVERED.</p>}

      {route === '/puzzle' && <PuzzleStage progress={progress} onSolve={() => {
        updateProgress({ puzzleSolved: true, hasKey: true });
        playSound('solve');
      }} onNext={() => navigate('/evidence-room')} playSound={playSound} />}
      {route === '/evidence-room' && <BoxStage progress={progress} onOpen={() => updateProgress({ boxOpened: true })} onNext={() => navigate('/final')} playSound={playSound} />}
      {route === '/final' && <FinalStage progress={progress} onChange={(change) => updateProgress(change)} onReveal={() => {
        updateProgress({ finalImageRevealed: true });
        setEndingPhase('flicker');
        playSound('reveal');
      }} />}

      <EvidenceDrawer progress={progress} />
      <footer className="page-footer mystery-footer"><span>THE NIGHT ADDRESS OFFICE <b>·</b> FILE 04—A</span><span>NO PAGE / NO PANIC <i>✳</i> WE KEEP A LIGHT ON</span><a href="/" onClick={(event) => { event.preventDefault(); navigate('/'); }}>RETURN TO THE STATION <span aria-hidden="true">↗</span></a></footer>
      {introOpen && route === '/' && <NewspaperIntro onEnter={() => setIntroOpen(false)} />}
    </>}
  </main>;
}

function PuzzleStage({ progress, onSolve, onNext, playSound }: {
  progress: Progress; onSolve: () => void; onNext: () => void; playSound: (kind: 'key' | 'unlock' | 'solve' | 'reveal' | 'scream') => void;
}) {
  const [pieces, setPieces] = useState(shufflePieces);
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState('The photograph is face-down in the evidence tray. Restore its eight pieces.');
  const dragStart = useRef<number | null>(null);
  const ignoreClick = useRef(false);

  function swap(first: number, second: number) {
    if (first === second || progress.puzzleSolved) return;
    const next = [...pieces];
    [next[first], next[second]] = [next[second], next[first]];
    const solved = next.every((piece, index) => piece === index);
    setPieces(next);
    if (solved) {
      setMessage('The photograph was never supposed to be recovered. ITEM RECOVERED: OLD IRON KEY.');
      onSolve();
    } else setMessage('A piece shifts against the glass. Keep looking.');
    setSelected(null);
  }

  function chooseSlot(slot: number) {
    if (progress.puzzleSolved) return;
    if (selected === null) {
      setSelected(slot);
      setMessage('Piece selected. Choose another piece to exchange positions.');
    } else swap(selected, slot);
  }

  function resetPuzzle() {
    if (progress.puzzleSolved) return;
    setPieces(shufflePieces());
    setSelected(null);
    setMessage('The photograph has been shuffled again.');
    playSound('key');
  }

  function onBoardPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragStart.current === null) return;
    const origin = dragStart.current;
    dragStart.current = null;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-slot]');
    const slot = Number(target?.getAttribute('data-slot'));
    if (Number.isInteger(slot) && slot >= 0 && slot < 8 && slot !== origin) {
      ignoreClick.current = true;
      swap(origin, slot);
    }
  }

  function goBack() {
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  return <section className="investigation-stage puzzle-stage" aria-labelledby="puzzle-title">
    <div className="stage-kicker"><span>PROPERTY ROOM / EVIDENCE 03</span><span>8 PIECES / ONE PHOTOGRAPH</span></div>
    <div className="stage-heading"><div><p className="eyebrow">THE LOST BOY / COLD CASE 1993</p><h1 id="puzzle-title">A face the station<br /><em>tried to erase.</em></h1><p className="stage-copy">Mara’s voice pointed to the clock. Behind it, a damaged photograph waits to be reconstructed. The creases hide something on the reverse.</p></div>
      <div className="puzzle-count">{progress.puzzleSolved ? 'RESTORED' : '0'}<small>{progress.puzzleSolved ? 'EVIDENCE SECURED' : 'OF 8 PLACED'}</small></div>
    </div>
    {progress.puzzleSolved ? <div className="puzzle-complete"><div className="completed-photo"><img src="/assets/lost-boy-evidence.png" alt="The reconstructed lost-boy photograph" /></div><div className="found-note"><span className="micro-label">DEVELOPED / 2:13 A.M.</span><h2>The photograph was never supposed to be recovered.</h2><p>A pencil mark on the back points to the old evidence room.</p><div className="recovered-key"><span aria-hidden="true">⚿</span><div><b>ITEM RECOVERED: OLD IRON KEY</b><small>Added to the case inventory.</small></div></div><button className="home-link" type="button" onClick={onNext}>NEXT <span aria-hidden="true">→</span></button></div></div> : <>
      <div className="puzzle-instruction"><span>DRAG PIECES OR SELECT TWO TO SWAP THEM.</span><button className="reset-button" type="button" onClick={resetPuzzle}>RESHUFFLE <span aria-hidden="true">↺</span></button></div>
      <div className="puzzle-board" role="group" aria-label="Eight-piece photograph puzzle. Select two pieces to swap positions, or drag one piece to another position." onPointerUp={onBoardPointerUp}>
        {pieces.map((piece, slot) => <button key={slot} className={'puzzle-piece' + (piece === slot ? ' piece-correct' : '') + (selected === slot ? ' piece-selected' : '')} type="button" data-slot={slot} style={{ backgroundPosition: ((piece % 4) / 3 * 100) + '% ' + (Math.floor(piece / 4) * 100) + '%', backgroundSize: '400% 200%' }} aria-pressed={selected === slot} aria-label={'Photo piece ' + (piece + 1) + ' of 8, position ' + (slot + 1) + (piece === slot ? ', correct position' : '')} onClick={() => {
            if (ignoreClick.current) { ignoreClick.current = false; return; }
            chooseSlot(slot);
          }} onPointerDown={() => { dragStart.current = slot; }}>
          <span className="piece-index">{String(piece + 1).padStart(2, '0')}</span>{piece === slot && <span className="piece-check" aria-hidden="true">✓</span>}
        </button>)}
      </div>
      <p className="puzzle-live" aria-live="polite">{message}</p>
    </>}
    <div className="stage-bottom"><button className="text-button" type="button" onClick={goBack}>← RETURN TO THE RADIO</button><span>ARCHIVE PHOTOGRAPH / NO NEGATIVE FOUND</span></div>
  </section>;
}

function BoxStage({ progress, onOpen, onNext, playSound }: {
  progress: Progress; onOpen: () => void; onNext: () => void; playSound: (kind: 'key' | 'unlock' | 'solve' | 'reveal' | 'scream') => void;
}) {
  const [inserting, setInserting] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  function insertKey() {
    if (!progress.hasKey || progress.boxOpened || inserting) return;
    setInserting(true);
    playSound('key');
    timer.current = window.setTimeout(() => {
      playSound('unlock');
      onOpen();
      setInserting(false);
    }, 820);
  }
  return <section className="investigation-stage box-stage" aria-labelledby="box-title">
    <div className="stage-kicker"><span>TRANSMITTER ANNEX / ROOM 02</span><span>KEY REQUIRED</span></div>
    <div className="stage-heading"><div><p className="eyebrow">THE EVIDENCE ROOM</p><h1 id="box-title">Someone left<br /><em>the light on.</em></h1><p className="stage-copy">The key fits a small box beneath the transmitter. Dust around the lock is fresh.</p></div><div className="room-sensor" aria-label="Room status"><span />NO OTHER EXIT</div></div>
    <div className={'evidence-room' + (progress.boxOpened ? ' box-opened' : '')}>
      <div className="room-backdrop" aria-hidden="true"><span>NAO / ROOM 02</span><span>LAST LOG: 2:13 A.M.</span></div>
      <div className={'antique-box' + (progress.boxOpened ? ' open' : '')}>
        <div className="box-lid"><span className="box-plate">NIGHT ADDRESS OFFICE / PROPERTY 04—A</span><div className={'box-lock' + (inserting ? ' key-entering' : '')} aria-label={progress.boxOpened ? 'Box unlocked' : 'Locked box'}><span className="lock-keyhole" /></div></div>
        <div className="box-base"><div className="box-interior" /></div>
      </div>
      {!progress.boxOpened ? <div className="key-interaction">
        <p>{progress.hasKey ? 'The old iron key feels warm against your palm.' : 'The box is locked. The photograph may contain a key.'}</p>
        {progress.hasKey ? <button type="button" className={'iron-key' + (inserting ? ' key-moving' : '')} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', 'iron-key')} onClick={insertKey} aria-label="Insert recovered iron key into the box lock"><span aria-hidden="true">⚿</span><b>{inserting ? 'TURNING...' : 'INSERT OLD IRON KEY'}</b></button> : <span className="sealed-tag">LOCKED / NO KEY</span>}
        <button className="box-lock-target" type="button" onClick={insertKey} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (event.dataTransfer.getData('text/plain') === 'iron-key') insertKey(); }}>{progress.hasKey ? 'INSERT KEY IN LOCK' : 'LOCKED'}</button>
      </div> : <div className="handwritten-note">
        <span className="micro-label">FOUND INSIDE / PAPER STILL WARM</span>
        <p>You found the key. But that was never the difficult part.</p>
        <p>Someone in this station knows what happened.</p>
        <p>Solve it. Open it.</p>
        <p>Find out who the killer is.</p>
        <button className="home-link" type="button" onClick={onNext}>CONTINUE <span aria-hidden="true">→</span></button>
      </div>}
    </div>
    <div className="stage-bottom"><a className="text-button" href="/puzzle">← RETURN TO THE PHOTOGRAPH</a><span>{progress.boxOpened ? 'NOTE ADDED TO CASE FILE' : 'THE BOX WILL NOT OPEN WITHOUT ITS KEY'}</span></div>
  </section>;
}

function FinalStage({ progress, onChange, onReveal }: {
  progress: Progress; onChange: (change: Partial<Progress>) => void; onReveal: () => void;
}) {
  const correct = progress.firstFrequency === '94.7' && progress.secondFrequency === '101.3';
  const [message, setMessage] = useState('');
  function setNumber(which: 'firstFrequency' | 'secondFrequency', value: string) {
    if (/^\d{0,3}(?:\.\d?)?$/.test(value)) onChange({ [which]: value });
  }
  function checkCombination() {
    if (correct) setMessage('The frequencies align. Something has been left in the final frame.');
    else setMessage('The carrier slips away. Compare the two voices in the case file.');
  }
  return <section className="investigation-stage final-stage" aria-labelledby="final-title">
    <div className="stage-kicker"><span>FINAL TRANSMISSION / SEALED</span><span>BOX NOTE: “FIND OUT WHO THE KILLER IS.”</span></div>
    <div className="stage-heading"><div><p className="eyebrow">TWO VOICES / ONE ROOM</p><h1 id="final-title">Tune the silence<br /><em>between them.</em></h1><p className="stage-copy">The note refers to both voices. Enter the two frequencies exactly as they appeared in the station log.</p></div><div className="frequency-pair">94.7 <span>+</span> 101.3<small>MHz / MHz</small></div></div>
    {!progress.finalImageRevealed && <div className="final-frequency-panel">
      <label>FIRST TRANSMISSION <span>MHz</span><input type="text" inputMode="decimal" autoComplete="off" spellCheck={false} maxLength={5} placeholder="00.0" value={progress.firstFrequency} onChange={(event) => setNumber('firstFrequency', event.target.value)} aria-label="Enter the first frequency in megahertz, numbers only" /></label>
      <span className="pair-mark" aria-hidden="true">×</span>
      <label>SECOND TRANSMISSION <span>MHz</span><input type="text" inputMode="decimal" autoComplete="off" spellCheck={false} maxLength={5} placeholder="00.0" value={progress.secondFrequency} onChange={(event) => setNumber('secondFrequency', event.target.value)} aria-label="Enter the second frequency in megahertz, numbers only" /></label>
      <button type="button" className="home-link confirm-frequencies" onClick={checkCombination}>TUNE BOTH CARRIERS <span aria-hidden="true">↗</span></button>
      <p className="final-feedback" aria-live="polite">{correct ? 'BOTH CARRIERS HOLD. A PHOTOGRAPH IS WAITING.' : message || 'ENTER THE NUMBERS FROM THE TRANSMISSION LOGS.'}</p>
    </div>}
    {correct && !progress.finalImageRevealed && <div className="final-image-reveal">
      <div className="final-image-caption"><span>UNFILED NEGATIVE / FOUND INSIDE THE TRANSMITTER</span><span>DO NOT BROADCAST</span></div>
      <button type="button" className="final-photo-button" onClick={onReveal} aria-label="Inspect the hidden station photograph"><img src="/assets/station-final-evidence.png" alt="Distorted evidence photograph of a shadowed station engineer beside the transmitter and a stopped clock" /><span className="inspect-photo">CLICK TO INSPECT THE NEGATIVE</span></button>
    </div>}
    <div className="stage-bottom"><a className="text-button" href="/evidence-room">← RETURN TO THE EVIDENCE ROOM</a><span>{correct ? 'SIGNAL LOCK / FRAME RECOVERED' : 'BOTH FREQUENCIES REQUIRED'}</span></div>
  </section>;
}

export default MysteryGame;
