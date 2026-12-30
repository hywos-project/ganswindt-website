/**
 * Etikettenspender zum Drehen, mit Ziehen, Schwung und Pfeiltasten. Auf Wunsch mit Maßlinien.
 */
(function (G) {
  'use strict';

  const ANZAHL = 23; // Ansichten
  const MITTE = 11; // zeigt dasselbe wie das Standbild im HTML

  const kasten = document.getElementById('drehansicht');
  const standbild = kasten.querySelector('img');
  const leinwand = kasten.querySelector('canvas');
  const leiste = document.getElementById('drehansicht-leiste');
  const hinweis = document.getElementById('drehansicht-hinweis');

  let bildlauf = null;
  let stelle = G.wenigBewegung ? MITTE : 0.5; // gezeigte Ansicht, beim Öffnen dreht sich das Gerät ein
  let ziel = MITTE;
  let schwung = 0; // Ansichten je Sekunde nach dem Loslassen
  let griff = null; // Daten des laufenden Ziehens
  let begonnen = 0; // Zeitpunkt des ersten gezeichneten Bilds

  /* ---------- Maßlinien ---------- */

  // Dieselbe Kamera wie im 3D-Programm. Darum sitzen die Linien in jeder Ansicht richtig am Gerät.
  const KAMERA = { ort: [0, -30, 7.4], ziel: [0, 0, 0.9], brennweite: 110 / 36 };
  const WINKEL = { erste: -28, letzte: 84 }; // Grad
  const BILD = { breite: 1200, hoehe: 1040 };

  const skalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const normiert = (v) => v.map((wert) => wert / Math.hypot(...v));
  const kreuz = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const vorn = normiert(KAMERA.ziel.map((wert, i) => wert - KAMERA.ort[i]));
  const rechts = normiert([vorn[1], -vorn[0], 0]);
  const oben = kreuz(rechts, vorn);

  /** Punkt am Gerät in Millimetern → Punkt im Bild, bei gegebenem Drehwinkel. */
  function imBild([x, y, z], winkel) {
    const breit = x * 0.01 + 0.35;
    const tief = -z * 0.01 + 0.8;
    const c = Math.cos(winkel);
    const s = Math.sin(winkel);
    const punkt = [
      breit * c - tief * s - KAMERA.ort[0],
      breit * s + tief * c - KAMERA.ort[1],
      y * 0.01 - KAMERA.ort[2],
    ];
    const massstab = (BILD.breite * KAMERA.brennweite) / skalar(punkt, vorn);
    return [BILD.breite / 2 + skalar(punkt, rechts) * massstab, BILD.hoehe / 2 - skalar(punkt, oben) * massstab];
  }

  function kreis(x, y, z, radius) {
    return Array.from({ length: 73 }, (_, i) => {
      const w = (i * Math.PI) / 36;
      return [x + radius * Math.cos(w), y + radius * Math.sin(w), z];
    });
  }

  /** Alle Punkte in Millimetern. abstand rückt die Beschriftung nach unten oder oben. */
  const MASSE = {
    rolle: {
      text: '310 mm',
      linien: [
        kreis(-45, 277, 143, 155),
        [[-200, 277, 143], [110, 277, 143]],
      ],
      beschriftung: [-45, 432, 143],
      abstand: -20,
    },
    kern: {
      text: '76 mm',
      linien: [
        kreis(-45, 277, 143, 38),
        [[-45, 239, 143], [-45, 199, 143]],
      ],
      beschriftung: [-45, 199, 143],
      abstand: 32,
    },
    etikett: {
      text: 'max. 120 mm',
      linien: [
        [[-215, -121, 20], [-215, -121, 140]],
        [[-206, -121, 20], [-224, -121, 20]],
        [[-206, -121, 140], [-224, -121, 140]],
        [[-215, -121, 140], [-215, -190, 178]],
      ],
      beschriftung: [-215, -190, 178],
      abstand: 32,
    },
    traegerband: {
      text: 'max. 124 mm',
      linien: [
        [[-330, -122, 18], [-330, -122, 142]],
        [[-321, -122, 18], [-339, -122, 18]],
        [[-321, -122, 142], [-339, -122, 142]],
        [[-330, -122, 18], [-330, -60, -10]],
      ],
      beschriftung: [-330, -60, -10],
      abstand: -14,
    },
  };

  const zeichnung = document.getElementById('masse');
  const masse = Object.entries(MASSE).map(([name, mass]) => {
    const neu = (element) => document.createElementNS('http://www.w3.org/2000/svg', element);
    const gruppe = neu('g');
    const linie = neu('path');
    const text = neu('text');
    text.textContent = mass.text;
    gruppe.append(linie, text);
    zeichnung.append(gruppe);
    return { ...mass, name, gruppe, linie, schrift: text, stand: null };
  });
  let alleMasse = false;
  let einMass = null;

  function masseZeigen() {
    const grad = G.mische(WINKEL.erste, WINKEL.letzte, stelle / (ANZAHL - 1));
    const winkel = (grad * Math.PI) / 180;
    for (const mass of masse) {
      mass.gruppe.classList.toggle('an', alleMasse || einMass === mass.name);
      if (mass.stand === stelle) continue;
      mass.stand = stelle;
      const punkt = (p) => imBild(p, winkel).map((wert) => wert.toFixed(1)).join(' ');
      mass.linie.setAttribute('d', mass.linien.map((linie) => `M${linie.map(punkt).join('L')}`).join(''));
      const [x, y] = imBild(mass.beschriftung, winkel);
      mass.schrift.setAttribute('x', x.toFixed(1));
      mass.schrift.setAttribute('y', (y + mass.abstand).toFixed(1));
    }
  }

  document.getElementById('masse-knopf').addEventListener('click', (ereignis) => {
    alleMasse = !alleMasse;
    ereignis.currentTarget.setAttribute('aria-pressed', String(alleMasse));
    ereignis.currentTarget.textContent = alleMasse ? 'Maße ausblenden' : 'Maße anzeigen';
    G.neuZeichnen();
  });
  // Zeigt die Maus auf eine Zeile der Tabelle, erscheint das passende Maß am Gerät.
  for (const zeile of document.querySelectorAll('[data-mass]')) {
    zeile.addEventListener('pointerenter', () => {
      einMass = zeile.dataset.mass;
      G.neuZeichnen();
    });
    zeile.addEventListener('pointerleave', () => {
      einMass = null;
      G.neuZeichnen();
    });
  }

  /* ---------- Drehen ---------- */

  function drehenAuf(wert) {
    ziel = G.begrenze(wert, 0, ANZAHL - 1);
    kasten.setAttribute('aria-valuenow', Math.round(ziel) + 1);
    G.neuZeichnen();
  }

  kasten.addEventListener('pointerdown', (ereignis) => {
    if (!bildlauf) return;
    griff = { start: ereignis.clientX, ziel, x: ereignis.clientX, zeit: ereignis.timeStamp };
    schwung = 0;
    kasten.setPointerCapture(ereignis.pointerId);
    hinweis.hidden = true;
  });
  kasten.addEventListener('pointermove', (ereignis) => {
    if (!griff) return;
    const jePixel = (ANZAHL * 1.15) / kasten.clientWidth;
    const dauer = Math.max(1, ereignis.timeStamp - griff.zeit);
    schwung = G.mische(schwung, ((ereignis.clientX - griff.x) * jePixel * 1000) / dauer, 0.4);
    griff.x = ereignis.clientX;
    griff.zeit = ereignis.timeStamp;
    drehenAuf(griff.ziel + (ereignis.clientX - griff.start) * jePixel);
  });
  function loslassen(ereignis) {
    if (!griff) return;
    const ruhte = ereignis.timeStamp - griff.zeit > 90;
    schwung = G.wenigBewegung || ruhte ? 0 : G.begrenze(schwung, -60, 60);
    griff = null;
    G.neuZeichnen();
  }
  kasten.addEventListener('pointerup', loslassen);
  kasten.addEventListener('pointercancel', loslassen);
  kasten.addEventListener('keydown', (ereignis) => {
    const schritt = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ereignis.key];
    if (!schritt) return;
    ereignis.preventDefault();
    schwung = 0;
    drehenAuf(ziel + schritt);
  });

  kasten.tabIndex = 0;
  kasten.setAttribute('role', 'slider');
  kasten.setAttribute('aria-label', 'Etikettenspender drehen');
  kasten.setAttribute('aria-valuemin', 1);
  kasten.setAttribute('aria-valuemax', ANZAHL);
  drehenAuf(MITTE);

  /* ---------- Bild für Bild ---------- */

  function laden(breite) {
    bildlauf = new G.Bildlauf(leinwand, {
      ordner: kasten.dataset.bilder,
      wege: kasten.dataset.bilder + 'wege/',
      skala: G.drehansichtWege,
      anzahl: ANZAHL,
      fenster: ANZAHL,
      raster: 1,
      breite: breite < 1150 ? Math.max(500, breite) : 0,
    });
  }

  G.imTakt(function (dt, jetzt) {
    const lage = kasten.getBoundingClientRect();
    if (!G.sichtbar(lage)) return false;
    const breite = Math.round(lage.width * G.fenster.pixel);
    if (!bildlauf) laden(breite);
    bildlauf.vorbereiten(stelle);

    if (!griff && Math.abs(schwung) > 0.01) {
      drehenAuf(ziel + schwung * dt);
      schwung *= Math.exp(-dt / 0.28);
    }
    const weg = ziel - stelle;
    const eindrehen = !griff && (!begonnen || jetzt - begonnen < 2600);
    if (G.wenigBewegung || Math.abs(weg) < 0.002) stelle = ziel;
    else stelle += weg * G.naehern(dt, eindrehen ? 0.5 : 0.07);

    G.groesse(leinwand, breite, lage.height * G.fenster.pixel);
    // In der Mitte ersetzt das größere Standbild die Ansicht aus der Bildfolge.
    const scharf = breite > 1250 && stelle === MITTE && standbild.complete && standbild.naturalWidth > 0;
    if (!bildlauf.zeichne(stelle, 0.5, scharf ? standbild : null)) return false;

    if (!begonnen) {
      begonnen = jetzt;
      standbild.style.visibility = 'hidden';
      leiste.classList.add('bereit');
    }
    masseZeigen();
    return stelle !== ziel || Math.abs(schwung) > 0.01;
  });
})(window.Ganswindt);
