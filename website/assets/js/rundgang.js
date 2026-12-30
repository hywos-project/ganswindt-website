/**
 * Rundgang auf der Seite Etikettiersysteme: Der Bildlauf nach unten führt seitlich an den Maschinen vorbei.
 */
(function (G) {
  'use strict';

  const TIEFE = 0.06; // Texte laufen etwas langsamer als die Maschinen

  const abschnitt = document.getElementById('rundgang');
  const band = abschnitt.querySelector('.rundgang-band');
  const stationen = [...band.children].map((station) => ({ station, text: station.firstElementChild, links: 0 }));
  let strecke = 0;
  let position = 0;

  function messen() {
    strecke = Math.max(0, band.scrollWidth - G.fenster.breite);
    abschnitt.style.height = `${Math.round(G.fenster.hoehe + strecke * 1.08)}px`;
    for (const s of stationen) s.links = s.station.offsetLeft;
  }

  G.beiGroessenwechsel(messen);
  for (const bild of band.querySelectorAll('img')) bild.addEventListener('load', messen);

  G.imTakt(function (dt) {
    const lage = abschnitt.getBoundingClientRect();
    if (!G.sichtbar(lage)) return false;

    const lauf = G.begrenze(-lage.top / Math.max(1, lage.height - G.fenster.hoehe));
    const ziel = lauf * strecke;
    position += (ziel - position) * (G.wenigBewegung ? 1 : G.naehern(dt, 0.1));
    if (Math.abs(ziel - position) < 0.2) position = ziel;

    band.style.transform = `translate3d(${(-position).toFixed(1)}px, 0, 0)`;
    if (!G.wenigBewegung) {
      for (const s of stationen) {
        s.text.style.setProperty('--versatz', `${((s.links - position) * TIEFE).toFixed(1)}px`);
      }
    }
    return position !== ziel;
  });
})(window.Ganswindt);
