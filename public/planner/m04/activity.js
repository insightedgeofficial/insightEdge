IE.register({
  sound: true,
  ownStart: true,
  settings: { shakeSeconds: "number", stillSeconds: "number", sensitivity: "number", countdownSeconds: "number", maxCritters: "number", autoBurstMs: "number", critterTypes: "array", critterColours: "array", stillPrompts: "array", handsOnlyDefault: "boolean", instructionText: "string" },
  mount: function (c) {
    var cfg = c.cfg, el = c.el, S = c.svg, INK = IE.theme.ink;
    var HANDS = '<svg viewBox="0 0 120 80" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M22 70V44c0-3 2-5 4.5-5S31 41 31 44v6M31 48V26c0-3 2-5 4.5-5S40 23 40 26v20M40 44V20c0-3 2-5 4.5-5S49 17 49 20v24M49 42V28c0-3 2-5 4.5-5S58 25 58 28v22c0 12-7 20-18 20h-4c-6 0-10-3-14-7l-8-10c-2-2-2-5 0-7s5-2 7 0l1 1"/>' +
      '<g transform="translate(120 0) scale(-1 1)"><path d="M22 70V44c0-3 2-5 4.5-5S31 41 31 44v6M31 48V26c0-3 2-5 4.5-5S40 23 40 26v20M40 44V20c0-3 2-5 4.5-5S49 17 49 20v24M49 42V28c0-3 2-5 4.5-5S58 25 58 28v22c0 12-7 20-18 20h-4c-6 0-10-3-14-7l-8-10c-2-2-2-5 0-7s5-2 7 0l1 1"/></g>' +
      '<path d="M8 30l-5-3M10 20l-4-6M112 30l5-3M110 20l4-6" stroke="' + IE.theme.accent + '"/></svg>';
    var R = 46, CIRC = 2 * Math.PI * R;
    var ring = S("svg", { class: "ring", viewBox: "0 0 100 100" });
    ring.appendChild(S("circle", { cx: 50, cy: 50, r: R, fill: "none", stroke: INK, "stroke-opacity": .18, "stroke-width": 1.2 }));
    var arc = S("circle", { cx: 50, cy: 50, r: R, fill: "none", stroke: IE.theme.accent, "stroke-width": 2.4, "stroke-linecap": "round", "stroke-dasharray": CIRC, "stroke-dashoffset": 0 });
    ring.appendChild(arc);
    var disc = el("button", { class: "disc", "aria-label": "Shake circle", html: HANDS });
    var stage = el("div", { class: "stage" }, [ring, disc]);
    var text = el("p", { class: "note", "aria-live": "polite", text: cfg.instructionText });
    var phone = el("button", { text: cfg.phoneButton }), hands = el("button", { class: "soft", text: cfg.handsButton });
    var hold = el("p", { class: "hint-text", text: cfg.holdNote });
    var choice = el("div", { class: "choice" }, [phone, hands, hold]);
    var stop = el("button", { class: "link hidden", text: "Stop" });
    c.area.append(stage, text, choice, stop);

    var cv = el("canvas", { class: "confetti" }); document.body.appendChild(cv);
    var g = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1);
    function fit() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    fit(); window.addEventListener("resize", fit);

    /* ---------- goofy googly-eyed critters ---------- */
    var bugs = [], raf = 0, phase = "choose", t0 = 0, mode = null, auto = 0;
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function burst(n) {
      var r = disc.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      for (var i = 0; i < n && bugs.length < cfg.maxCritters; i++) {
        var a = -Math.PI / 2 + (Math.random() - .5) * 2.2, sp = 5 + Math.random() * 5;
        bugs.push({ type: pick(cfg.critterTypes), col: pick(cfg.critterColours), x: cx + (Math.random() - .5) * 30, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          s: 18 + Math.random() * 12, rot: (Math.random() - .5) * .6, spin: (Math.random() - .5) * .12, born: performance.now(), life: 1,
          eyes: [{ x: 0, y: 0, vx: 0, vy: 0 }, { x: 0, y: 0, vx: 0, vy: 0 }], blink: Math.random() * 3000, tongue: Math.random() < .35 });
      }
      if (n && bugs.length < cfg.maxCritters) c.tone(240 + Math.random() * 140, .2, { glideTo: 520 + Math.random() * 260, vol: .045 });
    }
    function eye(ex, ey, er, p, now, b) {
      g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 1.3;
      g.beginPath(); g.arc(ex, ey, er, 0, 7); g.fill(); g.stroke();
      var blinking = (now + b.blink) % 3200 < 120;
      if (blinking) { g.beginPath(); g.moveTo(ex - er * .8, ey); g.lineTo(ex + er * .8, ey); g.stroke(); return; }
      var m = er * .5, px = Math.max(-m, Math.min(m, p.x)), py = Math.max(-m, Math.min(m, p.y));
      g.fillStyle = INK; g.beginPath(); g.arc(ex + px, ey + py, er * .48, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(ex + px - er * .15, ey + py - er * .18, er * .13, 0, 7); g.fill();
    }
    function mouth(x, y, w, b) {
      g.strokeStyle = INK; g.lineWidth = 1.6; g.lineCap = "round"; g.beginPath(); g.arc(x, y - w * .3, w * .55, .2 * Math.PI, .8 * Math.PI); g.stroke();
      if (b.tongue) { g.fillStyle = "#E98C95"; g.beginPath(); g.ellipse(x + w * .12, y + w * .3, w * .2, w * .26, 0, 0, 7); g.fill(); }
    }
    function star(r) { g.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .5 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); }
    function drawBug(b, now) {
      var age = (now - b.born) / 1000, sc = c.reduced ? 1 : Math.min(1, age / .18) * (1 + .18 * Math.sin(Math.min(1, age / .4) * Math.PI)), s = b.s;
      var squash = 1 + Math.max(-.15, Math.min(.15, b.vy * .02));
      g.save(); g.translate(b.x, b.y); g.rotate(b.rot); g.scale(sc / squash, sc * squash); g.globalAlpha = Math.max(0, Math.min(1, b.life * 1.6));
      g.fillStyle = b.col; g.strokeStyle = INK; g.lineWidth = 1.4;
      if (b.type === "blob") {
        g.beginPath(); for (var i = 0; i <= 24; i++) { var a = i / 24 * Math.PI * 2, rr = s * (1 + .07 * Math.sin(a * 3 + now / 160)); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill();
        eye(-s * .36, -s * .2, s * .34, b.eyes[0], now, b); eye(s * .36, -s * .24, s * .3, b.eyes[1], now, b); mouth(0, s * .45, s * .55, b);
      } else if (b.type === "bean") {
        g.beginPath(); g.ellipse(0, 0, s * 1.15, s * .82, 0, 0, 7); g.fill();
        eye(0, -s * .1, s * .5, b.eyes[0], now, b); mouth(0, s * .55, s * .4, b);
      } else if (b.type === "star") {
        star(s * 1.25); g.fill();
        eye(-s * .3, -s * .05, s * .27, b.eyes[0], now, b); eye(s * .3, -s * .05, s * .27, b.eyes[1], now, b); mouth(0, s * .45, s * .35, b);
      } else {
        g.strokeStyle = b.col; g.lineWidth = s * .7; g.lineCap = "round"; g.beginPath();
        for (var k = 0; k <= 16; k++) { var t = k / 16, xx = -s * 1.3 + t * s * 2.4, yy = Math.sin(t * Math.PI * 2 + now / 120) * s * .35; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
        g.stroke(); var hy = Math.sin(Math.PI * 2 + now / 120) * s * .35;
        eye(s * 1.1, hy - s * .25, s * .3, b.eyes[0], now, b); eye(s * 1.45, hy - s * .3, s * .24, b.eyes[1], now, b);
      }
      g.restore();
    }
    function loop(now) {
      g.clearRect(0, 0, innerWidth, innerHeight);
      bugs.forEach(function (b) {
        var ax = 0, ay = .22;
        if (!c.reduced) { b.vx *= .99; b.vy += ay; b.x += b.vx; b.y += b.vy; b.rot += b.spin; }
        b.eyes.forEach(function (p) {
          // googly pupils: spring toward "down", kicked by the body's motion
          p.vx += (0 - p.x) * .06 - b.vx * .05; p.vy += (b.s * .2 - p.y) * .06 - (b.vy - ay) * .03;
          p.vx *= .86; p.vy *= .86; p.x += p.vx; p.y += p.vy;
        });
        b.life -= c.reduced ? .012 : .006; drawBug(b, now);
      });
      bugs = bugs.filter(function (b) { return b.life > 0 && b.y < innerHeight + 60; });
      if (phase === "shake") {
        var p = (now - t0) / 1000 / cfg.shakeSeconds;
        arc.setAttribute("stroke-dashoffset", CIRC * Math.min(1, p));
        if (now - auto > (mode === "phone" ? cfg.autoBurstMs * 2.2 : cfg.autoBurstMs)) { auto = now; burst(1 + (Math.random() < .35 ? 1 : 0)); }
        if (p >= 1) calm();
      } else if (phase === "still") {
        var q = (now - t0) / 1000 / cfg.stillSeconds;
        arc.setAttribute("stroke-dashoffset", CIRC * Math.min(1, q));
        stage.style.opacity = 1 - .5 * Math.min(1, q);
        if (q >= 1) { phase = "done"; c.finish(); }
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    var smooth = 0, lastA = null, lastBurst = 0;
    function onMotion(e) {
      if (phase !== "shake") return;
      var a = e.acceleration && e.acceleration.x != null ? e.acceleration : e.accelerationIncludingGravity; if (!a) return;
      var v = [a.x || 0, a.y || 0, a.z || 0];
      var mag = lastA ? Math.hypot(v[0] - lastA[0], v[1] - lastA[1], v[2] - lastA[2]) : 0; lastA = v;
      smooth = smooth * .8 + mag * .2;
      var now = performance.now(), level = smooth * cfg.sensitivity;
      if (level > 2.5 && now - lastBurst > 160) { lastBurst = now; burst(Math.min(4, Math.round(level / 3))); }
    }
    function countdown(done) {
      phase = "count"; var n = cfg.countdownSeconds;
      function show(v, go) { disc.innerHTML = ""; disc.appendChild(el("span", { class: "count" + (go ? " go" : ""), text: v })); c.vibrate(15); c.tone(go ? 784 : 523, go ? .35 : .15, { vol: .05 }); }
      for (var i = 0; i < n; i++) (function (k) { c.later(function () { show(String(n - k)); }, k * 1000); })(i);
      c.later(function () { show(cfg.goText || "Go!", true); }, n * 1000);
      c.later(function () { disc.innerHTML = HANDS; done(); }, n * 1000 + 600);
    }
    function begin(m, kindText) {
      mode = m; choice.classList.add("hidden"); stop.classList.remove("hidden");
      text.textContent = kindText || (m === "phone" ? cfg.instructionText : cfg.handsText);
      if (m === "phone") window.addEventListener("devicemotion", onMotion);
      countdown(function () { phase = "shake"; t0 = auto = performance.now(); disc.classList.add("wiggle"); burst(3); });
    }
    function handsMode(kind) { begin("hands", kind ? cfg.fallbackText : null); }
    disc.addEventListener("click", function () { if (phase === "shake") burst(3); });
    phone.addEventListener("click", function () {
      choice.innerHTML = "";
      var go = el("button", { text: cfg.permissionGo }), no = el("button", { class: "soft", text: cfg.handsButton });
      choice.append(el("p", { class: "note", text: cfg.permissionText }), go, no);
      no.addEventListener("click", function () { handsMode(false); });
      go.addEventListener("click", function () {
        if (!("DeviceMotionEvent" in window)) return handsMode(true);
        if (typeof DeviceMotionEvent.requestPermission === "function") {
          DeviceMotionEvent.requestPermission().then(function (s) { s === "granted" ? sensorCheck() : handsMode(true); }).catch(function () { handsMode(true); });
        } else sensorCheck();
      });
    });
    function sensorCheck() {
      var got = false; function probe() { got = true; } window.addEventListener("devicemotion", probe, { once: true });
      setTimeout(function () { window.removeEventListener("devicemotion", probe); got ? begin("phone") : handsMode(true); }, 500);
    }
    hands.addEventListener("click", function () { handsMode(false); });
    if (cfg.handsOnlyDefault) phone.classList.add("hidden");
    function calm() {
      phase = "calming"; disc.classList.remove("wiggle"); window.removeEventListener("devicemotion", onMotion);
      arc.setAttribute("stroke-dashoffset", 0);
      var prompt = el("p", { class: "prompt fade-in", "aria-live": "polite" }); text.replaceWith(prompt);
      cfg.stillPrompts.forEach(function (line, i) { c.later(function () { prompt.classList.remove("fade-in"); void prompt.offsetWidth; prompt.classList.add("fade-in"); prompt.textContent = line; }, i * 3000); });
      c.later(function () { phase = "still"; t0 = performance.now(); c.tone(392, 1.6, { vol: .03 }); c.tone(587, 1.6, { vol: .02 }); }, (cfg.stillPrompts.length - 1) * 3000);
    }
    stop.addEventListener("click", function () { c.restart(); });
    c.onCleanup(function () { cancelAnimationFrame(raf); cv.remove(); window.removeEventListener("devicemotion", onMotion); window.removeEventListener("resize", fit); });
  }
});
