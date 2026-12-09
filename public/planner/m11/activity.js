IE.register({
  sound: true,
  settings: { moves: "array", movesPerRound: "number", secondsPerMove: "number", readySeconds: "number", soundDefault: "boolean" },
  preview: function (c) { return c.el("p", { class: "note", text: c.cfg.spaceNote }); },
  mount: function (c) {
    var cfg = c.cfg, el = c.el, S = c.svg;
    // joints: head, neck, hip, lE, lH, rE, rH, lK, lF, rK, rF  (shoulder = neck + 6)
    var STAND = { head: [50, 20], neck: [50, 32], hip: [50, 66], lE: [40, 50], lH: [36, 64], rE: [60, 50], rH: [64, 64], lK: [44, 86], lF: [42, 106], rK: [56, 86], rF: [58, 106] };
    function P(o) { var p = {}; for (var k in STAND) p[k] = o[k] || STAND[k]; return p; }
    var POSES = {
      chicken: [P({ head: [46, 20], lE: [30, 44], lH: [44, 42], rE: [70, 44], rH: [56, 42] }), P({ head: [54, 22], lE: [36, 52], lH: [44, 42], rE: [64, 52], rH: [56, 42] })],
      robot: [P({ lE: [36, 38], lH: [36, 24], rE: [66, 50], rH: [80, 50] }), P({ lE: [34, 50], lH: [20, 50], rE: [64, 38], rH: [64, 24] })],
      disco: [P({ rE: [62, 28], rH: [72, 12], lE: [38, 52], lH: [44, 64], lK: [42, 86], rK: [60, 84], rF: [66, 104] }), P({ rE: [62, 46], rH: [40, 66], lE: [38, 52], lH: [44, 64] })],
      worm: [P({ head: [42, 20], neck: [45, 32], hip: [53, 66], lE: [34, 48], lH: [28, 38], rE: [56, 46], rH: [66, 38] }), P({ head: [58, 20], neck: [55, 32], hip: [47, 66], lE: [44, 46], lH: [34, 38], rE: [66, 48], rH: [72, 38] })],
      run: [P({ lE: [42, 50], lH: [48, 40], rE: [60, 52], rH: [54, 64], rK: [62, 78], rF: [58, 96], lK: [44, 88], lF: [38, 106] }), P({ rE: [58, 50], rH: [52, 40], lE: [40, 52], lH: [46, 64], lK: [38, 78], lF: [42, 96], rK: [56, 88], rF: [62, 106] })],
      starfish: [P({ lE: [34, 34], lH: [20, 22], rE: [66, 34], rH: [80, 22], lK: [38, 86], lF: [26, 106], rK: [62, 86], rF: [74, 106] }), P({})],
      tree: [P({ head: [47, 20], lE: [36, 26], lH: [28, 10], rE: [52, 24], rH: [44, 8] }), P({ head: [53, 20], lE: [48, 24], lH: [56, 8], rE: [64, 26], rH: [72, 10] })],
      walk: [P({ rK: [66, 74], rF: [84, 76], lE: [36, 40], lH: [26, 34], rE: [62, 54], rH: [70, 62] }), P({ lK: [34, 74], lF: [16, 76], rE: [64, 40], rH: [74, 34], lE: [38, 54], lH: [30, 62] })]
    };
    var SIT = { head: [42, 30], neck: [42, 42], hip: [42, 74], lE: [34, 58], lH: [44, 70], rE: [50, 58], rH: [58, 70], lK: [64, 76], lF: [64, 104], rK: [66, 72], rF: [68, 104] };
    function Q(o) { var p = {}; for (var k in SIT) p[k] = o[k] || SIT[k]; return p; }
    var SEATED = {
      chicken: [Q({ head: [38, 30], lE: [26, 54], lH: [38, 50], rE: [58, 54], rH: [48, 50] }), Q({ head: [46, 32], lE: [32, 58], lH: [38, 50], rE: [52, 58], rH: [48, 50] })],
      robot: [Q({ lE: [32, 50], lH: [32, 36], rE: [56, 58], rH: [70, 58] }), Q({ lE: [30, 58], lH: [18, 58], rE: [54, 50], rH: [54, 36] })],
      disco: [Q({ rE: [54, 38], rH: [64, 22], lE: [32, 58], lH: [40, 70] }), Q({ rE: [52, 58], rH: [30, 68], lE: [32, 58], lH: [40, 70] })],
      worm: [Q({ head: [38, 30], neck: [39, 42], lE: [30, 57], rE: [47, 57] }), Q({ head: [46, 30], neck: [45, 42], lE: [37, 59], rE: [55, 59] })],
      run: [Q({ lE: [34, 56], lH: [42, 46], rE: [50, 60], rH: [46, 72], lK: [60, 62], lF: [64, 90] }), Q({ rE: [50, 56], rH: [58, 46], lE: [34, 60], lH: [30, 72], rK: [62, 60], rF: [66, 88] })],
      starfish: [Q({ lE: [28, 42], lH: [14, 30], rE: [56, 42], rH: [72, 30], lK: [66, 78], lF: [90, 84], rK: [68, 72], rF: [94, 72] }), Q({ lE: [36, 60], lH: [46, 66], rE: [48, 60], rH: [52, 66], lK: [58, 70], lF: [56, 100], rK: [60, 68], rF: [60, 100] })],
      tree: [Q({ head: [39, 30], lE: [34, 28], lH: [28, 14], rE: [46, 28], rH: [40, 12] }), Q({ head: [45, 30], lE: [40, 28], lH: [46, 12], rE: [52, 28], rH: [58, 14] })],
      walk: [Q({ rF: [74, 100], lF: [62, 104] }), Q({ lK: [62, 72], lF: [56, 100], rF: [68, 104] })]
    };
    var CHAIR = '<path d="M26 44V108M26 80H72M70 80V108M30 80V108" stroke="' + IE.theme.ink + '" stroke-opacity=".28" stroke-width="4" stroke-linecap="round" fill="none"/>';
    function figure(p) {
      var sh = [p.neck[0], p.neck[1] + 6];
      var d = "M" + p.neck + "Q" + ((p.neck[0] + p.hip[0]) / 2 + (p.neck[0] - p.hip[0]) * .3) + " " + ((p.neck[1] + p.hip[1]) / 2) + " " + p.hip +
        "M" + sh + "L" + p.lE + "L" + p.lH + "M" + sh + "L" + p.rE + "L" + p.rH +
        "M" + p.hip + "L" + p.lK + "L" + p.lF + "M" + p.hip + "L" + p.rK + "L" + p.rF;
      return (sIn.checked ? CHAIR : "") + '<path d="' + d + '" stroke="' + IE.theme.ink + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<circle cx="' + p.head[0] + '" cy="' + p.head[1] + '" r="10" fill="' + IE.theme.ground + '" stroke="' + IE.theme.ink + '" stroke-width="3"/>' +
        '<path d="M' + (p.head[0] - 4) + ' ' + (p.head[1] + 3) + 'q4 4 8 0" stroke="' + IE.theme.ink + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<circle cx="' + (p.head[0] - 3.5) + '" cy="' + (p.head[1] - 2) + '" r="1.3" fill="' + IE.theme.ink + '"/><circle cx="' + (p.head[0] + 3.5) + '" cy="' + (p.head[1] - 2) + '" r="1.3" fill="' + IE.theme.ink + '"/>';
    }
    var R = 46, CIRC = 2 * Math.PI * R, ring = S("svg", { class: "ring", viewBox: "0 0 100 100" });
    ring.appendChild(S("circle", { cx: 50, cy: 50, r: R, fill: IE.theme.soft }));
    ring.appendChild(S("circle", { cx: 50, cy: 50, r: R, fill: "none", stroke: IE.theme.ink, "stroke-opacity": .15, "stroke-width": 1.2 }));
    var arc = S("circle", { cx: 50, cy: 50, r: R, fill: "none", stroke: IE.theme.accent, "stroke-width": 2.4, "stroke-linecap": "round", "stroke-dasharray": CIRC, "stroke-dashoffset": 0 }); ring.appendChild(arc);
    var fig = el("div", { class: "fig" }), name = el("p", { class: "mname", "aria-live": "polite" }), instr = el("p", { class: "minstr" });
    var sw = el("label", { class: "switch" }, [el("input", { type: "checkbox", role: "switch" }), el("span", { text: cfg.sittingLabel })]), sIn = sw.querySelector("input");
    var skip = el("button", { class: "soft small", text: "Skip" }), pause = el("button", { class: "soft small", text: "Pause" }), stop = el("button", { class: "link", text: "Stop" });
    c.area.append(el("div", { class: "mcard" }, [el("div", { class: "figure-wrap" }, [ring, fig]), name, instr]), sw, el("div", { class: "row" }, [skip, pause, stop]));
    var list = c.shuffle(cfg.moves).slice(0, cfg.movesPerRound), i = -1, phase = "ready", left = 0, paused = false, last = performance.now(), flip = 0, raf;
    function poses() { var m = list[i]; return (sIn.checked ? SEATED : POSES)[m.pose] || [sIn.checked ? SIT : STAND, sIn.checked ? SIT : STAND]; }
    function draw(k) { fig.innerHTML = '<svg viewBox="0 0 100 116">' + figure(poses()[k] || (sIn.checked ? SIT : STAND)) + '</svg>'; }
    function setText() { var m = list[i]; if (!m) return; if (phase === "move") { name.textContent = sIn.checked && m.seatedName ? m.seatedName : m.name; instr.textContent = sIn.checked ? m.seated : m.instruction; } else instr.textContent = cfg.nextText.replace("{move}", sIn.checked && m.seatedName ? m.seatedName : m.name); }
    sIn.addEventListener("change", function () { setText(); draw(fig.dataset.k === "0" ? 0 : 1); });
    function ready() {
      i++; if (i >= list.length) { cancelAnimationFrame(raf); c.finish(); return; }
      phase = "ready"; left = cfg.readySeconds; arc.setAttribute("stroke-dashoffset", 0);
      name.textContent = cfg.readyText; setText();
      fig.dataset.k = "1"; draw(1); fig.style.opacity = .4;
    }
    function go() { phase = "move"; left = cfg.secondsPerMove; setText(); fig.style.opacity = 1; c.tone(523, .2, { vol: .04 }); c.later(function () { c.tone(659, .25, { vol: .04 }); }, 120); }
    function frame(now) {
      var dt = (now - last) / 1000; last = now;
      if (!paused) {
        left -= dt;
        if (phase === "move") {
          arc.setAttribute("stroke-dashoffset", CIRC * (1 - Math.max(0, left) / cfg.secondsPerMove));
          flip += dt; if (flip >= .5) { flip = 0; var k = fig.dataset.k === "0" ? 1 : 0; fig.dataset.k = k; draw(k); }
          if (left <= 0) ready();
        } else if (left <= 0) go();
      }
      raf = requestAnimationFrame(frame);
    }
    ready(); raf = requestAnimationFrame(frame);
    skip.addEventListener("click", function () { ready(); });
    pause.addEventListener("click", function () { paused = !paused; pause.textContent = paused ? "Resume" : "Pause"; });
    stop.addEventListener("click", function () { c.restart(); });
    c.onCleanup(function () { cancelAnimationFrame(raf); });
  }
});
