import { useEffect, useMemo, useRef, useState } from 'react';

const MIN = 880;
const MAX = 1080;
const HOME_FREQUENCY = 947;
const SECRET_FREQUENCY = 1013;

function formatFrequency(value: number) {
  return `${(value / 10).toFixed(1)}`;
}

function getPathLabel() {
  const path = `${window.location.pathname}${window.location.search}`;
  return path.length > 58 ? `${path.slice(0, 55)}…` : path;
}

function RadioMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 40 40" role="img" aria-label="Night Address Office signal mark">
      <path d="M20 4v32M4 20h32M8.7 8.7l22.6 22.6m0-22.6L8.7 31.3" />
      <circle cx="20" cy="20" r="5.5" />
      <circle className="brand-core" cx="20" cy="20" r="1.5" />
    </svg>
  );
}

export default function App() {
  const pathname = window.location.pathname;
  const isMissing = pathname !== '/';
  const [frequency, setFrequency] = useState(880);
  const [locked, setLocked] = useState(false);
  const [secretFound, setSecretFound] = useState(false);
  const [radioOn, setRadioOn] = useState(false);
  const [introOpen, setIntroOpen] = useState(!isMissing);
  const [voiceStatus, setVoiceStatus] = useState('VOICE CHANNEL STANDBY');
  const audioRef = useRef<{ context: AudioContext; source: AudioBufferSourceNode; filter: BiquadFilterNode; gain: GainNode } | null>(null);
  const spokenRef = useRef('');
  const speechTimerRef = useRef<number | null>(null);

  const signal = useMemo(() => {
    const distance = Math.abs(frequency - HOME_FREQUENCY);
    return Math.max(3, Math.round(100 * Math.exp(-((distance / 28) ** 2))));
  }, [frequency]);
  const isOnCarrier = Math.abs(frequency - HOME_FREQUENCY) <= 1;
  const isOnSecret = Math.abs(frequency - SECRET_FREQUENCY) <= 1;
  const recovered = radioOn && locked && isOnCarrier;
  const activeSecret = radioOn && secretFound && isOnSecret;

  function stopRadioStatic() {
    const audio = audioRef.current;
    if (audio) {
      audio.gain.gain.setTargetAtTime(0, audio.context.currentTime, 0.08);
      window.setTimeout(() => {
        try { audio.source.stop(); } catch { /* already stopped */ }
        void audio.context.close();
      }, 350);
      audioRef.current = null;
    }
  }

  function stopRadioAudio() {
    stopRadioStatic();
    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  function startRadioAudio() {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass || audioRef.current) return;
    const context = new AudioContextClass();
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < channel.length; index += 1) channel[index] = (Math.random() * 2 - 1) * 0.42;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = 550 + ((frequency - MIN) / (MAX - MIN)) * 2200;
    filter.Q.value = 0.7;
    gain.gain.value = 0.032;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start();
    audioRef.current = { context, source, filter, gain };
  }

  function chooseVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'));
    return english.find((voice) => /female|samantha|victoria|karen|zira|aria|jenny|susan|moira|fiona/i.test(voice.name)) ?? english[0] ?? voices[0] ?? null;
  }

  function speakTransmission(text: string, key: string) {
    if (!radioOn || spokenRef.current === key) return;
    spokenRef.current = key;
    stopRadioStatic();
    if (!('speechSynthesis' in window)) {
      setVoiceStatus('MESSAGE DECODED / TEXT ONLY');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text.replace(/[“”]/g, ''));
    utterance.rate = 0.86;
    utterance.pitch = 1.03;
    utterance.volume = 0.95;
    const voice = chooseVoice();
    if (voice) utterance.voice = voice;
    utterance.onstart = () => { if (spokenRef.current === key) setVoiceStatus(`INCOMING / VOICE ${key === 'secret' ? '02' : '01'}`); };
    utterance.onend = () => { if (spokenRef.current === key) setVoiceStatus('TRANSMISSION COMPLETE'); };
    utterance.onerror = () => { if (spokenRef.current === key) setVoiceStatus('MESSAGE DECODED / READ TRANSCRIPT'); };
    window.speechSynthesis.cancel();
    speechTimerRef.current = window.setTimeout(() => {
      speechTimerRef.current = null;
      if (radioOn && spokenRef.current === key) window.speechSynthesis.speak(utterance);
    }, 120);
  }

  function toggleRadio() {
    if (radioOn) {
      stopRadioAudio();
      spokenRef.current = '';
      setRadioOn(false);
      setVoiceStatus('VOICE CHANNEL STANDBY');
      return;
    }
    setRadioOn(true);
    setVoiceStatus('STATIC / SEARCHING');
    startRadioAudio();
  }

  function tune(nextValue: number) {
    if (!radioOn) return;
    setFrequency(nextValue);
    if (Math.abs(nextValue - HOME_FREQUENCY) <= 1) {
      setLocked(true);
      spokenRef.current = '';
    } else if (Math.abs(nextValue - SECRET_FREQUENCY) <= 1) {
      setSecretFound(true);
      spokenRef.current = '';
    }
  }

  function resetReceiver() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setFrequency(MIN);
    setLocked(false);
    setSecretFound(false);
    spokenRef.current = '';
    setVoiceStatus(radioOn ? 'STATIC / SEARCHING' : 'VOICE CHANNEL STANDBY');
  }

  useEffect(() => {
    if (!radioOn) return;
    if (activeSecret) {
      speakTransmission('A second voice, close to the microphone. The names we lost are still names. Leave a light on for the next one.', 'secret');
    } else if (recovered) {
      speakTransmission('Night Address Office. The street is gone from the ledger, but the way home is still open. Tell them the porch light is on.', 'main');
    } else if (!audioRef.current) {
      startRadioAudio();
      setVoiceStatus('STATIC / SEARCHING');
    }
  }, [radioOn, recovered, activeSecret]);

  useEffect(() => {
    if (audioRef.current) {
      const sweep = 550 + ((frequency - MIN) / (MAX - MIN)) * 2200;
      audioRef.current.filter.frequency.setTargetAtTime(sweep, audioRef.current.context.currentTime, 0.06);
    }
  }, [frequency]);

  useEffect(() => () => stopRadioAudio(), []);
  const recoveryHref = isMissing ? '/' : '/signal-lost';
  const recoveryAction = isMissing ? 'Return home' : 'Open a lost address';
  const displaySignal = activeSecret ? 74 : signal;
  const receiverStatus = !radioOn
    ? 'POWER OFF'
    : activeSecret
    ? 'ECHO RECOVERED'
    : recovered
      ? 'CARRIER LOCKED'
      : isMissing
        ? 'SEARCHING'
        : 'RECEIVER OPEN';
  const transmission = activeSecret
    ? 'A second voice, close to the mic: The names we lost are still names. Leave a light on for the next one.'
    : recovered
      ? 'Night Address Office, last shift. The street is gone from the ledger, but the way home is still open. Tell them the porch light is on.'
      : 'Carrier drift. The office log ends mid-sentence. Find the narrow band that holds.';

  return (
    <main className="page-shell">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <header className="masthead">
        <a className="brand" href="/" aria-label="Night Address Office home">
          <RadioMark />
          <span className="brand-type"><strong>NAO</strong><small>NIGHT ADDRESS OFFICE</small></span>
        </a>
        <div className="masthead-center"><span className="micro-label">MUNICIPAL AFTER-HOURS SERVICE</span><span className="masthead-rule" /></div>
        <div className="live-state" aria-live="polite"><span className="live-dot" /><span>{receiverStatus}</span></div>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <div className="intro-kicker"><span className="red-slash" /> FILE 04—A <span className="kicker-divider">/</span> THE LAST TRANSMISSION</div>
        {isMissing ? (
          <>
            <p className="eyebrow"><span className="error-index">404</span> ROUTE NOT IN THE NIGHT LEDGER</p>
            <h1 id="page-title">This address<br /><em>fell off the map.</em></h1>
            <p className="intro-copy">We couldn’t find <code className="requested-path" title={`${pathname}${window.location.search}`}>{getPathLabel()}</code>. The Night Address Office has one carrier left. It may know the way home.</p>
          </>
        ) : (
          <>
            <p className="eyebrow"><span className="home-index">OPEN CHANNEL</span> AFTER-HOURS RECEIVER</p>
            <h1 id="page-title">The office is gone.<br /><em>The signal stayed.</em></h1>
            <p className="intro-copy">A tiny municipal bureau once kept the names of streets that disappeared overnight. Its last receiver is still here. Power it on, then tune through the static for the voice that remembers.</p>
          </>
        )}
      </section>

      <section className="console-layout" aria-label="Night Address Office receiver">
        <div className="receiver-wrap">
          <div className="receiver-topline"><span>NAO // FIELD RECEIVER 07</span><span className="serial">NO. 11–04–93</span></div>
          <div className="receiver">
            <div className="receiver-screw screw-one" /><div className="receiver-screw screw-two" />
            <div className="receiver-head">
              <div className="receiver-title"><span className="receiver-emblem">N</span><div><strong>THE NIGHT OFFICE</strong><small>PUBLIC WAYFINDING / EST. 1948</small></div></div>
              <div className={`recording ${radioOn ? 'recording-on' : ''}`}><span className="recording-light" />{!radioOn ? 'POWER OFF' : activeSecret ? 'VOICE II' : recovered ? 'VOICE FOUND' : 'LISTENING'}</div>
            </div>

            <div className="receiver-body">
              <div className="meter-column">
                <div className="meter-heading"><span>FIELD STRENGTH</span><span>{String(displaySignal).padStart(2, '0')}%</span></div>
                <div className="meter" role="meter" aria-label="Signal strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={displaySignal}>
                  {Array.from({ length: 16 }, (_, index) => <span key={index} className={index < Math.round(displaySignal / 100 * 16) ? 'meter-bar lit' : 'meter-bar'} />)}
                </div>
                <div className="meter-caption"><span>NOISE</span><span>LOCK</span></div>
                <div className="signal-note"><span className="signal-note-mark">{!radioOn ? '○' : recovered || activeSecret ? '●' : '◌'}</span><span>{!radioOn ? 'NO POWER' : activeSecret ? 'SECOND VOICE' : recovered ? 'ADDRESS FOUND' : 'SCANNING'}</span></div>
              </div>

              <div className={`dial-window ${recovered ? 'dial-locked' : ''}`}>
                <div className="dial-head"><span>SHORTWAVE / BAND A</span><span>MHz</span></div>
                <div className="dial-scale" aria-hidden="true">
                  <div className="scale-numbers"><span>88</span><span>92</span><span>96</span><span>100</span><span>104</span><span>108</span></div>
                  <div className="scale-track"><div className="scale-ticks" /><div className="scale-needle" style={{ left: `${((frequency - MIN) / (MAX - MIN)) * 100}%` }} /></div>
                  <div className="scale-markers"><span>FM / NIGHT SERVICE</span><span>88—108</span></div>
                </div>
                <div className="frequency-readout"><span className="frequency-label">TUNED FREQUENCY</span><div><span className="frequency-digits">{formatFrequency(frequency)}</span><span className="frequency-unit">MHz</span></div></div>
                <label className="sr-only" htmlFor="frequency">Tune the receiver from 88.0 to 108.0 megahertz. Peak signal is near 94.7.</label>
                <input id="frequency" className="frequency-slider" type="range" min={MIN} max={MAX} step={1} value={frequency} disabled={!radioOn} onChange={(event) => tune(Number(event.target.value))} aria-describedby="tuning-help" />
                <div className="dial-hint" id="tuning-help"><span className="hint-arrow">↔</span> {radioOn ? 'FOLLOW THE NEEDLE. STOP WHEN THE CARRIER HOLDS.' : 'POWER ON THE RECEIVER TO BEGIN LISTENING.'}</div>
              </div>
            </div>

            <div className="receiver-controls">
              <button className={`tune-button ${radioOn ? 'radio-powered' : ''}`} type="button" onClick={toggleRadio} aria-pressed={radioOn}>
                <span className="button-icon" aria-hidden="true">{radioOn ? '◉' : '⏻'}</span><span>{radioOn ? 'TURN RADIO OFF' : 'TURN RADIO ON'}</span><span className="button-arrow" aria-hidden="true">{radioOn ? '◌' : '↗'}</span>
              </button>
              <button className="reset-button" type="button" onClick={resetReceiver}>RESET DIAL <span aria-hidden="true">↺</span></button>
              <div className="control-caption"><span>{radioOn ? 'TURN THE FREQUENCY' : 'RECEIVER POWERED DOWN'}</span><span>{radioOn ? voiceStatus : 'SOUND BEGINS AFTER POWER ON'}</span></div>
            </div>
            <div className="receiver-screw screw-three" /><div className="receiver-screw screw-four" />
          </div>
          <div className="receiver-foot"><span>PROPERTY OF THE MUNICIPAL NIGHT ADDRESS OFFICE</span><span>IF FOUND, LEAVE THE LIGHT ON</span></div>
        </div>

        <aside className="transmission" aria-labelledby="transmission-title">
          <div className="transmission-head"><div><span className="micro-label">INCOMING / ARCHIVE 01</span><h2 id="transmission-title">Last known message</h2></div><span className={`archive-stamp ${recovered || activeSecret ? 'stamp-open' : ''}`}>{activeSecret ? 'ECHO 02' : recovered ? 'DECODED' : 'SEALED'}</span></div>
          <div className={`waveform ${recovered || activeSecret ? 'waveform-live' : ''}`} aria-hidden="true">
            {Array.from({ length: 44 }, (_, index) => {
              const height = 11 + ((index * 19 + 7) % 26) + (index % 5 === 0 ? 8 : 0);
              return <span key={index} style={{ height: `${height}px`, animationDelay: `${(index % 11) * -0.12}s` }} />;
            })}
          </div>
          <div className="message-meta"><span>{activeSecret ? '101.3 MHz' : recovered ? '94.7 MHz' : '— —.— MHz'}</span><span>{activeSecret ? 'UNLISTED / FRAGMENT' : recovered ? 'NIGHT SHIFT / FINAL' : 'AWAITING LOCK'}</span></div>
          <div className="message-copy" aria-live="polite" aria-atomic="true"><span className="message-mark">{recovered || activeSecret ? '“' : '···'}</span><p>{!radioOn ? 'The receiver is cold. Turn it on to hear the night band.' : transmission}</p></div>
          {recovered && !activeSecret && <div className="secret-clue">P.S. There was another voice. <button type="button" onClick={() => tune(SECRET_FREQUENCY)}>Try 101.3 MHz <span aria-hidden="true">↗</span></button></div>}
          {activeSecret && <div className="secret-clue secret-found">SECOND FRAGMENT RECOVERED <span aria-hidden="true">✳</span></div>}
          <div className="transmission-bottom"><span><i className="tiny-square" /> {activeSecret ? 'TWO VOICES IN THE LEDGER' : recovered ? 'SIGNAL HELD / LOG SAVED' : 'NO SIGNAL / LOG OPEN'}</span><span>LOCAL SET / 07</span></div>
        </aside>
      </section>

      <section className="escape-row" aria-label="Recovery navigation">
        <div className="escape-copy"><a className="escape-symbol" href={recoveryHref} aria-label={recoveryAction}>↗</a><div><strong>{isMissing ? 'The way home is still marked.' : 'Try a lost address.'}</strong><span>{isMissing ? 'Leave the signal here. Return to a real address.' : 'Open an example missing route and find the receiver.'}</span></div></div>
        <a className="home-link" href={recoveryHref}>{isMissing ? 'RETURN HOME' : 'OPEN A LOST ADDRESS'} <span aria-hidden="true">→</span></a>
      </section>

      <footer className="page-footer"><span>THE NIGHT ADDRESS OFFICE <b>·</b> FILE 04—A</span><span>NO PAGE / NO PANIC <i>✳</i> WE KEEP A LIGHT ON</span><a href="/signal-lost">OPEN A LOST ADDRESS <span aria-hidden="true">↗</span></a></footer>

      {introOpen && !isMissing && <div className="case-intro" role="dialog" aria-modal="true" aria-labelledby="case-title">
        <article className="newspaper">
          <div className="paper-topline"><span>THE NIGHT EDITION</span><span>EXTRA • NOVEMBER 04, 1993 • ONE PAGE</span></div>
          <div className="paper-rule" />
          <p className="paper-kicker">MUNICIPAL RECORD / MISSING PERSONS & PLACES</p>
          <h2 id="case-title">AN ENTIRE<br /><em>STREET VANISHES</em></h2>
          <p className="paper-deck">Residents wake to find Bellwether Lane erased from every map. One night clerk claims the address is still answering the radio.</p>
          <div className="paper-columns"><div className="paper-photo" aria-label="Illustration of an empty street at night"><span>WARD 7</span><i>NO ROAD<br />NO RECORD<br />NO RETURN</i></div><div className="paper-story"><p><b>WARD 7, 2:13 A.M.</b> — Neighbors report a low signal beneath the storm. By sunrise, the road, its street signs, and the municipal file had disappeared.</p><p>Night clerk Mara Vale stayed behind with one receiver. Her final shift log ends in the middle of a sentence.</p><blockquote>“If anyone can hear this, find the narrow band that holds.”</blockquote><p className="paper-byline">FILE 04—A / THE LAST TRANSMISSION</p></div></div>
          <div className="paper-rule paper-rule-bottom" />
          <button className="enter-broadcast" type="button" autoFocus onClick={() => setIntroOpen(false)}>OPEN THE CASE FILE <span aria-hidden="true">→</span></button>
          <p className="paper-footnote">THE RECEIVER IS SILENT UNTIL YOU TURN IT ON. HEADPHONES RECOMMENDED.</p>
        </article>
      </div>}
    </main>
  );
}




