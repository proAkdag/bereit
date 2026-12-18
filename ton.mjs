// Tonspuren der Begleiter über WebAudio. Safari (iPad) spielt erst nach einer Berührung:
// entsperren() hängt am ersten pointerdown und spielt einen stillen Puffer (Werft-Falle KERN Bugs 7).

let ctx = null;
let stimme = 'sohee';
let an = true;
let laufend = null;          // { quelle, fertig } des gerade gesprochenen Satzes
const puffer = new Map();    // "<stimme>/<schluessel>" → Promise<AudioBuffer>
let wennStill = () => {};
let analyser = null;          // Pegel für den Mund des Maskottchens
let regler = null;            // Lautstärke (GainNode) HINTER dem Analyser: der Mund bewegt sich bei leise wie bei laut
let lautstaerke = 1;
const probe = new Float32Array(1024);

// 0 … 1.25: Spuren sind auf −2 dBTP begrenzt, über 1,25 würde es klirren (LiGa-Rückmeldung 11.12.: Lautstärkeregler).
// 0 heißt stumm (Zero 11.12.): dann spricht der Begleiter gar nicht, sein Mund bleibt zu.
export function setzeLautstaerke(wert) {
  const zahl = Number(wert);
  lautstaerke = Number.isFinite(zahl) ? Math.min(1.25, Math.max(0, zahl)) : 1;
  if (lautstaerke === 0) stopp();
  if (regler) regler.gain.value = lautstaerke;
}
export const holeLautstaerke = () => lautstaerke;

export function entsperren() {
  if (ctx) {
    if (ctx.state !== 'running') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  regler = ctx.createGain();
  regler.gain.value = lautstaerke;
  analyser.connect(regler);
  regler.connect(ctx.destination);
  const leer = ctx.createBuffer(1, 1, 22050);
  const q = ctx.createBufferSource();
  q.buffer = leer;
  q.connect(ctx.destination);
  q.start(0);
  ctx.resume();
}

export const setzeStimme = (s) => { stimme = s; };
export const setzeAn = (wert) => { an = wert; if (!an) stopp(); };
export const istAn = () => an;

// 0…1 aus der laufenden Spur. Spuren sind auf −18 LUFS angeglichen: Sprechpegel etwa 0,05–0,25 RMS.
export function pegel() {
  if (!analyser || !laufend) return 0;
  analyser.getFloatTimeDomainData(probe);
  let s = 0;
  for (const x of probe) s += x * x;
  return Math.max(0, Math.min(1, (Math.sqrt(s / probe.length) - 0.02) * 4.5));
}
export const beiStille = (fn) => { wennStill = fn; };

function lade(schluessel) {
  const k = `${stimme}/${schluessel}`;
  if (!puffer.has(k)) {
    const p = fetch(`ton/${k}.mp3`)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((daten) => new Promise((ok, fehler) => ctx.decodeAudioData(daten, ok, fehler)));
    p.catch(() => puffer.delete(k));
    puffer.set(k, p);
  }
  return puffer.get(k);
}

export function vorladen(schluessel) {
  if (!ctx) return;
  for (const s of schluessel) lade(s).catch(() => {});
}

export function stopp() {
  if (laufend) {
    const l = laufend;
    laufend = null;
    try { l.quelle && (l.quelle.onended = null, l.quelle.stop()); } catch { /* schon beendet */ }
    l.weiter?.();      // der wartende sage()-Aufruf endet mit, sonst hängt sein .then (Antigravity A3, 18.12.)
    l.fertig();
  }
}

// Spricht die Sätze nacheinander. Ein neuer Aufruf bricht den alten ab.
export async function sage(schluessel, beimSprechen = () => {}) {
  stopp();
  if (!an || !ctx || lautstaerke === 0) return;
  const meins = { quelle: null, fertig: () => wennStill() };
  laufend = meins;
  for (const s of schluessel) {
    let buf;
    try { buf = await lade(s); } catch { continue; }
    if (laufend !== meins) return;
    await new Promise((weiter) => {
      const q = ctx.createBufferSource();
      q.buffer = buf;
      q.connect(analyser);
      q.onended = weiter;
      meins.quelle = q;
      meins.weiter = weiter;
      beimSprechen();
      if (ctx.state !== 'running') ctx.resume();   // nach Sperre oder App-Wechsel
      q.start();
    });
    if (laufend !== meins) return;
  }
  laufend = null;
  wennStill();
}
