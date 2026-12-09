(function () {
  var level = 0;
  IE.register({
    sound: true,
    settings: { sizes: "array", seed: "string", showWayAfterSeconds: "number", trailColour: "string", instructionText: "string" },
    preview: function (c) { return c.el("p", { class: "note", text: c.cfg.instructionText }); },
    mount: function (c) {
      var cfg = c.cfg, el = c.el, S = c.svg, sz = cfg.sizes[Math.min(level, cfg.sizes.length - 1)], CW = sz[0], CH = sz[1], U = 40;
      function rng(str) { var h = 1779033703; for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
      var rand = cfg.seed ? rng(cfg.seed + ":" + level) : Math.random;
      // walls: open[i] = {n,e,s,w}
      var open = []; for (var i = 0; i < CW * CH; i++) open.push({ n: 0, e: 0, s: 0, w: 0 });
      var seen = new Array(CW * CH).fill(false), stack = [0]; seen[0] = true;
      var D = { n: [0, -1, "s"], e: [1, 0, "w"], s: [0, 1, "n"], w: [-1, 0, "e"] };
      while (stack.length) {
        var cur = stack[stack.length - 1], x = cur % CW, y = Math.floor(cur / CW);
        var opts = Object.keys(D).filter(function (d) { var nx = x + D[d][0], ny = y + D[d][1]; return nx >= 0 && ny >= 0 && nx < CW && ny < CH && !seen[ny * CW + nx]; });
        if (!opts.length) { stack.pop(); continue; }
        var d = opts[Math.floor(rand() * opts.length)], nx = x + D[d][0], ny = y + D[d][1], ni = ny * CW + nx;
        open[cur][d] = 1; open[ni][D[d][2]] = 1; seen[ni] = true; stack.push(ni);
      }
      var END = CW * CH - 1, P = 6;
      var svg = S("svg", { viewBox: (-P) + " " + (-P) + " " + (CW * U + 2 * P) + " " + (CH * U + 2 * P) });
      var defs = S("defs"); defs.innerHTML = '<radialGradient id="sg"><stop offset="0" stop-color="#F2DFA8"/><stop offset=".6" stop-color="#E6C88F" stop-opacity=".6"/><stop offset="1" stop-color="#E6C88F" stop-opacity="0"/></radialGradient>'; svg.appendChild(defs);
      var way = S("path", { fill: "none", stroke: "#E6C88F", "stroke-width": 10, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 });
      var trail = S("polyline", { fill: "none", stroke: cfg.trailColour, "stroke-width": 12, "stroke-linecap": "round", "stroke-linejoin": "round" });
      svg.appendChild(way); svg.appendChild(trail);
      var wd = "";
      for (var j = 0; j < CW * CH; j++) {
        var cx = (j % CW) * U, cy = Math.floor(j / CW) * U;
        if (!open[j].n) wd += "M" + cx + " " + cy + "h" + U;
        if (!open[j].w) wd += "M" + cx + " " + cy + "v" + U;
        if (j % CW === CW - 1 && !open[j].e) wd += "M" + (cx + U) + " " + cy + "v" + U;
        if (Math.floor(j / CW) === CH - 1 && !open[j].s) wd += "M" + cx + " " + (cy + U) + "h" + U;
      }
      svg.appendChild(S("path", { d: wd, stroke: IE.theme.ink, "stroke-opacity": .45, "stroke-width": 3, "stroke-linecap": "round", fill: "none" }));
      function ctr(k) { return [(k % CW) * U + U / 2, Math.floor(k / CW) * U + U / 2]; }
      var ec = ctr(END), bloom = S("g", { class: "bloom" });
      for (var p = 0; p < 5; p++) { var a = p * 72; bloom.appendChild(S("ellipse", { cx: ec[0], cy: ec[1] - 8, rx: 5.5, ry: 9, fill: p % 2 ? IE.theme.accent : IE.theme.soft, stroke: IE.theme.accent, "stroke-width": .8, transform: "rotate(" + a + " " + ec[0] + " " + ec[1] + ")" })); }
      bloom.appendChild(S("circle", { cx: ec[0], cy: ec[1], r: 4, fill: "#E6C88F" }));
      bloom.style.transform = "scale(.45)"; svg.appendChild(bloom);
      var sc = ctr(0);
      svg.appendChild(S("circle", { cx: sc[0], cy: sc[1], r: 16, fill: "url(#sg)" }));
      var dot = S("circle", { cx: sc[0], cy: sc[1], r: 9, fill: IE.theme.ink }); svg.appendChild(dot);
      var box = el("div", { class: "maze", role: "application", "aria-label": cfg.instructionText }, [svg]);
      var wayB = el("button", { class: "soft small hidden fade-in", text: cfg.showWayLabel });
      c.area.append(el("p", { class: "note", text: cfg.instructionText }), box, wayB);

      var path = [0], pos = 0, active = false, lastProg = Date.now(), done = false;
      function draw() { trail.setAttribute("points", path.map(function (k) { return ctr(k).join(","); }).join(" ")); var q = ctr(pos); dot.setAttribute("cx", q[0]); dot.setAttribute("cy", q[1]); }
      draw();
      function cellAt(e) { var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; var x = (e.clientX - r.left) / r.width * vb.width + vb.x, y = (e.clientY - r.top) / r.height * vb.height + vb.y; return [x / U, y / U]; }
      function step(dir) {
        var x = pos % CW, y = Math.floor(pos / CW); if (!open[pos][dir]) return false;
        var n = (y + D[dir][1]) * CW + x + D[dir][0];
        if (path.length > 1 && path[path.length - 2] === n) path.pop(); else path.push(n);
        pos = n; lastProg = Date.now(); return true;
      }
      function follow(fx, fy) {
        for (var guard = 0; guard < 6; guard++) {
          var x = pos % CW, y = Math.floor(pos / CW), dx = fx - (x + .5), dy = fy - (y + .5);
          if (Math.abs(dx) < .5 && Math.abs(dy) < .5) break;
          var first = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "e" : "w") : (dy > 0 ? "s" : "n");
          var second = Math.abs(dx) > Math.abs(dy) ? (Math.abs(dy) >= .5 ? (dy > 0 ? "s" : "n") : null) : (Math.abs(dx) >= .5 ? (dx > 0 ? "e" : "w") : null);
          if (!step(first) && !(second && step(second))) break;
        }
        draw();
        if (pos === END && !done) { done = true; active = false; bloom.style.transform = "scale(1.15)"; c.tone(523, .4, { vol: .04 }); c.later(function () { c.tone(784, .6, { vol: .04 }); }, 200); c.later(finish, 1400); }
      }
      box.addEventListener("pointerdown", function (e) { if (done) return; var f = cellAt(e), q = [pos % CW + .5, Math.floor(pos / CW) + .5]; if (Math.hypot(f[0] - q[0], f[1] - q[1]) < 1.1) { active = true; try { box.setPointerCapture(e.pointerId); } catch (_) {}; follow(f[0], f[1]); } });
      box.addEventListener("pointermove", function (e) { if (active) { var f = cellAt(e); follow(f[0], f[1]); } });
      box.addEventListener("pointerup", function () { active = false; });
      box.addEventListener("pointercancel", function () { active = false; });
      var iv = setInterval(function () { if (!done && Date.now() - lastProg > cfg.showWayAfterSeconds * 1000) wayB.classList.remove("hidden"); }, 1000);
      wayB.addEventListener("click", function () {
        var prev = {}, q = [pos]; prev[pos] = -1;
        while (q.length) { var k = q.shift(); if (k === END) break; ["n", "e", "s", "w"].forEach(function (d) { if (!open[k][d]) return; var n = (Math.floor(k / CW) + D[d][1]) * CW + k % CW + D[d][0]; if (!(n in prev)) { prev[n] = k; q.push(n); } }); }
        var route = [], k = END; while (k !== -1) { route.unshift(k); k = prev[k]; }
        way.setAttribute("d", "M" + route.map(function (k) { return ctr(k).join(" "); }).join("L"));
        way.animate([{ opacity: 0 }, { opacity: .8, offset: .2 }, { opacity: .8, offset: .8 }, { opacity: 0 }], { duration: 3000, fill: "forwards" });
        lastProg = Date.now(); wayB.classList.add("hidden");
      });
      function finish() {
        var another = el("button", { class: "soft", text: cfg.anotherLabel });
        another.addEventListener("click", function () { var o = document.querySelector(".end"); if (o) o.remove(); level = Math.min(level + 1, cfg.sizes.length - 1); c.restart(); });
        c.finish({ buttons: [another] });
      }
      c.onCleanup(function () { clearInterval(iv); });
    }
  });
})();
