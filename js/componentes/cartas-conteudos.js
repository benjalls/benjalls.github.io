/* CardDeal (porte para JS puro do componente components/ui/card-deal.tsx)
   Cartas "distribuídas" pela rolagem, dobradas em 3D, que pousam numa grade.
   Uso: CardDeal(secaoEl, { cards:[{node:Element,label:String}], columns, aspect, radius, length, tint, tintInk, curl, headroom, footroom }) */
(function () {
  "use strict";
  var SEG = 24, HALF = SEG / 2;
  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

  function el(cls, css) {
    var d = document.createElement("div");
    if (cls) d.className = cls;
    if (css) for (var k in css) d.style[k] = css[k];
    return d;
  }
  function span(css) { var s = document.createElement("span"); s.className = "cd-fx"; for (var k in css) s.style[k] = css[k]; return s; }

  function face(card) {
    var f = document.createDocumentFragment();
    var a = el("cd-abs"); a.appendChild(card.node.cloneNode(true)); f.appendChild(a);
    var mask = "radial-gradient(circle at 100% 0%, #000 calc(var(--fill) * 150% - 40%), transparent calc(var(--fill) * 150%))";
    var b = el("cd-abs", { maskImage: mask, webkitMaskImage: mask });
    b.style.setProperty("--deal-bg", "var(--tint)");
    b.style.setProperty("--deal-ink", "var(--tint-ink)");
    b.style.setProperty("--deal-img", "0");
    b.appendChild(card.node.cloneNode(true)); f.appendChild(b);
    f.appendChild(span({ background: "var(--shade)", opacity: "var(--sh)" }));
    f.appendChild(span({ background: "linear-gradient(270deg, var(--shade), transparent 45%)", opacity: "var(--edge-r)" }));
    f.appendChild(span({ background: "linear-gradient(90deg, var(--shade), transparent 45%)", opacity: "var(--edge-l)" }));
    return f;
  }

  function strip(card, side, k) {
    var a = side > 0 ? 0.5 + k / SEG : 0.5 - (k + 1) / SEG;
    var b = 1 - a - 1 / SEG;
    var pct = function (v) { return "calc(" + (v * 100).toFixed(3) + "% - 1px)"; };
    var turn = side > 0
      ? "rotateY(calc(var(--r) * " + (k === 0 ? 0.5 : 1) + "deg))"
      : "rotateY(calc(var(--l) * " + (k === 0 ? -0.5 : -1) + "deg))";
    var o = el("cd-strip", { width: k === 0 ? (100 / SEG) + "%" : "100%", transform: turn });
    if (side > 0) { o.style.left = k === 0 ? "50%" : "100%"; o.style.transformOrigin = "0 50%"; }
    else { o.style.right = k === 0 ? "50%" : "100%"; o.style.transformOrigin = "100% 50%"; }
    var clip = el("cd-clip", {
      left: (-a * SEG * 100).toFixed(3) + "%", width: (SEG * 100) + "%",
      borderRadius: "var(--radius)", clipPath: "inset(0 " + pct(b) + " 0 " + pct(a) + ")"
    });
    clip.appendChild(face(card));
    o.appendChild(clip);
    if (k + 1 < HALF) {
      var w = el("cd-abs cd-3d");
      w.appendChild(strip(card, side, k + 1));
      o.appendChild(w);
    }
    return o;
  }

  function CardDeal(section, opts) {
    var cards = opts.cards, n = cards.length;
    var S = {
      columns: opts.columns || 2, aspect: opts.aspect || 0.6, length: opts.length || 3.6, curl: opts.curl === undefined ? 100 : opts.curl,
      headroom: opts.headroom === undefined ? 0.16 : opts.headroom, footroom: opts.footroom === undefined ? 0.12 : opts.footroom
    };
    var panel = section.querySelector("[data-panel]");
    panel.style.setProperty("--tint", opts.tint || "#0a45ff");
    panel.style.setProperty("--tint-ink", opts.tintInk || "#ffffff");
    panel.style.setProperty("--shade", "#040a26");
    panel.style.setProperty("--radius", (opts.radius === undefined ? 24 : opts.radius) + "px");
    panel.style.setProperty("--p", 0); panel.style.setProperty("--form", 0); panel.style.setProperty("--pan", 0);
    section.style.height = "calc(" + S.length + " * 100svh)";

    var light = el("cd-light"); light.setAttribute("aria-hidden", "true"); light.setAttribute("data-light", "");
    light.style.opacity = "var(--form)";
    light.style.background = "radial-gradient(circle 34vmax at var(--gx, 50%) var(--gy, 50%), color-mix(in srgb, var(--tint) 90%, white) 0%, color-mix(in srgb, var(--tint) 45%, transparent) 38%, transparent 70%)";
    panel.appendChild(light);

    var holder = el("cd-holder"); holder.setAttribute("aria-hidden", "true");
    var els = cards.map(function (card) {
      var c = el("cd-card"); c.style.visibility = "hidden";
      var strips = el("cd-abs cd-3d");
      strips.appendChild(strip(card, 1, 0)); strips.appendChild(strip(card, -1, 0));
      var flat = el("cd-abs cd-flat", { borderRadius: "var(--radius)", visibility: "hidden" });
      flat.appendChild(face(card));
      c.appendChild(strips); c.appendChild(flat);
      c.addEventListener("click", function () { if (opts.onSelect && c.style.visibility !== "hidden") opts.onSelect(els.indexOf(c)); });
      if (opts.onSelect) c.classList.add("cd-click");
      holder.appendChild(c);
      return c;
    });
    panel.appendChild(holder);
    var ul = document.createElement("ul"); ul.className = "sr";
    cards.forEach(function (c, i) { var li = document.createElement("li"); var bt = document.createElement("button"); bt.type = "button"; bt.textContent = c.label; bt.addEventListener("click", function () { if (opts.onSelect) opts.onSelect(i); }); li.appendChild(bt); ul.appendChild(li); });
    panel.appendChild(ul);

    var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var raf = 0, then = performance.now(), P = -1, W = 0, H = 0, size = { w: 0, h: 0 };
    var grid = [], overflow = 0, side = [], box = { x: 0, y: 0, w: 0, h: 0 };
    var glow = { x: 0, y: 0, tx: 0, ty: 0 };
    var running = false, visible = true;

    function layout() {
      W = panel.clientWidth; H = panel.clientHeight;
      var phone = W < 640;
      var cols = Math.min(W < 900 ? 2 : S.columns, n);
      var rows = Math.ceil(n / cols);
      var gap = phone ? 10 : Math.min(22, Math.max(12, W * 0.014));
      var availW = Math.min(W * (W < 900 ? 0.92 : 0.9), 1100);
      var availH = H * (1 - S.headroom - S.footroom);
      var w = Math.min((availW - gap * (cols - 1)) / cols, (availH - gap * (rows - 1)) / rows / S.aspect);
      size = { w: w, h: w * S.aspect };
      var totalW = cols * w + (cols - 1) * gap, totalH = rows * size.h + (rows - 1) * gap;
      overflow = Math.max(0, totalH - availH);
      var top = H * S.headroom + Math.max(0, (availH - totalH) / 2) - H / 2;
      side = els.map(function (_, i) { return cols === 1 ? (i % 2 ? 1 : -1) : (i % cols < cols / 2 ? -1 : 1); });
      grid = els.map(function (_, i) {
        var r = Math.floor(i / cols), c = i % cols;
        return { x: -totalW / 2 + c * (w + gap) + w / 2, y: top + r * (size.h + gap) + size.h / 2 };
      });
      box = { x: -totalW / 2, y: top, w: totalW, h: totalH };
      els.forEach(function (e) {
        e.style.width = w + "px"; e.style.height = size.h + "px"; e.style.margin = (-size.h / 2) + "px 0 0 " + (-w / 2) + "px";
      });
      panel.style.perspective = Math.max(900, W * 1.1) + "px";
      section.style.height = "calc(" + S.length + " * 100svh + " + Math.round(overflow * 1.6) + "px)";
    }

    function frame(now) {
      var dt = Math.min(0.05, (now - then) / 1000); then = now;
      var rect = section.getBoundingClientRect();
      var target = reduced ? 1 : clamp(-rect.top / Math.max(1, rect.height - H));
      P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 7));
      panel.style.setProperty("--p", P.toFixed(4));
      var START = 0.04, FLIGHT = n > 1 ? (0.8 - START) / (1 + (n - 1) * 0.32) : 0.76, STEP = FLIGHT * 0.32;
      var pt = clamp((P - (START + FLIGHT * 0.8)) / (0.95 - (START + FLIGHT * 0.8)));
      var pan = overflow * smooth(pt);
      panel.style.setProperty("--pan", pan.toFixed(1));
      var landed = 0;
      els.forEach(function (e, i) {
        var g = { x: grid[i].x, y: grid[i].y - pan }, s = side[i];
        var run = reduced ? 9 : (P - START - i * STEP) / FLIGHT;
        var t = clamp(run), ee = 1 - Math.pow(1 - t, 1.45), u = 1 - ee;
        var from = { x: g.x + s * W * 0.2, y: H / 2 + size.h * 0.75 + H * 0.08 };
        var via = { x: g.x + s * W * 0.03, y: g.y + H * 0.3 };
        var x = u * u * from.x + 2 * u * ee * via.x + ee * ee * g.x;
        var y = u * u * from.y + 2 * u * ee * via.y + ee * ee * g.y;
        var z = Math.sin(Math.PI * t) * 140;
        var v = Math.pow(1 - t, 1.5);
        var rx = 28 * v, ry = -s * 62 * Math.pow(v, 1.3), rz = -s * 58 * Math.pow(v, 1.2);
        e.style.transform = "translate3d(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px, " + z.toFixed(1) + "px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) rotateZ(" + rz.toFixed(2) + "deg)";
        e.style.visibility = t <= 0 ? "hidden" : "visible";
        var bend = reduced ? 0 : S.curl * Math.pow(1 - t, 1.2);
        var inner = bend / HALF, outer = (bend * 0.08) / HALF, flat = bend < 0.25;
        e.children[0].style.visibility = flat ? "hidden" : "";
        e.children[1].style.visibility = flat ? "" : "hidden";
        e.style.setProperty("--r", (s < 0 ? inner : outer).toFixed(3));
        e.style.setProperty("--l", (s < 0 ? outer : inner).toFixed(3));
        var fc = Math.cos(ry * Math.PI / 180) * Math.cos(rx * Math.PI / 180);
        e.style.setProperty("--sh", (0.35 * (1 - fc * fc)).toFixed(3));
        var edge = Math.min(0.32, bend / 320).toFixed(3);
        e.style.setProperty("--edge-r", s < 0 ? edge : "0");
        e.style.setProperty("--edge-l", s < 0 ? "0" : edge);
        e.style.setProperty("--fill", (reduced ? 0 : smooth(clamp(t / 0.55)) * (1 - smooth(clamp((run - 0.95) / 0.4)))).toFixed(3));
        landed += smooth(clamp((t - 0.6) / 0.4)) / n;
      });
      panel.style.setProperty("--form", landed.toFixed(3));
      var k = 1 - Math.exp(-dt * 6);
      glow.x += (glow.tx - glow.x) * k; glow.y += (glow.ty - glow.y) * k;
      light.style.setProperty("--gx", (W / 2 + glow.x).toFixed(1) + "px");
      light.style.setProperty("--gy", (H / 2 + glow.y).toFixed(1) + "px");
      var moving = Math.abs(target - P) > 1e-4 || Math.abs(glow.tx - glow.x) + Math.abs(glow.ty - glow.y) > 0.5;
      if (visible && moving) raf = requestAnimationFrame(frame); else running = false;
    }
    function wake() {
      if (running || !visible) return;
      running = true; then = performance.now(); raf = requestAnimationFrame(frame);
    }
    var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; wake(); }, { rootMargin: "100px" });
    io.observe(section);
    window.addEventListener("scroll", wake, { passive: true });
    layout();
    new ResizeObserver(function () { layout(); wake(); }).observe(panel);
    wake();
    function onLeave() { glow.tx = 0; glow.ty = box.y + box.h / 2; wake(); }
    onLeave();
    panel.addEventListener("pointermove", function (e) {
      var b = panel.getBoundingClientRect();
      glow.tx = e.clientX - b.left - b.width / 2; glow.ty = e.clientY - b.top - b.height / 2; wake();
    });
    panel.addEventListener("pointerleave", onLeave);
  }
  window.CardDeal = CardDeal;
})();
