/**
 * Grundlage aller Skripte: Rechenhilfen, Fenstermaße, Mausposition und ein gemeinsamer Bildtakt.
 *
 * Jede Funktion der Website meldet sich mit Ganswindt.imTakt(aufgabe) an. Der Takt läuft nur,
 * solange sich etwas bewegt, und ruht sonst. Das schont Akku und Prozessor.
 */
(function () {
  'use strict';

  const G = {};
  window.Ganswindt = G;

  /* ---------- Rechenhilfen ---------- */

  G.begrenze = (wert, von = 0, bis = 1) => Math.min(bis, Math.max(von, wert));

  G.mische = (a, b, t) => a + (b - a) * t;

  /** Lage eines Werts zwischen a und b, als Zahl von 0 bis 1. */
  G.anteil = (a, b, wert) => G.begrenze((wert - a) / (b - a));

  /** Sanft anfahren und abbremsen. */
  G.sanft = (t) => t * t * (3 - 2 * t);

  /** Anteil, um den sich ein Wert in dt Sekunden seinem Ziel nähert. traegheit in Sekunden. */
  G.naehern = (dt, traegheit) => 1 - Math.exp(-dt / traegheit);

  /** Weiche Kurve durch Stützpunkte [[x, y], …], die nie über einen Punkt hinausschwingt. */
  G.kurve = function (punkte) {
    const n = punkte.length;
    const x = punkte.map((p) => p[0]);
    const y = punkte.map((p) => p[1]);
    const steigung = [];
    for (let i = 0; i < n - 1; i++) steigung.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));

    const tangente = [steigung[0]];
    for (let i = 1; i < n - 1; i++) {
      const vorher = steigung[i - 1];
      const nachher = steigung[i];
      tangente.push(vorher * nachher <= 0 ? 0 : 2 / (1 / vorher + 1 / nachher));
    }
    tangente.push(steigung[n - 2]);

    return function (wert) {
      if (wert <= x[0]) return y[0];
      if (wert >= x[n - 1]) return y[n - 1];
      let i = 0;
      while (wert > x[i + 1]) i++;
      const h = x[i + 1] - x[i];
      const t = (wert - x[i]) / h;
      const t2 = t * t;
      const t3 = t2 * t;
      return (
        (2 * t3 - 3 * t2 + 1) * y[i] +
        (t3 - 2 * t2 + t) * h * tangente[i] +
        (-2 * t3 + 3 * t2) * y[i + 1] +
        (t3 - t2) * h * tangente[i + 1]
      );
    };
  };

  /* ---------- Umgebung ---------- */

  /** Besucher wünscht wenig Bewegung (Einstellung im Betriebssystem). */
  G.wenigBewegung = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Seite wurde per Doppelklick geöffnet. Browser sperren dann den Zugriff auf Bilddaten. */
  G.ohneServer = location.protocol === 'file:';

  G.fenster = { breite: 0, hoehe: 0, pixel: 1 };

  /** Mausposition von −1 bis 1, weich nachgeführt. */
  G.maus = { x: 0, y: 0 };

  /** Ist ein Rechteck gerade im Fenster zu sehen? */
  G.sichtbar = (lage) => lage.width > 0 && lage.top < G.fenster.hoehe && lage.bottom > 0;

  G.ladeBild = function (adresse) {
    const bild = new Image();
    bild.src = adresse;
    return bild.decode().then(() => bild);
  };

  /** Zeichenfläche nur dann neu anlegen, wenn sich ihre Größe wirklich ändert. */
  G.groesse = function (leinwand, breite, hoehe) {
    const b = Math.max(2, Math.round(breite));
    const h = Math.max(2, Math.round(hoehe));
    if (leinwand.width !== b || leinwand.height !== h) {
      leinwand.width = b;
      leinwand.height = h;
    }
  };

  const beiGroesse = [];
  let pixelGrenze = 2;

  function messen() {
    G.fenster.breite = document.documentElement.clientWidth;
    G.fenster.hoehe = innerHeight;
    G.fenster.pixel = Math.min(devicePixelRatio || 1, pixelGrenze);
    for (const aufgabe of beiGroesse) aufgabe();
    G.neuZeichnen();
  }

  /** Aufgabe sofort und nach jeder Größenänderung des Fensters ausführen. */
  G.beiGroessenwechsel = function (aufgabe) {
    beiGroesse.push(aufgabe);
    aufgabe();
  };

  /* ---------- Bildtakt ---------- */

  const aufgaben = [];
  const mausziel = { x: 0, y: 0 };
  let laeuft = false;
  let erneut = false;
  let letzter = 0;
  let langsameBilder = 0;

  /**
   * Aufgabe für jedes Bild anmelden: aufgabe(dt, jetzt, neu)
   *   dt     Sekunden seit dem letzten Bild
   *   jetzt  Zeitstempel in Millisekunden
   *   neu    true, wenn auch ohne Bewegung neu gezeichnet werden soll
   * Gibt sie true zurück, läuft der Takt weiter.
   */
  G.imTakt = function (aufgabe) {
    aufgaben.push(aufgabe);
    G.neuZeichnen();
  };

  G.neuZeichnen = function () {
    erneut = true;
    if (laeuft) return;
    laeuft = true;
    letzter = performance.now();
    requestAnimationFrame(takt);
  };

  function mausNachfuehren(dt) {
    if (G.wenigBewegung) return false;
    const naeher = G.naehern(dt, 0.16);
    const wegX = mausziel.x - G.maus.x;
    const wegY = mausziel.y - G.maus.y;
    G.maus.x += wegX * naeher;
    G.maus.y += wegY * naeher;
    return Math.abs(wegX) + Math.abs(wegY) > 0.003;
  }

  /** Kommt das Gerät nicht mit, sinkt die Auflösung der bewegten Bilder schrittweise. */
  function leistungPruefen(dauer, bewegt) {
    if (bewegt && dauer > 34 && dauer < 400) {
      langsameBilder += 1;
      if (langsameBilder > 40 && pixelGrenze > 1) {
        pixelGrenze = Math.max(1, pixelGrenze * 0.75);
        langsameBilder = 0;
        messen();
      }
    } else if (langsameBilder > 0) {
      langsameBilder -= 0.5;
    }
  }

  function takt(jetzt) {
    const dauer = jetzt - letzter;
    const dt = G.begrenze(dauer / 1000, 0.001, 0.06);
    const neu = erneut;
    letzter = jetzt;
    erneut = false;

    let bewegt = mausNachfuehren(dt);
    for (const aufgabe of aufgaben) if (aufgabe(dt, jetzt, neu)) bewegt = true;
    leistungPruefen(dauer, bewegt);

    if (bewegt || erneut) requestAnimationFrame(takt);
    else laeuft = false;
  }

  addEventListener('resize', messen, { passive: true });
  addEventListener('scroll', G.neuZeichnen, { passive: true });
  addEventListener('load', messen);
  addEventListener(
    'pointermove',
    (ereignis) => {
      if (ereignis.pointerType === 'touch') return;
      mausziel.x = (ereignis.clientX / G.fenster.breite) * 2 - 1;
      mausziel.y = (ereignis.clientY / G.fenster.hoehe) * 2 - 1;
      G.neuZeichnen();
    },
    { passive: true }
  );
  if (document.fonts) document.fonts.ready.then(messen);

  messen();
})();
