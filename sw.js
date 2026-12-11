// Erzeugt von baue_huelle.py, nicht von Hand ändern. Version = Hash über alle Dateien.
// Update-Weg nach dem Muster von Stundenverlauf und Kladde (Zero 28.11.: „Muster übernehmen“): Der Worker liefert immer
// die freigegebene Fassung. Eine neue wird im Hintergrund geladen und erst benutzt, wenn jemand „Aktualisieren“ tippt.
const CACHE = 'begleiter-0f7b0d2b78e1';
const FAMILIE = 'begleiter-';
const ZEIGER = 'bereit-zeiger';          // eigener Cache, beginnt nicht mit FAMILIE: das Aufräumen lässt ihn stehen
const DATEIEN = [
  "./",
  "./app.css",
  "./app.mjs",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./maskottchen.mjs",
  "./saetze.json",
  "./schrift.css",
  "./ton.mjs",
  "./ton/dylan/bereit.mp3",
  "./ton/dylan/f_allein.mp3",
  "./ton/dylan/f_erst.mp3",
  "./ton/dylan/f_gruppe.mp3",
  "./ton/dylan/f_zweit.mp3",
  "./ton/dylan/form_frage.mp3",
  "./ton/dylan/k_atmen.mp3",
  "./ton/dylan/k_hoer.mp3",
  "./ton/dylan/k_nichts.mp3",
  "./ton/dylan/k_ruhig.mp3",
  "./ton/dylan/k_sicht.mp3",
  "./ton/dylan/k_tisch.mp3",
  "./ton/dylan/k_trinken.mp3",
  "./ton/dylan/konz_fertig.mp3",
  "./ton/dylan/konz_frage.mp3",
  "./ton/dylan/konz_machen.mp3",
  "./ton/dylan/m_anderes.mp3",
  "./ton/dylan/m_blatt.mp3",
  "./ton/dylan/m_buch.mp3",
  "./ton/dylan/m_buntstifte.mp3",
  "./ton/dylan/m_geodreieck.mp3",
  "./ton/dylan/m_heft.mp3",
  "./ton/dylan/m_ipad.mp3",
  "./ton/dylan/m_kleber.mp3",
  "./ton/dylan/m_kopfhoerer.mp3",
  "./ton/dylan/m_lineal.mp3",
  "./ton/dylan/m_mappe.mp3",
  "./ton/dylan/m_schere.mp3",
  "./ton/dylan/m_schreibzeug.mp3",
  "./ton/dylan/m_stift.mp3",
  "./ton/dylan/m_taschenrechner.mp3",
  "./ton/dylan/m_zirkel.mp3",
  "./ton/dylan/material_frage.mp3",
  "./ton/dylan/material_holen.mp3",
  "./ton/dylan/material_tisch.mp3",
  "./ton/dylan/o_anders.mp3",
  "./ton/dylan/o_blatt.mp3",
  "./ton/dylan/o_buch.mp3",
  "./ton/dylan/o_heft.mp3",
  "./ton/dylan/o_ipad.mp3",
  "./ton/dylan/o_mappe.mp3",
  "./ton/dylan/o_plakat.mp3",
  "./ton/dylan/ort_frage.mp3",
  "./ton/dylan/plan_hinweis.mp3",
  "./ton/dylan/start_hallo.mp3",
  "./ton/dylan/tisch_ja.mp3",
  "./ton/dylan/tisch_jetzt.mp3",
  "./ton/dylan/tisch_nein.mp3",
  "./ton/dylan/wahl_frage.mp3",
  "./ton/dylan/wahl_ich.mp3",
  "./ton/dylan/z_10.mp3",
  "./ton/dylan/z_15.mp3",
  "./ton/dylan/z_20.mp3",
  "./ton/dylan/z_25.mp3",
  "./ton/dylan/z_30.mp3",
  "./ton/dylan/z_40.mp3",
  "./ton/dylan/z_45.mp3",
  "./ton/dylan/z_5.mp3",
  "./ton/dylan/z_eigen.mp3",
  "./ton/dylan/z_unbekannt.mp3",
  "./ton/dylan/zeit_frage.mp3",
  "./ton/dylan/zeit_hinweis.mp3",
  "./ton/dylan/zeit_jetzt.mp3",
  "./ton/dylan/zeit_um.mp3",
  "./ton/sohee/bereit.mp3",
  "./ton/sohee/f_allein.mp3",
  "./ton/sohee/f_erst.mp3",
  "./ton/sohee/f_gruppe.mp3",
  "./ton/sohee/f_zweit.mp3",
  "./ton/sohee/form_frage.mp3",
  "./ton/sohee/k_atmen.mp3",
  "./ton/sohee/k_hoer.mp3",
  "./ton/sohee/k_nichts.mp3",
  "./ton/sohee/k_ruhig.mp3",
  "./ton/sohee/k_sicht.mp3",
  "./ton/sohee/k_tisch.mp3",
  "./ton/sohee/k_trinken.mp3",
  "./ton/sohee/konz_fertig.mp3",
  "./ton/sohee/konz_frage.mp3",
  "./ton/sohee/konz_machen.mp3",
  "./ton/sohee/m_anderes.mp3",
  "./ton/sohee/m_blatt.mp3",
  "./ton/sohee/m_buch.mp3",
  "./ton/sohee/m_buntstifte.mp3",
  "./ton/sohee/m_geodreieck.mp3",
  "./ton/sohee/m_heft.mp3",
  "./ton/sohee/m_ipad.mp3",
  "./ton/sohee/m_kleber.mp3",
  "./ton/sohee/m_kopfhoerer.mp3",
  "./ton/sohee/m_lineal.mp3",
  "./ton/sohee/m_mappe.mp3",
  "./ton/sohee/m_schere.mp3",
  "./ton/sohee/m_schreibzeug.mp3",
  "./ton/sohee/m_stift.mp3",
  "./ton/sohee/m_taschenrechner.mp3",
  "./ton/sohee/m_zirkel.mp3",
  "./ton/sohee/material_frage.mp3",
  "./ton/sohee/material_holen.mp3",
  "./ton/sohee/material_tisch.mp3",
  "./ton/sohee/o_anders.mp3",
  "./ton/sohee/o_blatt.mp3",
  "./ton/sohee/o_buch.mp3",
  "./ton/sohee/o_heft.mp3",
  "./ton/sohee/o_ipad.mp3",
  "./ton/sohee/o_mappe.mp3",
  "./ton/sohee/o_plakat.mp3",
  "./ton/sohee/ort_frage.mp3",
  "./ton/sohee/plan_hinweis.mp3",
  "./ton/sohee/start_hallo.mp3",
  "./ton/sohee/tisch_ja.mp3",
  "./ton/sohee/tisch_jetzt.mp3",
  "./ton/sohee/tisch_nein.mp3",
  "./ton/sohee/wahl_frage.mp3",
  "./ton/sohee/wahl_ich.mp3",
  "./ton/sohee/z_10.mp3",
  "./ton/sohee/z_15.mp3",
  "./ton/sohee/z_20.mp3",
  "./ton/sohee/z_25.mp3",
  "./ton/sohee/z_30.mp3",
  "./ton/sohee/z_40.mp3",
  "./ton/sohee/z_45.mp3",
  "./ton/sohee/z_5.mp3",
  "./ton/sohee/z_eigen.mp3",
  "./ton/sohee/z_unbekannt.mp3",
  "./ton/sohee/zeit_frage.mp3",
  "./ton/sohee/zeit_hinweis.mp3",
  "./ton/sohee/zeit_jetzt.mp3",
  "./ton/sohee/zeit_um.mp3",
  "./update.mjs"
];
async function freigegeben() {
  const r = await (await caches.open(ZEIGER)).match('./freigegeben');
  const name = r ? await r.text() : null;
  return name && (await caches.has(name)) ? name : null;
}
async function setzeFrei(name) { await (await caches.open(ZEIGER)).put('./freigegeben', new Response(name)); }
async function raeumeAlte(behalte) {
  const alle = await caches.keys();
  await Promise.all(alle.filter((k) => k.startsWith(FAMILIE) && !behalte.includes(k)).map((k) => caches.delete(k)));
}
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    // cache:'reload' holt jede Datei vom Server, nie aus dem HTTP-Cache (GitHub Pages hält Dateien rund 10 Minuten)
    .then((c) => c.addAll(DATEIEN.map((u) => new Request(u, { cache: 'reload' }))))
    // erster Besuch oder Fassung ohne Zeiger (vor dem 28.11.): diese Fassung gilt sofort
    .then(async () => { if (!(await freigegeben())) await setzeFrei(CACHE); })
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(freigegeben().then((frei) => raeumeAlte([CACHE, frei])).then(() => self.clients.claim()));
});
// Die Seite fragt, ob eine neuere Fassung bereitliegt; „Aktualisieren“ gibt die neueste frei
self.addEventListener('message', (e) => {
  const typ = e.data && e.data.typ, port = e.ports && e.ports[0];
  if (!port) return;
  if (typ === 'status') e.waitUntil(freigegeben().then((frei) => port.postMessage({ frei, neu: CACHE })));
  else if (typ === 'freigeben') e.waitUntil(setzeFrei(CACHE).then(() => raeumeAlte([CACHE])).then(() => port.postMessage({ frei: CACHE })));
});
// Alles aus dem freigegebenen Speicher, auch die Seite: die App öffnet ohne WLAN und wartet nie auf das Netz
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open((await freigegeben()) || CACHE);
    const navi = e.request.mode === 'navigate';
    const treffer = (await c.match(e.request, { ignoreSearch: true })) || (navi ? await c.match('./index.html') : null);
    if (treffer) return treffer;
    try { return await fetch(e.request); }
    catch { return navi ? ((await c.match('./index.html')) || Response.error()) : Response.error(); }
  })());
});
