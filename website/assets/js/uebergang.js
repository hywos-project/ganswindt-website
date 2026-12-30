/**
 * Seitenwechsel mit Übergang.
 *
 * Maschinen, die auf der alten und auf der neuen Seite zu sehen sind, gleiten an ihren neuen Platz.
 * Das Skript steht im <head>, damit es vor dem ersten Bild bereit ist. Browser, die diese Technik
 * nicht kennen, wechseln die Seite ganz normal.
 *
 * Im HTML genügt data-uebergang="name" an beiden Bildern.
 */
(function () {
  'use strict';

  // Das Stylesheet zeigt ohne diese Klasse eine ruhige Fassung für Browser ohne JavaScript.
  document.documentElement.classList.add('js');

  const kandidaten = () => document.querySelectorAll('[data-uebergang]');

  function imBild(element) {
    const lage = element.getBoundingClientRect();
    return lage.width > 0 && lage.bottom > 40 && lage.top < innerHeight - 40;
  }

  function loesen() {
    for (const element of kandidaten()) element.style.viewTransitionName = '';
  }

  /** Jeder Name darf je Seite nur einmal vorkommen, deshalb zählt das erste sichtbare Bild. */
  function benennen() {
    const vergeben = new Set();
    loesen();
    for (const element of kandidaten()) {
      const name = element.dataset.uebergang;
      if (vergeben.has(name) || !imBild(element)) continue;
      element.style.viewTransitionName = name;
      vergeben.add(name);
    }
  }

  addEventListener('pageswap', (ereignis) => {
    if (ereignis.viewTransition) benennen();
  });

  addEventListener('pagereveal', (ereignis) => {
    if (!ereignis.viewTransition) {
      loesen();
      return;
    }
    benennen();
    ereignis.viewTransition.finished.finally(loesen);
  });
})();
