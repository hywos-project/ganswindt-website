/**
 * Titelbild der Startseite: der freigestellte Roboter bekommt Tiefe und folgt Maus und Bildlauf.
 */
(function (G) {
  'use strict';

  const DAUER = 2400; // Millisekunden, in denen die Kamera beim Laden von der Seite einschwenkt
  const START = { x: 1.5, y: -0.5 };

  const abschnitt = document.getElementById('titelbild');
  const kasten = document.getElementById('titelbild-foto');
  const ueberschrift = abschnitt.querySelector('h1');
  let bild = null;
  let begonnen = 0;
  let geschwenkt = G.wenigBewegung;

  async function laden() {
    const zeichner = G.tiefenbilder();
    if (!zeichner) return;
    const foto = kasten.querySelector('img');
    await foto.decode();
    const tiefenbild = await G.ladeBild(kasten.dataset.tiefe);
    bild = zeichner.anlegen(kasten.querySelector('canvas'), foto, tiefenbild, {
      staerke: 0.036,
      fokus: 0.42,
      freigestellt: true,
    });
    if (!geschwenkt) Object.assign(bild, START);
    begonnen = performance.now();
    G.neuZeichnen();
  }

  function zeichne(dt, jetzt, neu) {
    const lage = abschnitt.getBoundingClientRect();
    if (!G.sichtbar(lage)) return false;
    const lauf = G.begrenze(-lage.top / lage.height);

    if (!G.wenigBewegung) {
      // Im Hochformat fährt die Kamera am Roboter entlang bis zum Etikettenspender.
      const hochformat = G.fenster.breite < G.fenster.hoehe;
      const seitlich = lauf * (hochformat ? -62 : 4);
      const groesser = 1 + lauf * (hochformat ? 0.1 : 0.16);
      kasten.style.transform = `translate3d(${seitlich.toFixed(2)}vw, ${(-lauf * 3).toFixed(2)}svh, 0) scale(${groesser.toFixed(4)})`;
      ueberschrift.style.transform = `translate3d(0, ${(lauf * 26).toFixed(2)}svh, 0)`;
    }

    if (!bild) return false;
    if (!G.wenigBewegung) {
      let x = -G.maus.x * 0.85;
      let y = -G.maus.y * 0.6 + lauf * 1.1;
      if (geschwenkt) {
        // Leichtes Atmen, damit das Bild nie ganz stillsteht
        const s = jetzt / 1000;
        x += Math.sin(s * 0.42) * 0.22;
        y += Math.sin(s * 0.31 + 1) * 0.12;
        const naeher = G.naehern(dt, 0.35);
        bild.x += (x - bild.x) * naeher;
        bild.y += (y - bild.y) * naeher;
      } else {
        const t = G.begrenze((jetzt - begonnen) / DAUER);
        const weich = 1 - Math.pow(1 - t, 4);
        bild.x = G.mische(START.x, x, weich);
        bild.y = G.mische(START.y, y, weich);
        geschwenkt = t >= 1;
      }
    }

    if (!G.wenigBewegung || neu || bild.neu) {
      G.tiefenbilder().zeichne(bild, kasten.offsetWidth * G.fenster.pixel, kasten.offsetHeight * G.fenster.pixel);
      kasten.classList.add('bereit');
    }
    return !G.wenigBewegung;
  }

  laden().catch(() => {
    /* Das normale Foto bleibt stehen. */
  });
  G.imTakt(zeichne);
})(window.Ganswindt);
