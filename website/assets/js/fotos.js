/**
 * Fotos mit Tiefe: reagieren auf die Maus und auf den Bildlauf.
 *
 * Im HTML: <div class="tiefenfoto" data-tiefe="…/tiefe/foto.webp" data-mitte="0.5 0.36"><img …></div>
 * Ohne data-tiefe steht das Foto still. data-mitte legt den Bildausschnitt fest (waagerecht, senkrecht).
 */
(function (G) {
  'use strict';

  if (G.wenigBewegung) return;

  const fotos = [...document.querySelectorAll('.tiefenfoto[data-tiefe]')].map((kasten) => ({
    kasten,
    bild: null,
    geladen: false,
    maus: null,
  }));

  for (const foto of fotos) {
    foto.kasten.addEventListener('pointermove', (ereignis) => {
      if (ereignis.pointerType === 'touch') return;
      const lage = foto.kasten.getBoundingClientRect();
      foto.maus = {
        x: ((ereignis.clientX - lage.left) / lage.width) * 2 - 1,
        y: ((ereignis.clientY - lage.top) / lage.height) * 2 - 1,
      };
    });
    foto.kasten.addEventListener('pointerleave', () => {
      foto.maus = null;
      G.neuZeichnen();
    });
  }

  async function laden(foto) {
    foto.geladen = true;
    const zeichner = G.tiefenbilder();
    if (!zeichner) return;
    const original = foto.kasten.querySelector('img');
    original.loading = 'eager';
    try {
      await original.decode();
      const tiefenbild = await G.ladeBild(foto.kasten.dataset.tiefe);
      const leinwand = document.createElement('canvas');
      leinwand.setAttribute('aria-hidden', 'true');
      const mitte = (foto.kasten.dataset.mitte || '0.5 0.5').split(' ').map(Number);
      foto.bild = zeichner.anlegen(leinwand, original, tiefenbild, { mitte });
      foto.kasten.append(leinwand);
      G.neuZeichnen();
    } catch (fehler) {
      /* Das normale Foto bleibt stehen. */
    }
  }

  G.imTakt(function (dt, jetzt, neu) {
    const naeher = G.naehern(dt, 0.18);
    const pixel = Math.min(G.fenster.pixel, 1.6);
    let bewegt = false;

    for (const foto of fotos) {
      const lage = foto.kasten.getBoundingClientRect();
      if (lage.top > G.fenster.hoehe * 1.8 || lage.bottom < -G.fenster.hoehe) continue;
      if (!foto.geladen) laden(foto);
      if (!foto.bild || !G.sichtbar(lage)) continue;

      const lauf = G.begrenze(((lage.top + lage.height / 2) / G.fenster.hoehe - 0.5) * 1.6, -1, 1);
      const zielX = foto.maus ? -foto.maus.x : lauf * 0.55;
      const zielY = foto.maus ? -foto.maus.y * 0.7 : lauf * 0.8;
      const wegX = (zielX - foto.bild.x) * naeher;
      const wegY = (zielY - foto.bild.y) * naeher;
      foto.bild.x += wegX;
      foto.bild.y += wegY;

      const aendertSich = Math.abs(wegX) > 6e-4 || Math.abs(wegY) > 6e-4;
      if (aendertSich) bewegt = true;
      if (aendertSich || neu || foto.bild.neu) {
        G.tiefenbilder().zeichne(foto.bild, foto.kasten.clientWidth * pixel, foto.kasten.clientHeight * pixel);
      }
    }
    return bewegt;
  });
})(window.Ganswindt);
