(function () {
  var queue = [];
  IE.register({
    sound: true,
    ownStart: true,
    settings: { messages: "array", revealPercent: "number", brushSize: "number", foilColours: "array", confettiCount: "number", allowRevealButton: "boolean" },
    mount: function (c) {
      var cfg = c.cfg, el = c.el, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!queue.length) queue = c.shuffle(cfg.messages);
      var text = queue.shift();
      var cv = el("canvas", { "aria-hidden": "true" }), msg = el("div", { class: "msg" }, [el("span", { text: text }), el("span", { class: "brandmark", role: "img", "aria-label": "InsightEdge" })]);
      var card = el("div", { class: "scard", role: "img", "aria-label": cfg.scratchText }, [msg, cv]);
      var reveal = el("button", { class: "soft", text: cfg.revealLabel }), another = el("button", { class: "hidden fade-in", text: cfg.anotherLabel });
      var support = el("p", { class: "support hidden fade-in", text: cfg.supportLine });
      c.area.append(card, el("div", { class: "row" }, [cfg.allowRevealButton ? reveal : null, another]), support);
      var g = cv.getContext("2d"), W, H, done = false;
      function paint() {
        var r = card.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
        var fc = cfg.foilColours, gr = g.createLinearGradient(0, 0, W, H);
        fc.forEach(function (col, i) { gr.addColorStop(i / Math.max(1, fc.length - 1), col); });
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        for (var i = 0; i < W * H / 40; i++) { g.fillStyle = Math.random() < .5 ? "rgba(255,255,255,.35)" : "rgba(160,120,60,.08)"; g.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2); }
        g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.moveTo(W * .1, 0); g.lineTo(W * .35, 0); g.lineTo(W * .15, H); g.lineTo(-W * .1, H); g.fill();
        g.fillStyle = cfg.foilInk || "#7A6440"; g.font = "300 26px Fraunces, Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(cfg.scratchText, W / 2, H / 2);
        g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 1.2; g.beginPath(); g.arc(W / 2, H / 2 + 42, 7, 0, 7); g.stroke();
      }
      requestAnimationFrame(paint);
      var down = false, lastP = null;
      function local(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
      function scratch(p) {
        g.globalCompositeOperation = "destination-out";
        var steps = lastP ? Math.ceil(Math.hypot(p[0] - lastP[0], p[1] - lastP[1]) / 6) : 1;
        for (var s = 1; s <= steps; s++) {
          var x = lastP ? lastP[0] + (p[0] - lastP[0]) * s / steps : p[0], y = lastP ? lastP[1] + (p[1] - lastP[1]) * s / steps : p[1];
          var rg = g.createRadialGradient(x, y, 0, x, y, cfg.brushSize); rg.addColorStop(0, "rgba(0,0,0,1)"); rg.addColorStop(.6, "rgba(0,0,0,.9)"); rg.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = rg; g.beginPath(); g.arc(x, y, cfg.brushSize, 0, 7); g.fill();
        }
        g.globalCompositeOperation = "source-over"; if (lastP && Math.random() < .4) c.noise(.07, { freq: 3600, q: 1.2, vol: .035 }); lastP = p;
      }
      cv.addEventListener("pointerdown", function (e) { if (done) return; e.preventDefault(); down = true; lastP = null; try { cv.setPointerCapture(e.pointerId); } catch (_) {}; scratch(local(e)); });
      cv.addEventListener("pointermove", function (e) { if (down && !done) scratch(local(e)); });
      cv.addEventListener("pointerup", function () { down = false; });
      var iv = setInterval(function () {
        if (done || !W) return; var d = g.getImageData(0, 0, cv.width, cv.height).data, gone = 0, tot = 0;
        for (var i = 3; i < d.length; i += 4 * 16) { tot++; if (d[i] < 40) gone++; }
        if (gone / tot * 100 >= cfg.revealPercent) finish();
      }, 300);
      function finish() {
        if (done) return; done = true; cv.style.opacity = 0; reveal.classList.add("hidden"); another.classList.remove("hidden"); support.classList.remove("hidden");
        if (!queue.length) another.classList.add("hidden");
        confetti(); c.tone(784, .4, { vol: .04 }); c.vibrate(15);
      }
      function confetti() {
        if (c.reduced) return;
        var fc = el("canvas", { class: "confetti" }); document.body.appendChild(fc); var q = fc.getContext("2d");
        fc.width = innerWidth * dpr; fc.height = innerHeight * dpr; q.setTransform(dpr, 0, 0, dpr, 0, 0);
        var r = card.getBoundingClientRect(), dots = [];
        for (var i = 0; i < cfg.confettiCount; i++) dots.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, vx: (Math.random() - .5) * 7, vy: -Math.random() * 6 - 1, r: 3 + Math.random() * 4, col: cfg.confettiColours[i % cfg.confettiColours.length], life: 1 });
        (function f() { q.clearRect(0, 0, innerWidth, innerHeight); dots.forEach(function (d) { d.vy += .12; d.x += d.vx; d.y += d.vy; d.life -= .01; q.globalAlpha = Math.max(0, d.life); q.fillStyle = d.col; q.beginPath(); q.arc(d.x, d.y, d.r, 0, 7); q.fill(); });
          if (dots.some(function (d) { return d.life > 0; })) requestAnimationFrame(f); else fc.remove(); })();
      }
      reveal.addEventListener("click", finish);
      another.addEventListener("click", function () { c.restart(); });
      c.onCleanup(function () { clearInterval(iv); });
    }
  });
})();
