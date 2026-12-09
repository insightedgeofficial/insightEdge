/* Sand garden: the sand is a height map lit from the top left, with cast shadows.
   Rake tines carve grooves, the scoop digs, the bucket turns out wet-sand towers.
   Stones, an umbrella, shells, starfish and flags sit on top and can be dragged.
   Sound is a sand scrape that follows how fast the finger moves. */
IE.register({
  sound: true,
  settings: { sandColour: "string", tineCountRake: "number", tineCountFine: "number", maxStones: "number", prompts: "array", promptSeconds: "number", finishAfterSeconds: "number" },
  mount: function (c) {
    var cfg = c.cfg, el = c.el, dpr = Math.min(2, window.devicePixelRatio || 1);
    var sandCv = el("canvas", { class: "sandcv" }), top = el("canvas"), wrap = el("div", { class: "sand", role: "img", "aria-label": "Sand garden" }, [sandCv, top]);
    var prompt = el("p", { class: "prompt", "aria-live": "polite", text: cfg.prompts[0] });

    var ICON = {
      scoop: '<path d="M8 40l14-14"/><path d="M22 26c-2-6 2-14 10-18 4 4 6 10 2 16-3 4-8 4-12 2z" fill="currentColor" fill-opacity=".18"/>',
      bucket: '<path d="M12 18h24l-3 22H15z" fill="currentColor" fill-opacity=".18"/><path d="M12 18c0-8 24-8 24 0"/><path d="M14 24h20"/>',
      umbrella: '<path d="M6 24a18 18 0 0 1 36 0c-3-2-6-2-9 0-3-2-6-2-9 0-3-2-6-2-9 0-3-2-6-2-9 0z" fill="currentColor" fill-opacity=".18"/><path d="M24 24v18c0 3-5 3-5 0"/><path d="M24 6v2"/>',
      shell: '<path d="M24 40L8 22c0-10 32-10 32 0z" fill="currentColor" fill-opacity=".18"/><path d="M24 40V14M24 40l-9-24M24 40l9-24M24 40L10 20M24 40l14-20"/>',
      starfish: '<path d="M24 6l4 12 13 1-10 8 4 13-11-8-11 8 4-13-10-8 13-1z" fill="currentColor" fill-opacity=".18"/>',
      flag: '<path d="M16 42V6"/><path d="M16 8l20 6-20 6z" fill="currentColor" fill-opacity=".25"/>'
    };
    var TRAY = [["scoop", cfg.scoopLabel || "Scoop"], ["bucket", cfg.bucketLabel || "Bucket"], ["umbrella", cfg.umbrellaLabel || "Umbrella"], ["shell", cfg.shellLabel || "Shell"], ["starfish", cfg.starfishLabel || "Starfish"], ["flag", cfg.flagLabel || "Flag"]];
    var tray = el("div", { class: "tray", role: "toolbar", "aria-label": cfg.trayLabel || "Beach things" }), btn = {};
    TRAY.forEach(function (t) {
      var b = el("button", { class: "soft tbtn", "aria-label": t[1], html: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + ICON[t[0]] + '</svg><span>' + t[1] + '</span>' });
      btn[t[0]] = b; tray.appendChild(b);
    });
    var tools = [["rake", cfg.rakeLabel || "Rake"], ["fine", cfg.fineLabel || "Fine rake"], ["finger", cfg.fingerLabel || "Finger"], ["stone", cfg.stoneLabel || "Add a stone"]];
    var bar = el("div", { class: "toolbar" });
    tools.forEach(function (t) { var b = el("button", { class: "soft small", text: t[1] }); btn[t[0]] = b; bar.appendChild(b); });
    var smoothB = el("button", { class: "link", text: cfg.smoothLabel || "Smooth the sand" });
    var fin = el("button", { class: "small hidden fade-in", text: cfg.finishLabel });
    c.area.style.justifyContent = "flex-start";
    c.area.append(prompt, el("div", { class: "sandrow" }, [wrap, tray]), bar, el("div", { class: "row" }, [smoothB, fin]));

    var sx = sandCv.getContext("2d"), t = top.getContext("2d");
    var W, H, k, GW, GH, h, h0, gr, sp, mask, wet, img, data, dirty = null, props = [], tool = "rake", placeKind = null, maxH = 1.5;
    var n = parseInt(cfg.sandColour.slice(1), 16), SR = n >> 16, SG = n >> 8 & 255, SB = n & 255;
    var RAKE = { n: cfg.tineCountRake, gap: cfg.tineGapRake || 11, A: 1.0 }, FINE = { n: cfg.tineCountFine, gap: cfg.tineGapFine || 6, A: 0.55 };
    var FR = 6, FD = 2.4, SCR = 12; /* finger radius and depth, scoop radius, css px */
    var LX = -0.55, LY = -0.62, LZ = 0.56, LN = Math.hypot(LX, LY, LZ); LX /= LN; LY /= LN; LZ /= LN;
    var SDX = -0.75, SDY = -0.66, TAN = 0.55; /* toward the sun, and how high it is, for shadows */

    function SL() { return Math.ceil(maxH / TAN * k) + 2; }
    function mark(x0, y0, x1, y1) {
      var s = SL(); x1 += s; y1 += s;
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0)); x1 = Math.min(GW - 2, Math.ceil(x1)); y1 = Math.min(GH - 2, Math.ceil(y1));
      if (x1 < x0 || y1 < y0) return;
      if (!dirty) dirty = [x0, y0, x1, y1];
      else { dirty[0] = Math.min(dirty[0], x0); dirty[1] = Math.min(dirty[1], y0); dirty[2] = Math.max(dirty[2], x1); dirty[3] = Math.max(dirty[3], y1); }
    }
    function render() {
      if (!dirty) return;
      var x0 = dirty[0], y0 = dirty[1], x1 = dirty[2], y1 = dirty[3], bs = k * 0.5, tanc = TAN / k; dirty = null;
      for (var y = y0; y <= y1; y++) {
        for (var x = x0; x <= x1; x++) {
          var i = y * GW + x, hi = h[i];
          var nx = (h[i - 1] - h[i + 1]) * bs, ny = (h[i - GW] - h[i + GW]) * bs;
          var sh = (nx * LX + ny * LY + LZ) / Math.sqrt(nx * nx + ny * ny + 1);
          var lift = (hi - h0[i]) * 0.02; lift = lift < -0.12 ? -0.12 : lift > 0.08 ? 0.08 : lift;
          var b = 1 + 1.15 * (sh - LZ) + gr[i] * 0.1 + lift;
          if (sp[i] && sh > LZ + 0.08 && wet[i] < .3) b += 0.3;
          if (maxH > 2.2) {
            for (var s = 2; s < 400; s += 1.5) {
              var ray = hi + s * tanc; if (ray > maxH) break;
              var qx = (x + SDX * s) | 0, qy = (y + SDY * s) | 0; if (qx < 0 || qy < 0) break;
              var hq = h[qy * GW + qx]; if (hq > ray + 0.25) { var occ = (hq - ray) / 1.5; b *= 1 - 0.3 * (occ > 1 ? 1 : occ); break; }
            }
          }
          b *= 1 - 0.16 * wet[i];
          var j = i * 4; data[j] = SR * b; data[j + 1] = SG * b; data[j + 2] = SB * b * (1 - 0.04 * wet[i]);
        }
      }
      sx.putImageData(img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    }

    function size() {
      var r = wrap.getBoundingClientRect(); W = r.width; H = r.height;
      k = Math.min(dpr, Math.sqrt(380000 / (W * H)));
      GW = Math.round(W * k); GH = Math.round(H * k); sandCv.width = GW; sandCv.height = GH;
      top.width = W * dpr; top.height = H * dpr; t.setTransform(dpr, 0, 0, dpr, 0, 0);
      var N = GW * GH; h = new Float32Array(N); h0 = new Float32Array(N); gr = new Float32Array(N); sp = new Uint8Array(N); mask = new Uint8Array(N); wet = new Float32Array(N);
      var tmp = new Float32Array(N);
      for (var i = 0; i < N; i++) { tmp[i] = Math.random() - 0.5; gr[i] = Math.random() - 0.5; sp[i] = Math.random() < 0.006 ? 1 : 0; }
      for (var y = 1; y < GH - 1; y++) for (var x = 1; x < GW - 1; x++) { var q = y * GW + x; h0[q] = (tmp[q] * 2 + tmp[q - 1] + tmp[q + 1] + tmp[q - GW] + tmp[q + GW]) * 0.09; }
      for (y = 0; y < GH; y++) { var py = y / k, v = -RAKE.A * Math.cos(2 * Math.PI * py / RAKE.gap); for (x = 0; x < GW; x++) { q = y * GW + x; h[q] = h0[q] + v; } }
      img = sx.createImageData(GW, GH); data = img.data; for (i = 3; i < data.length; i += 4) data[i] = 255;
      props = [[.27, .28, 24], [.7, .5, 32], [.38, .8, 19]].map(function (s, i) { return mkProp("stone", s[0] * W, s[1] * H, s[2], i); });
      props.forEach(function (s) { carveStone(s); }); rebuildMask(); drawProps();
      mark(0, 0, GW, GH); render();
    }
    function box(cx, cy, R) { return [Math.max(1, Math.floor((cx - R) * k)), Math.max(1, Math.floor((cy - R) * k)), Math.min(GW - 2, Math.ceil((cx + R) * k)), Math.min(GH - 2, Math.ceil((cy + R) * k))]; }

    /* ---------- carving ---------- */
    function profile(P, s) {
      if (P === "finger") { var a = Math.abs(s); return -FD * Math.exp(-(s / FR) * (s / FR) * 1.6) + FD * 0.55 * Math.exp(-Math.pow((a - 1.75 * FR) / (0.55 * FR), 2)); }
      return -P.A * Math.cos(2 * Math.PI * (s / P.gap + (P.n - 1) / 2));
    }
    function stamp(ax, ay, bx, by) {
      var P = tool === "fine" ? FINE : tool === "finger" ? "finger" : RAKE;
      var half = P === "finger" ? FR * 2.7 : P.n * P.gap / 2, berm = P === "finger" ? 0 : P.gap * 0.7, ext = half + berm;
      var dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy); if (L < 0.01) return;
      var ux = dx / L, uy = dy / L, str = P === "finger" ? 0.45 : 0.55;
      var cx0 = Math.max(1, Math.floor((Math.min(ax, bx) - ext) * k)), cx1 = Math.min(GW - 2, Math.ceil((Math.max(ax, bx) + ext) * k));
      var cy0 = Math.max(1, Math.floor((Math.min(ay, by) - ext) * k)), cy1 = Math.min(GH - 2, Math.ceil((Math.max(ay, by) + ext) * k));
      for (var cy = cy0; cy <= cy1; cy++) {
        var py = cy / k;
        for (var cx = cx0; cx <= cx1; cx++) {
          var i = cy * GW + cx; if (mask[i]) continue;
          var px = cx / k, qx = px - ax, qy = py - ay, tt = qx * ux + qy * uy; if (tt < 0) tt = 0; else if (tt > L) tt = L;
          var ex = px - ax - ux * tt, ey = py - ay - uy * tt, d = Math.sqrt(ex * ex + ey * ey); if (d > ext) continue;
          if (d <= half) {
            var s = qx * uy - qy * ux, target = h0[i] + profile(P, s), w = d > half - 1.5 ? str * 0.5 : str;
            h[i] += (target - h[i]) * w; wet[i] *= 0.9;
          } else {
            var bt = h0[i] + 0.7 * (P.A || 1) * Math.sin(Math.PI * (d - half) / berm);
            if (h[i] < bt) h[i] += (bt - h[i]) * 0.25;
          }
        }
      }
      mark(cx0 - 1, cy0 - 1, cx1 + 1, cy1 + 1);
    }
    /* scoop: each pass digs a little deeper and heaps the sand on the rim; the bottom gets damp */
    function dig(px, py) {
      var R = SCR, b = box(px, py, R * 1.9);
      for (var cy = b[1]; cy <= b[3]; cy++) for (var cx = b[0]; cx <= b[2]; cx++) {
        var i = cy * GW + cx; if (mask[i]) continue;
        var dx = cx / k - px, dy = cy / k - py, d = Math.sqrt(dx * dx + dy * dy);
        if (d < R) { var f = 1 - (d / R) * (d / R), floor = h0[i] - 9; h[i] = Math.max(floor, h[i] - 0.55 * f); wet[i] = Math.min(1, wet[i] + 0.04 * f); }
        else if (d < R * 1.9) { var cap = h0[i] + 4.5, add = 0.22 * Math.sin(Math.PI * (d - R) / (R * 0.9)); if (h[i] < cap) h[i] = Math.min(cap, h[i] + add); if (h[i] > maxH) maxH = h[i]; }
      }
      mark(b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1);
    }
    /* bucket: turns out a ridged wet-sand tower with a notched top */
    function tower(px, py) {
      var RB = cfg.bucketSize || 24, RT = RB * 0.74, TH = 16, b = box(px, py, RB + 2);
      for (var cy = b[1]; cy <= b[3]; cy++) for (var cx = b[0]; cx <= b[2]; cx++) {
        var i = cy * GW + cx; if (mask[i]) continue;
        var dx = cx / k - px, dy = cy / k - py, d = Math.sqrt(dx * dx + dy * dy); if (d > RB) continue;
        var z;
        if (d <= RT) {
          z = TH;
          if (d > RT - 5) { var a = Math.atan2(dy, dx), seg = Math.floor((a + Math.PI) / (2 * Math.PI) * 10); if (seg % 2 === 0) z = TH - 4.5; }
          else if (d < RT - 8) z = TH - 0.6;
        } else z = TH * (RB - d) / (RB - RT) + 0.5 * Math.sin(d * 1.3);
        z += gr[i] * 0.35;
        var target = h0[i] + z; if (target > h[i]) { h[i] = target; wet[i] = 0.85; }
        if (h[i] > maxH) maxH = h[i];
      }
      mark(b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1);
    }
    function carveStone(s) {
      var R = s.r + RAKE.gap * 3.6, b = box(s.x, s.y, R);
      for (var cy = b[1]; cy <= b[3]; cy++) for (var cx = b[0]; cx <= b[2]; cx++) {
        var i = cy * GW + cx, dx = cx / k - s.x, dy = (cy / k - s.y) / 0.8, de = Math.sqrt(dx * dx + dy * dy);
        if (de < s.r * 0.95 || de > R) continue;
        var u = (de - s.r) / RAKE.gap - 0.5, target = h0[i] - RAKE.A * Math.cos(2 * Math.PI * u);
        var w = de > R - RAKE.gap ? (R - de) / RAKE.gap : 1;
        h[i] += (target - h[i]) * w; wet[i] *= 1 - w;
      }
      mark(b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1);
    }
    function dent(s) {
      var b = box(s.x, s.y, s.r);
      for (var cy = b[1]; cy <= b[3]; cy++) for (var cx = b[0]; cx <= b[2]; cx++) {
        var dx = (cx / k - s.x) / s.r, dy = (cy / k - s.y) / (s.r * 0.8), q = dx * dx + dy * dy;
        if (q < 1.05) { var i = cy * GW + cx; h[i] = h0[i] - 1.6 * Math.cos(Math.min(1, Math.sqrt(q)) * Math.PI / 2); }
      }
      mark(b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1);
    }
    function rebuildMask() {
      mask.fill(0);
      props.forEach(function (s) {
        if (s.kind !== "stone") return;
        var b = box(s.x, s.y, s.r);
        for (var cy = b[1]; cy <= b[3]; cy++) for (var cx = b[0]; cx <= b[2]; cx++) { var dx = cx / k - s.x, dy = (cy / k - s.y) / 0.8; if (dx * dx + dy * dy < s.r * s.r * 0.9) mask[cy * GW + cx] = 1; }
      });
    }

    /* ---------- things on the sand ---------- */
    var STRIPES = cfg.umbrellaColours || ["#E9896B", "#F7EEDF"];
    function mkProp(kind, x, y, r, i) {
      var p = { kind: kind, x: x, y: y, r: r, rot: Math.random() * Math.PI * 2 };
      if (kind === "stone") {
        var pts = [], specks = [];
        for (var q = 0; q < 11; q++) { var a = q / 11 * Math.PI * 2; pts.push([Math.cos(a) * r * (0.88 + Math.random() * .16), Math.sin(a) * r * .8 * (0.88 + Math.random() * .16)]); }
        for (q = 0; q < Math.round(r * 1.4); q++) { var aa = Math.random() * 7, rr = Math.sqrt(Math.random()) * r * .78; specks.push([Math.cos(aa) * rr, Math.sin(aa) * rr * .78, Math.random() < .5]); }
        p.pts = pts; p.specks = specks; p.col = cfg.stoneColours[(i || 0) % cfg.stoneColours.length];
      }
      if (kind === "shell") p.col = ["#F3DCCB", "#EED2D6", "#F4E6CF"][Math.floor(Math.random() * 3)];
      if (kind === "starfish") p.col = ["#E8955F", "#E57F6A", "#E3A857"][Math.floor(Math.random() * 3)];
      if (kind === "flag") p.col = ["#D9645B", "#4F8FBF", "#E2B33F"][Math.floor(Math.random() * 3)];
      return p;
    }
    var SIZE = { umbrella: 40, shell: 11, starfish: 13, flag: 12 };
    function blob(pts) {
      t.beginPath();
      pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (i === 0) t.moveTo(mx, my); else t.quadraticCurveTo(p[0], p[1], mx, my); });
      var p0 = pts[0], q0 = pts[1]; t.quadraticCurveTo(p0[0], p0[1], (p0[0] + q0[0]) / 2, (p0[1] + q0[1]) / 2); t.closePath();
    }
    function shadow(fn, ox, oy, blur, alpha) { t.save(); t.translate(ox, oy); t.filter = "blur(" + blur + "px)"; t.fillStyle = "rgba(60,42,22," + alpha + ")"; fn(); t.fill(); t.restore(); }
    function starPath(r) { t.beginPath(); for (var q = 0; q < 10; q++) { var a = q / 10 * Math.PI * 2 - Math.PI / 2, rr = q % 2 ? r * .42 : r; t[q ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr); } t.closePath(); }
    function shellPath(r) { t.beginPath(); t.moveTo(0, r * .9); t.lineTo(-r * .95, -r * .1); t.quadraticCurveTo(0, -r * 1.5, r * .95, -r * .1); t.closePath(); }
    function drawProp(s) {
      t.save(); t.translate(s.x, s.y);
      if (s.kind === "stone") {
        shadow(function () { blob(s.pts); }, s.r * .22, s.r * .3, Math.round(s.r * .22), .38);
        blob(s.pts);
        var g1 = t.createRadialGradient(-s.r * .35, -s.r * .4, 1, 0, 0, s.r * 1.15); g1.addColorStop(0, "#F4F3EF"); g1.addColorStop(.45, s.col); g1.addColorStop(1, "#6E6D69");
        t.fillStyle = g1; t.fill(); t.save(); blob(s.pts); t.clip();
        s.specks.forEach(function (p) { t.fillStyle = p[2] ? "rgba(255,255,255,.35)" : "rgba(40,40,40,.22)"; t.fillRect(p[0], p[1], 1.2, 1.2); });
        t.restore();
      } else if (s.kind === "umbrella") {
        var R = s.r;
        shadow(function () { t.beginPath(); t.arc(0, 0, R, 0, 7); }, R * .55, R * .7, 7, .3);
        t.rotate(s.rot);
        for (var q = 0; q < 8; q++) {
          var a0 = q / 8 * Math.PI * 2, a1 = (q + 1) / 8 * Math.PI * 2;
          t.beginPath(); t.moveTo(0, 0); t.lineTo(Math.cos(a0) * R, Math.sin(a0) * R);
          t.quadraticCurveTo(Math.cos((a0 + a1) / 2) * R * .9, Math.sin((a0 + a1) / 2) * R * .9, Math.cos(a1) * R, Math.sin(a1) * R); t.closePath();
          t.fillStyle = STRIPES[q % STRIPES.length]; t.fill();
        }
        var g2 = t.createRadialGradient(-R * .35, -R * .35, 2, 0, 0, R); g2.addColorStop(0, "rgba(255,255,255,.35)"); g2.addColorStop(.6, "rgba(255,255,255,0)"); g2.addColorStop(1, "rgba(0,0,0,.18)");
        t.fillStyle = g2; t.beginPath(); t.arc(0, 0, R, 0, 7); t.fill();
        t.strokeStyle = "rgba(0,0,0,.12)"; t.lineWidth = 1; for (q = 0; q < 8; q++) { var a = q / 8 * Math.PI * 2; t.beginPath(); t.moveTo(0, 0); t.lineTo(Math.cos(a) * R, Math.sin(a) * R); t.stroke(); }
        t.fillStyle = "#F7EEDF"; t.beginPath(); t.arc(0, 0, 3.5, 0, 7); t.fill(); t.strokeStyle = "rgba(0,0,0,.2)"; t.stroke();
      } else if (s.kind === "shell") {
        t.rotate(s.rot); var r = s.r;
        shadow(function () { shellPath(r); }, 2, 3, 2, .3);
        shellPath(r); var g3 = t.createLinearGradient(0, -r, 0, r); g3.addColorStop(0, "#FFF8F0"); g3.addColorStop(1, s.col); t.fillStyle = g3; t.fill();
        t.strokeStyle = "rgba(120,80,60,.35)"; t.lineWidth = 1;
        for (q = -3; q <= 3; q++) { t.beginPath(); t.moveTo(0, r * .85); t.lineTo(q * r * .27, -r * .75 + Math.abs(q) * r * .12); t.stroke(); }
      } else if (s.kind === "starfish") {
        t.rotate(s.rot); var rs = s.r;
        shadow(function () { starPath(rs); }, 2, 3, 2, .3);
        t.lineJoin = "round"; starPath(rs); var g4 = t.createRadialGradient(-rs * .3, -rs * .3, 1, 0, 0, rs); g4.addColorStop(0, "#F6C48F"); g4.addColorStop(1, s.col);
        t.fillStyle = g4; t.fill(); t.strokeStyle = s.col; t.lineWidth = 3; t.stroke(); t.fillStyle = g4; t.fill();
        t.fillStyle = "rgba(255,240,220,.7)"; for (q = 0; q < 5; q++) { var aa = q / 5 * Math.PI * 2 - Math.PI / 2; for (var dd = 3; dd < rs * .8; dd += 3) { t.beginPath(); t.arc(Math.cos(aa) * dd, Math.sin(aa) * dd, .9, 0, 7); t.fill(); } }
      } else if (s.kind === "flag") {
        var fr = s.r;
        t.strokeStyle = "rgba(60,42,22,.3)"; t.lineWidth = 2; t.beginPath(); t.moveTo(0, 0); t.lineTo(fr * 1.4, fr * 1.6); t.stroke();
        t.fillStyle = "rgba(60,42,22,.18)"; t.beginPath(); t.moveTo(fr * .7, fr * .8); t.lineTo(fr * 1.9, fr * .9); t.lineTo(fr * 1.1, fr * 1.5); t.fill();
        t.strokeStyle = "#7A5A3A"; t.lineWidth = 2; t.beginPath(); t.moveTo(0, 0); t.lineTo(0, -fr * 1.6); t.stroke();
        t.fillStyle = s.col; t.beginPath(); t.moveTo(0, -fr * 1.6); t.quadraticCurveTo(fr * .8, -fr * 1.5, fr * 1.4, -fr * 1.2); t.lineTo(0, -fr * .8); t.closePath(); t.fill();
        t.fillStyle = "#7A5A3A"; t.beginPath(); t.arc(0, 0, 1.8, 0, 7); t.fill();
      }
      t.restore();
    }
    function drawProps() { t.clearRect(0, 0, W, H); props.forEach(drawProp); }
    function propAt(p) {
      for (var i = props.length - 1; i >= 0; i--) {
        var s = props[i], dx = p[0] - s.x, dy = p[1] - s.y, rr = s.kind === "flag" ? 16 : s.r + 4;
        if (s.kind === "flag") dy += s.r;
        if (dx * dx + (s.kind === "stone" ? dy / 0.8 * dy / 0.8 : dy * dy) < rr * rr) return s;
      }
      return null;
    }

    /* ---------- sound ---------- */
    var scrape = null, speed = 0, travelled = 0, buzz = 0;
    function ensureScrape() {
      if (scrape || !IE.soundOn()) return; var a = IE.audio(); if (!a) return;
      var len = a.sampleRate * 2, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = last * 0.6 + w * 0.4; d[i] = last * 0.5 + (Math.random() < 0.003 ? (Math.random() * 2 - 1) * 1.6 : 0); }
      var src = a.createBufferSource(); src.buffer = b; src.loop = true;
      var bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2200; bp.Q.value = 0.8;
      var lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6500;
      var g = a.createGain(); g.gain.value = 0;
      src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(a.destination); src.start();
      scrape = { a: a, src: src, bp: bp, g: g };
    }
    c.onSound = function (on) { if (on) ensureScrape(); };
    function updateSound(dt) {
      speed *= Math.pow(0.0005, dt); if (!scrape) return;
      var on = IE.soundOn() && drawing && !drag, v = on ? Math.min(1, Math.pow(speed / 700, 0.8)) : 0;
      var vol = { finger: .22, fine: .18, scoop: .3 }[tool] || .26, base = { fine: 3200, finger: 1500, scoop: 900 }[tool] || 2200;
      scrape.g.gain.setTargetAtTime(v * vol, scrape.a.currentTime, 0.05);
      scrape.bp.frequency.setTargetAtTime(base + Math.min(1500, speed * 0.8), scrape.a.currentTime, 0.08);
    }
    function thud() { c.tone(120, .28, { glideTo: 70, vol: .12 }); c.noise(.18, { freq: 380, q: .7, vol: .06 }); c.vibrate(12); }
    function plop() { c.tone(300, .12, { glideTo: 180, vol: .05 }); c.noise(.08, { freq: 1500, q: 1, vol: .03 }); c.vibrate(6); }
    function bucketSound() { c.noise(.35, { freq: 600, q: .6, vol: .07 }); c.later(function () { c.tone(95, .3, { glideTo: 60, vol: .14 }); c.vibrate(18); }, 180); }

    /* ---------- input ---------- */
    var drawing = false, lastPt = null, drag = null, dragOff = null;
    function local(e) { var r = top.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function moveTo(p) {
      if (drag) { drag.x = p[0] + dragOff[0]; drag.y = p[1] + dragOff[1]; drawProps(); return; }
      var d = Math.hypot(p[0] - lastPt[0], p[1] - lastPt[1]);
      if (tool === "scoop") { if (d < 2) return; var steps = Math.ceil(d / 3); for (var s = 1; s <= steps; s++) dig(lastPt[0] + (p[0] - lastPt[0]) * s / steps, lastPt[1] + (p[1] - lastPt[1]) * s / steps); }
      else if (tool === "bucket") return;
      else { if (d < 1.2) return; stamp(lastPt[0], lastPt[1], p[0], p[1]); }
      lastPt = p; travelled += d; buzz += d;
      if (buzz > 26) { buzz = 0; c.vibrate(3); }
    }
    var COUNT = { stone: cfg.maxStones, umbrella: cfg.maxUmbrellas || 2, shell: cfg.maxShells || 8, starfish: cfg.maxStarfish || 5, flag: cfg.maxFlags || 6 };
    top.addEventListener("pointerdown", function (e) {
      e.preventDefault(); var p = local(e); ensureScrape();
      if (placeKind) {
        var kind = placeKind, have = props.filter(function (q) { return q.kind === kind; }).length;
        if (have < COUNT[kind]) {
          var s = mkProp(kind, p[0], p[1], kind === "stone" ? 17 + Math.random() * 14 : SIZE[kind] * (0.9 + Math.random() * 0.25), have);
          props.push(s);
          if (kind === "stone") { carveStone(s); rebuildMask(); thud(); } else plop();
          if (kind === "umbrella") props.sort(function (a, b) { return (a.kind === "umbrella") - (b.kind === "umbrella"); });
          drawProps();
        }
        setPlace(null); prompt.textContent = cfg.prompts[pi % cfg.prompts.length]; return;
      }
      var hit = propAt(p);
      if (hit) { drag = hit; dragOff = [hit.x - p[0], hit.y - p[1]]; if (hit.kind === "stone") { dent(hit); } props.splice(props.indexOf(hit), 1); props.push(hit); if (hit.kind !== "umbrella") props.sort(function (a, b) { return (a.kind === "umbrella") - (b.kind === "umbrella"); }); rebuildMask(); drawing = true; try { top.setPointerCapture(e.pointerId); } catch (_) {} return; }
      if (tool === "bucket") { tower(p[0], p[1]); bucketSound(); return; }
      drawing = true; lastPt = p; if (tool === "scoop") dig(p[0], p[1]);
      try { top.setPointerCapture(e.pointerId); } catch (_) {}
    });
    top.addEventListener("pointermove", function (e) {
      if (!drawing) return;
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!evs.length) evs = [e];
      evs.forEach(function (ev) { moveTo(local(ev)); });
    });
    function up() {
      if (drag) {
        drag.x = Math.max(6, Math.min(W - 6, drag.x)); drag.y = Math.max(6, Math.min(H - 6, drag.y));
        if (drag.kind === "stone") { carveStone(drag); rebuildMask(); thud(); } else plop();
        drawProps(); drag = null;
      }
      drawing = false;
    }
    top.addEventListener("pointerup", up); top.addEventListener("pointercancel", up);

    var DRAW = ["rake", "fine", "finger", "scoop", "bucket"], PLACE = ["stone", "umbrella", "shell", "starfish", "flag"];
    function paintButtons() { DRAW.concat(PLACE).forEach(function (y) { btn[y].classList.toggle("on", placeKind ? y === placeKind : y === tool); }); }
    function setTool(x) { tool = x; placeKind = null; paintButtons(); }
    function setPlace(x) { placeKind = x; paintButtons(); }
    setTool("rake");
    DRAW.forEach(function (x) { btn[x].addEventListener("click", function () { setTool(x); if (x === "bucket") prompt.textContent = cfg.bucketHint || "Tap the sand to turn out a tower."; if (x === "scoop") prompt.textContent = cfg.scoopHint || "Drag to dig. Go over a spot again to dig deeper."; }); });
    PLACE.forEach(function (x) {
      btn[x].addEventListener("click", function () {
        if (props.filter(function (q) { return q.kind === x; }).length >= COUNT[x]) { prompt.textContent = cfg.fullText || "That is all of those. Drag one to move it."; return; }
        setPlace(x); prompt.textContent = cfg.placeHint || cfg.addStoneHint || "Tap where it should go.";
      });
    });

    var sweep = null;
    smoothB.addEventListener("click", function () { if (!sweep) { sweep = { t0: performance.now() }; c.noise(1.5, { freq: 800, q: .4, vol: .05 }); } });
    function doSweep(now) {
      var dur = c.reduced ? 500 : 1500, prog = Math.min(1, (now - sweep.t0) / dur), ny = prog * (GH + 40) - 20, y0 = Math.max(1, Math.floor(ny - 40)), y1 = Math.min(GH - 2, Math.floor(ny));
      for (var y = 1; y <= y1; y++) { var w = y < y0 ? 1 : 0.3; for (var x = 0; x < GW; x++) { var i = y * GW + x; if (!mask[i]) { h[i] += (h0[i] - h[i]) * w; wet[i] *= 1 - w; } } }
      var keep = maxH; maxH = Math.max(1.5, keep); mark(0, Math.max(1, y0 - 60), GW, y1 + 1);
      if (prog >= 1) { sweep = null; maxH = 1.5; props.forEach(function (s) { if (s.kind === "stone") carveStone(s); }); mark(0, 0, GW, GH); }
    }

    /* ---------- loop ---------- */
    var raf = 0, lastT = performance.now(), lastTravel = 0;
    function loop(now) {
      var dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
      if (dt > 0) { var inst = (travelled - lastTravel) / dt; lastTravel = travelled; speed = Math.max(speed, inst * 0.5 + speed * 0.5); }
      if (sweep) doSweep(now);
      if (h) render();
      updateSound(dt);
      raf = requestAnimationFrame(loop);
    }

    var pi = 0, iv = setInterval(function () {
      if (placeKind) return; pi++; prompt.style.opacity = 0;
      setTimeout(function () { prompt.textContent = cfg.prompts[pi % cfg.prompts.length]; prompt.style.opacity = 1; }, 900);
    }, cfg.promptSeconds * 1000);
    c.later(function () { fin.classList.remove("hidden"); }, cfg.finishAfterSeconds * 1000);
    fin.addEventListener("click", function () { c.finish(); });
    requestAnimationFrame(function () { size(); raf = requestAnimationFrame(loop); });
    c.onCleanup(function () {
      clearInterval(iv); cancelAnimationFrame(raf); c.onSound = null;
      if (scrape) { try { scrape.g.gain.value = 0; scrape.src.stop(); } catch (e) {} scrape = null; }
    });
  }
});
