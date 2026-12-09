/* InsightEdge planner activities: shared page shell.
   Loads config.json, builds the header, start, footer, end screen.
   Each month's activity.js calls IE.register({...}). Nothing is saved, nothing is sent. */
(function () {
  "use strict";
  var IE = (window.IE = {});
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  IE.reduced = reduced;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "html") n.innerHTML = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else if (k === "style" && typeof v === "object") Object.assign(n.style, v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  IE.el = el;
  IE.svg = function (tag, attrs) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    return n;
  };
  IE.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  /* ---------- sound: soft tones made in the browser, off by default ---------- */
  var actx = null, soundOn = false;
  function audio() {
    if (!actx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; actx = new C(); }
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  IE.audio = audio;
  IE.soundOn = function () { return soundOn; };
  IE.tone = function (freq, dur, opt) {
    if (!soundOn) return;
    opt = opt || {}; var a = audio(); if (!a) return;
    var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = opt.type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (opt.glideTo) o.frequency.exponentialRampToValueAtTime(opt.glideTo, t + dur);
    var v = opt.vol == null ? 0.08 : opt.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.03, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  };
  IE.noise = function (dur, opt) {
    if (!soundOn) return;
    opt = opt || {}; var a = audio(); if (!a) return;
    var len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = "bandpass"; f.frequency.value = opt.freq || 900; f.Q.value = opt.q || 0.8;
    g.gain.value = opt.vol || 0.05; s.buffer = buf; s.connect(f); f.connect(g); g.connect(a.destination); s.start();
  };
  IE.vibrate = function (ms) { try { if (navigator.vibrate) return navigator.vibrate(ms); } catch (e) {} return false; };
  IE.canVibrate = !!navigator.vibrate;

  /* ---------- config check ---------- */
  var COMMON = { title: "string", month: "number", intro: "string", endMessage: "string", supportLine: "string", footerText: "string" };
  function typeOf(v) { return Array.isArray(v) ? "array" : v === null ? "null" : typeof v; }
  function check(cfg, spec) {
    var all = Object.assign({}, COMMON, spec || {}), bad = [];
    for (var k in all) {
      if (!(k in cfg)) bad.push('"' + k + '" is missing');
      else if (typeOf(cfg[k]) !== all[k]) bad.push('"' + k + '" should be a ' + all[k] + ", it is a " + typeOf(cfg[k]));
    }
    return bad;
  }

  /* ---------- page ---------- */
  var def = null;
  IE.register = function (d) { def = d; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot(); };

  var SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l5-4v14l-5-4H4z"/><g class="on"><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/></g><g class="off"><path d="M16 9l5 6M21 9l-5 6"/></g></svg>';

  function boot() {
    fetch("config.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("config"); return r.json(); })
      .then(build).catch(function (e) { console.error(e); fail(); });
  }
  function fail(lines) {
    var root = document.getElementById("app");
    root.innerHTML = "";
    root.appendChild(el("p", { class: "error", text: "This activity could not load. Please try again in a moment." }));
    if (lines) root.appendChild(el("pre", { class: "hint-text", style: { whiteSpace: "pre-wrap", textAlign: "left" }, text: "Setting problem in config.json:\n" + lines.join("\n") }));
  }

  function build(cfg) {
    var bad = check(cfg, def.settings);
    if (bad.length) return fail(bad);
    document.title = cfg.title + " · InsightEdge";
    var T = Object.assign({ ground: "#F6EEE2", ink: "#3A3330", accent: "#D98E73", soft: "#FBF6EF" }, cfg.theme || {});
    IE.theme = T;
    ["ground", "ink", "accent", "soft"].forEach(function (k) { document.documentElement.style.setProperty("--" + k, T[k]); });
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", T.ground);
    soundOn = cfg.soundDefault === true;

    var root = document.getElementById("app"); root.innerHTML = "";
    var page = el("div", { class: "page" });
    var head = el("header", null, [
      el("div", { class: "numrow" }, [
        el("span", { class: "num", "aria-hidden": "true", text: String(cfg.month).padStart(2, "0") }),
        el("p", { class: "label", text: (cfg.monthLabel || "Month {n} of 12").replace("{n}", cfg.month) })
      ]),
      el("h1", { html: cfg.titleHtml || escapeHtml(cfg.title) }),
      el("p", { class: "intro", text: cfg.intro })
    ]);
    page.appendChild(head);
    if (def.sound) {
      var sp = el("button", { class: "speaker", "aria-label": "Sound", "aria-pressed": String(soundOn), html: SPEAKER });
      sp.addEventListener("click", function () { soundOn = !soundOn; sp.setAttribute("aria-pressed", String(soundOn)); if (soundOn) audio(); if (ctx.onSound) ctx.onSound(soundOn); });
      page.appendChild(sp);
    }
    var main = el("main"), area = el("div", { class: "area" });
    main.appendChild(area); page.appendChild(main);
    page.appendChild(el("footer", null, [
      el("span", { text: cfg.footerText || "From your wellbeing planner" }),
      el("span", { class: "brandmark", role: "img", "aria-label": "InsightEdge" })
    ]));
    root.appendChild(page);

    var cleanups = [], timers = [];
    var ctx = {
      cfg: cfg, area: area, page: page, el: el, svg: IE.svg, reduced: reduced,
      tone: IE.tone, noise: IE.noise, vibrate: IE.vibrate, shuffle: IE.shuffle,
      onCleanup: function (f) { cleanups.push(f); },
      later: function (f, ms) { var id = setTimeout(f, ms); timers.push(id); return id; },
      finish: function (opts) { showEnd(opts || {}); },
      restart: function () { run(); }
    };
    function cleanup() {
      cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) {} });
      timers.splice(0).forEach(clearTimeout);
      area.innerHTML = "";
    }
    function run() { cleanup(); def.mount(ctx); }

    function showEnd(opts) {
      var support = el("p", { class: "support", text: cfg.supportLine });
      var card = el("div", { class: "card", role: "dialog", "aria-live": "polite" });
      card.appendChild(el("span", { class: "brandmark big", role: "img", "aria-label": "InsightEdge" }));
      if (opts.node) card.appendChild(el("div", { class: "extra" }, [opts.node]));
      var msg = opts.message != null ? opts.message : cfg.endMessage;
      if (msg) card.appendChild(el("p", { class: "msg", text: msg }));
      var again = el("button", { class: "soft", text: cfg.againLabel || "Do it again" });
      var done = el("button", { text: cfg.doneLabel || "All done" });
      var btns = el("div", { class: "row" }, (opts.buttons || []).concat([again, done]));
      card.appendChild(btns);
      card.appendChild(support);
      var wrap = el("div", { class: "end" }, [card]);
      document.body.appendChild(wrap);
      again.addEventListener("click", function () { wrap.remove(); run(); });
      done.addEventListener("click", function () {
        card.innerHTML = "";
        card.appendChild(el("span", { class: "brandmark big", role: "img", "aria-label": "InsightEdge" }));
        card.appendChild(el("p", { class: "msg", text: cfg.closingMessage || "See you next month." }));
        card.appendChild(el("p", { class: "note", text: cfg.closingNote || "Take this calm with you." }));
        var b = el("button", { class: "soft", text: cfg.againLabel || "Do it again" });
        b.addEventListener("click", function () { wrap.remove(); run(); });
        card.appendChild(b);
        card.appendChild(el("p", { class: "support", text: cfg.supportLine }));
      });
      setTimeout(function () { done.focus(); }, 50);
    }
    IE.showEnd = showEnd;

    if (def.ownStart) { def.mount(ctx); return; }
    var start = el("button", { class: "start", text: cfg.startLabel || "Start" });
    var preview = def.preview ? def.preview(ctx) : null;
    if (preview) area.appendChild(preview);
    area.appendChild(start);
    start.addEventListener("click", function () { if (soundOn) audio(); run(); });
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  IE.escape = escapeHtml;

  /* Draws the InsightEdge lockup onto a canvas (for saved pictures). Never blocks: resolves even if the logo cannot load. */
  IE.stamp = function (ctx, x, y, w, colour) {
    return fetch("../shared/brand/HorizontalLockup.svg").then(function (r) { return r.text(); }).then(function (t) {
      t = t.replace(/fill="black"/g, 'fill="' + colour + '"');
      return new Promise(function (res) {
        var img = new Image();
        img.onload = function () { ctx.drawImage(img, x, y, w, w * 473 / 1198); res(); };
        img.onerror = function () { res(); };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(t);
      });
    }).catch(function () {});
  };
})();
