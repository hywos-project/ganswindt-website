/**
 * Anfrage: prüft die Pflichtfelder und öffnet das E-Mail-Programm mit der fertigen Nachricht.
 *
 * Es werden keine Daten an einen Server geschickt. Verweise können das Anliegen vorgeben,
 * zum Beispiel /kontakt/?anliegen=etikettenspender
 */
(function () {
  'use strict';

  const EMPFAENGER = 's.radtke@ganswindt-maschinenbau.de';

  /** Nachrichten, die beim Aufruf mit ?anliegen=… schon im Textfeld stehen. */
  const VORLAGEN = {
    etikettenspender: 'Bitte senden Sie mir Infos und Preis zum Etikettenspender 124 L (vertikal/horizontal).',
  };

  const formular = document.getElementById('anfrage');
  const feld = formular.elements;
  const fehler = document.getElementById('fehler');

  const anliegen = new URLSearchParams(location.search).get('anliegen');
  if (anliegen) {
    for (const auswahl of formular.querySelectorAll('[data-anliegen]')) {
      if (auswahl.dataset.anliegen !== anliegen) continue;
      auswahl.checked = true;
      if (VORLAGEN[anliegen] && !feld.nachricht.value.trim()) feld.nachricht.value = VORLAGEN[anliegen];
    }
  }

  /** Erstes Feld, das noch nicht stimmt, mit der passenden Meldung. */
  function pruefen() {
    if (!feld.name.value.trim()) return [feld.name, 'Bitte tragen Sie Ihren Namen ein.'];
    if (!feld.email.value.trim() || !feld.email.checkValidity()) {
      return [feld.email, 'Bitte prüfen Sie Ihre E-Mail-Adresse.'];
    }
    if (!feld.nachricht.value.trim()) return [feld.nachricht, 'Bitte schreiben Sie kurz, worum es geht.'];
    return null;
  }

  formular.addEventListener('submit', (ereignis) => {
    ereignis.preventDefault();
    const offen = pruefen();
    fehler.textContent = offen ? offen[1] : '';
    if (offen) {
      offen[0].focus();
      return;
    }

    const absender = [feld.name, feld.firma, feld.email, feld.telefon].map((eingabe) => eingabe.value.trim());
    const zeilen = [...feld.nachricht.value.trim().split('\n'), '', ...absender.filter(Boolean)];
    const betreff = encodeURIComponent(`Anfrage: ${feld.anliegen.value}`);
    const text = encodeURIComponent(zeilen.join('\r\n'));
    location.href = `mailto:${EMPFAENGER}?subject=${betreff}&body=${text}`;
  });
})();
