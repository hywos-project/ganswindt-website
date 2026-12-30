/**
 * Fotos mit räumlicher Tiefe (WebGL2).
 *
 * Zu jedem Foto gehört ein Tiefenbild: hell = nah, dunkel = fern. Bewegt sich der Blickpunkt,
 * sucht das Programm für jeden Bildpunkt den Schnitt des Sehstrahls mit diesem Tiefenbild.
 * Nahe Teile wandern dadurch stärker als ferne, das flache Foto wirkt räumlich.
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
    uniform sampler2D foto;
    uniform sampler2D tiefenbild;
    uniform vec2 blick;          // Verschiebung des Blickpunkts
    uniform vec4 ausschnitt;     // links, oben, Breite, Höhe
    uniform float fokus;         // Tiefe, die an ihrem Platz bleibt
    uniform bool freigestellt;   // Foto mit durchsichtigem Hintergrund

    const int SCHRITTE = 40;

    float tiefe(vec2 ort) {
      return texture(tiefenbild, clamp(ort, 0.002, 0.998)).r;
    }

    void main() {
      vec2 start = ausschnitt.xy + vec2(lage.x, 1.0 - lage.y) * ausschnitt.zw;
      float schritt = 1.0 / float(SCHRITTE);
      float ebene = 1.0;
      float vorher = 1.0;

      // Von vorn nach hinten, bis der Strahl auf die Oberfläche trifft
      for (int i = 0; i <= SCHRITTE; i++) {
        if (tiefe(start + blick * (ebene - fokus)) >= ebene - 0.002) break;
        vorher = ebene;
        ebene -= schritt;
      }
      // Treffer durch Halbieren verfeinern
      float unten = ebene;
      float oben = vorher;
      for (int i = 0; i < 6; i++) {
        float mitte = 0.5 * (unten + oben);
        if (tiefe(start + blick * (mitte - fokus)) >= mitte) unten = mitte;
        else oben = mitte;
      }
      vec2 ort = start + blick * (unten - fokus);

      if (freigestellt) {
        vec2 drin = step(vec2(0.0), ort) * step(ort, vec2(1.0));
        farbe = texture(foto, ort) * drin.x * drin.y;
      } else {
        farbe = vec4(texture(foto, clamp(ort, 0.0, 1.0)).rgb, 1.0);
      }
    }`;

  /** Ein WebGL-Zusammenhang für alle Fotos einer Seite. Das Ergebnis wird in ihre Leinwand kopiert. */
  class Tiefenbilder {
    constructor() {
      this.leinwand = document.createElement('canvas');
      const gl = this.leinwand.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('WebGL2 fehlt');
      this.gl = gl;
      this.verloren = false;
      this.leinwand.addEventListener('webglcontextlost', (ereignis) => {
        ereignis.preventDefault();
        this.verloren = true;
      });

      this.programm = G.webglProgramm(gl, ECKEN, BILDPUNKTE);
      this.ort = {};
      for (const name of ['foto', 'tiefenbild', 'blick', 'ausschnitt', 'fokus', 'freigestellt']) {
        this.ort[name] = gl.getUniformLocation(this.programm, name);
      }
      gl.uniform1i(this.ort.foto, 0);
      gl.uniform1i(this.ort.tiefenbild, 1);
    }

    _textur(bild, freigestellt) {
      const gl = this.gl;
      const textur = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, textur);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, freigestellt);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return textur;
    }

    /**
     * Foto anmelden.
     *   staerke       wie weit sich nahe Teile verschieben (Anteil der Bildbreite)
     *   fokus         Tiefe, die an ihrem Platz bleibt (0 = fern, 1 = nah)
     *   mitte         Ausschnitt wie object-position, z. B. [0.5, 0.36]
     *   freigestellt  Foto hat einen durchsichtigen Hintergrund
     */
    anlegen(
      leinwand,
      foto,
      tiefenbild,
      { staerke = 0.03, fokus = 0.45, mitte = [0.5, 0.5], freigestellt = false } = {}
    ) {
      return {
        leinwand,
        flach: leinwand.getContext('2d'),
        foto: this._textur(foto, freigestellt),
        tiefenbild: this._textur(tiefenbild, false),
        verhaeltnis: foto.naturalWidth / foto.naturalHeight,
        staerke,
        fokus,
        mitte,
        freigestellt,
        x: 0,
        y: 0,
        neu: true,
      };
    }

    /** Ausschnitt wie object-fit: cover, mit etwas Rand für die Bewegung. */
    _ausschnitt(eintrag, breite, hoehe) {
      if (eintrag.freigestellt) return [0, 0, 1, 1];
      const rand = eintrag.staerke * 0.62;
      const fenster = breite / hoehe;
      let b = 1 - 2 * rand;
      let h = 1 - 2 * rand;
      if (fenster > eintrag.verhaeltnis) h *= eintrag.verhaeltnis / fenster;
      else b *= fenster / eintrag.verhaeltnis;
      return [rand + (1 - 2 * rand - b) * eintrag.mitte[0], rand + (1 - 2 * rand - h) * eintrag.mitte[1], b, h];
    }

    zeichne(eintrag, breite, hoehe) {
      if (this.verloren) return;
      const gl = this.gl;
      const ziel = eintrag.leinwand;
      G.groesse(ziel, breite, hoehe);
      const b = ziel.width;
      const h = ziel.height;
      if (this.leinwand.width < b || this.leinwand.height < h) {
        this.leinwand.width = Math.max(this.leinwand.width, b);
        this.leinwand.height = Math.max(this.leinwand.height, h);
      }

      gl.viewport(0, 0, b, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, eintrag.foto);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, eintrag.tiefenbild);
      gl.uniform4fv(this.ort.ausschnitt, this._ausschnitt(eintrag, b, h));
      gl.uniform2f(
        this.ort.blick,
        eintrag.x * eintrag.staerke,
        eintrag.y * eintrag.staerke * eintrag.verhaeltnis * 0.8
      );
      gl.uniform1f(this.ort.fokus, eintrag.fokus);
      gl.uniform1i(this.ort.freigestellt, eintrag.freigestellt ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      eintrag.flach.clearRect(0, 0, b, h);
      eintrag.flach.drawImage(this.leinwand, 0, this.leinwand.height - h, b, h, 0, 0, b, h);
      eintrag.neu = false;
    }
  }

  let gemeinsam;

  /** Liefert den gemeinsamen Zeichner oder null, wenn der Browser WebGL2 nicht kann. */
  G.tiefenbilder = function () {
    if (gemeinsam === undefined) {
      try {
        gemeinsam = G.ohneServer ? null : new Tiefenbilder();
      } catch (fehler) {
        gemeinsam = null;
      }
    }
    return gemeinsam;
  };
})(window.Ganswindt);
