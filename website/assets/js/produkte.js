/**
 * Übersicht der Produkte: Die Leiste unter der Kopfzeile zeigt, welche Produktgruppe gerade zu sehen ist.
 * In schmalen Fenstern lässt sich das Gruppenbild zur Seite schieben und beginnt nicht am linken Rand.
 */
(function () {
  'use strict';

  const gruppenbild = document.getElementById('gruppenbild');
  gruppenbild.scrollLeft = (gruppenbild.scrollWidth - gruppenbild.clientWidth) * 0.66;

  const verweise = [...document.querySelectorAll('#sorten a')];

  function markieren(gruppe) {
    for (const verweis of verweise) {
      if (verweis.hash === `#${gruppe.id}`) verweis.setAttribute('aria-current', 'true');
      else verweis.removeAttribute('aria-current');
    }
  }

  // Beobachtet wird nur ein schmaler Streifen im oberen Drittel des Fensters. Darin liegt immer nur eine Gruppe.
  const beobachter = new IntersectionObserver(
    (meldungen) => {
      for (const meldung of meldungen) if (meldung.isIntersecting) markieren(meldung.target);
    },
    { rootMargin: '-34% 0px -65% 0px' },
  );

  for (const verweis of verweise) beobachter.observe(document.querySelector(verweis.hash));
})();
