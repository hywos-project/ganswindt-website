/**
 * Sondermaschinenbau: Zeichnung, CAD-Modell und fertige Maschine in einem Bild.
 *
 * Zwei senkrechte Grenzen teilen das Bild. Links der ersten liegt die Zeichnung, zwischen beiden das
 * CAD-Modell, rechts die Maschine. Beim Öffnen wird aus der Maschine die Zeichnung, der Bildlauf baut
 * sie wieder auf, danach folgt die Teilung der Maus.
 */
(function (G) {
  'use strict';

  const ENDE = { zeichnung: 0.37, cad: 0.655 };

  const abschnitt = document.getElementById('konstruktion');
  const bild = document.getElementById('konstruktion-bild');
  const linien = [...bild.querySelectorAll('.grenze')];
  const namen = [...bild.querySelectorAll('.stufenname')];

  let zeichnung = G.wenigBewegung ? ENDE.zeichnung : 0; // erste Grenze, 0 bis 1
  let cad = G.wenigBewegung ? ENDE.cad : 0; // zweite Grenze
  let auftakt = G.wenigBewegung ? -1 : 0; // Sekunden seit dem Öffnen, −1 = vorbei
  let maus = null;
  let geladen = false;

  // Der Auftakt beginnt erst, wenn alle drei Bilder da sind.
  Promise.allSettled([...bild.querySelectorAll('img')].map((img) => img.decode())).then(() => {
    geladen = true;
    G.neuZeichnen();
  });

  bild.addEventListener('pointermove', (ereignis) => {
    const lage = bild.getBoundingClientRect();
    maus = G.begrenze((ereignis.clientX - lage.left) / lage.width);
    G.neuZeichnen();
  });
  bild.addEventListener('pointerleave', () => {
    maus = null;
    G.neuZeichnen();
  });

  function zielBerechnen(lauf) {
    if (G.wenigBewegung) return { ...ENDE };
    const ziel = {
      zeichnung: G.mische(1, ENDE.zeichnung, G.sanft(G.anteil(0.02, 0.5, lauf))),
      cad: G.mische(1, ENDE.cad, G.sanft(G.anteil(0.42, 0.88, lauf))),
    };
    if (maus === null || lauf <= 0.8) return ziel;

    // Am linken Rand ist nur die Maschine zu sehen, am rechten nur die Zeichnung.
    if (maus < 0.06) return { zeichnung: 0, cad: G.mische(0, 0.2, maus / 0.06) };
    if (maus > 0.94) return { zeichnung: G.mische(0.8, 1, (maus - 0.94) / 0.06), cad: 1 };
    return { zeichnung: G.begrenze(maus - 0.145, 0, 0.86), cad: G.begrenze(maus + 0.145, 0.14, 1) };
  }

  function anzeigen() {
    bild.style.setProperty('--zeichnung', `${(zeichnung * 100).toFixed(2)}%`);
    bild.style.setProperty('--cad', `${(cad * 100).toFixed(2)}%`);
    [zeichnung, cad].forEach((grenze, i) => {
      linien[i].style.opacity = grenze > 0.005 && grenze < 0.995 ? 1 : 0;
    });
    [zeichnung, cad - zeichnung, 1 - cad].forEach((breite, i) => {
      namen[i].style.opacity = breite > 0.17 ? 1 : 0;
    });
  }

  G.imTakt(function (dt) {
    const lage = abschnitt.getBoundingClientRect();
    if (!G.sichtbar(lage)) return false;

    const lauf = G.begrenze(-lage.top / Math.max(1, lage.height - G.fenster.hoehe));
    const ziel = zielBerechnen(lauf);
    let naeher = G.wenigBewegung ? 1 : G.naehern(dt, 0.13);

    if (auftakt >= 0) {
      if (geladen) auftakt += dt;
      if (auftakt > 2.7 || lauf > 0.03) {
        auftakt = -1;
      } else {
        naeher = 1;
        ziel.zeichnung *= G.sanft(G.anteil(1.15, 2.6, auftakt));
        ziel.cad *= G.sanft(G.anteil(0.55, 2, auftakt));
      }
    }

    zeichnung += (ziel.zeichnung - zeichnung) * naeher;
    cad += (ziel.cad - cad) * naeher;
    anzeigen();
    const imAuftakt = auftakt >= 0 && geladen;
    return imAuftakt || Math.abs(ziel.zeichnung - zeichnung) > 4e-4 || Math.abs(ziel.cad - cad) > 4e-4;
  });
})(window.Ganswindt);
