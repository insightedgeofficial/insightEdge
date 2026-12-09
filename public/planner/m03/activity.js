IE.register({
  sound: true,
  settings: { colourSets: "array", textures: "array", splatMinSize: "number", splatMaxSize: "number", maxSplats: "number", autoEndSeconds: "number", allowSave: "boolean" },
  mount: function (c) {
    var cfg = c.cfg, el = c.el, dpr = Math.min(2, window.devicePixelRatio || 1), OP = cfg.splashOpacity || 0.6;
    var ICONS = {
      splash: '<path d="M13 5c3 0 4 3 6 3s4 2 3 5-3 3-2 6-3 4-6 3-4 1-6-1-3-3-2-6 0-5 2-7 2-3 5-3z" fill="currentColor" opacity=".55"/><circle cx="23" cy="5" r="1.6" fill="currentColor" opacity=".55"/><circle cx="4" cy="22" r="1.3" fill="currentColor" opacity=".55"/>',
      watercolour: '<defs><radialGradient id="wg"><stop offset=".55" stop-color="currentColor" stop-opacity=".25"/><stop offset=".95" stop-color="currentColor" stop-opacity=".6"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs><circle cx="13" cy="13" r="11" fill="url(#wg)"/>',
      chalk: '<g fill="currentColor" opacity=".7"><rect x="6" y="8" width="2" height="2"/><rect x="10" y="5" width="2" height="2"/><rect x="14" y="9" width="2" height="2"/><rect x="9" y="12" width="2" height="2"/><rect x="17" y="13" width="2" height="2"/><rect x="12" y="16" width="2" height="2"/><rect x="6" y="15" width="2" height="2"/><rect x="16" y="18" width="2" height="2"/><rect x="19" y="8" width="2" height="2"/><rect x="11" y="20" width="2" height="2"/></g>',
      dots: '<g fill="currentColor" opacity=".6"><circle cx="9" cy="9" r="3.5"/><circle cx="17" cy="8" r="2.2"/><circle cx="15" cy="15" r="4"/><circle cx="7" cy="17" r="2.4"/><circle cx="20" cy="19" r="1.6"/></g>'
    };

    var setIdx = Math.min(cfg.defaultColourSet || 0, cfg.colourSets.length - 1);
    var tex = cfg.defaultTexture || (cfg.textures[0] && cfg.textures[0].id) || "splash";
    var pal = cfg.colourSets[setIdx].colours.slice(), ci = 0;

    var cv = el("canvas"), empty = el("div", { class: "empty", text: cfg.emptyText });
    var wrap = el("div", { class: "canvas-wrap", role: "img", "aria-label": "Splash canvas" }, [cv, empty]);
    var setStrip = el("div", { class: "strip", role: "group", "aria-label": "Colours" });
    var texStrip = el("div", { class: "strip", role: "group", "aria-label": "Textures" });
    cfg.colourSets.forEach(function (s, i) {
      var sw = el("span", { class: "sw" }); s.colours.slice(0, 4).forEach(function (col) { sw.appendChild(el("i", { style: { background: col } })); });
      var b = el("button", { class: "chip", "aria-pressed": "false" }, [sw, el("span", { text: s.name })]);
      b.addEventListener("click", function () { setIdx = i; pal = s.colours.slice(); ci = 0; mark(); b.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" }); });
      setStrip.appendChild(b);
    });
    cfg.textures.forEach(function (t) {
      var b = el("button", { class: "chip", "aria-pressed": "false", "data-id": t.id, html: '<svg viewBox="0 0 26 26">' + (ICONS[t.id] || ICONS.splash) + "</svg>" });
      b.appendChild(el("span", { text: t.label }));
      b.addEventListener("click", function () { tex = t.id; mark(); b.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" }); });
      texStrip.appendChild(b);
    });
    function mark() {
      [].forEach.call(setStrip.children, function (b, i) { b.classList.toggle("on", i === setIdx); b.setAttribute("aria-pressed", String(i === setIdx)); b.style.color = ""; });
      [].forEach.call(texStrip.children, function (b) { var on = b.dataset.id === tex; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); b.querySelector("svg").style.color = pal[1]; });
    }
    mark();
    var bClear = el("button", { class: "soft small", text: "Clear" }), bDone = el("button", { class: "small", text: "Done" });
    c.area.style.justifyContent = "flex-start"; c.area.style.gap = "10px";
    c.area.append(wrap, el("div", { class: "pickers" }, [setStrip, texStrip]), el("div", { class: "row" }, [bClear, bDone]));

    var g = cv.getContext("2d"), W = 0, H = 0, baked = document.createElement("canvas"), bg = baked.getContext("2d");
    var splats = [], live = [], used = false, raf = 0;
    function size() {
      var r = wrap.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = baked.width = W * dpr; cv.height = baked.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); bg.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebake(); kick();
    }
    function rand(a, b) { return a + Math.random() * (b - a); }
    function outline(r, n, wob) { var pts = []; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, rr = r * (1 - wob / 2 + Math.random() * wob); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return pts; }
    function make(x, y, r, colour, small) {
      var s = { x: x, y: y, r: r, colour: colour, tex: tex, born: performance.now() };
      if (tex === "splash") {
        s.pts = outline(r, small ? 8 : 14, .38); s.drops = [];
        if (!small) for (var j = 0, m = 6 + Math.floor(Math.random() * 7); j < m; j++) { var a = Math.random() * 6.283, d = r * rand(1.05, 2.15); s.drops.push([Math.cos(a) * d, Math.sin(a) * d, 3 + Math.random() * r * .16]); }
      } else if (tex === "watercolour") {
        s.layers = []; for (var L = 0; L < (small ? 2 : 5); L++) s.layers.push(outline(r * rand(.82, 1.08), 18, .3));
        s.rim = s.layers[0];
      } else if (tex === "chalk") {
        s.parts = []; var n = Math.min(small ? 60 : 1000, Math.round(r * r / 5));
        for (var k = 0; k < n; k++) { var an = Math.random() * 6.283, dd = r * Math.sqrt(Math.random()) * rand(.85, 1.08); s.parts.push([Math.cos(an) * dd, Math.sin(an) * dd, rand(1.4, 4), rand(.3, .9)]); }
      } else {
        s.dots = []; var nd = small ? 3 : Math.round(rand(16, 30));
        for (var q = 0; q < nd; q++) { var ang = Math.random() * 6.283, dist = r * Math.sqrt(Math.random()) * 1.15; s.dots.push([Math.cos(ang) * dist, Math.sin(ang) * dist, small ? rand(2, 5) : rand(r * .06, r * .22)]); }
      }
      return s;
    }
    function smooth(ctx, s, pts, k) {
      var n = pts.length; ctx.beginPath();
      ctx.moveTo(s.x + (pts[n - 1][0] + pts[0][0]) / 2 * k, s.y + (pts[n - 1][1] + pts[0][1]) / 2 * k);
      for (var i = 0; i < n; i++) { var p = pts[i], q = pts[(i + 1) % n]; ctx.quadraticCurveTo(s.x + p[0] * k, s.y + p[1] * k, s.x + (p[0] + q[0]) / 2 * k, s.y + (p[1] + q[1]) / 2 * k); }
      ctx.closePath();
    }
    function paint(ctx, s, k, fade) {
      ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = s.colour; ctx.strokeStyle = s.colour;
      if (s.tex === "splash") {
        ctx.globalAlpha = OP * fade; smooth(ctx, s, s.pts, k); ctx.fill();
        s.drops.forEach(function (d) { ctx.beginPath(); ctx.arc(s.x + d[0] * k, s.y + d[1] * k, d[2] * Math.min(1, k), 0, 7); ctx.fill(); });
      } else if (s.tex === "watercolour") {
        s.layers.forEach(function (pts) { ctx.globalAlpha = .16 * fade; smooth(ctx, s, pts, k); ctx.fill(); });
        ctx.globalAlpha = .35 * fade; ctx.lineWidth = 1.6; smooth(ctx, s, s.rim, k); ctx.stroke();
      } else if (s.tex === "chalk") {
        s.parts.forEach(function (p) { ctx.globalAlpha = p[3] * fade; ctx.fillRect(s.x + p[0] * k, s.y + p[1] * k, p[2], p[2] * .8); });
      } else {
        ctx.globalAlpha = .7 * fade; s.dots.forEach(function (d) { ctx.beginPath(); ctx.arc(s.x + d[0] * k, s.y + d[1] * k, d[2] * Math.min(1, k), 0, 7); ctx.fill(); });
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    function rebake() { bg.clearRect(0, 0, W, H); splats.forEach(function (s) { paint(bg, s, 1, 1); }); }
    function draw() {
      var now = performance.now(), dur = c.reduced ? 1 : 260;
      g.clearRect(0, 0, W, H); g.drawImage(baked, 0, 0, W, H);
      live = live.filter(function (s) {
        var t = Math.min(1, (now - s.born) / dur);
        if (t >= 1) { paint(bg, s, 1, 1); splats.push(s); paint(g, s, 1, 1); return false; }
        var k = c.reduced ? 1 : (t < .7 ? t / .7 * 1.08 : 1.08 - .08 * (t - .7) / .3);
        paint(g, s, k, c.reduced ? t : 1); return true;
      });
      if (splats.length > cfg.maxSplats) { splats.splice(0, splats.length - cfg.maxSplats); rebake(); }
      raf = live.length ? requestAnimationFrame(draw) : 0;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }
    function add(s) { live.push(s); kick(); }
    function use() { if (!used) { used = true; empty.style.opacity = 0; if (cfg.autoEndSeconds > 0) c.later(end, cfg.autoEndSeconds * 1000); } }

    var down = false, lx = 0, ly = 0;
    function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener("pointerdown", function (e) {
      e.preventDefault(); use(); down = true; var p = pt(e); lx = p[0]; ly = p[1];
      var r = Math.min(rand(cfg.splatMinSize, cfg.splatMaxSize), W * .28);
      add(make(p[0], p[1], r, pal[ci % pal.length], false)); ci++;
      if (tex === "chalk") c.noise(.12, { freq: 3000, q: .5, vol: .04 }); else c.tone(rand(180, 240), .08, { glideTo: 90, vol: .09 });
      c.vibrate(10);
    });
    cv.addEventListener("pointermove", function (e) {
      if (!down) return; var p = pt(e), dx = p[0] - lx, dy = p[1] - ly;
      if (dx * dx + dy * dy >= 24 * 24) { lx = p[0]; ly = p[1]; add(make(p[0], p[1], tex === "chalk" ? rand(9, 14) : rand(7, 13), pal[(ci - 1 + pal.length) % pal.length], true)); }
    });
    function up() { down = false; }
    window.addEventListener("pointerup", up);
    bClear.addEventListener("click", function () {
      cv.style.opacity = 0;
      c.later(function () { splats = []; live = []; bg.clearRect(0, 0, W, H); g.clearRect(0, 0, W, H); cv.style.opacity = 1; }, 620);
    });
    var ended = false;
    function end() {
      if (ended) return; ended = true;
      var out = document.createElement("canvas"); out.width = cv.width; out.height = cv.height;
      var o = out.getContext("2d"); o.fillStyle = IE.theme.soft; o.fillRect(0, 0, out.width, out.height); o.drawImage(cv, 0, 0);
      var w = Math.min(out.width * .3, 260 * dpr);
      (IE.stamp ? IE.stamp(o, out.width - w - 14 * dpr, out.height - w * .395 - 10 * dpr, w, IE.theme.ink) : Promise.resolve()).then(function () {
        var url = out.toDataURL("image/png");
        var img = el("img", { class: "pic", src: url, alt: "Your splash picture" });
        var save = el("button", { class: "soft", text: cfg.saveLabel || "Save picture" });
        save.addEventListener("click", function () { var a = el("a", { href: url, download: "my-splash-insightedge.png" }); document.body.appendChild(a); a.click(); a.remove(); });
        c.finish({ node: img, buttons: cfg.allowSave ? [save] : [] });
      });
    }
    bDone.addEventListener("click", end);
    window.addEventListener("resize", size);
    requestAnimationFrame(size);
    c.onCleanup(function () { cancelAnimationFrame(raf); window.removeEventListener("pointerup", up); window.removeEventListener("resize", size); });
  }
});
