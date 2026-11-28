// Bereit! · update.mjs — Update im Hintergrund, benutzt erst nach „Aktualisieren“ (Zero 28.11.: „Muster übernehmen“).
// Muster: Stundenverlauf js/kern/update.mjs. Die App öffnet immer aus dem Speicher; sw.js liefert die freigegebene Fassung.
// Liegt eine neuere bereit, zeigt der Startbildschirm ein Banner, nie mitten im Durchgang. Version und „Nach Update suchen“
// stehen im Hinweis „Für Lehrkräfte“. Die Prüfung blockiert nie das Öffnen: sie läuft nach dem Laden, bei jedem
// Sichtbarwerden und auf „Nach Update suchen“.

let registrierung = null, neueFassung = false, frei = null;
const banner = new Set();                         // angezeigte Banner; pruefe() schaltet sie

function frageSW(typ) {
  const sw = registrierung && (registrierung.waiting || registrierung.active);
  if (!sw) return Promise.resolve(null);
  return new Promise((ok) => {
    const kanal = new MessageChannel(), t = setTimeout(() => ok(null), 3000);
    kanal.port1.onmessage = (e) => { clearTimeout(t); ok(e.data); };
    sw.postMessage({ typ }, [kanal.port2]);
  });
}

async function pruefe() {
  const s = await frageSW('status');
  if (s && s.frei) frei = s.frei;
  neueFassung = !!(s && s.frei && s.neu && s.frei !== s.neu);
  for (const b of banner) { if (!document.contains(b)) banner.delete(b); else b.hidden = !neueFassung; }
  return neueFassung;
}

async function aktualisieren() {
  const r = await frageSW('freigeben');
  if (r && r.frei) location.reload();
}

export function updateStarten() {
  // https (GitHub Pages) und die lokale Vorschau; file:// hat keinen Service Worker
  if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === 'localhost')) return;
  // updateViaCache:'none': die Prüfung des Workers geht immer übers Netz, nie durch Safaris HTTP-Cache
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => {
    registrierung = r;
    const beobachte = (neu) => neu?.addEventListener('statechange', () => { if (neu.state === 'installed' || neu.state === 'activated') pruefe(); });
    beobachte(r.installing);
    r.addEventListener('updatefound', () => beobachte(r.installing));
    navigator.serviceWorker.addEventListener('controllerchange', pruefe);
    pruefe();
    r.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().then(pruefe, () => {}); });
  }).catch(() => {});
}

// Banner für den Startbildschirm: unsichtbar, bis eine neuere Fassung bereitliegt
export function updateBanner() {
  const b = document.createElement('div');
  b.className = 'neu-banner';
  b.hidden = !neueFassung;
  const t = document.createElement('span');
  t.textContent = 'Neues Update verfügbar.';
  const k = document.createElement('button');
  k.type = 'button';
  k.className = 'knopf neben';
  k.textContent = 'Aktualisieren';
  k.addEventListener('click', aktualisieren);
  b.append(t, k);
  banner.add(b);
  return b;
}

// Ein neuer Worker lädt nach update() noch seine Dateien: warten, bis er fertig ist (höchstens 20 s)
function fertigGeladen() {
  const nw = registrierung?.installing;
  if (!nw) return Promise.resolve();
  return new Promise((ok) => {
    const t = setTimeout(ok, 20000);
    nw.addEventListener('statechange', () => { if (nw.state !== 'installing') { clearTimeout(t); ok(); } });
  });
}

const RUHE = 'Nach Update suchen';
// Version und „Nach Update suchen“; der Knopf sagt sein Ergebnis 4 s lang selbst
export function updateEintrag() {
  const zeile = document.createElement('div');
  zeile.className = 'update-eintrag';
  const version = document.createElement('span');
  const zeigeVersion = () => { version.textContent = frei ? `Version ${frei.replace('begleiter-', '').slice(0, 8)}` : 'Version –'; };
  zeigeVersion();
  const knopf = document.createElement('button');
  knopf.type = 'button';
  knopf.className = 'knopf neben';
  knopf.setAttribute('aria-live', 'polite');
  knopf.textContent = RUHE;
  let ruhe = 0;
  const sage = (t, halten = true) => {
    knopf.textContent = t;
    clearTimeout(ruhe);
    if (halten) ruhe = setTimeout(() => { knopf.textContent = RUHE; }, 4000);
  };
  // gesperrt per aria-disabled, nicht per disabled: Safari 26 setzt den Fokus sonst an den Seitenanfang (werkstatt-web-2026 §3)
  knopf.addEventListener('click', async () => {
    if (knopf.getAttribute('aria-disabled') === 'true') return;
    knopf.setAttribute('aria-disabled', 'true');
    sage('Suche …', false);
    try {
      if (!registrierung && 'serviceWorker' in navigator) registrierung = (await navigator.serviceWorker.getRegistration().catch(() => null)) || null;
      if (!registrierung) { sage('Keine Updates hier'); return; }
      try { await registrierung.update(); } catch { sage('Kein Netz'); return; }
      await fertigGeladen();
      sage((await pruefe()) ? 'Update bereit' : 'Neueste Fassung');
      zeigeVersion();
    } finally { knopf.removeAttribute('aria-disabled'); }
  });
  zeile.append(version, knopf);
  return zeile;
}
