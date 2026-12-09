IE.register({
  sound: true,
  ownStart: true,
  settings: { bpmPerRound: "array", patterns: "array", repeatsPerRound: "number", moves: "object", soundDefault: "boolean", music: "boolean", musicVolume: "number" },
  mount: function (c) {
    var cfg = c.cfg, el = c.el;
    var IC = {
      clap: '<path d="M14 30l8-14c1-2 4-2 5 0l1 2M18 34l10-16c1-2 4-2 5 0s0 4-1 5l-6 11M22 38l9-12c1-2 4-1 4 1c0 2-1 3-2 5M16 40c4 3 12 2 16-4l3-5"/><path d="M30 8v-4M36 11l3-3M24 10l-2-3"/>',
      stomp: '<path d="M16 6v20c0 2-2 4-4 6l-2 4h20l1-4c0-3-3-4-5-4h-2V6z"/><path d="M6 42h34M10 39l-3 3M36 39l3 3"/>',
      snap: '<path d="M14 40c-4-4-4-10-2-14l6-10c1-2 4-2 5 0l-3 8 10-12c1-2 4-1 4 1l-6 10"/><path d="M30 16l6-4M33 22h6M28 10l2-5"/>',
      hips: '<path d="M15 6c0 6-3 10-3 16c0 5 2 9 4 12l1 8M31 6c0 6 3 10 3 16c0 5-2 9-4 12l-1 8M12 20h22M23 30v12"/><path d="M6 17c-2 3-2 7 0 10M3 14c-3 5-3 11 0 16M40 17c2 3 2 7 0 10M43 14c3 5 3 11 0 16"/>',
      shoulders: '<circle cx="23" cy="13" r="6"/><path d="M8 40v-6c0-6 5-10 10-10h10c5 0 10 4 10 10v6"/><path d="M5 22l-2-3M5 28l-3 0M41 22l2-3M41 28l3 0"/>',
      knees: '<path d="M8 20h16c4 0 6 3 6 6v14M8 28h14c2 0 4 2 4 4v8"/><path d="M26 12c2-2 5-2 6 0l3 5M34 10l3-3"/>'
    };
    var seated = false, R = cfg.patterns.length;
    /* Soft groove made in the browser: bass, warm chords, a shaker. Only plays with sound on. */
    var CH = [[130.8, 164.8, 196.0, 246.9], [110.0, 130.8, 164.8, 196.0], [87.3, 110.0, 130.8, 164.8], [98.0, 123.5, 146.8, 174.6]];
    var MEL = [523.3, 587.3, 659.3, 784.0, 880.0];
    var bar = 0;
    function voice(a, f, t, dur, type, vol, attack) {
      var o = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter();
      o.type = type; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.value = 1400;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(lp); lp.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
    }
    function shaker(a, t, vol) {
      var len = Math.floor(a.sampleRate * 0.06), b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      var src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      f.type = "highpass"; f.frequency.value = 6000; g.gain.value = vol; src.buffer = b;
      src.connect(f); f.connect(g); g.connect(a.destination); src.start(t);
    }
    function music(beatInBar, ms) {
      if (cfg.music === false || !IE.soundOn()) return;
      var a = IE.audio(); if (!a) return;
      var v = cfg.musicVolume == null ? 0.5 : cfg.musicVolume, t = a.currentTime + 0.01, sec = ms / 1000, ch = CH[bar % CH.length];
      if (beatInBar === 0) ch.forEach(function (f, i) { voice(a, f * 2, t + i * 0.012, sec * 4, "triangle", 0.018 * v, 0.08); });
      voice(a, ch[0] / 2, t, sec * 0.9, "sine", 0.16 * v, 0.01);
      if (beatInBar % 2 === 1) voice(a, ch[0], t + sec / 2, sec * 0.4, "sine", 0.06 * v, 0.01);
      shaker(a, t, 0.05 * v); shaker(a, t + sec / 2, 0.09 * v);
      if (Math.random() < 0.45) voice(a, MEL[Math.floor(Math.random() * MEL.length)], t + (Math.random() < 0.5 ? 0 : sec / 2), sec * 0.8, "sine", 0.035 * v, 0.01);
      if (beatInBar === 3) bar++;
    }
    function moveName(m) { return seated && cfg.moves[m] && cfg.moves[m].seated ? cfg.moves[m].seated : m; }
    function tileFor(m, small) {
      var mv = cfg.moves[m] || {}, t = el("div", { class: "tile", style: { background: mv.colour || "#eee" } });
      t.innerHTML = '<svg viewBox="0 0 46 46" fill="none" stroke="' + IE.theme.ink + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (IC[mv.icon] || "") + '</svg>';
      t.appendChild(el("span", { text: m })); return t;
    }
    var roundEl = el("p", { class: "round" }), big = el("p", { class: "big", "aria-live": "polite" }), tiles = el("div", { class: "tiles" });
    var sw = el("label", { class: "switch" }, [el("input", { type: "checkbox", role: "switch" }), el("span", { text: cfg.sittingLabel })]);
    var sIn = sw.querySelector("input");
    sIn.addEventListener("change", function () { seated = sIn.checked; drawTiles(cfg.patterns[Math.max(0, round)]); });
    var startS = el("button", { text: cfg.startSoundLabel }), startQ = el("button", { class: "soft", text: cfg.startQuietLabel });
    var choice = el("div", { class: "choice" }, [startS, startQ, el("p", { class: "hint-text", text: cfg.spaceNote })]);
    var pauseB = el("button", { class: "soft small hidden", text: "Pause" }), stopB = el("button", { class: "link hidden", text: "Stop" });
    c.area.append(roundEl, big, tiles, sw, choice, el("div", { class: "row" }, [pauseB, stopB]));
    var round = -1, beat = 0, paused = false, timer = null, nextAt = 0;
    function drawTiles(p) { tiles.innerHTML = ""; p.forEach(function (m) { tiles.appendChild(tileFor(moveName(m))); }); }
    drawTiles(cfg.patterns[0]);
    function begin(sound) {
      if (sound && !IE.soundOn()) document.querySelector(".speaker").click();
      choice.classList.add("hidden"); pauseB.classList.remove("hidden"); stopB.classList.remove("hidden"); round = 0; ready();
    }
    function ready() {
      roundEl.textContent = cfg.roundText ? "" : ""; roundEl.textContent = (cfg.roundText || "").replace("{n}", round + 1).replace("{total}", R);
      big.textContent = cfg.readyText; drawTiles(cfg.patterns[round]); tiles.classList.add("small");
      bar = 0; schedule(function () { tiles.classList.remove("small"); big.textContent = ""; beat = 0; tick(); }, cfg.readySeconds * 1000);
    }
    function later2(f, ms) { c.later(f, ms); }
    function schedule(f, ms) { nextAt = Date.now() + ms; timer = { f: f, left: ms, id: setTimeout(f, ms) }; }
    function tick() {
      var p = cfg.patterns[round], total = p.length * cfg.repeatsPerRound;
      [].forEach.call(tiles.children, function (t, i) { t.classList.toggle("lit", i === beat % p.length); });
      var m = moveName(p[beat % p.length]); big.textContent = m;
      var ms = 60000 / cfg.bpmPerRound[round];
      music(beat % 4, ms);
      if (m === "Clap") c.noise(0.12, { freq: 1200, q: 1, vol: 0.06 });
      else if (m === "Stomp" || m === "Tap knees") c.tone(90, 0.18, { glideTo: 55, vol: 0.12 });
      else { c.noise(0.08, { freq: 4000, q: 2, vol: 0.04 }); later2(function () { c.noise(0.08, { freq: 4000, q: 2, vol: 0.04 }); }, ms / 4); }
      c.vibrate(15);
      beat++;
      if (beat >= total) schedule(function () { [].forEach.call(tiles.children, function (t) { t.classList.remove("lit"); }); round++; if (round >= R) { big.textContent = ""; c.finish(); } else ready(); }, ms);
      else schedule(tick, ms);
    }
    startS.addEventListener("click", function () { begin(true); });
    startQ.addEventListener("click", function () { begin(false); });
    pauseB.addEventListener("click", function () {
      if (!timer) return;
      if (!paused) { clearTimeout(timer.id); timer.left = Math.max(0, nextAt - Date.now()); paused = true; pauseB.textContent = "Resume"; }
      else { paused = false; pauseB.textContent = "Pause"; nextAt = Date.now() + timer.left; timer.id = setTimeout(timer.f, timer.left); }
    });
    stopB.addEventListener("click", function () { c.restart(); });
    c.onCleanup(function () { if (timer) clearTimeout(timer.id); });
  }
});
