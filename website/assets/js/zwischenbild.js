/**
 * Weiche Zwischenbilder (WebGL2).
 *
 * Eine Bildfolge hat nur einige Dutzend Bilder. Damit die Kamera trotzdem fließend fährt, wird jede
 * Stelle zwischen zwei Bildern berechnet: Beide Nachbarbilder werden entlang ihrer echten Bewegung
 * ineinander verschoben. Die Bewegung stammt aus dem 3D-Programm und liegt je Bildpaar in einer
 * kleinen Datei im Ordner "wege" mit drei Ebenen übereinander:
 *   oben   Weg nach rechts
 *   Mitte  Weg nach unten
 *   unten  in welchem der beiden Bilder die Stelle zu sehen ist (schwarz = erstes, weiß = zweites)
 */
(function (G) {
  'use strict';

  const ECKEN = `#version 300 es
    in vec2 ecke;
    out vec2 lage;
    void main() {
      lage = ecke * 0.5 + 0.5;
      gl_Position = vec4(ecke, 0.0, 1.0);
    }`;

  const BILDPUNKTE = `#version 300 es
    precision highp float;
    in vec2 lage;
    out vec4 farbe;
    uniform sampler2D erstes;
    uniform sampler2D zweites;
    uniform sampler2D wege;
    uniform vec4 ausschnitt;   // links, oben, Breite, Höhe
    uniform vec4 skala;        // kleinster Weg x, y und Spanne x, y
    uniform float anteil;      // 0 = erstes Bild, 1 = zweites Bild
    uniform float rand;        // halber Bildpunkt einer Ebene

    vec3 bewegung(vec2 ort) {
      ort = clamp(ort, vec2(0.002, rand), vec2(0.998, 1.0 - rand));
      float y = ort.y / 3.0;
      vec2 weg = vec2(texture(wege, vec2(ort.x, y)).r, texture(wege, vec2(ort.x, y + 1.0 / 3.0)).r);
      return vec3(skala.xy + skala.zw * weg, texture(wege, vec2(ort.x, y + 2.0 / 3.0)).r);
    }

    float drin(vec2 ort) {
      vec2 r = smoothstep(vec2(0.0), vec2(0.002), ort) * smoothstep(vec2(0.0), vec2(0.002), 1.0 - ort);
      return r.x * r.y;
    }

    void main() {
      vec2 ort = ausschnitt.xy + vec2(lage.x, 1.0 - lage.y) * ausschnitt.zw;
      if (anteil <= 0.0) {
        farbe = vec4(texture(erstes, ort).rgb, 1.0);
        return;
      }
      vec3 b = bewegung(ort);
      vec2 vorher = ort - anteil * b.xy;
      vec2 nachher = ort + (1.0 - anteil) * b.xy;

      // Überblenden. Verdeckte Stellen kommen nur aus dem Bild, in dem sie zu sehen sind.
      float mitte = 0.86 - 0.72 * b.z;
      float breite = 0.14 + 0.2 * (1.0 - abs(2.0 * b.z - 1.0));
      float t = smoothstep(mitte - breite, mitte + breite, anteil);
      float gewicht1 = (1.0 - t) * drin(vorher) + 1e-4;
      float gewicht2 = t * drin(nachher) + 1e-4;
      farbe = vec4(
        (texture(erstes, vorher).rgb * gewicht1 + texture(zweites, nachher).rgb * gewicht2) / (gewicht1 + gewicht2),
        1.0
      );
    }`;

  const TEXTUREN = 10; // so viele Bilder bleiben im Grafikspeicher

  class Zwischenbild {
    constructor(leinwand, beiNeustart) {
      const gl = leinwand.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        powerPreference: 'high-performance',
      });
      if (!gl) throw new Error('WebGL2 fehlt');
      this.leinwand = leinwand;
      this.gl = gl;
      this.verloren = false;
      this._einrichten();

      leinwand.addEventListener('webglcontextlost', (ereignis) => {
        ereignis.preventDefault();
        this.verloren = true;
      });
      leinwand.addEventListener('webglcontextrestored', () => {
        this._einrichten();
        this.verloren = false;
        beiNeustart();
      });
    }

    _einrichten() {
      const gl = this.gl;
      const programm = G.webglProgramm(gl, ECKEN, BILDPUNKTE);
      this.ort = {};
      for (const name of ['erstes', 'zweites', 'wege', 'ausschnitt', 'skala', 'anteil', 'rand']) {
        this.ort[name] = gl.getUniformLocation(programm, name);
      }
      gl.uniform1i(this.ort.erstes, 0);
      gl.uniform1i(this.ort.zweites, 1);
      gl.uniform1i(this.ort.wege, 2);
      this.texturen = new Map();
    }

    /** Bild auf einen Steckplatz legen. Die am längsten ungenutzte Textur macht Platz für neue. */
    _legen(platz, schluessel, bild) {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE0 + platz);
      let textur = this.texturen.get(schluessel);
      if (textur) {
        this.texturen.delete(schluessel);
        this.texturen.set(schluessel, textur);
        gl.bindTexture(gl.TEXTURE_2D, textur);
        return;
      }
      if (this.texturen.size >= TEXTUREN) {
        const [alt, alteTextur] = this.texturen.entries().next().value;
        gl.deleteTexture(alteTextur);
        this.texturen.delete(alt);
      }
      textur = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, textur);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.texturen.set(schluessel, textur);
    }

    /** paar = null zeigt nur das erste Bild. */
    zeichne(erstes, ausschnitt, paar) {
      if (this.verloren) return;
      const gl = this.gl;
      gl.viewport(0, 0, this.leinwand.width, this.leinwand.height);
      this._legen(0, erstes.schluessel, erstes.bild);
      if (paar) {
        this._legen(1, paar.zweites.schluessel, paar.zweites.bild);
        this._legen(2, paar.wege.schluessel, paar.wege.bild);
        gl.uniform4fv(this.ort.skala, paar.skala);
        gl.uniform1f(this.ort.rand, 1.5 / paar.wege.bild.height);
      }
      gl.uniform1f(this.ort.anteil, paar ? paar.anteil : 0);
      gl.uniform4fv(this.ort.ausschnitt, ausschnitt);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }

  /**
   * Bildfolge auf einer Leinwand, an jeder beliebigen Stelle abrufbar.
   * Ohne WebGL2 springt sie von Bild zu Bild.
   */
  class Bildlauf {
    constructor(leinwand, { ordner, wege, skala, anzahl, fenster, raster, breite }) {
      this.leinwand = leinwand;
      this.skala = skala;
      this.letztes = '';
      this.anzahl = anzahl;
      const beiBild = () => G.neuZeichnen();
      this.bilder = new G.Bildfolge(ordner, anzahl, { fenster, raster, breite, beiBild });
      this.wege = null;
      this.webgl = null;
      try {
        if (G.ohneServer) throw new Error('kein Zugriff auf Bilddaten');
        this.webgl = new Zwischenbild(leinwand, () => {
          this.letztes = '';
          G.neuZeichnen();
        });
        this.wege = new G.Bildfolge(wege, anzahl - 1, { fenster: anzahl, raster: 1, beiBild });
      } catch (fehler) {
        this.flach = leinwand.getContext('2d', { alpha: false });
      }
    }

    vorbereiten(stelle) {
      this.bilder.vorbereiten(stelle);
      if (this.wege) this.wege.vorbereiten(stelle);
    }

    /** Ausschnitt wie object-fit: cover. mitte = waagerechte Bildmitte von 0 bis 1. */
    _ausschnitt(bild, mitte) {
      const breite = bild.naturalWidth || bild.width;
      const hoehe = bild.naturalHeight || bild.height;
      const massstab = Math.max(this.leinwand.width / breite, this.leinwand.height / hoehe);
      const b = this.leinwand.width / massstab / breite;
      const h = this.leinwand.height / massstab / hoehe;
      return [G.begrenze(mitte - b / 2, 0, 1 - b), (1 - h) / 2, b, h];
    }

    /**
     * stelle   Bildnummer als Kommazahl
     * mitte    waagerechte Mitte des Ausschnitts
     * eigenes  besonders scharfes Bild, das genau an dieser Stelle gezeigt wird
     * Gibt false zurück, solange noch kein Bild geladen ist.
     */
    zeichne(stelle, mitte = 0.5, eigenes = null) {
      let nummer = Math.min(this.anzahl - 2, Math.max(0, Math.floor(stelle)));
      const anteil = stelle - nummer;
      let paar = null;

      if (!eigenes) {
        const wege = this.wege && this.wege.hole(nummer);
        if (anteil > 0.996 && this.bilder.hole(nummer + 1)) {
          nummer += 1;
        } else if (anteil < 0.004 && this.bilder.hole(nummer)) {
          /* genau auf einem Bild */
        } else if (wege && this.bilder.hole(nummer) && this.bilder.hole(nummer + 1)) {
          paar = {
            anteil,
            zweites: { schluessel: `bild-${nummer + 1}`, bild: this.bilder.hole(nummer + 1) },
            wege: { schluessel: `weg-${nummer}`, bild: wege },
            skala: this.skala[nummer],
          };
        } else {
          nummer = this.bilder.naechstes(Math.round(stelle));
          if (nummer < 0) return false;
        }
      }

      const { width, height } = this.leinwand;
      const kennung = [
        eigenes ? 'eigenes' : nummer,
        paar ? anteil.toFixed(3) : 0,
        width,
        height,
        mitte.toFixed(4),
      ].join();
      if (kennung === this.letztes) return true;

      const bild = eigenes || this.bilder.hole(nummer);
      const ausschnitt = this._ausschnitt(bild, mitte);
      if (this.webgl) {
        this.webgl.zeichne({ schluessel: eigenes ? 'eigenes' : `bild-${nummer}`, bild }, ausschnitt, paar);
      } else if (this.flach) {
        const breite = bild.naturalWidth || bild.width;
        const hoehe = bild.naturalHeight || bild.height;
        const [x, y, b, h] = ausschnitt;
        this.flach.imageSmoothingQuality = 'high';
        this.flach.drawImage(bild, x * breite, y * hoehe, b * breite, h * hoehe, 0, 0, width, height);
      }
      this.letztes = kennung;
      return true;
    }
  }

  G.Bildlauf = Bildlauf;
})(window.Ganswindt);
