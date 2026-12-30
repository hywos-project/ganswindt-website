<img src=".github/bilder/startseite.webp" width="100%" alt="Startseite: „Ihr Spezialist für Etikettiersysteme und Sondermaschinenbau.“, darunter ein roter Roboter neben einem Etikettenspender">

# Die neue Website von Ganswindt Etikettiersysteme

Echte Fotos, ein 3D-Film zum Durchscrollen und ein Produktbereich mit 16 Geräten und Zubehörteilen. Alles, was auf den Server gehört, liegt im Ordner [`website`](website). Sie müssen nichts installieren und nichts umwandeln.

Online ist sie unter **[www.ganswindt-etikettiersysteme.de](https://www.ganswindt-etikettiersysteme.de)**.

Gestaltet und gebaut von **Abbas Mohammadi, [HYWOS](https://www.hywos.com)**, für die Ganswindt Etikettiersysteme GmbH in Hadenfeld.

<img src=".github/bilder/film.webp" width="100%" alt="Kamerafahrt durch die Etikettierstation: Abwickeln, Zuführen, Aufbringen, Weiterlaufen">

## So kommt die Website auf die Domain

Der Film auf der Startseite zeigt in vier Schritten, wie das Etikett auf das Produkt kommt. Beim Veröffentlichen sind es dieselben vier.

<table>
  <tr>
    <td width="25%"><img src=".github/bilder/schritt-1-abwickeln.webp" alt="Vorratsrolle mit Etiketten"></td>
    <td width="25%"><img src=".github/bilder/schritt-2-zufuehren.webp" alt="Trägerband auf der Spendeplatte"></td>
    <td width="25%"><img src=".github/bilder/schritt-3-aufbringen.webp" alt="Rolle drückt ein Etikett auf einen Karton"></td>
    <td width="25%"><img src=".github/bilder/schritt-4-weiterlaufen.webp" alt="Fertig etikettierter Karton auf dem Förderband"></td>
  </tr>
  <tr>
    <td valign="top"><b>1. Abwickeln</b><br>Dateien herunterladen</td>
    <td valign="top"><b>2. Zuführen</b><br>Auf den Webspace laden</td>
    <td valign="top"><b>3. Aufbringen</b><br>Domain verbinden</td>
    <td valign="top"><b>4. Weiterlaufen</b><br>Prüfen und online lassen</td>
  </tr>
</table>

### 1. Abwickeln: Dateien herunterladen

Laden Sie das Repository [als ZIP-Datei](https://github.com/hywos-project/ganswindt-website/archive/refs/heads/main.zip) herunter und entpacken Sie es. Sie brauchen daraus nur den Ordner `website`.

Ein Doppelklick auf `index.html` zeigt die Website schon auf Ihrem Rechner. Der 3D-Film läuft dort etwas gröber und die Fotos haben keine Tiefe, weil Browser das nur auf einem Server erlauben.

### 2. Zuführen: auf den Webspace laden

Die bisherige Website liegt bei IONOS und kann dort bleiben. Legen Sie auf dem Webspace einen neuen Ordner an, zum Beispiel `website-neu`, und laden Sie den **Inhalt** von `website` hinein. Danach liegt `index.html` direkt in `website-neu`. So geht es mit dem kostenlosen Programm FileZilla: [Anleitung von IONOS](https://www.ionos.de/hilfe/hosting/ftp-zugaenge-einrichten-und-verwalten/dateien-per-sftp-mit-filezilla-uebertragen/).

Achten Sie auf die Datei `.htaccess`. Sie beginnt mit einem Punkt und wird deshalb oft ausgeblendet. Durch sie funktionieren die alten Adressen weiter, und die Seiten laden schneller.

### 3. Aufbringen: Domain verbinden

Verbinden Sie im IONOS-Konto die Domain `ganswindt-etikettiersysteme.de` mit dem neuen Ordner: [Anleitung von IONOS](https://www.ionos.de/hilfe/domains/mit-webspace-verbinden/domain-mit-einem-webspace-verzeichnis-verbinden/). Sie ändern nur das Ziel der Website. Die Einstellungen für E-Mail bleiben, wie sie sind.

Hängt die Domain noch an einer Anwendung, die IONOS verwaltet, muss diese Verbindung vorher getrennt werden. Löschen Sie die alte Website erst, wenn die neue einige Wochen läuft. So können Sie die Domain jederzeit wieder mit der alten verbinden.

### 4. Weiterlaufen: prüfen und online lassen

- [ ] Jede Seite einmal öffnen, am Rechner und am Handy.
- [ ] Unter „Kontakt“ eine Anfrage ausfüllen. Das E-Mail-Programm muss sich mit der fertigen Nachricht öffnen.
- [ ] Die alte Adresse `/etikettenspender-124-l-vertikal-horizontal/` aufrufen. Sie muss zum „Etikettenspender 124 L“ führen, `/produkte-auf-lager/` zu „Produkte“.
- [ ] `http://ganswindt-etikettiersysteme.de` aufrufen. Die Adresse muss auf `https://www.ganswindt-etikettiersysteme.de` umspringen. Dafür sorgt `.htaccess`.
- [ ] `sitemap.xml` in der Google Search Console eintragen, damit Google die neuen Seiten schnell findet.

<details>
<summary><b>Die Website soll zu einem anderen Anbieter</b></summary>
<br>

Bei Anbietern mit Apache-Server, zum Beispiel Strato oder ALL-INKL, sind die Schritte dieselben.

Bei Netlify, Cloudflare Pages oder Vercel verbinden Sie dieses Repository, geben als Ausgabeordner `website` an und lassen den Build-Befehl leer. Die Weiterleitungen der alten Adressen stehen in `.htaccess` und müssen dort beim Anbieter eingetragen werden.

In der Datenschutzerklärung steht IONOS als Anbieter. Bei einem Wechsel muss der Abschnitt „Hosting“ angepasst werden.

</details>

## Vor dem Start klären

Diese Punkte kann nur die Firma selbst freigeben.

| Thema | Stand |
|---|---|
| **Adresse** | Überall steht Schulweg 8, 25560 Hadenfeld, so wie bisher unter „Kontakt“ und im Impressum. Auf der alten Seite „Produkte auf Lager“ stand noch Holstenstr. 36, Schenefeld. Auch die AGB nennen Schenefeld. |
| **Impressum** | Drei Stellen sind aktualisiert: § 5 DDG statt § 5 TMG, Postleitzahl des Versicherers 25560 statt 25660, und der Hinweis auf die EU-Streitschlichtung entfällt, weil es die Plattform nicht mehr gibt. |
| **Datenschutz** | Der Text ist an die neue Website angepasst: keine Statistik, keine Google-Schriften, kein reCAPTCHA, keine eingebettete Karte. |
| **AGB** | Unverändert übernommen, Stand 17.02.2021. |
| **Kurze Texte** | Die Texte im 3D-Film und im Rundgang sowie die Bildunterschriften sind neu geschrieben. Bitte fachlich prüfen. |
| **3D-Modell** | Es ist vereinfacht und nach Fotos gezeichnet, nicht nach Konstruktionsdaten. Auf der Website steht das dabei. |
| **Produktbilder** | Eigene, vereinfachte 3D-Darstellungen, keine Fotos der Hersteller. Wer Herstellerfotos einsetzen möchte, braucht deren Erlaubnis. |
| **Produktdaten** | Aus den Unterlagen der Hersteller, Stand 30.12.2026. Preise stehen bewusst nicht auf der Website. |

Impressum, Datenschutz und AGB bitte vor dem Start rechtlich prüfen lassen.

## Die Seiten

<img src=".github/bilder/seiten.webp" width="100%" alt="Etikettiersysteme, Sondermaschinenbau, Produkte und drei Ansichten auf dem Handy">

| Seite | Was dort zu sehen ist |
|---|---|
| **Start** | Das Titelfoto hat Tiefe und folgt der Maus. Beim Scrollen fährt die Kamera durch eine Etikettierstation. |
| **Etikettiersysteme** | Ein seitlicher Rundgang vom Handetikettierer bis zur kompletten Anlage, dazu das Video der Flaschenanlage in vier Abschnitten. |
| **Sondermaschinenbau** | Eine Maschine als Zeichnung, CAD-Modell und fertiges Gerät in einem Bild. Die Grenzen folgen dem Scrollen und der Maus. |
| **Produkte** | Alle Geräte auf einem Gruppenbild zum Anklicken, darunter 16 Produkte in vier Gruppen. Bei jedem steht „Preis auf Anfrage“ mit der Telefonnummer. |
| **16 Produktseiten** | Bilder, Beschreibung, technische Daten und passende Produkte. „Preis anfragen“ öffnet das Formular mit fertiger Nachricht. Der Etikettenspender 124 L lässt sich drehen und zeigt auf Wunsch seine Maße. |
| **Über uns, Kontakt** | Ansprechpartner, Anfrage per E-Mail, Kontaktdaten als QR-Code und als Datei fürs Handy. |
| **Impressum, Datenschutz, AGB** | Die AGB gibt es auch als PDF. |

## Etwas ändern

Jede Seite ist eine lesbare HTML-Datei. Ein Texteditor genügt, zum Beispiel Visual Studio Code.

| Ich möchte … | Hier ist es |
|---|---|
| einen Text ändern | `index.html` im Ordner der Seite, zum Beispiel `website/ueber-uns/index.html` |
| Telefon, E-Mail oder Adresse ändern | Kopf- und Fußzeile stehen in jeder Seite. Am besten „Suchen und Ersetzen“ im ganzen Ordner `website`. Dazu gehören auch `assets/js/kontakt.js` (Empfänger der Anfragen), `assets/dokumente/Ganswindt-Kontakt.vcf` und der QR-Code `assets/bilder/kontakt-qr.svg`. |
| ein Foto austauschen | `website/assets/bilder/`. Große Fotos gibt es zweimal, zum Beispiel `fertigungshalle.webp` und `fertigungshalle-1000.webp` fürs Handy. Bei Fotos mit Tiefe im HTML auch `data-tiefe="…"` löschen, dann steht das neue Foto still. |
| ein Produkt ändern | `website/produkte/<name>/index.html`. Name und kurzer Text stehen auch in `website/produkte/index.html` und auf den Produktseiten unter „Passt dazu“. |
| ein Produkt ergänzen | Einen Ordner in `website/produkte/` kopieren und umbenennen, Texte und Bilder tauschen. Dann das Produkt in `website/produkte/index.html`, in `sitemap.xml` und mit seinem Namen in `assets/js/kontakt.js` eintragen. Die Anzahl der Produkte steht auf der Startseite und auf der Produktseite. |
| Farben oder Abstände ändern | ganz oben in `website/assets/css/stil.css`. Danach in allen Seiten die Zahl in `stil.css?v=2` um eins erhöhen, damit Besucher die Änderung sofort sehen. |
| neue AGB einsetzen | Text in `website/agb/index.html`, PDF in `website/assets/dokumente/` |
| eine andere Domain verwenden | `https://www.ganswindt-etikettiersysteme.de/` in allen HTML-Dateien, in `sitemap.xml`, `robots.txt` und `.htaccess` ersetzen |

## Wie die 3D-Bilder funktionieren

**Film und Drehansicht.** Die Etikettierstation ist ein 3D-Modell, aus dem 54 Bilder für die Kamerafahrt und 23 Bilder für die Drehansicht entstanden sind. Für jede Stelle dazwischen berechnet der Browser ein eigenes Bild. Er nutzt dafür die Bewegungsdaten aus dem 3D-Programm. So läuft die Kamera weich, obwohl nur wenige Bilder geladen werden.

**Produktbilder.** Alle Geräte sind im 3D-Programm gebaut, in einheitlichem Licht aufgenommen und stehen auf der Produktseite auf einem gemeinsamen Boden. Auch das Gruppenbild ist so entstanden, mit den Geräten im richtigen Größenverhältnis.

**Fotos mit Tiefe.** Zu sieben Fotos gehört ein zweites Bild, das nur zeigt, was nah und was fern ist. Damit verschiebt der Browser den Vordergrund stärker als den Hintergrund.

**Ältere Geräte.** Ohne WebGL, ohne JavaScript oder mit der Einstellung „Bewegung reduzieren“ zeigt die Website ruhige Bilder. Alle Texte und Links bleiben erreichbar.

## Technik auf einen Blick

- Reines HTML, CSS und JavaScript, ohne Baukasten, Datenbank und fremde Bibliotheken.
- Keine Cookies, keine Statistik, keine Verbindung zu anderen Servern. Google Maps öffnet sich erst, wenn jemand auf „Route planen“ klickt.
- Die Startseite lädt beim Öffnen rund 0,4 bis 0,6 MB. Der Film kommt erst beim Scrollen dazu: gut 2 MB auf dem Handy, gut 3 MB auf großen Bildschirmen.
- Geprüft in Chrome 159, Firefox 162 und WebKit 2.52, der Technik hinter Safari, in 20 Fenstergrößen von 320 bis 3440 Pixel Breite. Auf einem echten iPhone ist sie noch nicht getestet.

```text
website/
├── index.html               Startseite
├── etikettiersysteme/       je Seite ein Ordner mit index.html
├── sondermaschinenbau/
├── produkte/                Übersicht, je Produkt ein Ordner
├── produkte-auf-lager/      nur noch Weiterleitung zu produkte/
├── ueber-uns/
├── kontakt/
├── impressum/  datenschutz/  agb/
├── assets/
│   ├── css/stil.css         Gestaltung
│   ├── js/                  Funktionen, je Aufgabe eine Datei
│   ├── bilder/              Fotos, Tiefenbilder in tiefe/, Produktbilder in produkte/
│   ├── film/                54 Bilder der Kamerafahrt in zwei Größen
│   ├── drehansicht/         23 Ansichten des Etikettenspenders
│   ├── video/               Flaschenanlage
│   ├── dokumente/           AGB als PDF, Kontaktdatei
│   └── schrift/             Archivo
├── 404.html                 Seite für falsche Adressen
├── .htaccess                Weiterleitungen und Einstellungen für den Server
└── robots.txt, sitemap.xml  für Suchmaschinen
```

## Erstellt von HYWOS

HYWOS entwickelt Automatisierung und Software für Industrieanlagen: [SPS-Programmierung](https://www.hywos.com/sps.html), [HMI und WinCC](https://www.hywos.com/hmi.html), [Leitsysteme](https://www.hywos.com/leitsysteme.html) und [Software](https://www.hywos.com/software.html), von der Datenbank bis zur Webanwendung. Standorte sind Schwerin und München.

**Abbas Mohammadi**, Inhaber<br>
Telefon: +49 1578 3462052<br>
E-Mail: [abbas.mohammadi@hywos.com](mailto:abbas.mohammadi@hywos.com)<br>
Web: [www.hywos.com](https://www.hywos.com)<br>
Von-Stauffenberg-Straße 66, 19061 Schwerin, Deutschland

Fragen zur Website oder zum Veröffentlichen? Rufen Sie an oder schreiben Sie eine E-Mail.

## Rechte

Das Repository ist öffentlich, die Inhalte sind aber nicht frei verwendbar. Logo, Fotos, Video und Firmentexte gehören der Ganswindt Etikettiersysteme GmbH, Gestaltung, Programmcode und 3D-Bilder stammen von HYWOS. Ganswindt darf die Website veröffentlichen und ändern. Einzelheiten stehen in [LICENSE.md](LICENSE.md).
