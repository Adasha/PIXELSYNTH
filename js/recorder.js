/*
 * Recorder added for workshop use: records the synth output as a lossless WAV.
 * Press REC (bottom centre), play, then STOP to download.
 */
(() => {
  if (window.__waRec) return console.log('[rec] already installed');
  const taps = new Map(); // AudioContext -> { tap, proc }
  let chunks = [], recording = false, sampleRate = 44100, ui;

  const origConnect = AudioNode.prototype.connect;

  // Create a silent tap per context: tap -> ScriptProcessor -> muted gain -> speakers
  function getTap(ctx) {
    if (taps.has(ctx)) return taps.get(ctx).tap;
    const tap = ctx.createGain();
    const proc = ctx.createScriptProcessor(4096, 2, 2);
    const mute = ctx.createGain();
    mute.gain.value = 0;
    proc.onaudioprocess = (e) => {
      if (!recording) return;
      const b = e.inputBuffer;
      chunks.push([b.getChannelData(0).slice(), b.getChannelData(b.numberOfChannels > 1 ? 1 : 0).slice()]);
    };
    origConnect.call(tap, proc);
    origConnect.call(proc, mute);
    origConnect.call(mute, ctx.destination);
    sampleRate = ctx.sampleRate;
    taps.set(ctx, { tap, proc });
    setStatus('ready');
    return tap;
  }

  // Anything connected to the speakers is also connected to our tap
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = origConnect.call(this, dest, ...rest);
    if (dest instanceof AudioDestinationNode) origConnect.call(this, getTap(dest.context));
    return r;
  };

  function encodeWav(chs, rate) {
    const len = chs.reduce((n, c) => n + c[0].length, 0);
    const buf = new ArrayBuffer(44 + len * 4);
    const v = new DataView(buf);
    const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + len * 4, true); str(8, 'WAVE');
    str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, len * 4, true);
    let o = 44;
    for (const [l, r] of chs) for (let i = 0; i < l.length; i++) {
      for (const s of [l[i], r[i]]) { const x = Math.max(-1, Math.min(1, s)); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  function toggle() {
    if (!taps.size) return setStatus('no audio yet - click into the synth first');
    if (!recording) {
      chunks = []; recording = true;
      btn.textContent = '\u25A0 STOP'; btn.style.background = '#f06';
      setStatus('recording\u2026');
    } else {
      recording = false;
      btn.textContent = '\u25CF REC'; btn.style.background = '#333';
      const blob = encodeWav(chunks, sampleRate);
      const secs = (chunks.length * 4096 / sampleRate).toFixed(1);
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(blob),
        download: `pixelsynth-${new Date().toISOString().replace(/[:.]/g, '-')}.wav`,
      });
      document.body.appendChild(a); a.click(); a.remove();
      setStatus(`saved ${secs}s`);
    }
  }

  // Minimal floating UI
  ui = document.createElement('div');
  ui.style.cssText = 'position:fixed;bottom:10px;left:50%;transform:translateX(-50%);z-index:2147483647;font:14px "Courier New",Courier,monospace;color:#fff;background:rgba(0,0,0,.9);border:3px solid #444;padding:6px 10px;display:flex;gap:10px;align-items:center';
  const btn = document.createElement('button');
  btn.textContent = '\u25CF REC';
  btn.style.cssText = 'font:inherit;color:#fff;background:#333;border:0;padding:4px 10px;cursor:pointer';
  btn.onclick = (e) => { e.stopPropagation(); toggle(); };
  // Never take keyboard focus, so the page's space-bar play/stop can't also press this button
  btn.tabIndex = -1;
  btn.onmousedown = (e) => e.preventDefault();
  const status = document.createElement('span');
  function setStatus(t) { status.textContent = t; }
  ui.append(btn, status);
  document.body.appendChild(ui);
  setStatus('click the screen to start');

  window.__waRec = { toggle };
  console.log('[rec] installed - now click the landing screen to start the synth');
})();
