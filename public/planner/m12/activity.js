/* Daily dice: roll for one tiny, doable thing to try. No timer, no score, nothing saved.
   Every word, colour and number comes from config.json. */
IE.register({
  sound: true,
  ownStart: true,
  settings: { categories: "array", rollSeconds: "number", soundDefault: "boolean", confettiCount: "number", tapText: "string", rollAgainLabel: "string", tryLabel: "string" },
  mount: function (c) {
    var cfg = c.cfg, el = c.el, S = c.svg, cats = cfg.categories;
    var PIPS = { 1: [[60, 60]], 2: [[35, 35], [85, 85]], 3: [[35, 35], [60, 60], [85, 85]], 4: [[35, 35], [85, 35], [35, 85], [85, 85]], 5: [[35, 35], [85, 35], [60, 60], [35, 85], [85, 85]], 6: [[35, 32], [85, 32], [35, 60], [85, 60], [35, 88], [85, 88]] };

    var tap = el("p", { class: "note", text: cfg.tapText });
    var svg = S("svg", { viewBox: "0 0 120 120", "aria-hidden": "true" });
    var face = S("rect", { x: 8, y: 8, width: 104, height: 104, rx: 26, class: "face" });
    var pips = S("g", { class: "pips" });
    svg.appendChild(face); svg.appendChild(pips);
    var die = el("button", { class: "die", "aria-label": cfg.diceLabel || cfg.tapText }, [svg]);
    var stage = el("div", { class: "diestage" }, [die]);
    var live = el("p", { class: "sr", "aria-live": "polite" });
    var catEl = el("p", { class: "cat" }), act = el("p", { class: "act" });
    var again = el("button", { class: "soft small", text: cfg.rollAgainLabel }), yes = el("button", { class: "small", text: cfg.tryLabel });
    var inner = el("div", { class: "inner" }, [catEl, act, el("div", { class: "row" }, [again, yes])]);
    var card = el("div", { class: "dcard" }, [inner]);
    c.area.style.justifyContent = "flex-start";
    c.area.append(tap, stage, card, live);

    function show(n) {
      pips.innerHTML = "";
      PIPS[n].forEach(function (p) { pips.appendChild(S("circle", { cx: p[0], cy: p[1], r: 9 })); });
    }
    function pick(list, not) {
      if (list.length < 2) return list[0];
      var v; do { v = list[Math.floor(Math.random() * list.length)]; } while (v === not);
      return v;
    }
    var lastNum = 0, lastAct = null, rolling = false;
    show(5);

    function clatter() {
      if (!IE.soundOn()) return;
      [0, 70, 150, 260].forEach(function (ms, i) { c.later(function () { c.noise(.05, { freq: 2600 - i * 300, q: 3, vol: .06 - i * .01 }); }, ms); });
      c.later(function () { c.tone(180, .12, { glideTo: 120, vol: .05 }); }, 300);
    }

    function roll() {
      if (rolling) return; rolling = true;
      var nums = [1, 2, 3, 4, 5, 6].filter(function (x) { return x !== lastNum; }), n = nums[Math.floor(Math.random() * nums.length)];
      lastNum = n;
      var cat = cats[(n - 1) % cats.length];
      card.classList.remove("open"); die.style.removeProperty("--edge"); die.classList.remove("glow");
      var ms = Math.max(0, cfg.rollSeconds * 1000);
      if (c.reduced || ms === 0) {
        die.classList.add("fade"); c.later(function () { show(n); die.classList.remove("fade"); land(n, cat); }, 200);
        return;
      }
      die.classList.remove("tumble"); void die.offsetWidth; die.style.animationDuration = ms + "ms"; die.classList.add("tumble");
      /* two quick face changes while it tumbles, well under three a second's worth of change */
      [0.33, 0.66].forEach(function (f) { c.later(function () { show(pick([1, 2, 3, 4, 5, 6], n)); }, ms * f); });
      c.later(function () { show(n); die.classList.remove("tumble"); land(n, cat); }, ms);
    }
    function land(n, cat) {
      var a = pick(cat.actions, lastAct); lastAct = a;
      die.style.setProperty("--edge", cat.colour); die.classList.add("glow");
      card.style.setProperty("--cat", cat.colour);
      catEl.textContent = cat.name; act.textContent = a;
      card.classList.add("open");
      live.textContent = (cfg.landedText || "{category}").replace("{n}", n).replace("{category}", cat.name) + " " + a;
      clatter(); c.vibrate(15);
      rolling = false;
    }
    die.addEventListener("click", roll);
    again.addEventListener("click", roll);

    yes.addEventListener("click", function () {
      yes.disabled = again.disabled = true;
      var cv = el("canvas", { class: "confetti", "aria-hidden": "true" }); document.body.appendChild(cv);
      var g = cv.getContext("2d"), d = Math.min(2, window.devicePixelRatio || 1), Wd = innerWidth, Hd = innerHeight;
      cv.width = Wd * d; cv.height = Hd * d; g.scale(d, d);
      var r = yes.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top, cols = cats.map(function (k) { return k.colour; });
      var dots = [];
      for (var i = 0; i < cfg.confettiCount; i++) { var ang = -Math.PI / 2 + (Math.random() - .5) * 1.8, sp = 4 + Math.random() * 5; dots.push({ x: ox, y: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 3 + Math.random() * 3, col: cols[i % cols.length] }); }
      var t0 = performance.now(), dur = c.reduced ? 700 : 1300, raf;
      (function f(now) {
        var k = (now - t0) / dur; g.clearRect(0, 0, Wd, Hd);
        dots.forEach(function (p) {
          if (!c.reduced) { p.vy += .18; p.x += p.vx; p.y += p.vy; }
          g.globalAlpha = Math.max(0, 1 - k); g.fillStyle = p.col; g.beginPath(); g.arc(c.reduced ? p.x + p.vx * 12 : p.x, c.reduced ? p.y + p.vy * 12 : p.y, p.r, 0, 7); g.fill();
        });
        if (k < 1) raf = requestAnimationFrame(f); else { cv.remove(); c.finish(); }
      })(t0);
      c.tone(660, .2, { vol: .04 }); c.later(function () { c.tone(880, .3, { vol: .04 }); }, 120);
      c.onCleanup(function () { cancelAnimationFrame(raf); cv.remove(); });
    });
  }
});
