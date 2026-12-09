(function () {
  var level = 0;
  IE.register({
  sound: true,
  settings: { puzzles: "array", hintsEnabled: "boolean", anotherLabel: "string" },
  preview: function (c) { return c.el("p", { class: "note", text: c.cfg.startHint }); },
  mount: function (c) {
    var cfg = c.cfg, el = c.el, PZ = cfg.puzzles[level % cfg.puzzles.length], G = PZ.grid, R = G.length, C = G[0].length;
    var cells = [], val = [], nums = {}, n = 1, words = [];
    for (var r = 0; r < R; r++) for (var k = 0; k < C; k++) {
      if (G[r][k] === "#") continue;
      var a = (k === 0 || G[r][k - 1] === "#") && k + 1 < C && G[r][k + 1] !== "#";
      var d = (r === 0 || G[r - 1][k] === "#") && r + 1 < R && G[r + 1][k] !== "#";
      if (a || d) { nums[r + "," + k] = n; if (a) words.push({ dir: "across", num: n, r: r, k: k }); if (d) words.push({ dir: "down", num: n, r: r, k: k }); n++; }
    }
    words.forEach(function (w) {
      w.cells = []; var r = w.r, k = w.k;
      while (r < R && k < C && G[r][k] !== "#") { w.cells.push(r * C + k); if (w.dir === "across") k++; else r++; }
      var list = PZ.clues[w.dir] || []; var f = list.filter(function (x) { return x.number === w.num; })[0];
      w.clue = f ? f.clue : "";
    });
    var grid = el("div", { class: "xw", role: "grid", "aria-label": "Crossword" });
    grid.style.gridTemplateColumns = "repeat(" + C + ", 1fr)";
    for (var i = 0; i < R * C; i++) {
      var rr = Math.floor(i / C), kk = i % C, block = G[rr][kk] === "#";
      var b = el("button", { class: "cell" + (block ? " block" : ""), "aria-label": block ? "blank" : "square", tabindex: block ? "-1" : "0" });
      if (nums[rr + "," + kk]) b.appendChild(el("span", { class: "num", text: nums[rr + "," + kk] }));
      b.appendChild(el("span", { class: "ch" }));
      (function (idx) { b.addEventListener("click", function () { tap(idx); }); })(i);
      cells.push(b); val.push(""); grid.appendChild(b);
    }
    var clueBar = el("div", { class: "clue card" }, [el("b", { text: "" }), el("span", { text: cfg.startHint })]);
    var almost = el("p", { class: "almost", "aria-live": "polite" });
    var hint = el("button", { class: "soft small", text: "Hint" }), reveal = el("button", { class: "soft small", text: "Reveal word" });
    var kb = el("div", { class: "kb" });
    ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].forEach(function (row, ri) {
      var line = el("div", { class: "r" });
      row.split("").forEach(function (L) { line.appendChild(el("button", { text: L, "aria-label": L, onclick: function () { type(L); } })); });
      if (ri === 2) line.appendChild(el("button", { class: "wide", text: "⌫", "aria-label": "Backspace", onclick: back }));
      kb.appendChild(line);
    });
    c.area.style.justifyContent = "flex-start"; c.area.classList.add("xw-area");
    c.area.append(clueBar, grid, almost, cfg.hintsEnabled ? el("div", { class: "tools" }, [hint, reveal]) : null, kb);

    var cur = null, pos = -1;
    function wordsAt(i) { return words.filter(function (w) { return w.cells.indexOf(i) >= 0; }); }
    function tap(i) {
      var ws = wordsAt(i); if (!ws.length) return;
      if (pos === i && ws.length > 1) cur = ws[ws[0] === cur ? 1 : 0];
      else if (!cur || cur.cells.indexOf(i) < 0) cur = ws[0];
      pos = i; paint();
    }
    function paint() {
      cells.forEach(function (b, i) { b.classList.toggle("word", !!cur && cur.cells.indexOf(i) >= 0); b.classList.toggle("sel", i === pos); b.querySelector(".ch").textContent = val[i]; });
      if (cur) { clueBar.children[0].textContent = cur.num + " " + cur.dir; clueBar.children[1].textContent = cur.clue; }
    }
    function type(L) {
      if (!cur) { tap(words[0].cells[0]); }
      val[pos] = L; cells[pos].classList.remove("look"); c.tone(1100, .04, { type: "triangle", vol: .025 });
      var j = cur.cells.indexOf(pos); if (j < cur.cells.length - 1) pos = cur.cells[j + 1];
      paint(); checkAll();
    }
    function back() {
      if (!cur) return;
      if (val[pos]) val[pos] = ""; else { var j = cur.cells.indexOf(pos); if (j > 0) { pos = cur.cells[j - 1]; val[pos] = ""; } }
      paint(); almost.textContent = "";
    }
    hint.addEventListener("click", function () { if (!cur) tap(words[0].cells[0]); val[pos] = G[Math.floor(pos / C)][pos % C]; cells[pos].classList.remove("look"); paint(); checkAll(); });
    reveal.addEventListener("click", function () { if (!cur) tap(words[0].cells[0]); cur.cells.forEach(function (i) { val[i] = G[Math.floor(i / C)][i % C]; cells[i].classList.remove("look"); }); paint(); checkAll(); });
    function checkAll() {
      var empty = false, off = [];
      cells.forEach(function (b, i) { var t = G[Math.floor(i / C)][i % C]; if (t === "#") return; if (!val[i]) empty = true; else if (val[i] !== t) off.push(i); });
      if (empty) { almost.textContent = ""; return; }
      if (off.length) { almost.textContent = cfg.almostMessage; off.forEach(function (i) { cells[i].classList.add("look"); }); return; }
      almost.textContent = ""; cur = null; pos = -1; paint();
      cells.forEach(function (b) { b.classList.add("glow"); });
      c.tone(523, 0.5, { vol: 0.05 }); c.later(function () { c.tone(659, 0.7, { vol: 0.05 }); }, 180);
      c.later(function () {
        var btns = [];
        if (cfg.puzzles.length > 1) { var another = el("button", { class: "soft", text: cfg.anotherLabel }); another.addEventListener("click", function () { var o = document.querySelector(".end"); if (o) o.remove(); level++; c.restart(); }); btns.push(another); }
        c.finish({ buttons: btns, message: PZ.endMessage || cfg.endMessage });
      }, 1400);
    }
    function key(e) { if (/^[a-z]$/i.test(e.key)) type(e.key.toUpperCase()); else if (e.key === "Backspace") back(); }
    document.addEventListener("keydown", key);
    c.onCleanup(function () { document.removeEventListener("keydown", key); });
  }
});
})();
