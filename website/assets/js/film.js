/**
 * 3D-Film auf der Startseite: Die Kamera fährt mit dem Bildlauf durch eine Etikettierstation.
 */
(function (G) {
  'use strict';

  const LETZTES = 53;

  /** Kamerafahrt: Anteil des Bildlaufs → Bildnummer. An den Haltepunkten steht genau ein ganzes Bild. */
  const fahrt = G.kurve([
    [0, 0],
    [0.05, 0.75],
    [0.235, 12.25],
    [0.3, 14],
    [0.36, 15.5],
    [0.48, 25.5],
    [0.535, 27],
    [0.59, 28.75],
    [0.685, 37],
    [0.75, 39],
    [0.81, 41],
    [0.92, 51.5],
    [0.965, 53],
    [1, 53],
  ]);

  /** Bildmitte auf schmalen Bildschirmen: Bildnummer → Anteil der Bildbreite. */
  const mitteSchmal = G.kurve([
    [0, 0.63],
    [13.5, 0.575],
    [27, 0.56],
    [38.5, 0.5],
    [53, 0.52],
  ]);

  /**
   * Abschnitte in der Reihenfolge der Texte im HTML, alles als Anteil des Bildlaufs:
   *   von, bis   Text ist zu sehen
   *   halt       Ziel beim Klick auf den Schritt
   *   balken     ab hier füllt sich der Balken über dem Schritt
   */
  const ABSCHNITTE = [
    { von: 0, bis: 0.115, halt: 0 },
    { von: 0.165, bis: 0.405, halt: 0.3, balken: 0.12 },
    { von: 0.435, bis: 0.625, halt: 0.535, balken: 0.42 },
    { von: 0.645, bis: 0.85, halt: 0.75, balken: 0.635 },
    { von: 0.875, bis: 1.01, halt: 0.965, balken: 0.86 },
  ];

  const film = document.getElementById('film');
  const buehne = film.querySelector('.buehne');
  const leinwand = document.getElementById('film-leinwand');
  const texte = [...film.querySelectorAll('.film-abschnitt')];
  const schritte = [...film.querySelectorAll('.film-schritte button')];

  let bildlauf = null;
  let stelle = 0;
  let abschnitt = -1;
  let letzterScroll = -1;
  let ruhig = 0; // Sekunden seit dem letzten Scrollen

  function groesse() {
    const breite = leinwand.clientWidth;
    const hoehe = leinwand.clientHeight;
    const pixel = Math.max(1, Math.min(G.fenster.pixel, 1920 / Math.max(breite, hoehe * 1.6)));
    G.groesse(leinwand, breite * pixel, hoehe * pixel);
  }

  function laden() {
    groesse();
    // Kleine Fassung für Handys, kleine Fenster und eingeschalteten Datensparmodus
    const bedarf = Math.max(leinwand.width, leinwand.height * 1.6);
    const handy = G.fenster.breite < 700;
    const sparen = navigator.connection && navigator.connection.saveData;
    const klein = handy || sparen || bedarf <= 1500;
    bildlauf = new G.Bildlauf(leinwand, {
      ordner: film.dataset.bilder + (klein ? 'klein/' : 'gross/'),
      wege: film.dataset.bilder + 'wege/',
      skala: G.filmWege,
      anzahl: LETZTES + 1,
      fenster: handy ? 5 : 8,
      raster: 9,
    });
  }

  function texteZeigen(lauf) {
    const aktiv = ABSCHNITTE.findIndex((a) => lauf >= a.von && lauf < a.bis);
    if (aktiv !== abschnitt) {
      abschnitt = aktiv;
      texte.forEach((text, i) => {
        text.classList.toggle('an', i === aktiv);
        text.classList.toggle('weg', aktiv >= 0 ? i < aktiv : lauf >= ABSCHNITTE[i].bis);
      });
    }
    schritte.forEach((knopf, i) => {
      const beginn = ABSCHNITTE[i + 1].balken;
      const ende = i + 2 < ABSCHNITTE.length ? ABSCHNITTE[i + 2].balken : 1;
      knopf.style.setProperty('--fortschritt', G.anteil(beginn, ende, lauf).toFixed(3));
      if (i + 1 === aktiv) knopf.setAttribute('aria-current', 'step');
      else knopf.removeAttribute('aria-current');
    });
  }

  G.imTakt(function (dt) {
    const lage = film.getBoundingClientRect();
    if (lage.top > G.fenster.hoehe * 2.2 || lage.bottom < -G.fenster.hoehe) return false;
    if (!bildlauf) laden();

    const lauf = G.begrenze(-lage.top / Math.max(1, lage.height - buehne.offsetHeight));
    const ziel = fahrt(lauf);
    if (!G.sichtbar(lage)) {
      stelle = ziel;
      bildlauf.vorbereiten(stelle);
      return false;
    }

    // Steht der Bildlauf, gleitet die Kamera auf das nächste ganze Bild: dort ist es am schärfsten.
    if (scrollY !== letzterScroll) {
      letzterScroll = scrollY;
      ruhig = 0;
    } else {
      ruhig += dt;
    }
    const steht = G.wenigBewegung || ruhig > 0.16;
    const hin = steht ? Math.round(ziel) : ziel;
    const weg = hin - stelle;
    if (G.wenigBewegung || Math.abs(weg) < 0.002) stelle = hin;
    else stelle += weg * G.naehern(dt, steht ? 0.2 : 0.11);
    if (Math.abs(weg) > 0.01) bildlauf.bilder.richtung = Math.sign(weg);

    groesse();
    bildlauf.vorbereiten(stelle);
    const schmal = leinwand.width / leinwand.height < 1.4;
    bildlauf.zeichne(stelle, schmal ? mitteSchmal(stelle) : 0.5);
    texteZeigen(lauf);
    return stelle !== hin || !steht;
  });

  schritte.forEach((knopf, i) => {
    knopf.addEventListener('click', () => {
      const oben = film.getBoundingClientRect().top + scrollY;
      const strecke = film.offsetHeight - buehne.offsetHeight;
      scrollTo({
        top: oben + ABSCHNITTE[i + 1].halt * strecke,
        behavior: G.wenigBewegung ? 'auto' : 'smooth',
      });
    });
  });
})(window.Ganswindt);
