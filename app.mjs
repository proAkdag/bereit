// Begleiter für die Arbeitsphase: Ein Maskottchen aus Code führt durch die fünf Bereiche der LiGa-Checkliste.
// Es antwortet dem Kind (Zero 28.11.) und macht vor, was das Kind wählt: Die Dinge landen auf seinem Tisch,
// am Ende arbeitet es so, wie das Kind arbeiten soll (schreiben, auf die Uhr schauen, abhaken).
// Die App prüft nichts. Gespeichert wird nur auf dem Gerät: der gestaltete Begleiter, der Ton-Schalter, der letzte Plan.
import * as ton from './ton.mjs';
import { erzeuge, dingBild, ARTEN, FARBEN } from './maskottchen.mjs';
import { updateStarten, updateBanner, updateEintrag } from './update.mjs';

// Was das Kind am Begleiter wählen darf (Zero 28.11.: „gib den Kindern optionen die sie wählen dürfen“)
const FORMEN = Object.keys(ARTEN);                 // kiesel, woelkchen, funke
const STIMMEN = [{ id: 'sohee', name: 'Hell' }, { id: 'dylan', name: 'Tief' }];

const BEREICHE = [
  { id: 'material', titel: 'Material', bild: '✏️' },
  { id: 'ort', titel: 'Arbeitsort', bild: '📍' },
  { id: 'konz', titel: 'Konzentration', bild: '🧠' },
  { id: 'form', titel: 'Arbeitsform', bild: '👥' },
  { id: 'zeit', titel: 'Zeit', bild: '⏱️' },
];

const BILD = {
  m_stift: '✏️', m_heft: '📓', m_lineal: '📏', m_buch: '📘', m_blatt: '📄', m_ipad: '📱', m_mappe: '🗂️', m_anderes: '➕',
  m_kopfhoerer: '🎧',
  o_heft: '📓', o_mappe: '🗂️', o_blatt: '📄', o_ipad: '📱', o_buch: '📖', o_plakat: '🪧', o_anders: '🚪',
  k_ruhig: '🤫', k_sicht: '🧱', k_hoer: '🎧', k_tisch: '🧹', k_trinken: '💧', k_atmen: '🌬️', k_nichts: '👌',
  f_allein: '👤', f_zweit: '👥', f_erst: '👤👥',
  tisch_ja: '👍', tisch_nein: '🏃',
  z_unbekannt: '❓',
};
const MINUTEN = { z_5: 5, z_10: 10, z_15: 15, z_20: 20, z_25: 25, z_30: 30, z_40: 40, z_45: 45 };
// Was das Maskottchen bei einer Wahl tut
const DING = { m_stift: 'stift', m_schreibzeug: 'stift', m_heft: 'heft', m_lineal: 'lineal', m_buch: 'buch', m_blatt: 'blatt',
  m_ipad: 'ipad', m_mappe: 'mappe', m_anderes: 'anderes', m_buntstifte: 'buntstifte', m_geodreieck: 'geodreieck',
  m_zirkel: 'zirkel', m_taschenrechner: 'taschenrechner', m_schere: 'schere', m_kleber: 'kleber', m_kopfhoerer: 'kopfhoerer',
  k_sicht: 'sichtschutz', k_hoer: 'kopfhoerer', k_trinken: 'flasche' };
const FLAECHE = { o_heft: 'heft', o_mappe: 'mappe', o_blatt: 'blatt', o_ipad: 'ipad', o_buch: 'buch', o_plakat: 'plakat', o_anders: 'blatt' };
// Material wie in der Stundenverlauf-App, gleiche Reihenfolge (Zero 28.11.: „bei der material liste auch einmal in
// stundenverlaufsapp reinschauen“); Kopfhörer stehen dort beim Material, der Hörschutz hier bei der Konzentration
const MATERIAL_WAHL = ['m_ipad', 'm_buch', 'm_heft', 'm_mappe', 'm_schreibzeug', 'm_buntstifte', 'm_lineal', 'm_geodreieck',
  'm_zirkel', 'm_taschenrechner', 'm_schere', 'm_kleber', 'm_blatt', 'm_kopfhoerer', 'm_anderes'];
// Material-Kacheln zeigen die Zeichnung des Begleiters (für Zirkel, Taschenrechner, Kleber gibt es kein Emoji)
const mitZeichnung = (k) => k.startsWith('m_') && DING[k] && DING[k] !== 'kopfhoerer';

const SCHRITTE = {
  start:    { sag: ['start_hallo'], weiter: 'material', knopf: 'los' },
  material: { sag: ['material_frage'], wahl: 'mehr', bereich: 0, weiter: 'tisch',
              optionen: MATERIAL_WAHL },
  tisch:    { sag: ['material_tisch'], wahl: 'eins', bereich: 0, optionen: ['tisch_ja', 'tisch_nein'],
              ziel: { tisch_ja: 'ort', tisch_nein: 'holen' } },
  holen:    { sag: ['material_holen'], bereich: 0, weiter: 'ort', knopf: 'tisch_jetzt' },
  ort:      { sag: ['ort_frage'], wahl: 'eins', bereich: 1, weiter: 'konz', optionen: ['o_heft', 'o_mappe', 'o_blatt', 'o_ipad', 'o_buch', 'o_plakat', 'o_anders'] },
  konz:     { sag: ['konz_frage'], wahl: 'mehr', bereich: 2, weiter: 'konz_machen', optionen: ['k_ruhig', 'k_sicht', 'k_hoer', 'k_tisch', 'k_trinken', 'k_atmen', 'k_nichts'],
              allein: 'k_nichts', ziel: { k_nichts: 'form' } },   // „nichts davon“ schließt die anderen aus (Prüfer C7)
  konz_machen: { sag: ['konz_machen'], bereich: 2, weiter: 'form', knopf: 'konz_fertig' },
  form:     { sag: ['form_frage'], wahl: 'eins', bereich: 3, weiter: 'zeit', optionen: ['f_allein', 'f_zweit', 'f_erst'] },
  zeit:     { sag: ['zeit_frage'], wahl: 'eins', bereich: 4, weiter: 'plan',
              optionen: ['z_5', 'z_10', 'z_15', 'z_20', 'z_25', 'z_30', 'z_40', 'z_45', 'z_unbekannt'], ziel: { z_unbekannt: 'zeit_hinweis' } },
  zeit_hinweis: { sag: ['zeit_hinweis'], bereich: 4, weiter: 'zeit', knopf: 'zeit_jetzt' },
};
const ERSTER_SCHRITT = ['material', 'ort', 'konz', 'form', 'zeit'];

const $ = (sel) => document.querySelector(sel);
let TEXT = {};
let gestalt = null;      // { form, farbe, stimme }
let mk = null;           // das Maskottchen dieser Sitzung (bleibt über alle Schritte, die Dinge bleiben liegen)
let mkBox = null;
let antworten = {};
let verlauf = [];
let aendern = false;
let endzeit = null, endzeitMinuten = 0;

const merke = {
  lies(k) { try { return localStorage.getItem(`liga-begleiter.${k}`); } catch { return null; } },
  schreib(k, v) { try { localStorage.setItem(`liga-begleiter.${k}`, v); } catch { /* privat: dann eben nicht */ } },
};

function el(tag, klasse, text) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (text !== undefined) e.textContent = text;
  return e;
}

// ---------- Maskottchen ----------
function baueMaskottchen() {
  mk?.stopp();
  mkBox = el('div', 'mk-box');
  mk = erzeuge(mkBox, gestalt.form, { pegel: ton.pegel, tisch: true, farbe: gestalt.farbe });
  mkBox.addEventListener('click', () => { const s = SCHRITTE[aktuell]; if (s) sprich(s.sag); });
}
let aktuell = null;
const sprich = (schluessel) => ton.sage(schluessel);
const mitte = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

// Was das Maskottchen bei einer Kachel tut (an = gewählt, aus = abgewählt)
function zeigeWahl_(schritt, k, an, kachelEl) {
  // Kopfhörer kommen aus zwei Bereichen: erst weg, wenn keiner sie mehr will
  if (DING[k] === 'kopfhoerer' && !an && (antworten.material?.has('m_kopfhoerer') || antworten.konz?.has('k_hoer'))) return;
  if (DING[k]) return mk.ding(DING[k], an, an ? mitte(kachelEl) : null);
  if (k === 'k_atmen' && an) return mk.atme();
  // „nichts davon“: Lärm und Krümel verschwinden, sonst arbeitet der Begleiter später im Lärm
  if (k === 'k_nichts') { mk.ding('laerm', !an); mk.ding('unordnung', !an); return an && mk.nicke(0); }
  if (k === 'f_erst' && an) { mk.ding('partner', true); return mk.nicke(0); }
  if (k === 'k_ruhig') return mk.ding('laerm', !an);
  if (k === 'k_tisch') return an ? mk.wische() : mk.ding('unordnung', true);
  if (k === 'f_zweit' && an) { mk.ding('partner', true); return mk.partnerGruss(); }
  if (k === 'f_allein' && an) { mk.ding('partner', false); return mk.nicke(0); }
  if (MINUTEN[k] && an) { mk.ding('uhr', true); return mk.zeit(MINUTEN[k]); }
  if (k === 'z_unbekannt' && an) { mk.ding('uhr', true); return mk.zeit(0); }
  if (an) mk.nicke(0);
}

// ---------- Bausteine ----------
function knopf(text, art, beiTipp) {
  const b = el('button', `knopf ${art}`);
  b.type = 'button';
  b.append(el('span', 'knopf-text', text));
  b.addEventListener('click', beiTipp);
  return b;
}

function kachel(schluessel, gewaehlt, mehr, beiTipp) {
  const b = el('button', 'kachel');
  b.type = 'button';
  b.dataset.k = schluessel;
  const bild = MINUTEN[schluessel] ? el('span', 'kachel-zahl', String(MINUTEN[schluessel]))
    : mitZeichnung(schluessel) ? el('span', 'kachel-ding') : el('span', 'kachel-bild', BILD[schluessel] ?? '');
  if (mitZeichnung(schluessel)) bild.append(dingBild(DING[schluessel]));
  bild.setAttribute('aria-hidden', 'true');
  const haken = el('span', 'kachel-haken', '✓');
  haken.setAttribute('aria-hidden', 'true');
  b.append(bild, el('span', 'kachel-text', MINUTEN[schluessel] ? 'Minuten' : TEXT[schluessel]), haken);
  if (MINUTEN[schluessel]) b.setAttribute('aria-label', TEXT[schluessel]);
  if (!mehr) b.setAttribute('role', 'radio');
  b.setAttribute(mehr ? 'aria-pressed' : 'aria-checked', String(gewaehlt));
  b.classList.toggle('gewaehlt', gewaehlt);
  b.addEventListener('click', beiTipp);
  return b;
}

function schrittleiste(aktiv, fertigAlle, offen = []) {
  const nav = el('ol', 'leiste');
  nav.setAttribute('aria-label', 'Schritte');
  BEREICHE.forEach((b, i) => {
    const li = el('li', 'leiste-schritt');
    const erledigt = fertigAlle ? !offen.includes(i) : i < aktiv;
    if (erledigt) li.classList.add('erledigt');
    if (i === aktiv && !fertigAlle) { li.classList.add('jetzt'); li.setAttribute('aria-current', 'step'); }
    const kreis = el('span', 'leiste-kreis', b.bild);
    kreis.setAttribute('aria-hidden', 'true');
    li.append(kreis, el('span', 'leiste-name', b.titel));
    if (erledigt) { const h = el('span', 'leiste-haken', '✓'); h.setAttribute('aria-hidden', 'true'); li.append(h); }
    nav.append(li);
  });
  return nav;
}

function tonSchalter() {
  const b = el('button', 'rund-knopf');
  b.type = 'button';
  const zeichne = () => {
    b.textContent = ton.istAn() ? '🔊' : '🔈';
    b.setAttribute('aria-label', ton.istAn() ? 'Ton aus' : 'Ton an');
    b.setAttribute('aria-pressed', String(ton.istAn()));
  };
  b.addEventListener('click', () => { ton.setzeAn(!ton.istAn()); merke.schreib('ton', ton.istAn() ? 'an' : 'aus'); zeichne(); });
  zeichne();
  return b;
}

function kopfzeile(aktiv, fertig, offen) {
  const kopf = el('header', 'kopf');
  kopf.append(schrittleiste(aktiv, fertig, offen), tonSchalter());
  return kopf;
}

function seite(klasse) {
  ton.stopp();
  const main = $('#buehne');
  main.className = klasse;
  main.replaceChildren();
  window.scrollTo(0, 0);
  return main;
}

function figurSpalte() {
  const fig = el('div', 'figur');
  fig.append(mkBox);
  return fig;
}

// ---------- Begleiter gestalten: Form, Farbe, Stimme ----------
function formBild(form, farbe) {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '-130 -150 260 270');
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', ARTEN[form].umriss(100, 100));
  p.setAttribute('transform', `translate(0,${ARTEN[form].versatz})`);
  p.setAttribute('fill', FARBEN[farbe].koerper);
  p.setAttribute('stroke', FARBEN[farbe].kontur);
  p.setAttribute('stroke-width', '8');
  s.append(p);
  return s;
}

function zeigeGestalten() {
  const main = seite('ansicht-gestalten');
  const wahl = gestalt ? { ...gestalt } : { form: 'kiesel', farbe: 'petrol', stimme: 'sohee' };
  const vorschau = el('div', 'gestalt-vorschau');
  let vorschauMk = null;
  const zeichne = () => {
    vorschauMk?.stopp();
    vorschau.replaceChildren();
    vorschauMk = erzeuge(vorschau, wahl.form, { pegel: ton.pegel, farbe: wahl.farbe });
  };
  const rechts = el('section', 'gestalt-wahl');
  const blase = el('div', 'blase');
  blase.append(el('p', 'blase-text', TEXT.wahl_frage));
  const nochmal = el('button', 'rund-knopf nochmal', '🔁');
  nochmal.type = 'button';
  nochmal.setAttribute('aria-label', 'Noch einmal hören');
  nochmal.addEventListener('click', () => { ton.setzeStimme(wahl.stimme); sprich(['wahl_frage']); });
  blase.append(nochmal);
  rechts.append(blase);

  const gruppe = (titel, eintraege, schluessel, inhalt, beiWahl) => {
    const g = el('div', 'gestalt-gruppe');
    g.append(el('p', 'gestalt-titel', titel));
    const reihe = el('div', 'gestalt-reihe');
    reihe.setAttribute('role', 'radiogroup');
    reihe.setAttribute('aria-label', titel);
    for (const e of eintraege) {
      const b = el('button', 'gestalt-knopf');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.dataset.wert = e;
      inhalt(b, e);
      b.addEventListener('click', () => {
        wahl[schluessel] = e;
        reihe.querySelectorAll('.gestalt-knopf').forEach((x) => {
          const an = x.dataset.wert === e;
          x.classList.toggle('gewaehlt', an);
          x.setAttribute('aria-checked', String(an));
        });
        beiWahl?.(e);
      });
      const an = wahl[schluessel] === e;
      b.classList.toggle('gewaehlt', an);
      b.setAttribute('aria-checked', String(an));
      reihe.append(b);
    }
    g.append(reihe);
    return g;
  };
  const formen = gruppe('Form', FORMEN, 'form', (b, f) => {
    b.append(formBild(f, wahl.farbe), el('span', 'gestalt-name', ARTEN[f].name));
    b.setAttribute('aria-label', ARTEN[f].name);
  }, () => zeichne());
  const farben = gruppe('Farbe', Object.keys(FARBEN), 'farbe', (b, f) => {
    const punkt = el('span', 'farb-punkt');
    punkt.style.background = FARBEN[f].koerper;
    punkt.style.borderColor = FARBEN[f].kontur;
    b.classList.add('farb-knopf');
    b.append(punkt);
    b.setAttribute('aria-label', FARBEN[f].name);
  }, () => {
    formen.querySelectorAll('.gestalt-knopf').forEach((x) => x.querySelector('svg').replaceWith(formBild(x.dataset.wert, wahl.farbe)));
    zeichne();
  });
  const stimmen = gruppe('Stimme', STIMMEN.map((s) => s.id), 'stimme', (b, s) => {
    b.append(el('span', 'kachel-bild', '🔊'), el('span', 'gestalt-name', STIMMEN.find((x) => x.id === s).name));
  }, (s) => { ton.setzeStimme(s); sprich(['wahl_ich']); });
  rechts.append(formen, farben, stimmen);

  const fuss = el('footer', 'fuss');
  fuss.append(knopf('Für Lehrkräfte', 'leise', zeigeInfo), knopf(TEXT.wahl_ja, 'haupt', () => {
    gestalt = { ...wahl };
    merke.schreib('gestalt', JSON.stringify(gestalt));
    ton.setzeStimme(gestalt.stimme);
    vorschauMk?.stopp();
    baueMaskottchen();
    verlauf = [];
    zeige('start');
  }));
  rechts.append(fuss);
  main.append(vorschau, rechts);
  zeichne();
  // Prüfer C1: die Frage kommt von selbst, sobald Ton frei ist (aus dem Tor sofort, beim ersten Öffnen nach dem
  // ersten Tipp auf den Begleiter); ein Tipp auf den Begleiter wiederholt sie wie in den Schritten
  const frage = () => { ton.setzeStimme(wahl.stimme); sprich(['wahl_frage']); };
  vorschau.addEventListener('click', frage);
  frage();
}

function zeigeInfo() {
  const schleier = el('div', 'schleier');
  const box = el('div', 'info');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Für Lehrkräfte');
  box.innerHTML = `<h2>Für Lehrkräfte</h2>
    <p>Die App führt durch die fünf Punkte der Checkliste „Meine Arbeitsphase“: Material, Arbeitsort, Konzentration, Arbeitsform und Zeit.</p>
    <p>Der Begleiter macht vor, was das Kind wählt, und zeigt am Ende, wie es arbeiten kann: ruhig schreiben, auf die Uhr schauen, Erledigtes abhaken.</p>
    <p>Der Ton ist zu Beginn aus. Oben rechts lässt er sich anschalten; das iPad merkt sich die Wahl.</p>
    <p>Die App prüft nichts und sendet nichts. Auf diesem iPad gespeichert werden nur der gestaltete Begleiter, der Ton-Schalter und der letzte Plan.</p>
    <p>Eine neue Fassung lädt die App im Hintergrund. Benutzt wird sie erst nach „Aktualisieren“; das Banner dazu erscheint auf dem Startbildschirm.</p>`;
  const zu = knopf('Schließen', 'haupt', () => schleier.remove());
  box.append(updateBanner(), updateEintrag(), zu);
  schleier.append(box);
  schleier.addEventListener('click', (e) => { if (e.target === schleier) schleier.remove(); });
  document.body.append(schleier);
  zu.focus();
}

// Erster Bildschirm mit gespeichertem Begleiter: ein Tipp, damit Safari den Ton freigibt.
function zeigeTor() {
  const main = seite('ansicht-tor');
  mk.leere();
  mk.ruhe();
  const fig = figurSpalte();
  fig.classList.add('tor-figur');
  const fuss = el('footer', 'fuss');
  fuss.append(knopf('Begleiter ändern', 'leise', zeigeGestalten));
  // Läuft die Arbeitsphase noch (App neu geöffnet), führt ein Knopf zurück zum letzten Plan (Prüfer A4)
  const alt = gespeicherterPlan();
  if (alt) fuss.append(knopf('Mein Plan', 'neben', () => planWiederherstellen(alt)));
  fuss.append(knopf(TEXT.los, 'haupt', () => zeige('start')));
  main.append(updateBanner(), fig, fuss);       // Update nur hier, nie mitten im Durchgang
}

function gespeicherterPlan() {
  try {
    const p = JSON.parse(merke.lies('plan') || 'null');
    return p && p.endzeit && p.endzeit > Date.now() ? p : null;
  } catch { return null; }
}

function planWiederherstellen(p) {
  antworten = {};
  for (const [k, v] of Object.entries(p.antworten ?? {})) antworten[k] = Array.isArray(v) ? new Set(v) : v;
  endzeitMinuten = gewaehlteMinuten();
  endzeit = new Date(p.endzeit);
  // Die Szene so aufbauen, wie das Kind sie gewählt hatte, ohne Flug
  mk.leere();
  for (const k of [...(antworten.material ?? []), ...(antworten.konz ?? [])]) if (DING[k]) mk.ding(DING[k], true);
  if (antworten.form?.has('f_zweit')) mk.ding('partner', true);
  if (endzeitMinuten) { mk.ding('uhr', true); mk.zeit(endzeitMinuten); }
  verlauf = ['start', 'material', 'ort', 'konz', 'form', 'zeit'];
  gelobterPlan = JSON.stringify(planZeilen().map((z) => z.werte));   // schon einmal gelobt: wieder geöffnet wird still weitergearbeitet
  zeigePlan();
}

// ---------- Ein Schritt ----------
function zeige(id, { zurueck = false } = {}) {
  if (id === 'plan') return zeigePlan();
  const s = SCHRITTE[id];
  aktuell = id;
  if (id === 'start' && !aendern) { antworten = {}; endzeit = null; endzeitMinuten = 0; gelobterPlan = null; mk.leere(); mk.ruhe(); }
  // „Weiß ich nicht“ gilt nur bis zum Hinweis; zurück bei der Zeit wird neu gewählt (Prüfer A1)
  if (id === 'zeit' && antworten.zeit?.has('z_unbekannt')) antworten.zeit.clear();
  if (!zurueck) verlauf.push(id);
  const main = seite(`ansicht-schritt schritt-${id}`);
  mk.arbeite(null);
  mk.freue(false);
  mk.neige(SCHRITTE[id].wahl ? 0.6 : 0);
  mk.schaue(SCHRITTE[id].wahl ? 0.8 : 0, 0.2);
  if (id === 'konz') {   // Lärm und Unordnung zeigen, was man wegnehmen kann
    if (!antworten.konz?.has('k_ruhig')) mk.ding('laerm', true);
    if (!antworten.konz?.has('k_tisch')) mk.ding('unordnung', true);
  }

  const rechts = el('section', 'rechts');
  const blase = el('div', 'blase');
  if (s.bereich !== undefined) {
    const b = BEREICHE[s.bereich];
    blase.append(el('p', 'blase-titel', `${b.bild} ${b.titel}`));
  }
  blase.append(el('p', 'blase-text', s.sag.map((k) => TEXT[k]).join(' ')));
  const nochmal = el('button', 'rund-knopf nochmal', '🔁');
  nochmal.type = 'button';
  nochmal.setAttribute('aria-label', 'Noch einmal hören');
  nochmal.addEventListener('click', () => sprich(s.sag));
  blase.append(nochmal);
  rechts.append(blase);

  const fuss = el('footer', 'fuss');
  const zurueckKnopf = knopf('← Zurück', 'neben', geheZurueck);
  if (verlauf.length < 2 && !aendern) zurueckKnopf.style.visibility = 'hidden';
  fuss.append(zurueckKnopf);

  const ziel = (gew) => {
    const z = s.ziel && [...gew].find((w) => s.ziel[w]);
    if (z) return aendern && ERSTER_SCHRITT.includes(s.ziel[z]) ? 'plan' : s.ziel[z];
    if (aendern && ERSTER_SCHRITT.includes(id)) return 'plan';
    return s.weiter;
  };

  if (s.wahl) {
    const gew = antworten[id] ?? (antworten[id] = new Set());
    const mehr = s.wahl === 'mehr';
    const feld = el('div', 'kacheln');
    // Spalten nach Zahl der Antworten: bis 4 in einer Reihe, bis 8 in vier Spalten, mehr in fünf (Prüfer C8: bündig)
    const n = s.optionen.length;
    feld.style.setProperty('--spalten', n <= 4 ? n : n <= 8 ? 4 : 5);
    main.classList.toggle('viele', n > 8);
    feld.setAttribute('role', mehr ? 'group' : 'radiogroup');
    const weiter = knopf('Weiter →', 'haupt', () => {
      if (!gew.size) { sprich(s.sag); feld.classList.add('hinweis'); setTimeout(() => feld.classList.remove('hinweis'), 900); return; }
      zeige(ziel(gew));
    });
    const pruefeWeiter = () => (gew.size ? weiter.removeAttribute('aria-disabled') : weiter.setAttribute('aria-disabled', 'true'));
    for (const o of s.optionen) {
      const kEl = kachel(o, gew.has(o), mehr, () => {
        const vorher = new Set(gew);
        if (!mehr) gew.clear();
        if (mehr && vorher.has(o)) gew.delete(o); else gew.add(o);
        if (s.allein && gew.has(o)) for (const x of [...gew]) if ((o === s.allein) !== (x === s.allein)) gew.delete(x);
        feld.querySelectorAll('.kachel').forEach((x) => {
          const an = gew.has(x.dataset.k);
          x.classList.toggle('gewaehlt', an);
          x.setAttribute(mehr ? 'aria-pressed' : 'aria-checked', String(an));
        });
        pruefeWeiter();
        for (const k of new Set([...vorher, ...gew])) if (vorher.has(k) !== gew.has(k)) zeigeWahl_(id, k, gew.has(k), kEl);
        if (gew.has(o)) sprich([o]);
      });
      feld.append(kEl);
    }
    rechts.append(feld);
    pruefeWeiter();
    fuss.append(weiter);
    ton.vorladen(s.optionen);
  } else {
    fuss.append(knopf(TEXT[s.knopf], 'haupt', () => {
      if (id === 'holen') { antworten.geholt = true; mk.nicke(0); }
      zeige(aendern && id === 'zeit_hinweis' ? 'zeit' : s.weiter);
    }));
    if (id === 'start') zurueckKnopf.replaceWith(knopf('Begleiter ändern', 'leise', zeigeGestalten));
  }
  rechts.append(fuss);
  main.append(kopfzeile(s.bereich ?? -1, false), figurSpalte(), rechts);
  sprich(s.sag);
  const naechste = new Set();
  for (const z of [s.weiter, ...(s.ziel ? Object.values(s.ziel) : [])]) if (z && SCHRITTE[z]) SCHRITTE[z].sag.forEach((x) => naechste.add(x));
  ton.vorladen([...naechste, 'bereit']);
}

function geheZurueck() {
  if (aendern) return zeigePlan();              // aus dem Ändern zurück: direkt zum Plan
  verlauf.pop();
  const vorher = verlauf[verlauf.length - 1];
  if (!vorher) return zeige('start');
  if (vorher === 'plan') { verlauf.pop(); return zeigePlan(); }
  zeige(vorher, { zurueck: true });
}

// ---------- Mein Plan ----------
const uhrzeit = (d) => d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const gewaehlteMinuten = () => MINUTEN[[...(antworten.zeit ?? [])][0]] ?? 0;

function planZeilen() {
  const z = (sid) => [...(antworten[sid] ?? [])];
  const t = (k) => TEXT[k].replace(/\.$/, '');
  const zeit = z('zeit')[0];
  return [
    { bereich: 0, schritt: 'material', werte: z('material'), zusatz: (antworten.tisch?.has('tisch_ja') || antworten.geholt) ? 'liegt bereit' : '' },
    { bereich: 1, schritt: 'ort', werte: z('ort') },
    { bereich: 2, schritt: 'konz', werte: z('konz') },
    { bereich: 3, schritt: 'form', werte: z('form') },
    { bereich: 4, schritt: 'zeit', werte: zeit && MINUTEN[zeit] ? [zeit] : [], zusatz: endzeit ? `bis etwa ${uhrzeit(endzeit)} Uhr` : '' },
  ].map((zeile) => ({ ...zeile, texte: zeile.werte.map(t) }));
}

let hauptVerlauf = [];
let gelobterPlan = null;   // Stand des Plans beim letzten „Du bist bereit“
function zeigePlan() {
  aktuell = 'plan';
  // Nach „ändern“ führt Zurück wieder durch den normalen Weg, nicht in den geänderten Bereich (Prüfer A2)
  if (aendern) verlauf = [...hauptVerlauf];
  else { verlauf.push('plan'); hauptVerlauf = [...verlauf]; }
  aendern = false;
  // Endzeit nur neu, wenn die Dauer neu gewählt wurde (Prüfer A3)
  if (gewaehlteMinuten() !== endzeitMinuten || !endzeit) {
    endzeitMinuten = gewaehlteMinuten();
    endzeit = endzeitMinuten ? new Date(Date.now() + endzeitMinuten * 60000) : null;
  }
  merke.schreib('plan', JSON.stringify({ antworten: Object.fromEntries(Object.entries(antworten).map(([k, v]) => [k, v instanceof Set ? [...v] : v])),
    endzeit: endzeit?.getTime() ?? null }));
  const main = seite('ansicht-plan');
  const zeilen = planZeilen();
  const offen = zeilen.filter((z) => !z.werte.length).map((z) => z.bereich);
  const fertig = offen.length === 0;

  const rechts = el('section', 'rechts');
  const karte = el('div', 'plan');
  karte.append(el('h1', 'plan-titel', 'Mein Plan für die Arbeitsphase'));
  const liste = el('ul', 'plan-liste');
  for (const zeile of zeilen) {
    const b = BEREICHE[zeile.bereich];
    const li = el('li', 'plan-zeile');
    li.classList.toggle('offen', !zeile.werte.length);
    const haken = el('span', 'plan-haken', zeile.werte.length ? '✓' : '');
    haken.setAttribute('aria-hidden', 'true');
    // Prüfer D1 (Zero 28.11.: ja): Zeile antippen → der Begleiter liest die Antworten mit ihren eigenen Sätzen vor
    const mitteEl = el('button', 'plan-mitte');
    mitteEl.type = 'button';
    mitteEl.setAttribute('aria-label', `${b.titel} vorlesen`);
    mitteEl.addEventListener('click', () => liesZeile(li, zeile.werte));
    mitteEl.append(el('span', 'plan-bereich', `${b.bild} ${b.titel}`));
    const werte = el('span', 'plan-werte');
    if (zeile.werte.length) {
      zeile.werte.forEach((k, i) => {
        const chip = el('span', 'plan-chip');
        if (mitZeichnung(k)) chip.append(dingBild(DING[k]));
        else if (BILD[k] && !MINUTEN[k]) chip.append(el('span', 'plan-chip-bild', BILD[k]));
        chip.append(document.createTextNode(zeile.texte[i]));
        werte.append(chip);
      });
    } else werte.textContent = 'noch offen';
    mitteEl.append(werte);
    if (zeile.zusatz) {
      const zusatz = el('span', 'plan-zusatz', zeile.zusatz);
      if (zeile.bereich === 4 && endzeit) zusatz.prepend(miniRing());   // Prüfer D5: Restzeit im Plan (Zero: beides)
      mitteEl.append(zusatz);
    }
    const aendernKnopf = el('button', 'plan-aendern', 'ändern');
    aendernKnopf.type = 'button';
    aendernKnopf.setAttribute('aria-label', `${b.titel} ändern`);
    aendernKnopf.addEventListener('click', () => { aendern = true; verlauf = ['plan']; zeige(zeile.schritt); });
    li.append(haken, mitteEl, aendernKnopf);
    liste.append(li);
  }
  karte.append(liste);
  karte.append(el('p', 'plan-satz', fertig
    ? 'Ich bin bereit, wenn ich alle Punkte abgehakt habe. Dann beginne ich ruhig und konzentriert mit meiner Aufgabe.'
    : 'Ein Punkt ist noch offen. Tippe auf „ändern“.'));
  rechts.append(karte);

  const fuss = el('footer', 'fuss');
  fuss.append(knopf('← Zurück', 'neben', geheZurueck));
  if (endzeit && fertig) fuss.append(knopf('Zeit im Blick', 'neben', zeigeZeit));
  fuss.append(knopf(TEXT.von_vorn, 'haupt', () => { verlauf = []; zeige('start'); }));
  rechts.append(fuss);

  main.append(kopfzeile(BEREICHE.length, true, offen), figurSpalte(), rechts);
  // Erst freuen (nur wenn alles steht, Prüfer A5), dann vormachen, wie gearbeitet wird
  const flaeche = FLAECHE[[...(antworten.ort ?? [])][0]] ?? null;
  mk.neige(0);
  // Gelobt wird einmal je Plan: zurück aus „Zeit im Blick“ oder „ändern“ ohne Änderung arbeitet der Begleiter still weiter (Zero 28.11.)
  const stand = JSON.stringify(planZeilen().map((z) => z.werte));
  const schonGelobt = stand === gelobterPlan;
  if (fertig) gelobterPlan = stand;
  if (fertig && schonGelobt) {
    mk.freue(false);
    mk.arbeite(flaeche);
  } else if (fertig) {
    mk.freue(true);
    ton.sage(['bereit']).then(() => { if (aktuell === 'plan') { mk.freue(false); mk.arbeite(flaeche); } });
  } else {
    mk.freue(false);
    mk.schaue(0.8, 0.2);
  }
}

// Eine Plan-Zeile vorlesen; ist der Ton aus, zeigt der Ton-Knopf kurz, wo man ihn anschaltet
function liesZeile(li, werte) {
  if (!werte.length) return;
  if (!ton.istAn()) {
    const schalter = document.querySelector('.rund-knopf[aria-pressed]');
    schalter?.classList.add('hinweis');
    setTimeout(() => schalter?.classList.remove('hinweis'), 1200);
    return;
  }
  document.querySelectorAll('.plan-zeile.liest').forEach((x) => x.classList.remove('liest'));
  li.classList.add('liest');
  ton.sage(werte).then(() => li.classList.remove('liest'));
}

// Kleiner Ring mit der Restzeit neben „bis etwa … Uhr“ (ruhig, kein Ton, kein Rot); läuft, solange der Plan steht
function miniRing() {
  const r = 110, umfang = 2 * Math.PI * r;
  const huelle = el('span', 'mini-ring');
  huelle.setAttribute('aria-hidden', 'true');
  huelle.innerHTML = `<svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="${r}" class="mini-grund"/>
    <circle cx="150" cy="150" r="${r}" class="mini-rest" stroke-dasharray="${umfang}" transform="rotate(-90 150 150)"/></svg>`;
  const rest = huelle.querySelector('.mini-rest');
  const gesamt = endzeitMinuten * 60000 || 1;
  const stelle = () => {
    if (huelle.isConnected === false && takt) return clearInterval(takt);
    rest.style.strokeDashoffset = String(umfang * (1 - Math.max(0, endzeit - Date.now()) / gesamt));
  };
  let takt = null;
  stelle();
  takt = setInterval(stelle, 5000);
  return huelle;
}

// ---------- Zeit im Blick: ruhiger Ring, kein Ton, kein Rot; der Begleiter arbeitet daneben ----------
function zeigeZeit() {
  const main = seite('ansicht-zeit');
  const gesamt = endzeitMinuten * 60000 || 1;
  const r = 120, umfang = 2 * Math.PI * r;
  const box = el('div', 'zeit-box');
  // Die Schrift steht im SVG und wächst mit dem Ring: so passt sie am Handy wie am iPad (Zero 28.11.: am Handy schlecht dargestellt)
  box.innerHTML = `<svg viewBox="0 0 300 300" class="zeit-ring" aria-hidden="true">
      <circle cx="150" cy="150" r="${r}" class="ring-grund"/>
      <circle cx="150" cy="150" r="${r}" class="ring-rest" stroke-dasharray="${umfang}" transform="rotate(-90 150 150)"/>
      <text x="150" y="118" class="ring-noch">noch</text>
      <text x="150" y="182" class="ring-zahl"></text>
    </svg>`;
  const noch = box.querySelector('.ring-noch'), zahl = box.querySelector('.ring-zahl');
  const text = el('p', 'nur-vorlesen');            // für Vorlese-Hilfen, minutengenau, damit sie nicht jede Sekunde sprechen
  box.append(text);
  const fig = figurSpalte();
  fig.classList.add('zeit-figur');
  const fuss = el('footer', 'fuss');
  fuss.append(el('p', 'zeit-ende', `bis etwa ${uhrzeit(endzeit)} Uhr`), knopf('← Zurück zum Plan', 'neben', () => { clearInterval(takt); verlauf.pop(); zeigePlan(); }));
  main.append(box, fig, fuss);
  const rest = box.querySelector('.ring-rest');
  // Minuten und Sekunden (Zero 28.11.); der Takt läuft feiner als eine Sekunde, damit keine Sekunde übersprungen wird
  const stelle = () => {
    if (!document.contains(box)) { clearInterval(takt); return; }
    const ms = Math.max(0, endzeit - Date.now());
    rest.style.strokeDashoffset = String(umfang * (1 - ms / gesamt));
    const sek = Math.ceil(ms / 1000), min = Math.ceil(ms / 60000);
    const anzeige = sek > 0 ? `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')}` : 'um';
    if (zahl.textContent !== anzeige) {
      zahl.textContent = anzeige;
      noch.textContent = sek > 0 ? 'noch' : 'Die Zeit ist';
      zahl.classList.toggle('ist-um', sek <= 0);
      rest.style.visibility = sek > 0 ? '' : 'hidden';   // runde Strichenden blieben sonst als Rest oben stehen
    }
    const satz = ms > 0 ? (min === 1 ? 'noch 1 Minute' : `noch ${min} Minuten`) : 'Die Zeit ist um.';
    if (text.textContent !== satz) text.textContent = satz;
  };
  const takt = setInterval(stelle, 250);
  stelle();
}

// ---------- Start ----------
async function los() {
  TEXT = await fetch('saetze.json').then((r) => r.json());
  ton.setzeAn(merke.lies('ton') === 'an');      // Ton aus ist Standard (Zero 28.11.); der Schalter merkt sich die Wahl
  document.addEventListener('pointerdown', ton.entsperren, { capture: true });
  document.addEventListener('click', ton.entsperren, { capture: true });
  try { gestalt = JSON.parse(merke.lies('gestalt') || 'null'); } catch { gestalt = null; }
  if (gestalt && ARTEN[gestalt.form] && FARBEN[gestalt.farbe]) {
    ton.setzeStimme(gestalt.stimme);
    baueMaskottchen();
    zeigeTor();
  } else {
    gestalt = null;
    zeigeGestalten();
  }
}

updateStarten();
los();
