IE.register({
  sound: true,
  dark: true,
  ownStart: true,
  settings: { candleCount: "number", blowSecondsToOut: "number", holdSecondsToOut: "number", sensitivity: "number", backgroundColour: "string", instructionText: "string" },
  mount: function (c) {
    var cfg = c.cfg, el = c.el, S = c.svg, N = cfg.candleCount;
    var W = 300, H = 200, svg = S("svg", { viewBox: "0 0 " + W + " " + H });
    var defs = S("defs"); defs.innerHTML = '<radialGradient id="glow"><stop offset="0" stop-color="#F7D9A0" stop-opacity=".55"/><stop offset="1" stop-color="#F7D9A0" stop-opacity="0"/></radialGradient><linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F2B36D"/><stop offset=".55" stop-color="#F7D9A0"/><stop offset="1" stop-color="#FFF6E2"/></linearGradient>';
    svg.appendChild(defs);
    svg.appendChild(S("ellipse", { cx: 150, cy: 190, rx: 140, ry: 8, fill: "rgba(255,255,255,.06)" }));
    var candles = [], gap = W / (N + 1);
    for (var i = 0; i < N; i++) {
      var x = gap * (i + 1), h = 70 + (i % 2 ? 18 : 0) + (i === 0 ? 10 : 0), top = 188 - h, g = S("g");
      var glow = S("circle", { cx: x, cy: top - 14, r: 46, fill: "url(#glow)" });
      g.appendChild(glow);
      g.appendChild(S("rect", { x: x - 14, y: top, width: 28, height: h, rx: 5, fill: cfg.candleColours[i % cfg.candleColours.length] }));
      g.appendChild(S("path", { d: "M" + (x - 14) + " " + (top + 6) + "q7 6 14 0t14 0", stroke: "rgba(0,0,0,.08)", "stroke-width": 3, fill: "none" }));
      g.appendChild(S("path", { d: "M" + x + " " + top + "v-7", stroke: "#3B3A36", "stroke-width": 1.6, "stroke-linecap": "round" }));
      var flame = S("path", { class: "flame", d: "M" + x + " " + (top - 6) + "c-7 -6 -7 -16 0 -28c7 12 7 22 0 28z", fill: "url(#fl)" });
      g.appendChild(flame);
      var smoke = S("path", { d: "M" + x + " " + (top - 8) + "c-6 -8 6 -14 0 -22s6 -14 0 -22", stroke: "rgba(244,235,221,.5)", "stroke-width": 1.6, fill: "none", "stroke-linecap": "round", opacity: 0 });
      g.appendChild(smoke);
      svg.appendChild(g); candles.push({ flame: flame, glow: glow, smoke: smoke, out: false, amt: 0, x: x, top: top });
    }
    /* breath streaks that drift up to the flame while you blow */
    var breath = S("g", { class: "breath", opacity: 0 }), streaks = [];
    for (var q = 0; q < 6; q++) { var sp = S("path", { fill: "none", stroke: "#F7EBDD", "stroke-width": 1.6 - q * .12, "stroke-linecap": "round", "stroke-dasharray": "10 16" }); breath.appendChild(sp); streaks.push(sp); }
    svg.appendChild(breath);
    function aimBreath(cd) {
      if (!cd) return;
      streaks.forEach(function (sp, q) {
        var dx = (q - 2.5) * 9, fy = cd.top - 16, sx = cd.x + dx * 2.2 - 30, sy = 232;
        sp.setAttribute("d", "M" + sx + " " + sy + "C" + (sx + 10) + " " + (sy - 40) + " " + (cd.x - 34 + dx) + " " + (fy + 30) + " " + (cd.x - 6 + dx * .3) + " " + (fy + q * 1.5));
      });
    }
    aimBreath(candles[0]);
    /* soft whoosh while blowing, only with sound on */
    var whoosh = null;
    function whooshLevel(v) {
      if (!IE.soundOn()) { if (whoosh) whoosh.g.gain.setTargetAtTime(0, whoosh.a.currentTime, .05); return; }
      if (!whoosh) {
        var a = IE.audio(); if (!a) return;
        var len = a.sampleRate * 2, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0), lp = 0;
        for (var i = 0; i < len; i++) { lp = lp * .85 + (Math.random() * 2 - 1) * .15; d[i] = lp * 2.2; }
        var src = a.createBufferSource(); src.buffer = b; src.loop = true;
        var f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 650; f.Q.value = .5;
        var g = a.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
        whoosh = { a: a, src: src, f: f, g: g };
      }
      whoosh.g.gain.setTargetAtTime(v * .22, whoosh.a.currentTime, .08);
      whoosh.f.frequency.setTargetAtTime(500 + v * 500, whoosh.a.currentTime, .1);
    }
    var instr = el("p", { class: "instr", text: cfg.instructionText });
    var meter = el("div", { class: "meter hidden" }, [el("i")]);
    var choice = el("div", { class: "choice" });
    var stop = el("button", { class: "link", text: "Stop" });
    c.area.append(el("div", { class: "candles" }, [svg]), meter, instr, choice, stop);

    var idx = 0, mode = null, level = 0, holding = false, raf, last = performance.now(), stream = null, actx = null, analyser = null, bins = null, base = 0, calib = [], calibEnd = 0;
    function frame(now) {
      var dt = Math.min(0.1, (now - last) / 1000); last = now;
      var cand = candles[idx];
      if (mode === "mic" && analyser) {
        analyser.getByteFrequencyData(bins);
        var lo = Math.floor(50 / (actx.sampleRate / analyser.fftSize)), hi = Math.ceil(500 / (actx.sampleRate / analyser.fftSize)), sum = 0;
        for (var b = lo; b <= hi; b++) sum += bins[b]; var v = sum / (hi - lo + 1);
        if (now < calibEnd) { calib.push(v); level = 0; }
        else { if (calib.length) { base = calib.reduce(function (a, b) { return a + b; }, 0) / calib.length; calib = []; instr.textContent = cfg.instructionText; }
          var th = 22 / cfg.sensitivity; level = Math.max(0, Math.min(1, (v - base - th) / 50)); }
      } else if (mode === "hold") {
        /* a held breath builds up and tails off, like a real one */
        var target = holding ? 0.75 + Math.sin(now / 140) * 0.08 : 0;
        level += (target - level) * Math.min(1, dt * (holding ? 4 : 7));
        if (level < 0.01) level = 0;
      }
      var blowing = level > 0.05 && cand && !cand.out;
      breath.setAttribute("opacity", blowing ? Math.min(.75, level * .9) : 0);
      if (blowing && !c.reduced) streaks.forEach(function (sp, q) { sp.setAttribute("stroke-dashoffset", -((now / (5 + q)) % 26) * (0.6 + level)); });
      whooshLevel(blowing ? level : 0);
      candles.forEach(function (cd, j) {
        if (cd.out) return;
        var lean = j === idx ? level : 0, flick = c.reduced ? 0 : (Math.sin(now / 90 + j * 2) * 0.04 + Math.sin(now / 37 + j) * 0.03) * (1 + lean * 4);
        cd.flame.style.transform = "rotate(" + (lean * 38) + "deg) scale(" + (1 + flick - lean * 0.25) + "," + (1 - flick * 0.5 + lean * 0.05) + ")";
        cd.glow.setAttribute("opacity", 0.8 + flick * 2 - lean * 0.4);
      });
      if (cand && !cand.out && mode) {
        var need = mode === "mic" ? cfg.blowSecondsToOut : cfg.holdSecondsToOut;
        if (level > 0.05) cand.amt += dt * (mode === "mic" ? 1 : 1);
        else cand.amt = mode === "hold" ? Math.max(0, cand.amt - dt * 2) : Math.max(0, cand.amt - dt * 0.35);
        meter.firstChild.style.width = Math.min(100, cand.amt / need * 100) + "%";
        if (cand.amt >= need) blowOut(cand);
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    function blowOut(cd) {
      cd.out = true; cd.flame.style.opacity = 0; cd.glow.setAttribute("opacity", 0);
      cd.smoke.animate([{ opacity: 0, transform: "translateY(0)" }, { opacity: .8, offset: .3 }, { opacity: 0, transform: "translateY(-18px)" }], { duration: 2200, fill: "forwards" });
      c.noise(.6, { freq: 500, q: .5, vol: .06 }); c.tone(392, 0.6, { vol: 0.03 }); c.vibrate(20);
      idx++; meter.firstChild.style.width = "0%"; aimBreath(candles[idx]);
      if (idx >= N) { mode = null; stopMic(); c.later(function () { c.finish(); }, 2000); }
    }
    function useHold(kind) {
      stopMic(); mode = "hold"; choice.innerHTML = "";
      instr.textContent = kind === "blocked" ? cfg.micBlockedText : kind ? cfg.fallbackText : cfg.holdText || cfg.instructionText;
      var hb = el("button", { class: "holdbtn", text: cfg.holdButton });
      hb.addEventListener("pointerdown", function (e) { e.preventDefault(); holding = true; });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { hb.addEventListener(ev, function () { holding = false; }); });
      hb.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      choice.appendChild(hb); meter.classList.remove("hidden");
    }
    function stopMic() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; if (actx) { actx.close(); actx = null; } analyser = null; }
    function startMic() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return useHold(true);
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
        stream = s; var C = window.AudioContext || window.webkitAudioContext; actx = new C();
        var src = actx.createMediaStreamSource(s); analyser = actx.createAnalyser(); analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0.6;
        bins = new Uint8Array(analyser.frequencyBinCount); src.connect(analyser);
        calibEnd = performance.now() + 1500; calib = []; instr.textContent = cfg.listeningText; mode = "mic";
        choice.innerHTML = ""; var alt = el("button", { class: "soft small", text: cfg.noMicButton }); alt.addEventListener("click", function () { useHold(false); }); choice.appendChild(alt);
        meter.classList.remove("hidden");
      }).catch(function (e) { useHold(micBlocked() || (e && /NotAllowed|Security/.test(e.name) && window.self !== window.top) ? "blocked" : true); });
    }
    /* inside some apps (like a page shown inside the Claude app) the microphone is switched off for the page */
    function micBlocked() {
      try { if (document.featurePolicy && !document.featurePolicy.allowsFeature("microphone")) return true; } catch (e) {}
      try { if (document.permissionsPolicy && !document.permissionsPolicy.allowsFeature("microphone")) return true; } catch (e) {}
      return false;
    }
    var micB = el("button", { text: cfg.micButton }), noB = el("button", { class: "soft", text: cfg.noMicButton });
    if (micBlocked()) { useHold("blocked"); } else choice.append(micB, noB);
    micB.addEventListener("click", function () {
      choice.innerHTML = ""; var go = el("button", { text: cfg.micGo }), no = el("button", { class: "soft", text: cfg.noMicButton });
      choice.append(el("p", { class: "instr", text: cfg.micExplain }), go, no);
      go.addEventListener("click", startMic); no.addEventListener("click", function () { useHold(false); });
    });
    noB.addEventListener("click", function () { useHold(false); });
    stop.addEventListener("click", function () { c.restart(); });
    function hide() { if (document.hidden) stopMic(); }
    document.addEventListener("visibilitychange", hide); window.addEventListener("pagehide", stopMic);
    c.onCleanup(function () { cancelAnimationFrame(raf); stopMic(); if (whoosh) { try { whoosh.src.stop(); } catch (e) {} whoosh = null; } document.removeEventListener("visibilitychange", hide); window.removeEventListener("pagehide", stopMic); });
  }
});
