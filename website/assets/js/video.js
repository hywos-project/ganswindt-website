/**
 * Video der Flaschenanlage: startet, sobald es im Bild ist. Die vier Schritte springen an ihre Stelle.
 */
(function (G) {
  'use strict';

  const video = document.getElementById('video');
  const knopf = document.getElementById('video-knopf');
  const schritte = [...document.querySelectorAll('#video-schritte button')];
  const beginn = schritte.map((schritt) => Number(schritt.dataset.sekunde));
  let gewollt = !G.wenigBewegung; // false, sobald der Besucher selbst angehalten hat

  const abspielen = () => video.play().catch(() => {});

  video.controls = false; // Die eingebauten Bedienelemente sind nur für Browser ohne JavaScript da.

  new IntersectionObserver(
    ([eintrag]) => {
      if (eintrag.isIntersecting && gewollt) abspielen();
      else video.pause();
    },
    { threshold: 0.25 }
  ).observe(video);

  function beschriften() {
    knopf.textContent = video.paused ? 'Abspielen' : 'Pause';
  }
  video.addEventListener('play', beschriften);
  video.addEventListener('pause', beschriften);
  knopf.addEventListener('click', () => {
    gewollt = video.paused;
    if (gewollt) abspielen();
    else video.pause();
  });

  function fortschritt() {
    const zeit = video.currentTime;
    schritte.forEach((schritt, i) => {
      const ende = i + 1 < beginn.length ? beginn[i + 1] : video.duration || Infinity;
      schritt.style.setProperty('--fortschritt', G.anteil(beginn[i], ende, zeit).toFixed(3));
      if (zeit >= beginn[i] && zeit < ende) schritt.setAttribute('aria-current', 'true');
      else schritt.removeAttribute('aria-current');
    });
  }
  G.imTakt(function () {
    if (video.paused) return false;
    fortschritt();
    return true;
  });
  video.addEventListener('playing', G.neuZeichnen);

  schritte.forEach((schritt, i) => {
    schritt.addEventListener('click', () => {
      const springen = () => {
        video.currentTime = beginn[i] + 0.02;
        gewollt = true;
        abspielen();
        fortschritt();
      };
      if (video.readyState >= 1) {
        springen();
      } else {
        video.addEventListener('loadedmetadata', springen, { once: true });
        video.preload = 'auto';
        video.load();
      }
    });
  });
})(window.Ganswindt);
