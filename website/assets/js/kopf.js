/**
 * Kopfzeile und Menü auf kleinen Bildschirmen.
 */
(function (G) {
  'use strict';

  const kopf = document.getElementById('kopf');
  const menue = document.getElementById('menue');
  const knopf = document.getElementById('menue-knopf');

  const kompakt = () => kopf.classList.toggle('kompakt', scrollY > 40);
  addEventListener('scroll', kompakt, { passive: true });
  kompakt();

  function menueZeigen(offen) {
    menue.hidden = !offen;
    knopf.setAttribute('aria-expanded', String(offen));
    knopf.textContent = offen ? 'Schließen' : 'Menü';
    document.body.style.overflow = offen ? 'hidden' : '';
  }

  knopf.addEventListener('click', () => menueZeigen(menue.hidden));
  menue.addEventListener('click', (ereignis) => {
    if (ereignis.target.closest('a')) menueZeigen(false);
  });
  addEventListener('keydown', (ereignis) => {
    if (ereignis.key !== 'Escape' || menue.hidden) return;
    menueZeigen(false);
    knopf.focus();
  });
  // Wird das Fenster breit genug für die normale Navigation, schließt sich das Menü.
  matchMedia('(min-width: 1041px)').addEventListener('change', () => menueZeigen(false));

  // Vorschau per Doppelklick: Ordneradressen brauchen dort den Dateinamen.
  if (G.ohneServer) {
    for (const verweis of document.links) {
      if (verweis.protocol === 'file:' && verweis.pathname.endsWith('/')) verweis.pathname += 'index.html';
    }
  }
})(window.Ganswindt);
