/**
 * Bildfolgen laden: 00.webp, 01.webp, 02.webp, …
 *
 * Heruntergeladen wird zuerst, was gerade gebraucht wird, dann der Rest. Entpackt bleiben nur die
 * Bilder rund um die aktuelle Stelle und jedes n-te als Reserve. So bleibt der Speicherbedarf klein.
 */
(function (G) {
  'use strict';

  const DOWNLOADS = 6;
  const ENTPACKEN = 4;
  const VERSUCHE = 3;

  class Bildfolge {
    /**
     * ordner    Adresse des Ordners, endet mit /
     * anzahl    Zahl der Bilder
     * fenster   so viele Bilder vor und hinter der aktuellen Stelle bleiben entpackt
     * raster    jedes n-te Bild bleibt immer entpackt
     * breite    Bilder beim Entpacken auf diese Breite verkleinern, 0 = Originalgröße
     * beiBild   wird aufgerufen, sobald ein Bild bereit ist
     */
    constructor(ordner, anzahl, { fenster = 8, raster = 9, breite = 0, beiBild = () => {} } = {}) {
      Object.assign(this, { ordner, anzahl, fenster, raster, breite, beiBild });
      this.richtung = 1;
      this.stelle = 0;
      this.dateien = new Map();
      this.bilder = new Map();
      this.unterwegs = new Set();
      this.inArbeit = new Set();
      this.fehlversuche = new Map();
    }

    _adresse(nummer) {
      return `${this.ordner}${String(nummer).padStart(2, '0')}.webp`;
    }

    /** Reihenfolge: aktuelle Stelle, Nachbarn in Laufrichtung, Reservebilder. */
    _bedarf() {
      const mitte = Math.round(this.stelle);
      const plan = [mitte];
      for (let k = 1; k <= this.fenster; k++) {
        plan.push(mitte + this.richtung * k);
        if (k <= this.fenster / 2) plan.push(mitte - this.richtung * k);
      }
      for (let n = 0; n < this.anzahl; n += this.raster) plan.push(n);
      plan.push(this.anzahl - 1);
      return plan.filter((n) => n >= 0 && n < this.anzahl);
    }

    /** stelle: gewünschtes Bild als Kommazahl. Bei jedem gezeichneten Bild aufrufen. */
    vorbereiten(stelle) {
      this.stelle = stelle;
      const bedarf = this._bedarf();
      for (const nummer of bedarf) {
        if (this.inArbeit.size >= ENTPACKEN) break;
        this._entpacken(nummer);
      }
      if (!G.ohneServer) {
        for (const nummer of bedarf) this._herunterladen(nummer);
        for (let nummer = 0; nummer < this.anzahl; nummer++) this._herunterladen(nummer);
      }
      this._aufraeumen(Math.round(stelle));
    }

    _herunterladen(nummer) {
      if (this.unterwegs.size >= DOWNLOADS) return;
      if (this.dateien.has(nummer) || this.unterwegs.has(nummer)) return;
      if (this._aufgegeben(nummer)) return;

      this.unterwegs.add(nummer);
      fetch(this._adresse(nummer))
        .then((antwort) => {
          if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
          return antwort.blob();
        })
        .then((datei) => this.dateien.set(nummer, datei))
        .catch(() => this._fehlversuch(nummer))
        .finally(() => {
          this.unterwegs.delete(nummer);
          this.vorbereiten(this.stelle);
        });
    }

    _entpacken(nummer) {
      if (this.bilder.has(nummer) || this.inArbeit.has(nummer)) return;
      if (!G.ohneServer && !this.dateien.has(nummer)) return;
      if (this._aufgegeben(nummer)) return;

      this.inArbeit.add(nummer);
      this._bild(nummer)
        .then((bild) => {
          this.bilder.set(nummer, bild);
          this.beiBild(nummer);
        })
        .catch(() => {
          this.dateien.delete(nummer);
          this._fehlversuch(nummer);
        })
        .finally(() => {
          this.inArbeit.delete(nummer);
          this.vorbereiten(this.stelle);
        });
    }

    _fehlversuch(nummer) {
      this.fehlversuche.set(nummer, (this.fehlversuche.get(nummer) || 0) + 1);
    }

    _aufgegeben(nummer) {
      return (this.fehlversuche.get(nummer) || 0) >= VERSUCHE;
    }

    _bild(nummer) {
      if (G.ohneServer) return G.ladeBild(this._adresse(nummer));
      const datei = this.dateien.get(nummer);
      if (!this.breite) return createImageBitmap(datei);
      return createImageBitmap(datei, { resizeWidth: this.breite, resizeQuality: 'high' }).catch(() =>
        createImageBitmap(datei)
      );
    }

    _aufraeumen(mitte) {
      const erlaubt = this.fenster * 2 + 4 + this.anzahl / this.raster;
      if (this.bilder.size <= erlaubt) return;
      for (const [nummer, bild] of this.bilder) {
        const reserve = nummer % this.raster === 0 || nummer === this.anzahl - 1;
        if (reserve || Math.abs(nummer - mitte) <= this.fenster + 2) continue;
        if (bild.close) bild.close();
        this.bilder.delete(nummer);
      }
    }

    hole(nummer) {
      return this.bilder.get(nummer) || null;
    }

    /** Nummer des nächstgelegenen Bildes, das schon bereit ist, sonst −1. */
    naechstes(nummer) {
      for (let k = 0; k < this.anzahl; k++) {
        if (this.bilder.has(nummer - k)) return nummer - k;
        if (this.bilder.has(nummer + k)) return nummer + k;
      }
      return -1;
    }
  }

  G.Bildfolge = Bildfolge;
})(window.Ganswindt);
