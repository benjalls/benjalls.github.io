(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  root.classList.add("js");
  var K = window.KIT;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (v, a, b) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var easeOut = function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };
  var nf = new Intl.NumberFormat("pt-BR");
  var pct = function (v) { return v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%"; };

  /* ---------- dados e totais ---------- */
  var tt = K.plataformas.tiktok, ig = K.plataformas.instagram;
  var totalViews = tt.visualizacoes + ig.visualizacoes;
  var totalSeg = tt.seguidores + ig.seguidores;
  var pathVal = function (p) { var o = K.plataformas, k = p.split("."); return o[k[0]][k[1]]; };

  /* ---------- contagem ---------- */
  function countTo(el, target, prefix) {
    prefix = prefix || "";
    if (reduce) { el.textContent = prefix + nf.format(target); return; }
    var t0 = null, dur = 1700;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = clamp((t - t0) / dur, 0, 1);
      el.textContent = prefix + nf.format(Math.round(target * easeOut(p)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = [];
  $$("[data-count]").forEach(function (el) { counters.push({ el: el, v: el.getAttribute("data-count") === "views" ? totalViews : totalSeg, done: false }); });
  counters.push({ el: $("#bigSeg"), v: totalSeg, done: false });
  $$("[data-v]").forEach(function (el) { counters.push({ el: el, v: pathVal(el.getAttribute("data-v")), prefix: el.getAttribute("data-prefix") || "", done: false }); });
  counters.forEach(function (c) { c.el.textContent = (c.prefix || "") + "0"; });
  $$("[data-per]").forEach(function (el) { el.textContent = K.plataformas[el.getAttribute("data-per")].periodo; });
  $("#dataAtual").textContent = K.atualizadoEm;

  /* ---------- público (só texto, sem gráfico) ---------- */
  function li(rotulo, valor, sub) {
    var l = doc.createElement("li");
    var s = doc.createElement("span");
    if (sub) { var q = doc.createElement("i"); q.className = "sub"; q.style.fontStyle = "normal"; q.textContent = sub; s.appendChild(q); }
    s.appendChild(doc.createTextNode(rotulo));
    var b = doc.createElement("b"); b.textContent = valor;
    l.appendChild(s); l.appendChild(b);
    return l;
  }
  var P = K.publico;
  P.faixaEtaria.forEach(function (r) { $("#pubIdade").appendChild(li(r.rotulo, pct(r.valor))); });
  var g = P.genero;
  $("#pubGenero").appendChild(li("Homens", pct(g.instagram.homens), "Instagram"));
  $("#pubGenero").appendChild(li("Mulheres", pct(g.instagram.mulheres), "Instagram"));
  $("#pubGenero").appendChild(li("Mulheres", pct(g.tiktok.mulheres), "TikTok"));
  $("#pubGenero").appendChild(li("Homens", pct(g.tiktok.homens), "TikTok"));
  P.locais.forEach(function (r) { $("#pubLocal").appendChild(li(r.rotulo, pct(r.valor))); });

  /* ---------- conteúdos: CardDeal ---------- */
  var dealTpl = doc.getElementById("dealTpl");
  if (dealTpl && window.CardDeal) {
    var dealCards = Array.prototype.map.call(dealTpl.content.children, function (n, i) { return { node: n, label: "Conteúdo 0" + (i + 1) }; });
    window.CardDeal(doc.getElementById("deal"), { cards: dealCards, columns: 4, aspect: 1.5, radius: 20, length: 3.2, tint: "#0000FF", tintInk: "#ffffff", curl: 90, headroom: 0.27, footroom: 0.1, onSelect: function (i) { abrir(i); } });
  }
  /* ---------- Contato: salto direto, sem passar pela animação ---------- */
  doc.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href="#contato"]') : null;
    if (!a) return;
    e.preventDefault();
    window.scrollTo({ top: doc.getElementById("contato").offsetTop, behavior: "instant" });
    if (history.replaceState) history.replaceState(null, "", "#contato");
  });

  /* ---------- marcas: cartões que se levantam (PopupCards) ---------- */
  if (window.PopupCards && doc.getElementById("marcasGrid")) window.PopupCards(doc.getElementById("marcasGrid"), { order: "left", angle: 80, stagger: 0.16, bounce: 0.5, span: 0.5, dim: 0.4 });

  /* ---------- charm: só aparece no fim da página ---------- */
  var charm = doc.getElementById("charm");
  function updateCharm() {
    var resta = doc.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    var o = Math.max(0, Math.min(1, 1 - (resta - 40) / 420));
    charm.style.opacity = o.toFixed(3);
    charm.style.setProperty("--y", ((1 - o) * -40).toFixed(1) + "px");
  }

  /* ---------- marcas: brilho vermelho que segue o ponteiro ---------- */
  var mg = doc.getElementById("marcasGrid");
  if (mg) {
    mg.addEventListener("pointermove", function (e) {
      var r = mg.getBoundingClientRect();
      mg.style.setProperty("--ox", (e.clientX - r.left) + "px");
      mg.style.setProperty("--oy", (e.clientY - r.top) + "px");
      mg.classList.add("on");
      Array.prototype.forEach.call(mg.querySelectorAll(".logo-slot__face"), function (f) {
        var q = f.getBoundingClientRect();
        f.style.setProperty("--mx", (e.clientX - q.left) + "px");
        f.style.setProperty("--my", (e.clientY - q.top) + "px");
      });
    });
    mg.addEventListener("pointerleave", function () { mg.classList.remove("on"); });
  }

  /* ---------- player dos conteúdos ---------- */
  var pl = doc.getElementById("player"), plTela = doc.getElementById("playerTela");
  var LISTA = K.conteudos || [];
  var perfilGeral = K.contato.instagramUrl || ("https://www.instagram.com/" + (K.contato.instagram || ""));
  function abrir(i) {
    var c = LISTA[i] || { nome: "Conteúdo 0" + (i + 1), video: "", perfil: perfilGeral };
    doc.getElementById("playerTit").textContent = c.nome;
    doc.getElementById("playerPerfil").href = c.perfil || perfilGeral;
    plTela.innerHTML = "";
    if (c.video) {
      var v = doc.createElement("video"); v.src = c.video; if (c.poster) v.poster = c.poster; v.controls = true; v.playsInline = true; v.autoplay = true; plTela.appendChild(v);
    } else {
      var p = doc.createElement("p"); p.textContent = "O vídeo entra aqui assim que os links forem enviados."; plTela.appendChild(p);
    }
    if (pl.showModal) pl.showModal(); else pl.setAttribute("open", "");
  }
  pl.addEventListener("close", function () { plTela.innerHTML = ""; });
  pl.addEventListener("click", function (e) { if (e.target === pl) pl.close(); });

  /* ---------- transição claro -> escuro ---------- */
  var sgr = doc.getElementById("sgr");
  if (sgr && window.ScrollGradientReveal) {
    window.ScrollGradientReveal(sgr, { beforeColor: "#ffffff", gradient: ["#ffe2d0", "#ff8a3a", "#e0261b", "#5a0f08"], afterColor: "#000000", scrollLength: 2.6, waveHeight: 0.55, waveWidth: 0.3, softness: 0.4, grain: 5 });
  }

  /* ---------- contato ---------- */
  var C = K.contato;
  var mailHref = "mailto:" + C.email + "?subject=" + encodeURIComponent(C.assunto);
  $("#cEmail").textContent = C.email; $("#cEmail").href = mailHref;
  $("#cWpp").textContent = C.telefone; $("#cWpp").href = C.whatsapp;
  $("#cIg").textContent = "@" + C.instagram; $("#cIg").href = C.instagramUrl;
  $("#cTt").textContent = "@" + C.tiktok; $("#cTt").href = C.tiktokUrl;
  $("#btMail").href = mailHref; $("#btTel").href = "tel:" + C.telefoneLink; $("#btWpp").href = C.whatsapp;
  $("#btCopiar").addEventListener("click", function () {
    var msg = $("#copiado");
    function ok() { msg.textContent = "e-mail copiado"; setTimeout(function () { msg.textContent = ""; }, 2200); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(C.email).then(ok, function () { msg.textContent = C.email; });
    else msg.textContent = C.email;
  });

  /* ---------- revelar ao rolar + contagens ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      counters.forEach(function (c) {
        if (!c.done && (e.target === c.el || e.target.contains(c.el))) { c.done = true; countTo(c.el, c.v, c.prefix); }
      });
      io.unobserve(e.target);
    });
  }, { threshold: 0.2, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal, #colagem, #caderno, .met__plat .plat, #heroNums").forEach(function (el) { io.observe(el); });

  /* ---------- logo da capa que vira a aba BJ ---------- */
  var mark = $("#wordmark"), markSpan = $("span", mark), navBj = $("#navBj"), heroFoto = $("#heroFoto"), hero = $("#inicio");
  var m = { w: 0, h: 0, ready: false };
  function measureMark() {
    mark.style.transform = "none"; mark.style.opacity = "0";
    m.w = mark.offsetWidth; m.h = mark.offsetHeight; m.ready = m.w > 0 && m.h > 0;
  }
  var markImg = $("img", mark);
  if (markImg && !markImg.complete) markImg.addEventListener("load", function () { measureMark(); updateMark(); });
  function updateMark() {
    if (!m.ready) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var p = clamp(window.scrollY / (vh * 0.75), 0, 1);
    var e = p * p * (3 - 2 * p);
    var slot = navBj.getBoundingClientRect();
    var ex = slot.left + slot.width / 2, ey = slot.top + slot.height / 2;
    var s1 = (slot.width * 0.72) / m.w;
    var s = Math.pow(s1, e);
    var cx = lerp(vw / 2, ex, e), cy = lerp(vh * 0.7, ey, e);
    mark.style.transform = "translate(" + (cx - m.w * s / 2) + "px," + (cy - m.h * s / 2) + "px) scale(" + s + ")";
    mark.style.opacity = String(1 - smooth(p, 0.86, 1));
    var navOn = smooth(p, 0.86, 1);
    navBj.style.opacity = String(navOn);
    navBj.style.pointerEvents = navOn > 0.5 ? "auto" : "none";
    heroFoto.style.opacity = String(1 - smooth(p, 0.1, 0.95));
    heroFoto.style.transform = "scale(" + (1 + p * 0.06) + ")";
    $(".hero__tag").style.opacity = String(1 - smooth(p, 0, 0.35));
  }

  /* ---------- nichos: vídeo controlado pela rolagem ---------- */
  var nSec = $("#nichos"), nStage = $("#nichosStage"), nVid = $("#nichosVideo"), nTxt = $("#nichosTxt");
  var vid = { target: 0, cur: 0, dur: 10, running: false };
  /* baixa o vídeo inteiro e toca a partir da memória: assim a rolagem consegue pular para qualquer quadro em qualquer servidor */
  var vsrc = nVid.getAttribute("data-src");
  function usarDireto() { nVid.src = vsrc; nVid.load(); }
  if (window.fetch && window.URL && location.protocol !== "file:") {
    fetch(vsrc).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
      .then(function (b) { nVid.src = URL.createObjectURL(b); nVid.load(); })
      .catch(usarDireto);
  } else usarDireto();
  nVid.addEventListener("loadedmetadata", function () { vid.dur = nVid.duration || 10; updateNichos(); });
  nVid.addEventListener("seeked", function () {
    if (Math.abs(nVid.currentTime - vid.cur) > 0.02) nVid.currentTime = vid.cur;
  });
  function vidLoop() {
    vid.cur += (vid.target - vid.cur) * 0.2;
    if (Math.abs(vid.target - vid.cur) < 0.005) vid.cur = vid.target;
    if (!nVid.seeking && Math.abs(nVid.currentTime - vid.cur) > 0.01) nVid.currentTime = vid.cur;
    if (vid.cur !== vid.target) requestAnimationFrame(vidLoop); else vid.running = false;
  }
  function updateNichos() {
    var r = nSec.getBoundingClientRect();
    var range = nSec.offsetHeight - window.innerHeight;
    var q = clamp(-r.top / range, 0, 1);

    var p = clamp(q / 0.68, 0, 1);
    vid.target = p * Math.max(0, vid.dur - 0.04);
    if (!vid.running) { vid.running = true; requestAnimationFrame(vidLoop); }
    var txt = smooth(q, 0.82, 0.97);
    nStage.style.setProperty("--shift", smooth(q, 0.7, 0.9).toFixed(4));
    nStage.style.setProperty("--txt", txt.toFixed(4));
    nTxt.classList.toggle("is-on", txt > 0.5);
  }

  /* ---------- aba ativa ---------- */
  var secs = ["quem-sou", "nichos", "conteudos", "metricas", "publico", "marcas"].map(function (id) { return { id: id, el: doc.getElementById(id) }; });
  var links = $$("[data-sec]"), atual = $("#navAtual");
  var nomes = { "quem-sou": "Quem sou", nichos: "Nichos", conteudos: "Conteúdos", metricas: "Métricas", publico: "Público", marcas: "Marcas" };
  function updateActive() {
    var y = window.innerHeight * 0.4, cur = "";
    secs.forEach(function (s) { var r = s.el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) cur = s.id; });
    links.forEach(function (a) { a.classList.toggle("is-on", a.getAttribute("data-sec") === cur); });
    atual.textContent = cur ? nomes[cur] : (window.scrollY < 50 ? "Início" : "Contato");
  }

  /* ---------- menu (celular) ---------- */
  var btn = $("#navMenu"), dr = $("#navDrawer");
  function toggle(open) { dr.hidden = !open; btn.setAttribute("aria-expanded", open); }
  btn.addEventListener("click", function () { toggle(dr.hidden); });
  $$("a", dr).forEach(function (a) { a.addEventListener("click", function () { toggle(false); }); });

  /* ---------- loop ---------- */
  var tick = false;
  function frame() { tick = false; updateMark(); updateNichos(); updateActive(); updateCharm(); }
  function req() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", function () { measureMark(); req(); });
  function boot() { measureMark(); frame(); }
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(boot); else boot();
  boot();
})();
