import { useMemo, useState } from 'react';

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

  const signal = useMemo(() => {
    const distance = Math.abs(frequency - HOME_FREQUENCY);
    return Math.max(3, Math.round(100 * Math.exp(-((distance / 28) ** 2))));
  }, [frequency]);
  const isOnCarrier = Math.abs(frequency - HOME_FREQUENCY) <= 1;
  const isOnSecret = Math.abs(frequency - SECRET_FREQUENCY) <= 1;

  function tune(nextValue: number) {
    setFrequency(nextValue);
    if (Math.abs(nextValue - HOME_FREQUENCY) <= 1) setLocked(true);
    if (Math.abs(nextValue - SECRET_FREQUENCY) <= 1) setSecretFound(true);
  }

  function resetReceiver() {
    setFrequency(MIN);
    setLocked(false);
    setSecretFound(false);
  }

  const activeSecret = secretFound && isOnSecret;
  const recovered = locked && isOnCarrier;
  const recoveryHref = isMissing ? '/' : '/signal-lost';
  const recoveryAction = isMissing ? 'Return home' : 'Open a lost address';
  const displaySignal = activeSecret ? 74 : signal;
  const receiverStatus = activeSecret
    ? 'ECHO RECOVERED'
    : recovered
      ? 'CARRIER LOCKED'
      : isMissing
        ? 'SEARCHING'
        : 'RECEIVER OPEN';
  const transmission = activeSecret
    ? 'A second voice, close to the mic: “The names we lost are still names. Leave a light on for the next one.”'
    : recovered
      ? '“Night Address Office, last shift. The street is gone from the ledger, but the way home is still open. Tell them the porch light is on.”'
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
            <p className="intro-copy">A tiny municipal bureau once kept the names of streets that disappeared overnight. Its last receiver is still listening. Try a lost address to see the full recovery signal.</p>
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
              <div className={`recording ${recovered || activeSecret ? 'recording-on' : ''}`}><span className="recording-light" />{activeSecret ? 'VOICE II' : recovered ? 'RECORDING' : 'STANDBY'}</div>
            </div>

            <div className="receiver-body">
              <div className="meter-column">
                <div className="meter-heading"><span>FIELD STRENGTH</span><span>{String(displaySignal).padStart(2, '0')}%</span></div>
                <div className="meter" role="meter" aria-label="Signal strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={displaySignal}>
                  {Array.from({ length: 16 }, (_, index) => <span key={index} className={index < Math.round(displaySignal / 100 * 16) ? 'meter-bar lit' : 'meter-bar'} />)}
                </div>
                <div className="meter-caption"><span>NOISE</span><span>LOCK</span></div>
                <div className="signal-note"><span className="signal-note-mark">{recovered || activeSecret ? '●' : '◌'}</span><span>{activeSecret ? 'SECOND VOICE' : recovered ? 'ADDRESS FOUND' : 'SCANNING QUIET'}</span></div>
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
                <input id="frequency" className="frequency-slider" type="range" min={MIN} max={MAX} step={1} value={frequency} onChange={(event) => tune(Number(event.target.value))} aria-describedby="tuning-help" />
                <div className="dial-hint" id="tuning-help"><span className="hint-arrow">↔</span> FOLLOW THE NEEDLE. STOP WHEN THE CARRIER HOLDS.</div>
              </div>
            </div>

            <div className="receiver-controls">
              <button className="tune-button" type="button" onClick={() => tune(HOME_FREQUENCY)}>
                <span className="button-icon" aria-hidden="true">⌁</span><span>FIND THE CARRIER</span><span className="button-arrow" aria-hidden="true">↗</span>
              </button>
              <button className="reset-button" type="button" onClick={resetReceiver}>RESET DIAL <span aria-hidden="true">↺</span></button>
              <div className="control-caption"><span>TURN THE FREQUENCY</span><span>NO AUDIO / VISUAL SIGNAL ONLY</span></div>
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
          <div className="message-copy" aria-live="polite" aria-atomic="true"><span className="message-mark">{recovered || activeSecret ? '“' : '···'}</span><p>{transmission}</p></div>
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
    </main>
  );
}




