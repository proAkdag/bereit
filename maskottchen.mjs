// Maskottchen aus Code: eine einfache Figur, deren Teile bei jedem Bild aus Zahlen entstehen.
// Zero 28.11.: „etwas sehr einfaches, was du per code wirklich perfekt kontrollieren kannst … und dann arbeiten
// wir mit richtiger Animation“ (Mund passend zum Gesprochenen, Bewegungen gehen ineinander über).
//
// Prinzip: Jeder Zustand ist ein Zielwert (Ziel), jeder sichtbare Wert folgt ihm über eine gedämpfte Feder (Ist).
// Darum gleiten Sprechen, Schauen, Freuen und Ruhen ineinander, statt zu springen.
// Mund: folgt dem Pegel der laufenden Tonspur (pegel() liefert 0..1, z. B. aus einem WebAudio-AnalyserNode).

const NS = 'http://www.w3.org/2000/svg';

// Die Arten unterscheiden sich nur in Umriss und Farben; Gesicht und Bewegung sind gleich.
export const ARTEN = {
  kiesel: {
    name: 'Kiesel', koerper: '#2f6f73', kontur: '#1f3b40', wange: '#e9a58b',
    // flacher, runder Stein; Umriss als Superellipse
    versatz: 14, umriss: (b, h) => superellipse(b * 1.08, h * 0.86, 2.6),
  },
  woelkchen: {
    name: 'Wölkchen', koerper: '#f7f5ef', kontur: '#33505a', wange: '#f0b29b',
    versatz: 6, umriss: (b, h) => wolke(b * 1.22, h * 1.08),
  },
  funke: {
    name: 'Funke', koerper: '#e7a83e', kontur: '#5a3d12', wange: '#e98a62',
    versatz: 18, umriss: (b, h) => tropfen(b * 0.92, h),
  },
};

// Farben zur Wahl (Zero 28.11.: „gib den Kindern optionen die sie wählen dürfen“). Ruhig, auch in Graustufen verschieden.
export const FARBEN = {
  petrol: { name: 'Petrol', koerper: '#2f6f73', kontur: '#1f3b40' },
  ocker: { name: 'Ocker', koerper: '#e7a83e', kontur: '#5a3d12' },
  orange: { name: 'Orange', koerper: '#e86a2c', kontur: '#5c2410' },   // LiGa-Rückmeldung 11.12.: „Bitte orange hinzufügen“
  beere: { name: 'Beere', koerper: '#b8577a', kontur: '#4a1f30' },
  himmel: { name: 'Himmel', koerper: '#6aa5d8', kontur: '#1f3b57' },
  hell: { name: 'Hell', koerper: '#f7f5ef', kontur: '#33505a' },
};

function superellipse(rx, ry, n) {
  const p = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    p.push([rx * Math.sign(c) * Math.abs(c) ** (2 / n), ry * Math.sign(s) * Math.abs(s) ** (2 / n)]);
  }
  return glatt(p);
}

function tropfen(b, h) {
  // runder Bauch unten, sanfte Spitze oben (eine Flamme, kein Tintentropfen)
  const p = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const s = Math.sin(t), c = Math.cos(t);
    const oben = Math.max(0, -s);                       // 0 unten … 1 oben
    const breite = b * (1 - 0.55 * oben ** 1.6);
    p.push([breite * c, (s < 0 ? h * 1.18 : h * 0.82) * s - 4 * oben]);
  }
  return glatt(p);
}

function wolke(b, h) {
  // breite, flache Wolke mit vielen gleich kleinen Bögen ringsum, symmetrisch, ein Bogen oben in der Mitte.
  // (Der alte Umriss mit hohem Buckel über flachem Boden sah nach einem Haufen aus, Zero 28.11.)
  const p = [];
  const N = 180, BOEGEN = 9;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    const welle = Math.abs(Math.cos((BOEGEN * (t + Math.PI / 2)) / 2));   // 1 = Bogenmitte, 0 = Kerbe
    const r = 1 + (s > 0 ? 0.04 : 0.11) * (welle - 0.65);               // unten sanfter
    p.push([b * c * r, (s > 0 ? h * 0.66 : h * 0.74) * s * r]);
  }
  return glatt(p);
}

// geschlossener, weicher Pfad durch Punkte (Catmull-Rom → Bézier)
function glatt(p) {
  const n = p.length;
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

function knoten(tag, attr, eltern) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attr)) e.setAttribute(k, v);
  if (eltern) eltern.append(e);
  return e;
}

// gedämpfte Feder: weich, ohne Nachwippen bei d≈1
function feder(ist, ziel, geschw, dt, steif = 120, daempf = 2 * Math.sqrt(120)) {
  const a = steif * (ziel - ist) - daempf * geschw;
  geschw += a * dt;
  return [ist + geschw * dt, geschw];
}

export function erzeuge(behaelter, artName = 'kiesel', { pegel = () => 0, tisch = false, farbe = null } = {}) {
  const f = farbe && FARBEN[farbe];
  const art = f ? { ...ARTEN[artName], koerper: f.koerper, kontur: f.kontur } : ARTEN[artName];
  art.id = artName;
  const svg = knoten('svg', { viewBox: tisch ? '-215 -170 430 330' : '-130 -150 260 270', class: 'maskottchen', role: 'img', 'aria-label': art.name });
  const hinten = knoten('g', {}, svg);         // Sichtschutz, Lärm, Uhr, Partner: hinter der Figur
  const schatten = knoten('ellipse', { cx: 0, cy: 108, rx: 70, ry: 9, fill: 'rgba(36,50,58,0.12)' }, svg);
  const figur = knoten('g', {}, svg);          // Lage: hüpfen, neigen
  const form = knoten('g', {}, figur);         // Stauchen und Strecken um den Fußpunkt
  const BASIS_H = 100;
  const koerper = knoten('path', { d: art.umriss(100, BASIS_H), fill: art.koerper, stroke: art.kontur, 'stroke-width': 5,
    'stroke-linejoin': 'round', transform: `translate(0,${art.versatz})` }, form);
  const gesicht = knoten('g', {}, form);
  const wangen = [-1, 1].map((s) => knoten('ellipse', { cx: s * 46, cy: 12, rx: 11, ry: 6, fill: art.wange, opacity: 0.5 }, gesicht));
  const augen = [-1, 1].map((s) => {
    const g = knoten('g', {}, gesicht);
    // weißes Auge mit Pupille: lesbar auch auf dunklem Körper, der Blick wird sichtbar
    const weiss = knoten('ellipse', { cx: 0, cy: 0, rx: 13, ry: 15, fill: '#ffffff', stroke: art.kontur, 'stroke-width': 3 }, g);
    const pupille = knoten('g', {}, g);
    const offen = knoten('ellipse', { cx: 0, cy: 1, rx: 7.5, ry: 9, fill: art.kontur }, pupille);
    const licht = knoten('circle', { cx: 2.5, cy: -3, r: 2.6, fill: '#fff' }, pupille);
    const froh = knoten('path', { d: 'M-11,3 Q0,-10 11,3', fill: 'none', stroke: art.kontur, 'stroke-width': 4.5,
      'stroke-linecap': 'round', opacity: 0 }, g);
    return { g, weiss, pupille, offen, licht, froh, seite: s };
  });
  const mund = knoten('path', { fill: art.kontur, stroke: art.kontur, 'stroke-width': 4, 'stroke-linejoin': 'round',
    'stroke-linecap': 'round' }, gesicht);
  const zunge = knoten('ellipse', { cx: 0, cy: 0, rx: 7, ry: 4, fill: '#e9837a' }, gesicht);
  const szene = tisch ? baueSzene(svg, hinten, form, art) : null;
  behaelter.append(svg);

  // Ziele (von außen gesetzt) und Ist-Werte mit Geschwindigkeit
  const ziel = { blickX: 0, blickY: 0, freude: 0, neigung: 0, wach: 1 };
  const ist = { blickX: 0, blickY: 0, freude: 0, neigung: 0, mund: 0, huepf: 0, stauch: 0, wach: 1 };
  const v = Object.fromEntries(Object.keys(ist).map((k) => [k, 0]));
  let naechstesBlinzeln = 1.5, blinzel = 0, t = 0, letzt = performance.now(), laeuft = true, freudeSeit = -1;
  // kurze Gesten mit Ende (Zeitpunkt in t): nicken, wischen, zum Partner schauen
  let nickBis = -1, nickX = 0, wischBis = -1, gegenueberBis = -1, atemBis = -1;
  const ATEM = 4;                                    // einmal tief durchatmen: 2 s ein, 2 s aus

  function bild(jetzt) {
    if (!laeuft) return;
    const dt = Math.min(0.05, (jetzt - letzt) / 1000);
    letzt = jetzt;
    t += dt;

    // Federn zu den Zielen; beim Arbeiten folgt der Blick dem Stift (die Szene liefert den Punkt)
    const fokus = szene ? szene.schritt(dt, t) : null;
    const eff = fokus ? { ...ziel, blickX: fokus.x, blickY: fokus.y, neigung: 0 } : { ...ziel };
    if (t < nickBis) { eff.blickX = nickX; eff.blickY = 0.7; }
    if (t < wischBis) { eff.neigung = Math.sin(t * 9) * 0.7; eff.blickY = 0.9; eff.blickX = Math.sin(t * 9) * 0.8; }
    if (t < gegenueberBis) { eff.blickX = 1; eff.blickY = 0.1; eff.neigung = 0.35; }
    if (t < atemBis) { eff.wach = 0.08; eff.blickX = 0; eff.blickY = -0.3; eff.neigung = 0; }   // Augen zu beim Atmen
    for (const k of ['blickX', 'blickY', 'freude', 'neigung', 'wach']) [ist[k], v[k]] = feder(ist[k], eff[k], v[k], dt, 90);
    // Mund: schnell auf, etwas langsamer zu (Silben bleiben lesbar)
    const p = Math.min(1, pegel());
    [ist.mund, v.mund] = feder(ist.mund, p, v.mund, dt, p > ist.mund ? 900 : 300, p > ist.mund ? 50 : 30);

    // Freude: kleine Hüpfer, solange freude > 0.5
    let huepfZiel = 0;
    if (ziel.freude > 0.5) {
      if (freudeSeit < 0) freudeSeit = t;
      const f = ((t - freudeSeit) * 1.6) % 1;           // 1,6 Hüpfer je Sekunde
      huepfZiel = f < 0.5 ? Math.sin(f * 2 * Math.PI) * 14 : 0;
    } else freudeSeit = -1;
    [ist.huepf, v.huepf] = feder(ist.huepf, huepfZiel, v.huepf, dt, 400, 28);

    // Atmen und Stauchen (beim Aufkommen und beim Sprechen ein Hauch)
    // tiefer Atemzug: wird größer, hält kurz, sinkt zurück
    const tief = t < atemBis ? Math.sin(((ATEM - (atemBis - t)) / ATEM) * Math.PI) * 0.09 : 0;
    const atem = Math.sin(t * 2 * Math.PI * 0.25) * 0.018 + tief;
    const nicken = t < nickBis ? 0.08 * Math.sin(((nickBis - t) / 0.5) * Math.PI) : 0;
    const stauchZiel = (ist.huepf < 1 && ziel.freude > 0.5 ? 0.06 : 0) + ist.mund * 0.025 + nicken;
    [ist.stauch, v.stauch] = feder(ist.stauch, stauchZiel, v.stauch, dt, 300, 22);
    const sy = 1 + atem - ist.stauch + Math.max(0, -v.huepf) * 0.0006;
    const sx = 1 - atem * 0.6 + ist.stauch * 0.8;

    // Blinzeln (zufällig 2–6 s, 130 ms), nicht während des Freuens
    naechstesBlinzeln -= dt;
    if (naechstesBlinzeln <= 0) { blinzel = 0.13; naechstesBlinzeln = 2 + Math.random() * 4; }
    if (blinzel > 0) blinzel -= dt;
    const lid = blinzel > 0 ? Math.abs(Math.sin((blinzel / 0.13) * Math.PI)) : 0;

    // Anwenden
    figur.setAttribute('transform', `translate(${ist.neigung * 6},${-ist.huepf}) rotate(${ist.neigung * 6},0,100)`);
    form.setAttribute('transform', `translate(0,100) scale(${sx.toFixed(4)},${sy.toFixed(4)}) translate(0,-100)`);
    schatten.setAttribute('rx', (70 - ist.huepf * 1.2).toFixed(1));
    schatten.setAttribute('opacity', (1 - ist.huepf / 40).toFixed(2));
    const bx = ist.blickX * 9, by = ist.blickY * 6;
    for (const a of augen) {
      a.g.setAttribute('transform', `translate(${a.seite * 26 + bx * 0.35},${-12 + by * 0.35})`);
      const auf = (1 - lid) * ist.wach;
      const sicht = 1 - ist.freude;                         // offene Augen ↔ Freuaugen (^^)
      a.g.style.opacity = 1;
      a.weiss.setAttribute('ry', (15 * Math.max(0.06, auf)).toFixed(2));
      a.weiss.setAttribute('opacity', sicht.toFixed(2));
      a.pupille.setAttribute('transform', `translate(${(bx * 0.6).toFixed(2)},${(by * 0.6).toFixed(2)}) scale(1,${Math.max(0.05, auf).toFixed(3)})`);
      a.pupille.setAttribute('opacity', sicht.toFixed(2));
      a.licht.setAttribute('opacity', auf > 0.4 ? 1 : 0);
      a.froh.setAttribute('opacity', ist.freude.toFixed(2));
    }
    for (const w of wangen) w.setAttribute('opacity', (0.35 + ist.freude * 0.4).toFixed(2));
    // Mund: Lächeln + Öffnung
    const breit = 13 + ist.freude * 5 - ist.mund * 3, lachen = 4 + ist.freude * 5, auf = ist.mund * 16 + ist.freude * 4;
    const my = 16 + by * 0.5, mx = bx * 0.6;
    mund.setAttribute('d', `M${mx - breit},${my} Q${mx},${my + lachen} ${mx + breit},${my} Q${mx},${my + lachen + auf} ${mx - breit},${my}Z`);
    zunge.setAttribute('cx', mx.toFixed(1));
    zunge.setAttribute('cy', (my + lachen * 0.5 + auf * 0.62).toFixed(1));
    zunge.setAttribute('opacity', auf > 7 ? 1 : 0);
    requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);

  return {
    svg,
    schaue(x = 0, y = 0) { ziel.blickX = x; ziel.blickY = y; },       // -1 … 1
    neige(w = 0) { ziel.neigung = w; },                                 // -1 … 1, Richtung der Antworten
    freue(an = true) { ziel.freude = an ? 1 : 0; },
    ruhe() { ziel.freude = 0; ziel.neigung = 0; ziel.blickX = 0; ziel.blickY = 0; },
    stopp() { laeuft = false; },
    // nur mit { tisch: true }
    // Dinge auf den Tisch, Kopfhörer, Partner …; von = Bildschirmpunkt {x, y}, dort startet der Flug (z. B. die Kachel)
    ding(name, an = true, von = null) {
      const p = von && svg.getScreenCTM() ? new DOMPoint(von.x, von.y).matrixTransform(svg.getScreenCTM().inverse()) : null;
      const ziel = szene?.ding(name, an, p);
      if (an && ziel) { nickBis = t + 0.5 + (p ? 0.35 : 0); nickX = Math.max(-1, Math.min(1, ziel.x / 120)); }
    },
    arbeite(flaeche = null, { haken = true } = {}) { szene?.arbeite(flaeche, haken); },  // 'heft' | 'blatt' | 'ipad' | 'mappe' | null
    // Zeit ist um: Stift hinlegen, aufschauen, einmal nicken (an = false: wieder normal)
    feierabend(an = true) {
      szene?.feierabend(an);
      if (an) { ziel.freude = 0; ziel.neigung = 0; ziel.blickX = 0; ziel.blickY = 0; nickBis = t + 0.5; nickX = 0; }
    },
    nicke(x = 0) { nickBis = t + 0.5; nickX = x; },
    atme(an = true) { atemBis = an ? t + ATEM : -1; },
    wische() { wischBis = t + 1.6; szene?.ding('unordnung', false); },
    zeit(minuten) { szene?.zeit(minuten); },                              // Scheibe auf der Uhr: gewählte Minuten
    partnerGruss() { gegenueberBis = t + 1.8; szene?.partnerGruss(); },
    leere() { szene?.leere(); },
  };
}

// ---------------- Szene: Tisch, Dinge, Arbeiten ----------------
// Zero 28.11.: „das maskottchen nimmt auch die sachen die das Kind benötigt und arbeitet so wie das kind arbeiten soll“.
// Jedes Ding ist eine kleine Zeichnung aus Code, die mit einer Feder auf- und abtaucht.
const LINIE = '#33414a';
const ZEICHNUNG = {
  stift: (g) => {
    knoten('rect', { x: -4, y: -38, width: 8, height: 30, rx: 2, fill: '#f2c14e', stroke: LINIE, 'stroke-width': 2.5 }, g);
    knoten('path', { d: 'M-4,-8 L0,2 L4,-8Z', fill: '#f4dcb3', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    knoten('rect', { x: -4, y: -42, width: 8, height: 6, rx: 2, fill: '#e98a9a', stroke: LINIE, 'stroke-width': 2.5 }, g);
  },
  heft: (g) => {
    knoten('rect', { x: -15, y: -44, width: 30, height: 42, rx: 3, fill: '#7a68b3', stroke: LINIE, 'stroke-width': 2.5 }, g);
    knoten('rect', { x: -9, y: -36, width: 18, height: 8, rx: 2, fill: '#fff' }, g);
  },
  lineal: (g) => {
    knoten('rect', { x: -26, y: -10, width: 52, height: 9, rx: 2, fill: '#cfe6e2', stroke: LINIE, 'stroke-width': 2.5 }, g);
    for (let i = -20; i <= 20; i += 8) knoten('line', { x1: i, y1: -10, x2: i, y2: -5, stroke: LINIE, 'stroke-width': 1.5 }, g);
  },
  buch: (g) => {
    knoten('rect', { x: -16, y: -46, width: 32, height: 44, rx: 3, fill: '#3d79b8', stroke: LINIE, 'stroke-width': 2.5 }, g);
    knoten('line', { x1: -10, y1: -46, x2: -10, y2: -2, stroke: LINIE, 'stroke-width': 2 }, g);
  },
  blatt: (g) => {
    knoten('rect', { x: -14, y: -42, width: 28, height: 40, rx: 2, fill: '#fff', stroke: LINIE, 'stroke-width': 2.5 }, g);
    for (let y = -34; y <= -12; y += 7) knoten('line', { x1: -8, y1: y, x2: 8, y2: y, stroke: '#9aa7ad', 'stroke-width': 2 }, g);
  },
  ipad: (g) => {
    knoten('rect', { x: -16, y: -44, width: 32, height: 42, rx: 5, fill: '#3a4148', stroke: LINIE, 'stroke-width': 2.5 }, g);
    knoten('rect', { x: -12, y: -40, width: 24, height: 34, rx: 2, fill: '#9fd3e0' }, g);
  },
  mappe: (g) => {
    knoten('path', { d: 'M-18,-2 L-18,-36 L-6,-36 L-2,-42 L18,-42 L18,-2Z', fill: '#f0c24f', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
  },
  anderes: (g) => {
    knoten('rect', { x: -14, y: -26, width: 28, height: 24, rx: 5, fill: '#b9a7d9', stroke: LINIE, 'stroke-width': 2.5 }, g);
    knoten('path', { d: 'M0,-21 v14 M-7,-14 h14', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  },
  // Material wie in der Stundenverlauf-App (Zero 28.11.)
  buntstifte: (g) => {
    [['#e0604f', -14], ['#f2c14e', 0], ['#4f9ad8', 14]].forEach(([farbe, w]) => {
      const s = knoten('g', { transform: `rotate(${w},0,-2)` }, g);
      knoten('rect', { x: -3.5, y: -40, width: 7, height: 30, rx: 1.5, fill: farbe, stroke: LINIE, 'stroke-width': 2.2 }, s);
      knoten('path', { d: 'M-3.5,-10 L0,-1 L3.5,-10Z', fill: '#f4dcb3', stroke: LINIE, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, s);
    });
  },
  geodreieck: (g) => {
    knoten('path', { d: 'M-28,-2 L28,-2 L0,-30Z', fill: 'rgba(207,230,226,0.85)', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    knoten('path', { d: 'M-9,-2 A9,9 0 0 1 9,-2', fill: 'none', stroke: LINIE, 'stroke-width': 1.6 }, g);
    for (let i = -20; i <= 20; i += 8) knoten('line', { x1: i, y1: -2, x2: i, y2: -6, stroke: LINIE, 'stroke-width': 1.4 }, g);
  },
  zirkel: (g) => {
    knoten('path', { d: 'M0,-40 L-11,-3 M0,-40 L11,-6', fill: 'none', stroke: LINIE, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
    knoten('rect', { x: 8, y: -10, width: 6, height: 9, rx: 1.5, fill: '#f2c14e', stroke: LINIE, 'stroke-width': 2, transform: 'rotate(-17,11,-6)' }, g);
    knoten('circle', { cx: 0, cy: -42, r: 4.5, fill: '#e98a62', stroke: LINIE, 'stroke-width': 2.2 }, g);
  },
  taschenrechner: (g) => {
    knoten('rect', { x: -15, y: -44, width: 30, height: 42, rx: 4, fill: '#5d6b73', stroke: LINIE, 'stroke-width': 2.5 }, g);
    knoten('rect', { x: -10, y: -39, width: 20, height: 9, rx: 1.5, fill: '#cfe6c9' }, g);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      knoten('rect', { x: -10 + c * 7.5, y: -26 + r * 7.5, width: 5, height: 5, rx: 1, fill: '#e8e4da' }, g);
    }
  },
  schere: (g) => {
    knoten('path', { d: 'M-4,-16 L12,-44 M4,-16 L-12,-44', fill: 'none', stroke: '#9aa7ad', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, g);
    for (const s of [-1, 1]) knoten('circle', { cx: s * 8, cy: -10, r: 7, fill: 'none', stroke: '#e0604f', 'stroke-width': 4 }, g);
  },
  kleber: (g) => {
    knoten('rect', { x: -9, y: -34, width: 18, height: 32, rx: 3, fill: '#4f9ad8', stroke: LINIE, 'stroke-width': 2.5 }, g);
    knoten('rect', { x: -10, y: -44, width: 20, height: 12, rx: 3, fill: '#f7f5ef', stroke: LINIE, 'stroke-width': 2.5 }, g);
    knoten('rect', { x: -5, y: -24, width: 10, height: 12, rx: 2, fill: '#fff', opacity: 0.8 }, g);
  },
  flasche: (g) => {                                 // „Etwas trinken“ (Konzentration)
    knoten('path', { d: 'M-10,-2 L-10,-30 Q-10,-36 -5,-38 L-5,-44 L5,-44 L5,-38 Q10,-36 10,-30 L10,-2Z', fill: '#bfe0ee', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    knoten('rect', { x: -6, y: -50, width: 12, height: 7, rx: 2, fill: '#2f6f73', stroke: LINIE, 'stroke-width': 2.2 }, g);
    knoten('path', { d: 'M-10,-18 L10,-18', stroke: '#7fbcd6', 'stroke-width': 2 }, g);
  },
  uhr: (g) => {
    knoten('circle', { cx: 0, cy: 0, r: 22, fill: '#fff', stroke: LINIE, 'stroke-width': 3 }, g);
    g.zeiger = knoten('line', { x1: 0, y1: 0, x2: 0, y2: -15, stroke: LINIE, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    knoten('circle', { cx: 0, cy: 0, r: 3, fill: LINIE }, g);
  },
  sichtschutz: (g) => {
    knoten('path', { d: 'M-24,0 L-24,-96 L0,-104 L24,-96 L24,0Z', fill: '#dfe7e3', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    knoten('line', { x1: 0, y1: -104, x2: 0, y2: 0, stroke: LINIE, 'stroke-width': 2 }, g);
  },
  unordnung: (g) => {
    for (const [x, r] of [[-150, 8], [-128, 6], [118, 7], [140, 9]]) {
      knoten('circle', { cx: x, cy: -r, r, fill: '#e9e6df', stroke: '#9aa7ad', 'stroke-width': 2 }, g);
      knoten('path', { d: `M${x - r / 2},${-r} l${r / 2},${-r / 3} l${r / 2},${r / 2}`, fill: 'none', stroke: '#9aa7ad', 'stroke-width': 1.5 }, g);
    }
    for (let i = 0; i < 8; i++) knoten('circle', { cx: -100 + i * 27, cy: -2, r: 1.8, fill: '#b8b2a6' }, g);
  },
  laerm: (g) => {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      knoten('path', { d: `M${s * (128 + i * 14)},${-40 + i * 6} q${s * 6},-10 0,-20 q${-s * 6},-10 0,-20`, fill: 'none',
        stroke: '#b5aea0', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    }
  },
};

const TISCH_DINGE = ['stift', 'heft', 'lineal', 'buch', 'blatt', 'ipad', 'mappe', 'anderes',
  'buntstifte', 'geodreieck', 'zirkel', 'taschenrechner', 'schere', 'kleber', 'flasche'];

// Dasselbe Ding als kleines Bild (Kachel, Plan): was das Kind antippt, sieht aus wie das, was auf dem Tisch landet
export function dingBild(name) {
  const svg = knoten('svg', { viewBox: '-32 -54 64 58', class: 'ding-bild', 'aria-hidden': 'true' });
  if (ZEICHNUNG[name]) ZEICHNUNG[name](knoten('g', {}, svg));
  return svg;
}

function baueSzene(svg, hinten, form, art) {
  const TISCH_Y = 62;
  const vorne = knoten('g', {}, svg);
  // Tisch vor der Figur
  knoten('rect', { x: -200, y: TISCH_Y, width: 400, height: 14, rx: 6, fill: '#c99a6b', stroke: LINIE, 'stroke-width': 3 }, vorne);
  knoten('rect', { x: -186, y: TISCH_Y + 14, width: 372, height: 60, fill: '#b8885a', stroke: LINIE, 'stroke-width': 3 }, vorne);
  const auf = knoten('g', {}, vorne);                // Dinge auf der Tischplatte

  const dinge = new Map();                           // name → { g, ist, v, ziel, x, y, art }
  const reihe = [];                                  // Reihenfolge der Material-Dinge auf dem Tisch
  // Alles, was auf dem Tisch liegt: abwechselnd links und rechts, von außen nach innen; die Mitte bleibt für die Arbeitsfläche
  const MATERIAL = TISCH_DINGE;

  function neu(name, eltern, x, y, ebene = 1) {
    const g = knoten('g', { opacity: 0 }, eltern);
    ZEICHNUNG[name](g);
    const d = { g, ist: 0, v: 0, ziel: 0, x, y, ebene };
    dinge.set(name, d);
    return d;
  }
  // feste Orte
  neu('sichtschutz', hinten, -150, TISCH_Y);
  neu('laerm', hinten, 0, 0);
  neu('uhr', hinten, 168, -118);
  neu('unordnung', auf, 0, TISCH_Y);
  // Kopfhörer sitzen am Körper und machen jede Bewegung mit
  const hoerer = knoten('g', { opacity: 0 }, form);
  const breite = art.id === 'woelkchen' ? 112 : art.id === 'funke' ? 90 : 106;
  knoten('path', { d: `M${-breite + 6},-6 Q0,-150 ${breite - 6},-6`, fill: 'none', stroke: LINIE, 'stroke-width': 7, 'stroke-linecap': 'round' }, hoerer);
  for (const s of [-1, 1]) knoten('rect', { x: s * breite - 13, y: -26, width: 26, height: 40, rx: 11, fill: '#e98a62', stroke: LINIE, 'stroke-width': 3 }, hoerer);
  dinge.set('kopfhoerer', { g: hoerer, ist: 0, v: 0, ziel: 0, x: 0, y: 0, amKoerper: true });
  // Partner: eine kleine Ausgabe derselben Figur, rechts hinter dem Tisch; blick = Richtung der Pupillen (-1 links, 1 rechts)
  const kleineFigur = (blick) => {
    const g = knoten('g', { opacity: 0 }, hinten);
    const pk = knoten('g', { transform: 'scale(0.42)' }, g);
    knoten('path', { d: art.umriss(100, 100), fill: art.koerper, stroke: art.kontur, 'stroke-width': 6, transform: `translate(0,${art.versatz})` }, pk);
    for (const s of [-1, 1]) {
      knoten('ellipse', { cx: s * 26, cy: -12, rx: 13, ry: 15, fill: '#fff', stroke: art.kontur, 'stroke-width': 3 }, pk);
      knoten('ellipse', { cx: s * 26 + blick * 4, cy: -10, rx: 7.5, ry: 9, fill: art.kontur }, pk);
    }
    knoten('path', { d: 'M-12,16 Q0,24 12,16', fill: 'none', stroke: art.kontur, 'stroke-width': 4, 'stroke-linecap': 'round' }, pk);
    return g;
  };
  dinge.set('partner', { g: kleineFigur(-1), ist: 0, v: 0, ziel: 0, x: 158, y: 30, ebene: 1 });
  // Gruppe (LiGa-Rückmeldung 11.12.): eine dritte Figur links, dann sitzen drei um den Tisch
  dinge.set('gruppe', { g: kleineFigur(1), ist: 0, v: 0, ziel: 0, x: -158, y: 30, ebene: 1 });

  // Arbeitsfläche in der Mitte des Tisches und der Stift, der darauf schreibt
  const flaechen = {};
  const flaecheG = knoten('g', {}, auf);
  const machFlaeche = (name, zeichne) => { const g = knoten('g', { opacity: 0 }, flaecheG); zeichne(g); flaechen[name] = { g, ist: 0, v: 0 }; };
  machFlaeche('heft', (g) => {
    knoten('path', { d: 'M-50,4 L-44,-12 L0,-8 L44,-12 L50,4 L0,8Z', fill: '#fff', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    knoten('line', { x1: 0, y1: -8, x2: 0, y2: 8, stroke: LINIE, 'stroke-width': 2 }, g);
    for (const s of [-1, 1]) knoten('line', { x1: s * 8, y1: -3, x2: s * 40, y2: -5, stroke: '#b9c3c7', 'stroke-width': 1.5 }, g);
  });
  machFlaeche('blatt', (g) => knoten('path', { d: 'M-34,4 L-28,-12 L28,-12 L34,4Z', fill: '#fff', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g));
  machFlaeche('mappe', (g) => knoten('path', { d: 'M-44,4 L-38,-12 L38,-12 L44,4Z', fill: '#f0c24f', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g));
  machFlaeche('ipad', (g) => {
    knoten('path', { d: 'M-34,4 L-28,-12 L28,-12 L34,4Z', fill: '#3a4148', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    knoten('path', { d: 'M-28,1 L-24,-9 L24,-9 L28,1Z', fill: '#9fd3e0' }, g);
  });
  machFlaeche('buch', (g) => {                        // aufgeschlagenes Buch
    knoten('path', { d: 'M-52,5 L-46,-13 L0,-10 L46,-13 L52,5 L0,8Z', fill: '#3d79b8', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    knoten('path', { d: 'M-46,2 L-41,-11 L0,-8 L41,-11 L46,2 L0,5Z', fill: '#fbf8f0', stroke: LINIE, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }, g);
    knoten('line', { x1: 0, y1: -8, x2: 0, y2: 5, stroke: LINIE, 'stroke-width': 2 }, g);
  });
  machFlaeche('plakat', (g) => {                      // großes Blatt mit bunten Kästchen
    knoten('path', { d: 'M-60,5 L-52,-14 L52,-14 L60,5Z', fill: '#fff', stroke: LINIE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    knoten('path', { d: 'M-40,-1 L-37,-9 L-20,-9 L-22,-1Z', fill: '#f2c14e' }, g);
    knoten('path', { d: 'M20,-1 L22,-9 L38,-9 L41,-1Z', fill: '#9cc9c3' }, g);
  });
  flaecheG.setAttribute('transform', `translate(0,${TISCH_Y})`);
  const stift = knoten('g', { opacity: 0 }, auf);
  ZEICHNUNG.stift(stift);
  const tipp = knoten('circle', { cx: 0, cy: 0, r: 6, fill: 'none', stroke: '#2f6f73', 'stroke-width': 2.5, opacity: 0 }, auf);
  // Haken für erledigte Zeilen: am Zeilenanfang aus Sicht des Begleiters, also rechts im Bild (zeigt, wie man abhakt)
  const hakenG = knoten('g', {}, auf);
  const haken = [0, 1, 2].map((i) => knoten('path', { d: `M37,${TISCH_Y - 12 + i * 5} l3,3 l6,-6`, fill: 'none', stroke: '#2f7a4f',
    'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, hakenG));
  let flaeche = null, mitHaken = true, schreib = { ist: 0, v: 0 }, arbeitStart = 0;
  let feierabend = false;                            // Zeit ist um: Stift liegt, alle Haken stehen, der Begleiter schaut auf
  // Uhr: farbige Scheibe für die gewählten Minuten (wie eine Zeituhr), unter den Zeigern
  const uhrD = dinge.get('uhr');
  const scheibe = knoten('path', { fill: '#9cc9c3', opacity: 0.85 });
  uhrD.g.insertBefore(scheibe, uhrD.g.children[1]);
  let uhrMin = 0, uhrIst = 0, uhrV = 0;
  let hopBis = -1, jetztT = 0;

  // Platz auf dem Tisch: bis vier je Seite mit Luft, danach rücken sie zusammen (ein Stapel, kein Gedränge)
  function platzFuer(name) {
    const i = reihe.indexOf(name);
    if (i < 0) return 0;
    const seite = i % 2 === 0 ? -1 : 1, j = Math.floor(i / 2);
    const aufSeite = Math.ceil((reihe.length - (seite < 0 ? 0 : 1)) / 2);
    const abstand = Math.min(40, 116 / Math.max(1, aufSeite - 1));
    return seite * (176 - j * abstand);
  }
  const enge = () => (reihe.length > 8 ? 0.84 : 1);
  function sektor(min) {
    const w = Math.min(59.9, min) / 60 * Math.PI * 2;
    if (w <= 0.01) return '';
    const x = Math.sin(w) * 19, y = -Math.cos(w) * 19;
    return `M0,0 L0,-19 A19,19 0 ${w > Math.PI ? 1 : 0} 1 ${x.toFixed(2)},${y.toFixed(2)}Z`;
  }

  return {
    ding(name, an, von) {
      let neuAuf = false;
      if (MATERIAL.includes(name)) {
        if (!dinge.has(name)) neu(name, auf, 0, TISCH_Y);
        if (an && !reihe.includes(name)) { reihe.push(name); neuAuf = true; }
        if (!an && reihe.includes(name)) reihe.splice(reihe.indexOf(name), 1);
      }
      const d = dinge.get(name);
      if (!d) return null;
      if (an && von && neuAuf) {                    // fliegt von der angetippten Kachel herein
        d.x = von.x; d.y = von.y; d.ist = 0.9; d.vx = 0; d.vy = -260;
      }
      d.ziel = an ? 1 : 0;
      return { x: MATERIAL.includes(name) ? platzFuer(name) : d.x };
    },
    arbeite(f, h = true) { if (f !== flaeche) arbeitStart = jetztT; flaeche = f; mitHaken = h; },
    feierabend(an) { feierabend = an; },
    zeit(min) { uhrMin = min || 0; },
    partnerGruss() { hopBis = jetztT + 1.2; },
    leere() { for (const d of dinge.values()) d.ziel = 0; reihe.length = 0; flaeche = null; uhrMin = 0; feierabend = false; },
    schritt(dt, t) {
      jetztT = t;
      for (const [name, d] of dinge) {
        [d.ist, d.v] = feder(d.ist, d.ziel, d.v, dt, 260, 16);      // leicht federnd: Dinge „ploppen“ auf
        const s = Math.max(0, d.ist);
        if (MATERIAL.includes(name)) {
          const tx = reihe.includes(name) ? platzFuer(name) : d.x;
          [d.x, d.vx] = feder(d.x, tx, d.vx ?? 0, dt, 70, 2 * Math.sqrt(70));
          [d.y, d.vy] = feder(d.y, TISCH_Y, d.vy ?? 0, dt, 70, 2 * Math.sqrt(70) * 0.8);
        }
        let dy = 0, dx = 0, k = 1;
        if (MATERIAL.includes(name)) k = enge();
        if ((name === 'partner' || name === 'gruppe') && t < hopBis) dy = -Math.abs(Math.sin((hopBis - t) * Math.PI * 2.5)) * 14;
        if (name === 'unordnung') dx = (1 - Math.min(1, Math.max(0, d.ist))) * 60;   // wird weggewischt, nach rechts
        // Stift liegt beim Arbeiten nicht auf dem Tisch, er schreibt
        const weg = name === 'stift' && flaeche && flaeche !== 'ipad' ? 0 : 1;
        if (d.amKoerper) d.g.setAttribute('transform', `translate(0,${(1 - s) * -30})`);
        else d.g.setAttribute('transform', `translate(${(d.x + dx).toFixed(1)},${(d.y + dy).toFixed(1)}) scale(${(s * k).toFixed(3)})`);
        d.g.setAttribute('opacity', (Math.min(1, Math.max(0, d.ist)) * weg).toFixed(2));
      }
      // Uhr: Scheibe wächst zur gewählten Zeit, die Zeiger stehen still (ruhig)
      [uhrIst, uhrV] = feder(uhrIst, uhrMin, uhrV, dt, 30, 2 * Math.sqrt(30));
      scheibe.setAttribute('d', sektor(uhrIst));
      if (uhrD.g.zeiger) uhrD.g.zeiger.setAttribute('transform', `rotate(${(uhrIst / 60) * 360})`);
      for (const [name, fl] of Object.entries(flaechen)) {
        [fl.ist, fl.v] = feder(fl.ist, flaeche === name ? 1 : 0, fl.v, dt, 200, 22);
        fl.g.setAttribute('opacity', Math.max(0, Math.min(1, fl.ist)).toFixed(2));
        fl.g.setAttribute('transform', `translate(0,${(1 - Math.max(0, fl.ist)) * 18})`);
      }
      // Arbeiten in einem ruhigen Takt von 8 s: 5 s schreiben · 1,2 s zur Uhr schauen · 1,8 s eine Zeile abhaken
      const tippt = flaeche === 'ipad' && !feierabend;
      const schreibtJetzt = flaeche && flaeche !== 'ipad' && !feierabend;
      [schreib.ist, schreib.v] = feder(schreib.ist, schreibtJetzt ? 1 : 0, schreib.v, dt, 150, 20);
      const at = t - arbeitStart, takt = at % 8, runde = Math.floor(at / 8);
      const uhrDa = (dinge.get('uhr').ziel || 0) > 0.5;
      let px, py, fokus;
      if (takt < 5) {                                        // schreiben, Zeile für Zeile
        const z = Math.floor(takt / (5 / 3)), sp = (takt % (5 / 3)) / (5 / 3);
        // Der Begleiter sitzt dem Kind gegenüber: Er schreibt aus seiner Sicht von links nach rechts, im Bild also
        // von rechts nach links (LiGa-Rückmeldung 18.12., Zero: „von sich aus gesehen von rechts nach links“)
        px = 32 - sp * 62; py = TISCH_Y - 11 + z * 5 + Math.sin(t * 26) * 1.4;
        fokus = { x: px / 40, y: 1 };
      } else if (takt < 6.2 && uhrDa) {                      // kurz auf die Uhr schauen
        px = 32; py = TISCH_Y - 4;
        fokus = { x: 1, y: -1 };
      } else {                                               // abhaken
        px = 39; py = TISCH_Y - 10 + (runde % 3) * 5;
        fokus = { x: 0.9, y: 1 };
      }
      const erledigt = mitHaken && schreibtJetzt ? Math.min(3, runde + (takt >= 6.8 ? 1 : 0)) : 0;
      haken.forEach((h, i) => h.setAttribute('opacity', i < (erledigt === 3 && takt < 0.5 ? 0 : erledigt % 4) ? 1 : 0));
      stift.setAttribute('transform', `translate(${px.toFixed(1)},${py.toFixed(1)}) rotate(-28)`);   // Rechtshand aus seiner Sicht
      stift.setAttribute('opacity', Math.max(0, Math.min(1, schreib.ist)).toFixed(2));
      const tp = (t * 1.2) % 1;
      tipp.setAttribute('cx', (-14 + Math.round(((t * 1.2) % 3) - 1) * 14).toFixed(1));
      tipp.setAttribute('cy', TISCH_Y - 5);
      tipp.setAttribute('r', (4 + tp * 8).toFixed(1));
      tipp.setAttribute('opacity', tippt ? (1 - tp).toFixed(2) : 0);
      // Zeit ist um (LiGa-Rückmeldung 11.12.): der Stift liegt quer auf der Arbeitsfläche, alles ist abgehakt,
      // der Begleiter schaut vom Tisch auf (kein Fokus: der Blick folgt wieder den Zielen von außen)
      if (feierabend && flaeche) {
        if (flaeche !== 'ipad') {
          stift.setAttribute('transform', `translate(30,${TISCH_Y - 8}) rotate(-90)`);
          stift.setAttribute('opacity', '1');
          haken.forEach((h) => h.setAttribute('opacity', 1));
        }
        return null;
      }
      if (!flaeche) return null;
      return tippt ? { x: 0, y: 1 } : fokus;
    },
  };

}
