// Begleiter für die Arbeitsphase: Ein Maskottchen aus Code führt durch die fünf Bereiche der LiGa-Checkliste.
// Es antwortet dem Kind (Zero 28.11.) und macht vor, was das Kind wählt: Die Dinge landen auf seinem Tisch,
// am Ende arbeitet es so, wie das Kind arbeiten soll (schreiben, auf die Uhr schauen, abhaken).
// Die App prüft nichts. Gespeichert wird nur auf dem Gerät: der gestaltete Begleiter, Ton und Lautstärke, der letzte Plan (mit Haken).
import * as ton from './ton.mjs';
import { erzeuge, dingBild, ARTEN, FARBEN } from './maskottchen.mjs';
import { updateStarten, updateBanner, updateEintrag } from './update.mjs';

// Was das Kind am Begleiter wählen darf (Zero 28.11.: „gib den Kindern optionen die sie wählen dürfen“)
const FORMEN = Object.keys(ARTEN);                 // kiesel, woelkchen, funke
// Leo und Mia: ElevenLabs („Leo liest“, „Mia VanWeert“), von Antigravity erzeugt und abgehört (Zero 18.12.: als Bonus einbauen)
// Je Stimme ein eigenes Zeichen statt viermal 🔊 (Antigravity-Sichtprüfung 18.12.)
// Namen kurz wie Leo und Mia (Zero 18.12.: „gib den anderen Stimmen auch Namen“); vorher „Hell“ und „Tief“
const STIMMEN = [{ id: 'sohee', name: 'Ida', bild: '☀️' }, { id: 'dylan', name: 'Ben', bild: '🌙' },
  { id: 'leo', name: 'Leo', bild: '🦁' }, { id: 'mia', name: 'Mia', bild: '🌸' }];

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
  k_ruhig: '🤫', k_sicht: '🧱', k_hoer: '🎧', k_tisch: '🧹', k_trinken: '💧', k_atmen: '🌬️', k_nichts: '➡️',   // statt 👌 (Antigravity 18.12.: in Sek I albern)
  f_allein: '👤', f_zweit: '👥', f_erst: '👤👥', f_gruppe: '👥👥',
  tisch_ja: '👍', tisch_nein: '🏃',
  z_unbekannt: '❓', z_eigen: '🔢',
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
// Material-Kacheln zeigen die Zeichnung des Begleiters (für Zirkel, Taschenrechner, Kleber gibt es kein Emoji);
// der Arbeitsort nutzt für dieselben Dinge dieselben Zeichnungen (Antigravity-Sichtprüfung 18.12.: kein Emoji-Mix)
const ORT_ZEICHNUNG = { o_heft: 'heft', o_mappe: 'mappe', o_blatt: 'blatt', o_ipad: 'ipad', o_buch: 'buch' };
const zeichnungVon = (k) => ORT_ZEICHNUNG[k] ?? (k.startsWith('m_') && DING[k] !== 'kopfhoerer' ? DING[k] : undefined);
const mitZeichnung = (k) => !!zeichnungVon(k);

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
  form:     { sag: ['form_frage'], wahl: 'eins', bereich: 3, weiter: 'zeit', optionen: ['f_allein', 'f_zweit', 'f_erst', 'f_gruppe'] },
  zeit:     { sag: ['zeit_frage'], wahl: 'eins', bereich: 4, weiter: 'plan',
              optionen: ['z_5', 'z_10', 'z_15', 'z_20', 'z_25', 'z_30', 'z_40', 'z_45', 'z_eigen', 'z_unbekannt'], ziel: { z_unbekannt: 'zeit_hinweis' } },
  zeit_hinweis: { sag: ['zeit_hinweis'], bereich: 4, weiter: 'zeit', knopf: 'zeit_jetzt' },
};
const ERSTER_SCHRITT = ['material', 'ort', 'konz', 'form', 'zeit'];
// Was der Begleiter in einem Schritt sagt. Beim Bereitmachen der Konzentration: „Los geht’s!“ und zu jedem gewählten
// Punkt ein eigener Satz, was jetzt zu tun ist (LiGa-Rückmeldung 18.12., Zero: „zu den gewählten Punkten passende Sätze“);
// Reihenfolge wie die Karten im Wartefeld, also wie getippt
const sagVon = (id) => (id === 'konz_machen'
  ? ['konz_machen', ...[...(antworten.konz ?? [])].filter((k) => k !== 'k_nichts').map((k) => `km_${k.slice(2)}`)]
  : SCHRITTE[id].sag);

const $ = (sel) => document.querySelector(sel);
let TEXT = {};
let gestalt = null;      // { form, farbe, stimme }
let mk = null;           // das Maskottchen dieser Sitzung (bleibt über alle Schritte, die Dinge bleiben liegen)
let mkBox = null;
let antworten = {};
let verlauf = [];
let aendern = false;
let endzeit = null, endzeitMinuten = 0;
let abgehakt = new Set();   // Plan-Zeilen (Schritt-IDs), die das Kind selbst abgehakt hat (LiGa-Rückmeldung 11.12.)
let zeitUmGemeldet = false; // der Begleiter hat auf das Zeitende schon reagiert (einmal je Endzeit)
let planFuss = null;        // zeichnet Satz und Knöpfe des offenen Plans neu (beim Zeitende)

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
  feierabendAn = false;
  mkBox.addEventListener('click', () => { if (SCHRITTE[aktuell]) sprich(sagVon(aktuell)); });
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
  // Arbeitsform: abgewählt räumt ihre Figuren weg, danach setzt die neue Wahl ihre (Reihenfolge: erst ab, dann an)
  if (k.startsWith('f_') && !an) { mk.ding('partner', false); mk.ding('gruppe', false); return; }
  if (k === 'f_gruppe' && an) { mk.ding('partner', true); mk.ding('gruppe', true); return mk.partnerGruss(); }
  if (k === 'f_erst' && an) { mk.ding('partner', true); return mk.nicke(0); }
  if (k === 'k_ruhig') return mk.ding('laerm', !an);
  if (k === 'k_tisch') return an ? mk.wische() : mk.ding('unordnung', true);
  if (k === 'f_zweit' && an) { mk.ding('partner', true); return mk.partnerGruss(); }
  if (k === 'f_allein' && an) { mk.ding('partner', false); return mk.nicke(0); }
  if (MINUTEN[k] && an) { mk.ding('uhr', true); return mk.zeit(MINUTEN[k]); }
  if (k === 'z_unbekannt' && an) { mk.ding('uhr', true); return mk.zeit(0); }
  if (k === 'z_eigen' && an) { mk.ding('uhr', true); return mk.zeit(antworten.zeitEigen || 0); }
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
  if (mitZeichnung(schluessel)) bild.append(dingBild(zeichnungVon(schluessel)));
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
    b.textContent = ton.istAn() ? '🔊' : '🔇';   // stumm deutlich als aus (Antigravity 18.12.)
    b.setAttribute('aria-label', ton.istAn() ? 'Ton aus' : 'Ton an');
    b.setAttribute('aria-pressed', String(ton.istAn()));
  };
  b.addEventListener('click', () => { ton.setzeAn(!ton.istAn()); merke.schreib('ton', ton.istAn() ? 'an' : 'aus'); zeichne(); });
  zeichne();
  return b;
}

// Lautstärke-Regler (bei der Stimme und in der Kopfzeile); regelt still, ohne Satz (Zero 11.12.)
function lautRegler() {
  const regler = el('input', 'laut-regler');
  Object.assign(regler, { type: 'range', min: '0', max: '1.25', step: '0.05', value: String(ton.holeLautstaerke()) });
  regler.setAttribute('aria-label', 'Lautstärke');
  regler.addEventListener('input', () => ton.setzeLautstaerke(regler.value));
  regler.addEventListener('change', () => { merke.schreib('lautstaerke', regler.value); });
  return regler;
}

// Kopfzeile: Schritte, Ton-Schalter und, solange der Ton an ist, die Lautstärke (Zero 11.12.: „auch später einstellbar“)
function kopfzeile(aktiv, fertig, offen) {
  const kopf = el('header', 'kopf');
  const schalter = tonSchalter();
  const regler = lautRegler();          // still: beim Regeln wird kein Satz wiederholt (Zero 11.12.)
  regler.classList.add('kopf-laut');
  const zeige = () => { regler.hidden = !ton.istAn(); };
  schalter.addEventListener('click', zeige);
  zeige();
  kopf.append(menueKnopf(), schrittleiste(aktiv, fertig, offen), regler, schalter);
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

function zeigeGestalten({ zurueck = null } = {}) {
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
    const st = STIMMEN.find((x) => x.id === s);
    b.append(el('span', 'kachel-bild', st.bild), el('span', 'gestalt-name', st.name));
  }, (s) => { ton.setzeStimme(s); probeHoeren(); });
  // Lautstärke gleich bei der Stimme (LiGa-Rückmeldung 11.12.). Ton aus bleibt Standard (Zero 28.11.): darum steht der
  // Ton-Schalter daneben, sonst wäre der Regler stumm.
  const laut = el('div', 'gestalt-laut');
  const schalter = tonSchalter();
  const regler = lautRegler();          // still wie in der Kopfzeile (Zero 11.12.); Probe nur beim Wählen der Stimme
  laut.append(schalter, el('span', 'laut-wort', 'leise'), regler, el('span', 'laut-wort', 'laut'));
  laut.querySelectorAll('.laut-wort').forEach((x) => x.setAttribute('aria-hidden', 'true'));
  const zeigeAus = () => laut.classList.toggle('aus', !ton.istAn());   // Ton aus: Regler blass, aber bedienbar
  schalter.addEventListener('click', zeigeAus);
  zeigeAus();
  stimmen.append(laut);
  // Probe der Stimme; ist der Ton aus, zeigt der Schalter, wo man ihn anschaltet
  function probeHoeren() {
    if (ton.istAn()) return sprich(['wahl_ich']);
    schalter.classList.add('hinweis');
    setTimeout(() => schalter.classList.remove('hinweis'), 1200);
  }
  rechts.append(formen, farben, stimmen);

  const fuss = el('footer', 'fuss');
  // Mittendrin aus dem Menü: Zurück ohne Änderung, „Ja, mit dir“ führt mit allen Antworten an dieselbe Stelle
  if (zurueck) fuss.append(knopf('← Zurück', 'neben', () => { vorschauMk?.stopp(); ton.setzeStimme(gestalt.stimme); zurueck(); }));
  else fuss.append(knopf('Für Lehrkräfte', 'leise', zeigeInfo));
  fuss.append(knopf(TEXT.wahl_ja, 'haupt', () => {
    gestalt = { ...wahl };
    merke.schreib('gestalt', JSON.stringify(gestalt));
    ton.setzeStimme(gestalt.stimme);
    vorschauMk?.stopp();
    baueMaskottchen();
    if (zurueck) { szeneAufbauen(); return zurueck(); }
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
    <p>Der Begleiter macht vor, was das Kind wählt. Im Plan hakt das Kind jeden Punkt selbst ab; dann zeigt der Begleiter, wie es arbeiten kann: ruhig schreiben, auf die Uhr schauen, Erledigtes abhaken. Ist die Zeit um, legt er den Stift hin.</p>
    <p>Über ☰ oben links kann das Kind jederzeit von vorn beginnen oder den Begleiter ändern; seine Antworten bleiben beim Ändern erhalten.</p>
    <p>Der Ton ist zu Beginn aus. Oben rechts oder bei der Stimme lässt er sich anschalten, bei der Stimme auch die Lautstärke; das iPad merkt sich beides.</p>
    <p>Die App prüft nichts und sendet nichts. Auf diesem iPad gespeichert werden nur der gestaltete Begleiter, Ton und Lautstärke und der letzte Plan mit seinen Haken.</p>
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

// Die Szene so aufbauen, wie das Kind sie gewählt hat, ohne Flug (wieder geöffneter Plan, neuer Begleiter mittendrin)
function szeneAufbauen() {
  mk.leere();
  for (const k of [...(antworten.material ?? []), ...(antworten.konz ?? [])]) if (DING[k]) mk.ding(DING[k], true);
  if (['f_zweit', 'f_erst', 'f_gruppe'].some((k) => antworten.form?.has(k))) mk.ding('partner', true);
  if (antworten.form?.has('f_gruppe')) mk.ding('gruppe', true);
  if (antworten.zeit?.size && !antworten.zeit.has('z_unbekannt')) { mk.ding('uhr', true); mk.zeit(gewaehlteMinuten()); }
}

// Menü in der Kopfzeile (Zero 11.12.: „jederzeit von vorne starten oder mittendrin den Begleiter ändern“).
// Das Fenster ist zugleich die Rückfrage: ein versehentlicher Tipp auf ☰ löscht nichts.
function menueKnopf() {
  const b = el('button', 'rund-knopf menue-knopf', '☰');
  b.type = 'button';
  b.setAttribute('aria-label', 'Menü');
  b.addEventListener('click', zeigeMenue);
  return b;
}
function zeigeMenue() {
  const hier = aktuell;                          // wohin „Begleiter ändern“ zurückführt
  const schleier = el('div', 'schleier');
  const box = el('div', 'info menue');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Menü');
  box.append(el('h2', '', 'Was möchtest du tun?'));
  const zu = () => schleier.remove();
  const zurueck = () => {
    if (hier === 'plan') { aendern = true; zeigePlan(); }     // ohne den Verlauf zu verlängern
    else if (hier === 'zeit_blick') zeigeZeit();
    else zeige(hier, { zurueck: true });
  };
  box.append(
    knopf('Begleiter ändern', 'neben', () => { zu(); zeigeGestalten({ zurueck }); }),
    knopf('Von vorn beginnen', 'neben', () => { zu(); verlauf = []; aendern = false; zeige('start'); }),
    knopf('Weiter hier', 'haupt', zu),
  );
  schleier.append(box);
  schleier.addEventListener('click', (e) => { if (e.target === schleier) zu(); });
  document.body.append(schleier);
  box.querySelector('.knopf.haupt').focus();
}

function planWiederherstellen(p) {
  antworten = {};
  for (const [k, v] of Object.entries(p.antworten ?? {})) antworten[k] = Array.isArray(v) ? new Set(v) : v;
  endzeitMinuten = gewaehlteMinuten();
  endzeit = new Date(p.endzeit);
  szeneAufbauen();
  abgehakt = new Set(p.abgehakt ?? []);          // Pläne vor dem 11.12. kennen keine Haken: dann ist noch nichts abgehakt
  verlauf = ['start', 'material', 'ort', 'konz', 'form', 'zeit'];
  gelobterPlan = planStand();   // schon einmal gelobt: wieder geöffnet wird still weitergearbeitet
  zeigePlan();
}

// ---------- Ein Schritt ----------
function zeige(id, { zurueck = false } = {}) {
  if (id === 'plan') return zeigePlan();
  const s = SCHRITTE[id];
  aktuell = id;
  if (id === 'start' && !aendern) { antworten = {}; endzeit = null; endzeitMinuten = 0; gelobterPlan = null; abgehakt = new Set(); mk.leere(); mk.ruhe(); }
  // „Weiß ich nicht“ gilt nur bis zum Hinweis; zurück bei der Zeit wird neu gewählt (Prüfer A1)
  if (id === 'zeit' && antworten.zeit?.has('z_unbekannt')) antworten.zeit.clear();
  if (!zurueck) verlauf.push(id);
  const main = seite(`ansicht-schritt schritt-${id}`);
  setzeFeierabend(false);
  mk.arbeite(null);
  mk.freue(false);
  mk.neige(SCHRITTE[id].wahl ? 0.6 : 0);
  mk.schaue(SCHRITTE[id].wahl ? 0.8 : 0, 0.2);
  if (id === 'konz') {   // Lärm und Unordnung zeigen, was man wegnehmen kann
    if (!antworten.konz?.has('k_ruhig')) mk.ding('laerm', true);
    if (!antworten.konz?.has('k_tisch')) mk.ding('unordnung', true);
  } else if (id !== 'konz_machen') stoerungWeg();

  const rechts = el('section', 'rechts');
  const blase = el('div', 'blase');
  if (s.bereich !== undefined) {
    const b = BEREICHE[s.bereich];
    blase.append(el('p', 'blase-titel', `${b.bild} ${b.titel}`));
  }
  const sag = sagVon(id);
  blase.append(el('p', 'blase-text', sag.map((k) => TEXT[k]).join(' ')));
  const nochmal = el('button', 'rund-knopf nochmal', '🔁');
  nochmal.type = 'button';
  nochmal.setAttribute('aria-label', 'Noch einmal hören');
  nochmal.addEventListener('click', () => (ton.istAn() ? sprich(sag) : zeigeTonSchalter()));
  blase.append(nochmal);
  rechts.append(blase);
  // Holen und Bereitmachen: was gewählt wurde, als Bild, dazu die Sanduhr (LiGa-Rückmeldung 11.12.)
  if (id === 'holen') rechts.append(wartefeld([...(antworten.material ?? [])]));
  if (id === 'konz_machen') rechts.append(wartefeld([...(antworten.konz ?? [])].filter((k) => k !== 'k_nichts')));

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
    // Zeit: „Andere Zeit“ öffnet ein Feld zum Eintippen der Minuten (Zero 11.12.)
    let eigen = null;
    const eigenGueltig = () => !gew.has('z_eigen') || eigeneOk(antworten.zeitEigen);
    if (id === 'zeit') {
      eigen = el('label', 'eigen-zeit');
      const eingabe = el('input', 'eigen-eingabe');
      // Text mit Zifferntastatur statt type=number: iOS zeigt so die Ziffern, ohne Pfeile (Antigravity 18.12.)
      Object.assign(eingabe, { type: 'text', inputMode: 'numeric', pattern: '[0-9]*', maxLength: 3, placeholder: '–' });
      if (eigeneOk(antworten.zeitEigen)) eingabe.value = String(antworten.zeitEigen);
      eingabe.addEventListener('input', () => {
        const n = Number(eingabe.value);
        antworten.zeitEigen = eigeneOk(n) ? n : null;
        eigen.classList.toggle('falsch', eingabe.value !== '' && !eigeneOk(n));
        if (eigeneOk(n)) mk.zeit(n);
        pruefeWeiter();
      });
      // Hinweis erscheint nur bei einer Zahl außerhalb, ruhig statt nur Goldrand (Antigravity 18.12.)
      eigen.append(el('span', 'eigen-wort', 'Meine Zeit:'), eingabe, el('span', 'eigen-wort', 'Minuten'),
        el('span', 'eigen-hinweis', '(1 bis 120)'));
      eigen.hidden = !gew.has('z_eigen');
      eigen.eingabe = eingabe;
    }
    const weiter = knopf('Weiter →', 'haupt', () => {
      if (!gew.size) { sprich(s.sag); feld.classList.add('hinweis'); setTimeout(() => feld.classList.remove('hinweis'), 900); return; }
      if (!eigenGueltig()) { eigen.classList.add('falsch'); eigen.eingabe.focus(); return; }
      zeige(ziel(gew));
    });
    const pruefeWeiter = () => (gew.size && eigenGueltig() ? weiter.removeAttribute('aria-disabled') : weiter.setAttribute('aria-disabled', 'true'));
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
        if (eigen) {
          eigen.hidden = !gew.has('z_eigen');
          if (o === 'z_eigen' && gew.has(o)) eigen.eingabe.focus();
          pruefeWeiter();
        }
        if (gew.has(o)) sprich([o]);
      });
      feld.append(kEl);
    }
    rechts.append(feld);
    if (eigen) rechts.append(eigen);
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
  sprich(sag);
  const naechste = new Set();
  for (const z of [s.weiter, ...(s.ziel ? Object.values(s.ziel) : [])]) if (z && SCHRITTE[z]) SCHRITTE[z].sag.forEach((x) => naechste.add(x));
  if (id === 'konz') s.optionen.filter((k) => k !== 'k_nichts').forEach((k) => naechste.add(`km_${k.slice(2)}`));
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

// Ein gewähltes Ding als Chip mit Bild (Plan, Wartefeld)
function chip(k, text) {
  const c = el('span', 'plan-chip');
  if (mitZeichnung(k)) c.append(dingBild(zeichnungVon(k)));
  else if (BILD[k] && !MINUTEN[k] && k !== 'z_eigen') c.append(el('span', 'plan-chip-bild', BILD[k]));
  c.append(document.createTextNode(text));
  return c;
}

function wartefeld(schluessel) {
  const feld = el('div', 'warte');
  const dinge = el('div', 'warte-dinge');
  // Gleiche kleine Karten wie die Kacheln der Wahl (großes Bild, Wort darunter), nicht lose Chips (Zero 11.12.)
  for (const k of schluessel) {
    const karte = el('span', 'warte-ding');
    const bild = mitZeichnung(k) ? el('span', 'kachel-ding') : el('span', 'kachel-bild', BILD[k] ?? '');
    if (mitZeichnung(k)) bild.append(dingBild(zeichnungVon(k)));
    bild.setAttribute('aria-hidden', 'true');
    karte.append(bild, el('span', 'warte-text', TEXT[k].replace(/\.$/, '')));
    dinge.append(karte);
  }
  feld.append(dinge, sanduhr());
  return feld;
}

// Sanduhr: der Sand rinnt ruhig durch, dann dreht sie sich um. Kein Countdown, keine Zahl: sie zeigt nur „ich warte“.
function sanduhr() {
  const huelle = el('span', 'sanduhr');
  huelle.setAttribute('aria-hidden', 'true');
  // Gestalt wie die übrigen Zeichnungen (Zero 11.12.: „einstimmig mit dem restlichen Design“): runde Formen, Kontur
  // #33414a, weißes Glas wie das Zifferblatt der Uhr, Kappen in Petrol, Sand im hellen Petrol der Uhrscheibe
  const glas = 'M-26,-38 L26,-38 C26,-12 7,-6 7,0 C7,6 26,12 26,38 L-26,38 C-26,12 -7,6 -7,0 C-7,-6 -26,-12 -26,-38Z';
  const id = `sanduhr-glas-${Math.random().toString(36).slice(2, 8)}`;
  // quadratische Fläche: beim Umdrehen steht die Sanduhr kurz quer und darf nicht abgeschnitten werden (Zero 11.12.)
  // Zwei Kolben (oben A, unten B in Sanduhr-Koordinaten); jeder hat seine eigene Klammer, damit Sand nie durch den Hals
  // „durchscheint“. Kein Lichtglanz: er sprang oder stand falsch im Raum (Zero 11.12.: „entweder weg oder richtig“).
  const kolbenA = 'M-26,-38 L26,-38 C26,-12 7,-6 7,0 L-7,0 C-7,-6 -26,-12 -26,-38Z';
  const kolbenB = 'M-26,38 L26,38 C26,12 7,6 7,0 L-7,0 C-7,6 -26,12 -26,38Z';
  huelle.innerHTML = `<svg viewBox="-64 -64 128 128"><defs>
      <clipPath id="${id}-a"><path d="${kolbenA}"/></clipPath><clipPath id="${id}-b"><path d="${kolbenB}"/></clipPath>
      <clipPath id="${id}"><path d="${glas}"/></clipPath></defs>
    <g class="sanduhr-dreh">
      <path d="${glas}" fill="#ffffff"/>
      <path class="sand-a" fill="#9cc9c3" clip-path="url(#${id}-a)"/>
      <path class="sand-b" fill="#9cc9c3" clip-path="url(#${id}-b)"/>
      <g class="sand-koerner" fill="#7fb8b1" clip-path="url(#${id})"></g>
      <path d="${glas}" fill="none" stroke="#33414a" stroke-width="3" stroke-linejoin="round"/>
      <rect x="-32" y="-48" width="64" height="12" rx="6" fill="#2f6f73" stroke="#33414a" stroke-width="3"/>
      <rect x="-32" y="36" width="64" height="12" rx="6" fill="#2f6f73" stroke="#33414a" stroke-width="3"/>
    </g>
  </svg>`;
  const $s = (sel) => huelle.querySelector(sel);
  const dreh = $s('.sanduhr-dreh'), koernerG = $s('.sand-koerner');
  const sandEl = [$s('.sand-a'), $s('.sand-b')];

  // ---- Geometrie: Kolben als Vieleck (Bézier abgetastet), Fläche unter einer waagerechten Linie ----
  const bezier = (p0, p1, p2, p3, n) => Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n, u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
  });
  const kolbenPunkte = (s) => [[-26, -38 * s], [26, -38 * s], ...bezier([26, -38 * s], [26, -12 * s], [7, -6 * s], [7, 0], 14),
    [-7, 0], ...bezier([-7, 0], [-7, -6 * s], [-26, -12 * s], [-26, -38 * s], 14).slice(0, -1)];
  const KOLBEN = [kolbenPunkte(1), kolbenPunkte(-1)];               // A oben (y < 0), B unten (y > 0)
  const flaeche = (pts) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  // Teil des Vielecks mit p·g ≥ d (Sutherland-Hodgman an einer Halbebene): dort liegt der Sand
  const schneide = (pts, g, d) => {
    const aus = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const vp = p[0] * g[0] + p[1] * g[1] - d, vq = q[0] * g[0] + q[1] * g[1] - d;
      if (vp >= 0) aus.push(p);
      if ((vp >= 0) !== (vq >= 0)) { const t = vp / (vp - vq); aus.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    return aus;
  };
  // Höhe d der Sandoberfläche (gemessen längs der Schwerkraft g), so dass genau die Menge v im Kolben liegt
  const pegel = (pts, g, v) => {
    const vs = pts.map((p) => p[0] * g[0] + p[1] * g[1]);
    let lo = Math.min(...vs), hi = Math.max(...vs);
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (flaeche(schneide(pts, g, m)) > v) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  const VOLL = flaeche(KOLBEN[0]) * 0.62;                           // Sandmenge: gut halb voll, wie bei echten Sanduhren

  // ---- Zustand: Sandmenge je Kolben, Kegel/Mulde je Kolben, Drehwinkel (zählt weiter, springt nie zurück) ----
  const menge = [VOLL, 0], form = [0, 0];
  let winkel = 0, phase = 'rinnt', phaseZeit = 0;
  const RINNT = 6, HAELT = 0.5, DREHT = 1.1;                       // Sekunden: Durchlauf, Ruhe, Umdrehen
  const RATE = VOLL / RINNT;

  // Sandoberfläche als Fläche zeichnen: waagerecht in der Welt, mit Kegel (form > 0) oder Mulde (form < 0) über dem Hals
  const zeichneSand = (i, g, d) => {
    if (menge[i] < VOLL * 0.004) { sandEl[i].setAttribute('d', ''); return d; }
    const t = [-g[1], g[0]], W = 22, k = form[i];
    const punkte = [];
    for (let u = -60; u <= 60; u += 4) {
      // Kegel (k > 0): breiter Hügel, im Mittel null, die Menge bleibt gleich. Mulde (k < 0): flache Fläche mit kleinem
      // Trichter genau über dem Hals, wie bei echtem Sand (Zero 11.12.: „physikalisch genau“)
      const r = Math.min(1, Math.abs(u) / W);
      const h = k >= 0 ? d - k * (1 - 3 * r * r) : d - k * Math.max(0, 1 - Math.abs(u) / 9) ** 1.6;
      punkte.push([t[0] * u + g[0] * h, t[1] * u + g[1] * h]);
    }
    punkte.push([t[0] * 60 + g[0] * (d + 120), t[1] * 60 + g[1] * (d + 120)], [t[0] * -60 + g[0] * (d + 120), t[1] * -60 + g[1] * (d + 120)]);
    sandEl[i].setAttribute('d', 'M' + punkte.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' L') + 'Z');
    return d;
  };
  // Oberfläche an der Stelle u (quer zur Schwerkraft) für die Landung der Körner
  const oberflaeche = (i, d, u) => { const r = Math.min(1, Math.abs(u) / 22); return d - form[i] * (1 - 3 * r * r); };

  // Sandkörner (Zero 11.12.: „wirklich Sandkörner, die da runterprasseln“): fallen aus dem Hals in Richtung der Schwerkraft,
  // werden schneller und verschwinden auf der Oberfläche des unteren Kolbens; ein fester Vorrat an Kreisen
  const NS = 'http://www.w3.org/2000/svg';
  const koerner = Array.from({ length: 28 }, () => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', (1.1 + Math.random() * 0.7).toFixed(2));
    c.setAttribute('opacity', 0);
    koernerG.append(c);
    return { c, an: false, x: 0, y: 0, vx: 0, vy: 0, ziel: 1 };
  });
  let bisKorn = 0;

  const schritt = (dt) => {
    // Phasen: rinnen, bis oben leer ist · kurz ruhen · um 180° weiterdrehen (der Sand bleibt dabei liegen, wo die Schwerkraft ihn hält)
    phaseZeit += dt;
    const oben = Math.cos(winkel) > 0 ? 0 : 1;                       // welcher Kolben gerade oben ist
    if (phase === 'rinnt' && menge[oben] < VOLL * 0.002) { phase = 'ruht'; phaseZeit = 0; }
    else if (phase === 'ruht' && phaseZeit >= HAELT) { phase = 'dreht'; phaseZeit = 0; }
    let aktuellW = winkel;
    if (phase === 'dreht') {
      const f = Math.min(1, phaseZeit / DREHT);
      aktuellW = winkel + f * f * (3 - 2 * f) * Math.PI;            // weich anfahren und abbremsen
      if (f >= 1) { winkel += Math.PI; aktuellW = winkel; phase = 'rinnt'; phaseZeit = 0; }
    }
    dreh.setAttribute('transform', `rotate(${(aktuellW * 180 / Math.PI % 360).toFixed(2)})`);
    // Schwerkraft in Sanduhr-Koordinaten
    const g = [Math.sin(aktuellW), Math.cos(aktuellW)];
    const hoch = g[1] > 0 ? 0 : 1, tief = 1 - hoch;                 // A liegt oben, wenn die Schwerkraft zu +y zeigt
    const d = [pegel(KOLBEN[0], g, menge[0]), pegel(KOLBEN[1], g, menge[1])];
    // Es rinnt, solange oben Sand am Hals liegt (Hals = Ursprung, liegt im Sand, wenn 0 ≥ d) und die Uhr nicht zu schräg steht
    const steil = Math.max(0, Math.min(1, (Math.abs(g[1]) - 0.25) / 0.5));
    const fluss = menge[hoch] > 0 && 0 >= d[hoch] - 1.5 ? RATE * steil : 0;
    const fliesst = Math.min(menge[hoch], fluss * dt);
    menge[hoch] -= fliesst; menge[tief] += fliesst;
    // Kegel unten wächst, Mulde oben sinkt, solange es rinnt; beim Kippen rutscht beides glatt
    const ziel = (i) => {
      if (phase === 'dreht') return 0;
      const anteil = Math.min(1, menge[i] / (VOLL * 0.18));
      if (i === tief) return 5.5 * anteil;
      return fluss > 0 ? -4.5 * anteil : form[i];
    };
    for (const i of [0, 1]) form[i] += (ziel(i) - form[i]) * Math.min(1, dt * (phase === 'dreht' ? 4 : 1.6));
    zeichneSand(0, g, d[0]); zeichneSand(1, g, d[1]);

    // Körner: Nachschub im Takt des Flusses, Flug längs g, Landung auf der Oberfläche des unteren Kolbens
    bisKorn -= dt;
    if (fluss > 0 && fliesst > 0 && bisKorn <= 0) {
      const k = koerner.find((x) => !x.an);
      const t = [-g[1], g[0]], quer = (Math.random() - 0.5) * 2.2;
      if (k) Object.assign(k, { an: true, ziel: tief, x: t[0] * quer + g[0] * 0.5, y: t[1] * quer + g[1] * 0.5,
        vx: t[0] * (Math.random() - 0.5) * 6 + g[0] * (14 + Math.random() * 8), vy: t[1] * (Math.random() - 0.5) * 6 + g[1] * (14 + Math.random() * 8) });
      bisKorn = (0.03 + Math.random() * 0.03) / Math.max(0.3, steil);
    }
    for (const k of koerner) {
      if (!k.an) continue;
      k.vx += g[0] * 320 * dt; k.vy += g[1] * 320 * dt;
      k.x += k.vx * dt; k.y += k.vy * dt;
      const v = k.x * g[0] + k.y * g[1], u = -k.x * g[1] + k.y * g[0];
      const boden = menge[k.ziel] < VOLL * 0.004 ? 60 : oberflaeche(k.ziel, d[k.ziel], u);
      if (v >= boden || v > 60) { k.an = false; k.c.setAttribute('opacity', 0); continue; }
      k.c.setAttribute('cx', k.x.toFixed(2)); k.c.setAttribute('cy', k.y.toFixed(2)); k.c.setAttribute('opacity', 1);
    }
  };

  const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();
  let letzt = start;
  const bild = (jetzt) => {
    if (!huelle.isConnected && jetzt - start > 500) return;   // Seite gewechselt: Schleife endet
    const dt = Math.min(0.05, (jetzt - letzt) / 1000);
    letzt = jetzt;
    schritt(dt);
    requestAnimationFrame(bild);
  };
  if (ruhig) { menge[0] = menge[1] = VOLL / 2; form[1] = 4; schritt(0); }
  else { schritt(0); requestAnimationFrame(bild); }
  return huelle;
}

// ---------- Mein Plan ----------
const uhrzeit = (d) => d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
// Eigene Zeit (Zero 11.12.: „Feld selber eintippen … falls es eine andere Zeit ist“): 1 bis 120 Minuten
const eigeneOk = (n) => Number.isInteger(n) && n >= 1 && n <= 120;
const gewaehlteMinuten = () => {
  const k = [...(antworten.zeit ?? [])][0];
  if (k === 'z_eigen') return eigeneOk(antworten.zeitEigen) ? antworten.zeitEigen : 0;
  return MINUTEN[k] ?? 0;
};
// Stand des Plans: die Antworten samt eigener Minutenzahl (sonst gälte ein geänderter Wert als „schon gestartet“)
const planStand = () => JSON.stringify([planZeilen().map((z) => z.werte), antworten.zeitEigen ?? null]);

function planZeilen() {
  const z = (sid) => [...(antworten[sid] ?? [])];
  const t = (k) => TEXT[k].replace(/\.$/, '');
  const zeit = z('zeit')[0];
  return [
    { bereich: 0, schritt: 'material', werte: z('material'), zusatz: (antworten.tisch?.has('tisch_ja') || antworten.geholt) ? 'liegt bereit' : '' },
    { bereich: 1, schritt: 'ort', werte: z('ort') },
    { bereich: 2, schritt: 'konz', werte: z('konz') },
    { bereich: 3, schritt: 'form', werte: z('form') },
    { bereich: 4, schritt: 'zeit', werte: zeit && (MINUTEN[zeit] || (zeit === 'z_eigen' && eigeneOk(antworten.zeitEigen))) ? [zeit] : [],
      zusatz: endzeit ? `bis etwa ${uhrzeit(endzeit)} Uhr` : '' },
  ].map((zeile) => ({ ...zeile, texte: zeile.werte.map((k) => (k === 'z_eigen' ? `${antworten.zeitEigen} Minuten` : t(k))) }));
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
  // Die Zeit läuft erst ab „Los geht’s!“ (Zero 11.12.); ein geänderter Plan muss neu gestartet werden
  if (planStand() !== gelobterPlan) { endzeit = null; endzeitMinuten = gewaehlteMinuten(); }
  const main = seite('ansicht-plan');
  const zeilen = planZeilen();
  for (const z of zeilen) if (!z.werte.length) abgehakt.delete(z.schritt);   // offene Zeilen lassen sich nicht abhaken
  speicherePlan();
  const offen = zeilen.filter((z) => !z.werte.length).map((z) => z.bereich);
  const fertig = offen.length === 0;
  const alleAbgehakt = () => fertig && zeilen.every((z) => abgehakt.has(z.schritt));

  const rechts = el('section', 'rechts');
  const karte = el('div', 'plan');
  karte.append(el('h1', 'plan-titel', 'Mein Plan für die Arbeitsphase'));
  const liste = el('ul', 'plan-liste');
  for (const zeile of zeilen) {
    const b = BEREICHE[zeile.bereich];
    const li = el('li', 'plan-zeile');
    li.classList.toggle('offen', !zeile.werte.length);
    // Das Kind hakt selbst ab, als Bestätigung, dass der Punkt bereit ist (LiGa-Rückmeldung 11.12.)
    const haken = el('button', 'plan-haken', '✓');
    haken.type = 'button';
    haken.setAttribute('role', 'checkbox');
    haken.setAttribute('aria-label', `${b.titel} abhaken`);
    const zeichneHaken = () => {
      const an = abgehakt.has(zeile.schritt);
      haken.classList.toggle('an', an);
      haken.setAttribute('aria-checked', String(an));
    };
    if (!zeile.werte.length) haken.disabled = true;
    haken.addEventListener('click', () => {
      if (abgehakt.has(zeile.schritt)) abgehakt.delete(zeile.schritt); else abgehakt.add(zeile.schritt);
      zeichneHaken();
      speicherePlan();
      if (abgehakt.has(zeile.schritt)) mk.nicke(0);
      pruefeBereit();
    });
    zeichneHaken();
    // Prüfer D1 (Zero 28.11.: ja): Zeile antippen → der Begleiter liest die Antworten mit ihren eigenen Sätzen vor
    const mitteEl = el('button', 'plan-mitte');
    mitteEl.type = 'button';
    mitteEl.setAttribute('aria-label', `${b.titel} vorlesen`);
    // eine eingetippte Zeit hat keine Tonspur (jede Zahl wäre eine eigene): die Zeile liest dann nichts vor
    mitteEl.addEventListener('click', () => liesZeile(li, zeile.werte.filter((k) => k !== 'z_eigen')));
    mitteEl.append(el('span', 'plan-bereich', `${b.bild} ${b.titel}`));
    const werte = el('span', 'plan-werte');
    if (zeile.werte.length) {
      zeile.werte.forEach((k, i) => werte.append(chip(k, zeile.texte[i])));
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
    // Geändert heißt: neu prüfen, also neu abhaken
    aendernKnopf.addEventListener('click', () => { abgehakt.delete(zeile.schritt); aendern = true; verlauf = ['plan']; zeige(zeile.schritt); });
    li.append(haken, mitteEl, aendernKnopf);
    liste.append(li);
  }
  karte.append(liste);
  const stand = planStand();
  // Losgegangen ist es, wenn das Kind „Los geht’s!“ getippt hat (einmal je Plan; ein wieder geöffneter Plan läuft weiter)
  const gestartet = () => stand === gelobterPlan;
  const satz = el('p', 'plan-satz');
  karte.append(satz);
  rechts.append(karte);
  const fuss = el('footer', 'fuss');
  rechts.append(fuss);

  main.append(kopfzeile(BEREICHE.length, true, offen), figurSpalte(), rechts);
  const flaeche = FLAECHE[[...(antworten.ort ?? [])][0]] ?? null;
  stoerungWeg();
  mk.neige(0);
  setzeFeierabend(false);

  // Zero 11.12.: „am Ende fehlte mir eine Es-geht-los-Taste … unklar, dass man erst abhaken muss“.
  // Vor dem Start: Hinweis (Satz + gesprochen), „Los geht’s!“ erst nach allen Haken aktiv und führt zu „Zeit im Blick“;
  // zurück im Plan dann „Zeit im Blick“ und „Von vorn“.
  let losKnopf = null;
  function zeichneFuss() {
    fuss.replaceChildren(knopf('← Zurück', 'neben', geheZurueck));
    satz.classList.remove('zeit-um', 'hinweis-satz');
    if (zeitIstUm()) { satz.textContent = TEXT.zeit_um; satz.classList.add('zeit-um'); }
    else if (!fertig) satz.textContent = 'Ein Punkt ist noch offen. Tippe auf „ändern“.';
    else if (gestartet()) satz.textContent = 'Ich bin bereit, wenn ich alle Punkte abgehakt habe. Dann beginne ich ruhig und konzentriert mit meiner Aufgabe.';
    else { satz.textContent = TEXT.plan_hinweis; satz.classList.add('hinweis-satz'); }
    if (gestartet() || zeitIstUm()) {
      if (endzeit && fertig) fuss.append(knopf('Zeit im Blick', 'neben', zeigeZeit));
      fuss.append(knopf(TEXT.von_vorn, 'haupt', () => { verlauf = []; zeige('start'); }));
      losKnopf = null;
    } else {
      losKnopf = knopf(TEXT.los, 'haupt', starte);
      fuss.append(losKnopf);
      pruefeBereit();
    }
  }
  // Haken gesetzt oder gelöst: nur der Knopf ändert sich
  function pruefeBereit() {
    if (!losKnopf) return;
    if (alleAbgehakt()) losKnopf.removeAttribute('aria-disabled'); else losKnopf.setAttribute('aria-disabled', 'true');
  }
  function starte() {
    if (!alleAbgehakt()) {                       // noch nicht alles abgehakt: zeigen, wo, und es noch einmal sagen
      liste.querySelectorAll('.plan-haken:not(.an)').forEach((h) => h.classList.add('hinweis'));
      setTimeout(() => liste.querySelectorAll('.plan-haken.hinweis').forEach((h) => h.classList.remove('hinweis')), 1200);
      sprich(['plan_hinweis']);
      return;
    }
    gelobterPlan = stand;
    endzeitMinuten = gewaehlteMinuten();
    endzeit = endzeitMinuten ? new Date(Date.now() + endzeitMinuten * 60000) : null;
    zeitUmGemeldet = false;
    aendern = true;                              // neu zeichnen (jetzt mit „bis etwa … Uhr“), ohne den Verlauf zu verlängern
    zeigePlan();
    // LiGa-Rückmeldung 18.12.: nach „Los geht’s!“ gleich „Zeit im Blick“; „← Zurück zum Plan“ führt in den Plan
    if (endzeit) zeigeZeit();
    mk.arbeite(null);
    mk.freue(true);
    ton.sage(['bereit']).then(() => { if ((aktuell === 'plan' || aktuell === 'zeit_blick') && !zeitIstUm()) { mk.freue(false); mk.arbeite(flaeche); } });
  }
  zeichneFuss();
  planFuss = zeichneFuss;
  if (zeitIstUm()) pruefeZeit();
  else if (fertig && gestartet()) { mk.freue(false); mk.arbeite(flaeche); }
  else {
    mk.freue(false);
    mk.arbeite(null);
    mk.schaue(0.8, 0.2);                         // schaut auf die Liste: da ist noch etwas abzuhaken
    if (fertig) sprich(['plan_hinweis']);
  }
}

function speicherePlan() {
  merke.schreib('plan', JSON.stringify({ antworten: Object.fromEntries(Object.entries(antworten).map(([k, v]) => [k, v instanceof Set ? [...v] : v])),
    endzeit: endzeit?.getTime() ?? null, abgehakt: [...abgehakt] }));
}

// ---------- Zeit ist um: der Begleiter legt den Stift hin und schaut auf (LiGa-Rückmeldung 11.12.) ----------
// Als Zustand geprüft, nicht als Wecker: Ein gesperrtes iPad verpasst sonst das Ende. Greift im Plan und in „Zeit im Blick“.
const zeitIstUm = () => !!endzeit && Date.now() >= endzeit.getTime();
let feierabendAn = false;
function setzeFeierabend(an) {                   // nur bei Wechsel: sonst nickt der Begleiter bei jeder Sekunde neu
  if (an === feierabendAn) return;
  feierabendAn = an;
  mk.feierabend(an);
}
function pruefeZeit() {
  if (!zeitIstUm() || (aktuell !== 'plan' && aktuell !== 'zeit_blick')) return;
  mk.freue(false);
  setzeFeierabend(true);
  const satz = document.querySelector('.plan-satz');
  if (satz && !satz.classList.contains('zeit-um')) { satz.textContent = TEXT.zeit_um; satz.classList.add('zeit-um'); }
  if (zeitUmGemeldet) return;
  zeitUmGemeldet = true;
  if (aktuell === 'plan') planFuss?.();          // Knöpfe passend zum Zeitende
  ton.sage(['zeit_um']);                         // nur mit Ton an; sonst zeigt es der Begleiter
}
setInterval(pruefeZeit, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pruefeZeit(); });

// Eine Plan-Zeile vorlesen; ist der Ton aus, zeigt der Ton-Knopf kurz, wo man ihn anschaltet
// Ton aus: der Ton-Knopf leuchtet kurz und zeigt, wo man ihn anschaltet (Plan-Zeile, 🔁 in der Blase)
function zeigeTonSchalter() {
  const schalter = document.querySelector('.rund-knopf[aria-pressed]');
  schalter?.classList.add('hinweis');
  setTimeout(() => schalter?.classList.remove('hinweis'), 1200);
}

// Lärm, Krümel und das Atmen gehören zur Konzentration; danach arbeitet der Begleiter ohne sie
// (Antigravity-Sichtprüfung 18.12.: sie blieben bis „Zeit im Blick“ stehen, die Augen zu)
function stoerungWeg() {
  mk.ding('laerm', false);
  mk.ding('unordnung', false);
  mk.atme(false);
}

function liesZeile(li, werte) {
  if (!werte.length) return;
  if (!ton.istAn()) return zeigeTonSchalter();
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
  aktuell = 'zeit_blick';             // eigene Kennung: 'zeit' ist der Schritt Zeit (Antigravity A1, 18.12.: sonst Absturz über ☰)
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
  const ende = el('p', 'zeit-ende', `bis etwa ${uhrzeit(endzeit)} Uhr`);
  fuss.append(ende, knopf('← Zurück zum Plan', 'neben', () => { clearInterval(takt); verlauf.pop(); zeigePlan(); }));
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
      if (sek <= 0) { ende.textContent = TEXT.zeit_um.replace(/^Die Zeit ist um\. /, ''); ende.classList.add('zeit-um'); pruefeZeit(); }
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
  ton.setzeLautstaerke(merke.lies('lautstaerke') ?? 1);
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
