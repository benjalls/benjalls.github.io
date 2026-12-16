/* PopupCards (porte para JS puro do componente components/ui/popup-cards.tsx)
   Os filhos do elemento começam deitados e "levantam" com mola conforme entram na tela; inclinam com o ponteiro.
   Uso: PopupCards(elemento, { order:"left"|"center"|"random", angle, stagger, bounce, span, dim }) */
(function () {
  "use strict";
  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); };

  function PopupCards(el, o) {
    o = o || {};
    var S = { order: o.order || "left", angle: o.angle === undefined ? 82 : o.angle, stagger: o.stagger === undefined ? 0.16 : o.stagger,
      bounce: o.bounce === undefined ? 0.5 : o.bounce, span: o.span === undefined ? 0.5 : o.span, dim: o.dim === undefined ? 0.45 : o.dim };
    var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cards = [], raf = 0, then = performance.now(), pointer = { x: -1e4, y: -1e4 };
    var running = false, visible = true;
    el.style.perspectiveOrigin = "50% -40%";

    function measure() {
      var kids = Array.prototype.filter.call(el.children, function (c) { return c instanceof HTMLElement && !c.hasAttribute("data-still"); });
      kids.forEach(function (k) { k.style.transform = "none"; });
      var box = el.getBoundingClientRect();
      var rects = kids.map(function (k) { return k.getBoundingClientRect(); });
      var xs = rects.map(function (r) { return (r.left + r.width / 2 - box.left) / Math.max(1, box.width); });
      var shuffled = kids.map(function (_, i) { return ((i * 7 + 3) % kids.length) / Math.max(1, kids.length - 1); });
      cards = kids.map(function (k, i) {
        var old = cards.filter(function (c) { return c.el === k; })[0];
        var rank = S.order === "center" ? Math.abs(xs[i] - 0.5) * 2 : S.order === "random" ? shuffled[i] : xs[i];
        return {
          el: k, top: rects[i].top + window.scrollY, left: rects[i].left + window.scrollX, w: rects[i].width, h: rects[i].height,
          delay: rank, side: xs[i] < 0.5 ? -1 : 1,
          x: old ? old.x : (reduced ? 1 : 0), v: old ? old.v : 0, lx: old ? old.lx : 0, ly: old ? old.ly : 0
        };
      });
      kids.forEach(function (k) { k.style.transformOrigin = "50% 100%"; k.style.willChange = "transform"; k.style.backfaceVisibility = "hidden"; });
      el.style.perspective = Math.max(900, box.width * 1.2) + "px";
    }

    function frame(now) {
      var dt = Math.min(0.05, (now - then) / 1000); then = now;
      var vh = window.innerHeight, k = 150, c = 2 * Math.sqrt(k) * (1 - S.bounce * 0.62);
      var rise = 0, moving = false;
      cards.forEach(function (card) {
        var line = card.top + card.h * 0.3 - window.scrollY;
        var raw = (vh - line) / (vh * S.span);
        var target = reduced ? 1 : clamp(raw * (1 + S.stagger * 2) - card.delay * S.stagger * 2);
        if (reduced) card.x = 1;
        else {
          if (Math.abs(target - card.x) > 1e-3 || Math.abs(card.v) > 1e-3) moving = true;
          for (var s = 0, n = Math.ceil(dt / 0.008); s < n; s++) {
            var hh = dt / n;
            card.v += (k * (target - card.x) - c * card.v) * hh;
            card.x += card.v * hh;
          }
        }
        var x = clamp(card.x, -0.1, 1.2);
        rise += clamp(x) / Math.max(1, cards.length);
        var left = card.left - window.scrollX, top = card.top - window.scrollY;
        var over = x > 0.9 && pointer.x > left && pointer.x < left + card.w && pointer.y > top && pointer.y < top + card.h;
        var nx = over ? ((pointer.x - left) / card.w) * 2 - 1 : 0, ny = over ? ((pointer.y - top) / card.h) * 2 - 1 : 0;
        if (Math.abs(nx - card.lx) + Math.abs(ny - card.ly) > 1e-3) moving = true;
        var e = 1 - Math.exp(-dt * 7);
        card.lx += (nx - card.lx) * e; card.ly += (ny - card.ly) * e;
        var lying = 1 - x;
        var rx = S.angle * lying - card.ly * 5, ry = card.side * 10 * lying + card.lx * 6, rz = card.side * -3 * lying;
        var ty = card.h * 0.35 * clamp(lying);
        card.el.style.transform = "translateY(" + ty.toFixed(1) + "px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) rotateZ(" + rz.toFixed(2) + "deg)";
        card.el.style.filter = S.dim > 0 ? "brightness(" + (1 - S.dim * (1 - clamp(x))).toFixed(3) + ")" : "";
      });
      el.style.setProperty("--rise", rise.toFixed(3));
      if (visible && moving && !reduced) raf = requestAnimationFrame(frame); else running = false;
    }
    function wake() { if (running || !visible) return; running = true; then = performance.now(); raf = requestAnimationFrame(frame); }

    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; wake(); }, { rootMargin: "200px" }).observe(el);
    window.addEventListener("scroll", wake, { passive: true });
    var timer = 0;
    new ResizeObserver(function () { clearTimeout(timer); timer = setTimeout(function () { measure(); wake(); }, 100); }).observe(el);
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener("load", measure);
    wake();
    el.addEventListener("pointermove", function (e) { pointer = { x: e.clientX, y: e.clientY }; wake(); });
    el.addEventListener("pointerleave", function () { pointer = { x: -1e4, y: -1e4 }; wake(); });
  }
  window.PopupCards = PopupCards;
})();
