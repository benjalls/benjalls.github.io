/* ScrollGradientReveal (porte para JS puro do componente components/ui/scroll-gradient-reveal.tsx)
   Uma onda de gradiente (WebGL) sobe com a rolagem e troca o tom claro pelo escuro.
   Uso: ScrollGradientReveal(trackEl, opts). O trackEl precisa de [data-stage], [data-canvas], [data-fade], [data-before], [data-after]. */
(function () {
  "use strict";
  var MAX = 8;
  var clamp01 = function (v) { return Math.min(1, Math.max(0, v)); };
  function sm(a, b, v) { var t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); }
  var revealOf = function (raw) { return clamp01(raw / 0.85); };

  var cctx = null;
  function toRGB(input) {
    var str = String(input || "#000").trim();
    if (!cctx) cctx = document.createElement("canvas").getContext("2d");
    if (cctx) { cctx.fillStyle = "#000"; cctx.fillStyle = str; str = String(cctx.fillStyle); }
    if (str[0] === "#") { var n = parseInt(str.slice(1, 7), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
    var m = str.match(/[\d.]+/g);
    if (m && m.length >= 3) return [+m[0] / 255, +m[1] / 255, +m[2] / 255];
    return [0, 0, 0];
  }

  var VERT = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";
  var FRAG = [
    "precision highp float;",
    "uniform vec2 uRes; uniform float uP; uniform vec3 uCol[" + MAX + "]; uniform float uCount;",
    "uniform float uAmp; uniform float uWidth; uniform float uCenter; uniform float uBand; uniform float uGrain;",
    "float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }",
    "vec3 ramp(float t){ float seg = t * (uCount - 1.0); vec3 c = uCol[0];",
    "  for (int i = 1; i < " + MAX + "; i++) { if (float(i) < uCount) { float k = clamp(seg - float(i - 1), 0.0, 1.0); c = mix(c, uCol[i], k); } }",
    "  return c; }",
    "void main(){",
    "  vec2 uv = gl_FragCoord.xy / uRes; float p = clamp(uP, 0.0, 1.0);",
    "  float g = clamp(p / 0.5, 0.0, 1.0); float grow = 1.0 - (1.0 - g) * (1.0 - g);",
    "  float rise = p * p * (3.0 - 2.0 * p); rise = pow(rise, 1.35);",
    "  float aspect = uRes.x / uRes.y; float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);",
    "  float a = (uv.x - uCenter) / max(w, 0.01); float bell = exp(-a * a);",
    "  float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * bell;",
    "  float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);",
    "  vec3 col = ramp(t); col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);",
    "  gl_FragColor = vec4(col, 1.0); }"
  ].join("\n");

  function compile(gl, type, src) {
    var sh = gl.createShader(type); if (!sh) return null;
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
    return sh;
  }
  function initGL(canvas) {
    var gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return null;
    var vs = compile(gl, gl.VERTEX_SHADER, VERT), fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    var prog = vs && fs ? gl.createProgram() : null;
    if (!prog) return null;
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ["uRes", "uP", "uCol", "uCount", "uAmp", "uWidth", "uCenter", "uBand", "uGrain"].forEach(function (nm) { u[nm] = gl.getUniformLocation(prog, nm); });
    return { gl: gl, u: u };
  }

  function ScrollGradientReveal(track, o) {
    o = o || {};
    var beforeColor = o.beforeColor || "#F7F3F0", afterColor = o.afterColor || "#120A07";
    var gradient = o.gradient || ["#F1E3DC", "#D9A48C", "#B0603F", "#5E2A1B"];
    var waveHeight = o.waveHeight === undefined ? 0.6 : o.waveHeight, waveWidth = o.waveWidth === undefined ? 0.25 : o.waveWidth;
    var wavePosition = o.wavePosition === undefined ? 0.5 : o.wavePosition, softness = o.softness === undefined ? 0.38 : o.softness;
    var grain = o.grain === undefined ? 4 : o.grain, smoothness = o.smoothness === undefined ? 0.12 : o.smoothness;
    var list = [beforeColor].concat(gradient.filter(Boolean).slice(0, MAX - 2), [afterColor]);
    var colors = new Float32Array(MAX * 3);
    list.forEach(function (c, i) { colors.set(toRGB(c), i * 3); });
    track.style.height = Math.max(1.5, o.scrollLength || 3) * 100 + "vh";
    var stage = track.querySelector("[data-stage]"), canvas = track.querySelector("[data-canvas]"),
      fade = track.querySelector("[data-fade]"), bef = track.querySelector("[data-before]"), aft = track.querySelector("[data-after]");
    stage.style.background = beforeColor;
    fade.style.background = afterColor;

    var gl = initGL(canvas);
    if (!gl) { canvas.style.display = "none"; fade.style.display = "block"; }
    var shown = 0, target = 0, raf = 0, visible = true;
    var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    function draw() {
      var reveal = revealOf(shown);
      if (!gl) { fade.style.opacity = String(reveal); return; }
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      var c = gl.gl, u = gl.u;
      c.viewport(0, 0, w, h);
      c.uniform2f(u.uRes, w, h); c.uniform1f(u.uP, reveal); c.uniform3fv(u.uCol, colors);
      c.uniform1f(u.uCount, list.length); c.uniform1f(u.uAmp, waveHeight); c.uniform1f(u.uWidth, waveWidth);
      c.uniform1f(u.uCenter, wavePosition); c.uniform1f(u.uBand, Math.max(0.02, softness)); c.uniform1f(u.uGrain, grain);
      c.drawArrays(c.TRIANGLES, 0, 3);
    }
    function place(e, opacity, shift, blur) {
      e.style.opacity = String(opacity);
      e.style.transform = "translate(-50%, -50%) translateY(" + shift + "px)";
      e.style.filter = blur > 0.05 ? "blur(" + blur + "px)" : "none";
    }
    function moveText() {
      var reveal = revealOf(shown), out = sm(0.12, 0.45, reveal), inn = sm(0.78, 1.0, reveal);
      place(bef, 1 - out, -out * 24, out * 6);
      place(aft, inn, (1 - inn) * 24, (1 - inn) * 6);
      aft.style.pointerEvents = inn > 0.5 ? "auto" : "none";
    }
    function read() {
      var rect = track.getBoundingClientRect(), total = rect.height - stage.offsetHeight;
      target = total > 0 ? clamp01(-rect.top / total) : 0;
    }
    function tick() {
      raf = 0;
      var k = reduced ? 1 : 1 - clamp01(smoothness) * 0.9, diff = target - shown;
      shown = Math.abs(diff) < 0.0005 ? target : shown + diff * k;
      draw(); moveText();
      if (shown !== target) raf = requestAnimationFrame(tick);
    }
    function kick() { if (!visible) return; read(); if (!raf) raf = requestAnimationFrame(tick); }
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) kick(); }).observe(track);
    new ResizeObserver(function () { draw(); kick(); }).observe(stage);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    read(); shown = target; tick();
  }
  window.ScrollGradientReveal = ScrollGradientReveal;
})();
