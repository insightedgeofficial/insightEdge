IE.register({
  sound: true,
  settings: { inhaleSeconds: "number", exhaleSeconds: "number", totalBreaths: "number", orbColourStart: "string", orbColourEnd: "string", showRing: "boolean", autoModeButton: "boolean", labels: "object", instructionText: "string" },
  preview: function (c) { return c.el("p", { class: "note", text: c.cfg.instructionText }); },
  mount: function (c) {
    var cfg = c.cfg, el = c.el, MIN = 0.42;
    var dots = el("div", { class: "dots", "aria-label": "Breaths" });
    for (var i = 0; i < cfg.totalBreaths; i++) dots.appendChild(el("span"));
    var orb = el("div", { class: "orb" });
    orb.style.background = "radial-gradient(circle at 35% 30%, " + cfg.orbColourStart + ", " + cfg.orbColourEnd + ")";
    orb.style.boxShadow = "0 0 60px 10px " + cfg.orbColourEnd + "88";
    var label = el("span", { class: "orb-label", text: cfg.labels.ready || cfg.labels.breatheIn });
    var wrap = el("div", { class: "orb-wrap", role: "button", "aria-label": cfg.instructionText, tabindex: "0" }, [cfg.showRing ? el("div", { class: "orb-ring" }) : null, orb, label]);
    var instr = el("p", { class: "note", text: cfg.instructionText });
    var auto = el("button", { class: "soft small", text: cfg.autoModeLabel || "Guide me instead" });
    var stop = el("button", { class: "link", text: "Stop" });
    c.area.append(dots, wrap, instr, el("div", { class: "row" }, [cfg.autoModeButton ? auto : null, stop]));

    var s = MIN, holding = false, peak = MIN, count = 0, raf, last = performance.now(), autoMode = false, autoPhase = 0, autoT = 0, done = false, wasFull = false;
    var inRate = (1 - MIN) / cfg.inhaleSeconds, outRate = (1 - MIN) / cfg.exhaleSeconds;
    function setLabel(t) { if (label.textContent !== t) label.textContent = t; }
    function frame(now) {
      var dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (autoMode) {
        autoT += dt;
        if (autoPhase === 0) { holding = true; if (autoT >= cfg.inhaleSeconds) { autoPhase = 1; autoT = 0; } }
        else { holding = false; if (autoT >= cfg.exhaleSeconds) { autoPhase = 0; autoT = 0; } }
      }
      if (holding) {
        s = Math.min(1, s + inRate * dt); peak = Math.max(peak, s);
        setLabel(s >= 1 ? cfg.labels.holdGently : cfg.labels.breatheIn);
        if (s >= 1 && !wasFull) { wasFull = true; c.vibrate(20); }
      } else if (s > MIN) {
        s = Math.max(MIN, s - outRate * dt); setLabel(cfg.labels.breatheOut); wasFull = false;
        if (s <= MIN + 0.001) {
          if ((peak - MIN) / (1 - MIN) >= 0.7) { dots.children[count].classList.add("on"); count++; }
          peak = MIN;
          if (count >= cfg.totalBreaths) { done = true; setLabel(""); c.later(function () { c.finish(); }, 900); return; }
          setLabel(autoMode ? cfg.labels.breatheIn : (cfg.labels.ready || cfg.labels.breatheIn));
        }
      }
      if (c.reduced) { orb.style.opacity = 0.35 + 0.65 * (s - MIN) / (1 - MIN); orb.style.transform = "scale(.75)"; }
      else orb.style.transform = "scale(" + s.toFixed(4) + ")";
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    var lastToneDir = 0;
    function press(e) { if (autoMode || done) return; e.preventDefault(); holding = true; c.tone(220, cfg.inhaleSeconds, { glideTo: 330, vol: 0.05 }); }
    function release() { if (autoMode || !holding) return; holding = false; c.tone(330, cfg.exhaleSeconds * 0.8, { glideTo: 196, vol: 0.04 }); }
    wrap.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    wrap.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") press(e); });
    wrap.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") release(); });
    wrap.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    auto.addEventListener("click", function () {
      autoMode = !autoMode; autoPhase = 0; autoT = 0;
      auto.textContent = autoMode ? "I will do it myself" : (cfg.autoModeLabel || "Guide me instead");
      if (!autoMode) holding = false;
    });
    stop.addEventListener("click", function () { c.restart(); });
    c.onCleanup(function () { cancelAnimationFrame(raf); window.removeEventListener("pointerup", release); window.removeEventListener("pointercancel", release); });
  }
});
