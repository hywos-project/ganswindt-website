/**
 * WebGL-Programm für ein bildschirmfüllendes Rechteck übersetzen und einschalten.
 */
(function (G) {
  'use strict';

  function uebersetzen(gl, art, quelltext) {
    const shader = gl.createShader(art);
    gl.shaderSource(shader, quelltext.trim());
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  /** Das Rechteck wird mit gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) gezeichnet. */
  G.webglProgramm = function (gl, ecken, bildpunkte) {
    const programm = gl.createProgram();
    gl.attachShader(programm, uebersetzen(gl, gl.VERTEX_SHADER, ecken));
    gl.attachShader(programm, uebersetzen(gl, gl.FRAGMENT_SHADER, bildpunkte));
    gl.linkProgram(programm);
    gl.useProgram(programm);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const ecke = gl.getAttribLocation(programm, 'ecke');
    gl.enableVertexAttribArray(ecke);
    gl.vertexAttribPointer(ecke, 2, gl.FLOAT, false, 0, 0);
    return programm;
  };
})(window.Ganswindt);
