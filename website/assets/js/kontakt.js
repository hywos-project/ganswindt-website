/**
 * Anfrage: prüft die Pflichtfelder und öffnet das E-Mail-Programm mit der fertigen Nachricht.
 *
 * Es werden keine Daten an einen Server geschickt. Verweise können das Anliegen oder ein Produkt
 * vorgeben, zum Beispiel /kontakt/?anliegen=service oder /kontakt/?produkt=cab-roxi-124
 */
(function () {
  'use strict';

  const EMPFAENGER = 's.radtke@ganswindt-maschinenbau.de';

  /** Ordnername der Produktseite → Name in der Anfrage. Neue Produkte hier ergänzen. */
  const PRODUKTE = {
    'towa-handetikettierer': 'Towa Handetikettierer',
    'cab-hs-120-vs-120': 'cab HS 120 und VS 120',
    'dtm-ap380e': 'DTM AP380e',
    'primera-ap550e': 'Primera AP550e',
    'etipack-starter': 'ETIPACK Starter',
    'etikettenspender-124-l': 'Etikettenspender 124 L',
    'cab-roxi-124': 'cab ROXI 124',
    'cab-ixor-2-plus': 'cab IXOR 2+',
    'etipack-strong': 'ETIPACK Strong',
    'cab-eos5': 'cab EOS5',
    'cab-squix-4-p': 'cab SQUIX 4 P',
    'novexx-xlp-514': 'Novexx XLP 514',
    'cab-hermes-q4': 'cab HERMES Q4',
    'cab-aufwickler-er4': 'cab Aufwickler ER4',
    'cab-stative': 'cab Stative',
    'cab-druckkopf-4-300': 'cab Druckkopf 4/300',
  };

  const formular = document.getElementById('anfrage');
  const feld = formular.elements;
  const fehler = document.getElementById('fehler');

  const vorgabe = new URLSearchParams(location.search);
  const produkt = PRODUKTE[vorgabe.get('produkt')] || '';
  const anliegen = produkt ? 'produkt' : vorgabe.get('anliegen');

  for (const auswahl of formular.querySelectorAll('[data-anliegen]')) {
    if (auswahl.dataset.anliegen === anliegen) auswahl.checked = true;
  }
  if (produkt && !feld.nachricht.value.trim()) {
    feld.nachricht.value = `Bitte senden Sie mir Infos und Preis zum Produkt „${produkt}“.`;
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
    const thema = feld.anliegen.value === 'Produkt' && produkt ? produkt : feld.anliegen.value;
    const betreff = encodeURIComponent(`Anfrage: ${thema}`);
    const text = encodeURIComponent(zeilen.join('\r\n'));
    location.href = `mailto:${EMPFAENGER}?subject=${betreff}&body=${text}`;
  });
})();
