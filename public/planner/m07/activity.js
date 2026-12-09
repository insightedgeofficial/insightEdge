IE.register({
  sound: true,
  settings: { rounds: "array", shuffleWords: "boolean", allowOwnWord: "boolean", toolkitHint: "string" },
  mount: function (c) {
    var cfg = c.cfg, el = c.el;
    var ICON = {
      smile: '<circle cx="24" cy="24" r="17"/><path d="M17 28c4 5 10 5 14 0"/><path d="M18 19v1M30 19v1"/>',
      sleepy: '<circle cx="22" cy="26" r="15"/><path d="M15 23c2 2 4 2 6 0M23 23c2 2 4 2 6 0M18 32h8"/><path d="M33 8h7l-7 7h7"/>',
      rain: '<path d="M14 28a8 8 0 0 1 2-15a10 10 0 0 1 19 2a7 7 0 0 1-1 13z"/><path d="M18 34l-2 5M25 34l-2 5M32 34l-2 5"/>',
      popper: '<path d="M10 39l8-22l13 13z"/><path d="M28 12c2-3 5-3 7-1M34 20c3-1 6 0 7 3M24 8v-3M40 14l3-2"/><circle cx="36" cy="30" r="1.5"/>',
      door: '<path d="M12 41V8h18v33"/><path d="M30 8l8 4v33l-8-4"/><path d="M34 26v2"/><path d="M6 41h36"/>',
      sunrise: '<path d="M6 34h36"/><path d="M14 34a10 10 0 0 1 20 0"/><path d="M24 14v4M11 21l3 3M37 21l-3 3M10 40h28"/>'
    };
    var R = cfg.rounds, n = 0, chosen = [];
    var prog = el("p", { class: "prog" }), sym = el("div", { class: "sym" }), moment = el("p", { class: "moment" });
    var words = el("div", { class: "words" }), also = el("p", { class: "also", "aria-live": "polite" });
    var elseB = el("button", { class: "link", text: cfg.somethingElseLabel }), ownWrap = el("div", { class: "own hidden" });
    var input = el("input", { type: "text", placeholder: cfg.ownWordPlaceholder, autocomplete: "off", maxlength: "30", "aria-label": cfg.ownWordPlaceholder });
    var okB = el("button", { class: "small", text: "Add" });
    ownWrap.append(input, okB);
    var next = el("button", { class: "hidden", text: cfg.nextLabel, style: { width: "100%" } });
    var card = el("div", { class: "fcard card fade-in" }, [prog, sym, moment, el("p", { class: "q", text: cfg.question }), words, cfg.allowOwnWord ? elseB : null, ownWrap, also]);
    c.area.append(card, next);
    function show() {
      var r = R[n]; chosen[n] = null;
      prog.textContent = cfg.progressText.replace("{n}", n + 1).replace("{total}", R.length);
      sym.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="' + IE.theme.ink + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (ICON[r.symbol] || ICON.smile) + '</svg>';
      moment.textContent = r.moment; also.textContent = ""; words.innerHTML = ""; ownWrap.classList.add("hidden"); input.value = ""; next.classList.add("hidden");
      (cfg.shuffleWords ? c.shuffle(r.words) : r.words).forEach(function (w) {
        var b = el("button", { text: w }); b.addEventListener("click", function () { pick(w, b); }); words.appendChild(b);
      });
      card.classList.remove("fade-in"); void card.offsetWidth; card.classList.add("fade-in");
    }
    function pick(w, b) {
      [].forEach.call(words.children, function (x) { x.classList.remove("pick"); }); if (b) b.classList.add("pick");
      chosen[n] = w; also.textContent = (R[n].reflections || {})[w] || R[n].afterPick || ""; next.classList.remove("hidden");
      c.tone(660, 0.25, { vol: 0.03 });
    }
    elseB.addEventListener("click", function () { ownWrap.classList.remove("hidden"); input.focus(); });
    function own() { var v = input.value.trim(); if (!v) return; [].forEach.call(words.children, function (x) { x.classList.remove("pick"); }); chosen[n] = v; also.textContent = "“" + v + "”. " + (R[n].afterPick || ""); next.classList.remove("hidden"); input.blur(); }
    okB.addEventListener("click", own); input.addEventListener("keydown", function (e) { if (e.key === "Enter") own(); });
    next.addEventListener("click", function () {
      n++; if (n < R.length) return show();
      var chips = el("div", { class: "chips" }); chosen.filter(Boolean).forEach(function (w) { chips.appendChild(el("span", { text: w })); });
      var box = el("div", null, [el("p", { class: "q", text: cfg.chosenTitle, style: { marginBottom: "8px" } }), chips, cfg.toolkitHint ? el("p", { class: "note", text: cfg.toolkitHint, style: { marginTop: "12px", fontSize: "15px" } }) : null]);
      c.finish({ node: box });
    });
    show();
  }
});
