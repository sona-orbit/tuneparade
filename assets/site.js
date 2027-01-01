// Tuneparade website. No dependencies. Everything is computed in the browser; nothing typed here is sent anywhere.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var BASE = document.currentScript.src.replace(/site\.js.*$/, ""), root = document.documentElement;
  var T = ["jue", "zhi", "gong", "shang", "yu"], calm = matchMedia("(prefers-reduced-motion: reduce)");
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var toneAt = function (h) { return h < 3 || h >= 21 ? 4 : h < 9 ? 0 : h < 13 ? 1 : h < 15 ? 2 : 3; };

  // ── walking ──────────────────────────────────────────────
  // Bodies are drawings, legs are lines. Lengths are shares of the body height. c = where the weight sits in the picture.
  var BOX = { jue: [0, 0, 211, 580], zhi: [219, 0, 301, 400], gong: [528, 0, 366, 370], shang: [902, 0, 415, 400], yu: [1325, 0, 464, 500] };
  var GAIT = {
    jue: { tall: 1.16, leg: .30, hips: [.11, .30], c: .205, stride: .36, lift: .10, pace: .62, sink: .02 },
    zhi: { tall: .80, leg: .22, hips: [.40, .60], c: .5, stride: .15, lift: .08, pace: 1.35, sink: .13 },
    gong: { tall: .72, leg: .17, hips: [.36, .64], c: .5, stride: .13, lift: .04, pace: .50, sink: .02 },
    shang: { tall: .80, leg: .24, hips: [.24, .50], c: .37, stride: .22, lift: .07, pace: .56, sink: .02 },
    yu: { tall: .92, leg: 0, hips: [.5, .5], c: .62, stride: 0, lift: 0, pace: .22, sink: 0 }
  };
  var PI = Math.PI, fl = Math.floor, smooth = function (x) { return x * x * (3 - 2 * x); };
  function pose(time, t, still) {
    var g = GAIT[t], p = { feet: [], toes: [], rise: 0, tilt: 0, squash: 1, slip: 0, glow: 0 }, raw = still ? .12 : time * g.pace, beat = raw;
    if (t === "shang") { var h = raw * 2, f0 = h - fl(h); beat = (fl(h) + smooth(Math.min(1, f0 / .55))) / 2; }      // one step, one pause
    if (t !== "yu") for (var k = 0; k < 2; k++) {
      var ph = beat + k * .5, f = ph - fl(ph), x, y;
      if (f < .5) { x = .5 - f * 2; y = 0; } else { var s = (f - .5) * 2; x = -.5 + smooth(s); y = Math.sin(s * PI); }
      p.feet.push([x * g.stride, -y * g.lift]); p.toes.push(f < .5 ? 0 : (f < .75 ? 22 : -14) * y);
    }
    var c = Math.cos(beat * 4 * PI), sw = Math.sin(beat * 2 * PI);
    if (t === "jue") { p.rise = (.5 + .5 * c) * -.018; p.tilt = still ? 0 : 1.6 * sw; p.squash = 1 + (still ? 0 : .045 * (.5 - .5 * Math.cos(time * .55))); }
    if (t === "zhi") { var hop = Math.abs(Math.sin(raw * PI)); p.rise = hop * .10; p.squash = 1 + hop * .035 - .02; p.tilt = 3 * Math.sin(raw * PI); p.feet.forEach(function (q) { q[1] -= hop * .07; }); p.glow = still ? .35 : .25 + .5 * hop; }
    if (t === "gong") { p.tilt = still ? 0 : 2.4 * sw; p.rise = (.5 - .5 * c) * .012; }
    if (t === "shang" && !still) { p.slip = (beat - raw) * g.stride * 2; p.tilt = -1.4 * Math.sin((beat - raw) * 6); }
    if (t === "yu") { p.tilt = still ? 0 : 2.2 * Math.sin(raw * 2 * PI); p.rise = still ? .015 : .015 + .012 * Math.sin(raw * 2 * PI + 1); p.slip = still ? 0 : .05 * Math.sin(raw * 2 * PI); }
    return p;
  }
  function character(c, img, t, fx, fy, size, time, still, ink) {
    var g = GAIT[t], p = pose(time, t, still), b = BOX[t], h = size * g.tall, bh = h * (1 - g.leg), bw = bh * b[2] / b[3], line = Math.max(1.6, h * .021), bx = fx + p.slip * h, by = fy - h * (g.leg + p.rise);
    c.strokeStyle = c.fillStyle = ink; c.lineCap = c.lineJoin = "round";
    if (t === "yu") for (var i = 0; i < 3; i++) {
      var u = still ? i / 3 : (time * .45 + i / 3) % 1, w = h * (.26 + u * .42), x = fx - h * (.02 + u * .18);
      c.globalAlpha = (1 - u) * .75; c.strokeStyle = "#7FB0DB"; c.lineWidth = Math.max(1.4, h * .014); c.beginPath(); c.arc(x, fy - w * .96, w, 62 * PI / 180, 118 * PI / 180); c.stroke();
    }
    c.globalAlpha = 1; c.strokeStyle = ink;
    p.feet.forEach(function (f, i) {
      var hx = bx + (g.hips[i] - g.c) * bw, hy = by - g.sink * bh, home = (i ? .5 : -.5) * (g.hips[1] - g.hips[0]) * bw * .8, ex = bx + home + f[0] * h, ey = fy + f[1] * h - line * .6;
      var len = h * (g.leg + .02) + g.sink * bh, dx = ex - hx, dy = ey - hy, d = Math.max(1, Math.hypot(dx, dy)), bend = d < len ? Math.sqrt(len * len / 4 - d * d / 4) : 0, mx = (hx + ex) / 2, my = (hy + ey) / 2;
      c.lineWidth = line; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(mx + dy / d * bend * 2, my - dx / d * bend * 2, ex, ey); c.stroke();
      var sw = Math.max(5, h * .072), sh = Math.max(2.8, h * .034); c.save(); c.translate(ex, ey); c.rotate(p.toes[i] * PI / 180); c.beginPath(); if (c.roundRect) c.roundRect(-sw * .32, -sh, sw * 1.3, sh * 1.25, sh * .62); else c.rect(-sw * .32, -sh, sw * 1.3, sh * 1.25); c.fill(); c.restore();
    });
    c.save(); c.translate(bx, by); c.rotate(p.tilt * PI / 180); c.scale(1 / Math.sqrt(p.squash), p.squash); c.drawImage(img, b[0], b[1], b[2], b[3], -bw * g.c, -bh, bw, bh);
    if (p.glow) { var r = c.createRadialGradient(-bw * .12, -bh * .36, 0, -bw * .12, -bh * .36, bw * .42); r.addColorStop(0, "rgba(255,201,77," + p.glow * .42 + ")"); r.addColorStop(1, "rgba(255,201,77,0)"); c.globalCompositeOperation = "lighter"; c.fillStyle = r; c.beginPath(); c.ellipse(-bw * .02, -bh * .45, bw * .42, bh * .35, 0, 0, PI * 2); c.fill(); }
    c.restore();
  }
  var sheet = null, waiting = [];
  function withSheet(fn) {
    if (sheet && sheet.complete && sheet.naturalWidth) return fn(sheet);
    waiting.push(fn);
    if (sheet) return;
    sheet = $("#sheet") || new Image();
    var go = function () { waiting.splice(0).forEach(function (f) { f(sheet); }); };
    if (sheet.complete && sheet.naturalWidth) return go();
    sheet.addEventListener("load", go);
    if (!sheet.src) sheet.src = root.dataset.sheet || BASE + "img/parade.webp";
  }
  function Walk(cv) {
    var o = JSON.parse(cv.dataset.walk), c = cv.getContext("2d"), W = 0, H = 0, dpr = 1, on = false, start = performance.now() - 4000, edge = cv.classList.contains("edge"), ink = "#161412";
    this.o = o; cv.walk = this;
    function fit() { dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (edge) ink = getComputedStyle(cv).color; }
    function members(time) {
      var line = o.line, floor = H - 2, out = [], lead, i, U, n;
      if (line === "led") {
        lead = T.indexOf(o.lead || root.dataset.tone || "gong"); U = W < 900 ? Math.min(H * .66, W * .70) : Math.min(H * .62, W * .42, 560); var x = W < 900 ? W * .72 : Math.max(W * .82, W / 2 + 350), step = W < 900 ? W * .24 : U * .52;
        out.push([T[lead], x, U * .92, floor]); for (i = 1; i < 5; i++) out.push([T[(lead + i) % 5], x - U * (W < 900 ? .36 : .52) - step * (i - .35), U * (W < 900 ? .50 : .40), floor]);
        return out;
      }
      if (line === "all") {
        U = edge ? H * .80 : Math.min(H * .84, W * .27); var gap = o.gap, slots = gap ? 6 : 5, s = Math.min(W * (gap ? .165 : .195), U * .98), x0 = W / 2 - s * (slots - 1) / 2; if (gap) U = Math.min(U, W * .22);
        for (i = 0; i < 5; i++) out.push([T[4 - i], x0 + s * (i + (gap ? 1 : 0)), U, floor]);
        if (edge) { var span = W + s * 6, shift = still() ? 0 : time * U * .30; for (i = 0; i < 5; i++) out[i][1] = ((W * .06 + s * i + shift) % span + span) % span - s; }
        if (gap) out.gap = [x0, U];
        return out.reverse();
      }
      if (o.stroll) {      // through the drawn street, from left to right, again and again
        var k = Math.max(W / 1600, H / 745); U = Math.min(H * .62, 330); n = line.length; var sp = U * .72, road = W + sp * (n + 1), base = still() ? W * .52 : (W * .42 + time * U * .24) % road;
        for (i = 0; i < n; i++) { var p = base - i * sp; if (p < -sp) p += road; out.push([line[i], p - (still() ? 0 : sp * .5), U * (i ? .84 : 1), H - 10 * k]); }
        return out;
      }
      U = H; line.forEach(function (m) { out.push([m[0], W * m[1], Math.min(U * m[2], (o.alone ? W * .62 : W * .5)) / (o.alone ? Math.max(1, GAIT[m[0]].tall) : 1.16), floor]); });
      return out;
    }
    function still() { return calm.matches; }
    function draw(now) {
      if (!W) fit(); var time = still() ? 0 : (now - start) / 1000; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      if (!o.stroll && !edge) { c.strokeStyle = ink; c.globalAlpha = .5; c.lineWidth = 1.6; c.lineCap = "round"; var span = W + 60, n = Math.max(5, Math.round(W / 150)); for (var i = 0; i < n; i++) { var x = span - (time * 34 + i * span / n + i * i * 13) % span - 30; c.beginPath(); c.moveTo(x, H - 1); c.lineTo(x - 4, H - 8); c.moveTo(x + 1, H - 1); c.lineTo(x + 4, H - 10); c.stroke(); } c.globalAlpha = 1; }
      var ms = members(time);
      if (ms.gap) { var h = ms.gap[1] * .74, w = h * .46; c.strokeStyle = ink; c.lineWidth = 3; c.setLineDash([2, 9]); c.beginPath(); if (c.roundRect) c.roundRect(ms.gap[0] - w / 2, H - h - 3, w, h, w / 2); else c.rect(ms.gap[0] - w / 2, H - h - 3, w, h); c.stroke(); c.setLineDash([]); }
      for (var j = ms.length - 1; j >= 0; j--) character(c, sheet, ms[j][0], ms[j][1], ms[j][3], ms[j][2], time + T.indexOf(ms[j][0]) * .37, still(), ink);
      if (on && !still()) requestAnimationFrame(draw);
    }
    this.redraw = function () { if (sheet && sheet.naturalWidth && (!on || still())) requestAnimationFrame(draw); };
    this.show = function (v) { if (v === on) return; on = v; if (v) withSheet(function () { fit(); requestAnimationFrame(draw); }); };
    new ResizeObserver(function () { W = 0; if (sheet && sheet.naturalWidth && (on || cv.width > 0) && cv.clientWidth) { fit(); if (still() || !on) requestAnimationFrame(draw); } }).observe(cv);
  }
  var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.walk.show(e.isIntersecting); }); }, { rootMargin: "80px" });
  $$("canvas.walk").forEach(function (cv) { new Walk(cv); seen.observe(cv); });

  // ── ads: only the reserved boxes, closed when there is nothing to show ──
  var ads = $$(".ad"), real = /(^|\.)sonaorbit\.app$/.test(location.hostname);
  if (!real) ads.forEach(function (a) { if (location.hash !== "#ads") a.remove(); });
  else if (ads.length) {
    ads.forEach(function (a) { var i = $("ins", a); new MutationObserver(function () { if (i.dataset.adStatus === "unfilled") a.hidden = true; }).observe(i, { attributes: true, attributeFilter: ["data-ad-status"] }); (window.adsbygoogle = window.adsbygoogle || []).push({}); });
    addEventListener("load", function () { setTimeout(function () { if (!(window.adsbygoogle || {}).loaded) ads.forEach(function (a) { a.hidden = true; }); }, 6000); });
  }

  // ── copy song names ──
  function copyList(btn, box, done) {
    var text = $$("li", box).map(function (l) { return $(".st span", l).textContent + " - " + $(".st b", l).textContent; }).join("\n"), old = btn.textContent;
    var ok = function () { btn.textContent = done; setTimeout(function () { btn.textContent = old; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    function fallback() { var a = document.createElement("textarea"); a.value = text; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) {} a.remove(); }
  }
  $$("[data-copy]").forEach(function (b) { b.addEventListener("click", function () { copyList(b, $(b.dataset.copy), b.dataset.done); }); });

  // ── the star of five tones ──
  var star = $("#star");
  if (star) {
    var OV = { overthinking: ["jue", "gong"], low: ["zhi", "shang"], irritated: ["shang", "jue"], tense: ["gong", "yu"], elated: ["yu", "zhi"] };
    var pick = function (n) {
      $$("[data-need]", star).forEach(function (x) { if (x.matches("button")) x.setAttribute("aria-pressed", x.dataset.need === n); else if (x.matches("path")) x.classList.toggle("on", x.dataset.need === n); else x.hidden = x.dataset.need !== n; });
      $$("[data-node]", star).forEach(function (x) { x.classList.toggle("on", x.dataset.node === OV[n][0]); });
    };
    $$("button[data-need]", star).forEach(function (b) { b.addEventListener("click", function () { pick(b.dataset.need); }); }); pick("overthinking");
  }

  // ── notes: filter by tone, mark the one of today ──
  var notes = $("#notes"), dayNo = function () { var d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2001, 0, 1)) / 864e5) % 30; };
  if (notes) {
    var cards = $$(".nt", notes), tag = document.createElement("span"), now = cards[dayNo()]; tag.className = "tag"; tag.textContent = notes.dataset.today; now.classList.add("now"); now.prepend(tag); $(".ngrid", notes).prepend(now);
    $$("[data-f]", notes).forEach(function (b, _, all) { b.addEventListener("click", function () { all.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); $(".ngrid", notes).classList.toggle("some", !!b.dataset.f); cards.forEach(function (x) { x.hidden = !!b.dataset.f && x.dataset.tone !== b.dataset.f; }); $$(".ad", notes).forEach(function (a) { a.style.display = b.dataset.f ? "none" : ""; }); }); });
  }

  // ── BaZi: four pillars, the share of each phase, which tones to play more. Same numbers as the app (Core/Bazi.swift). ──
  var HID = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]], mod = function (a, n) { return (a % n + n) % n; };
  function spread(b) { var h = HID[b], w = h.length === 1 ? [1] : h.length === 2 ? [.7, .3] : [.6, .3, .1]; return h.map(function (s, i) { return [s, w[i]]; }); }
  function sunAt(d) {      // apparent longitude, Meeus ch. 25, good to about 0.01 degree
    var t = (d / 864e5 + 2440587.5 + 64 / 86400 - 2451545) / 36525, r = PI / 180, m = (357.52911 + t * (35999.05029 - t * .0001537)) * r;
    return mod(280.46646 + t * (36000.76983 + t * .0003032) + (1.914602 - t * (.004817 + t * .000014)) * Math.sin(m) + (.019993 - .000101 * t) * Math.sin(2 * m) + .000289 * Math.sin(3 * m) - .00569 - .00478 * Math.sin((125.04 - 1934.136 * t) * r), 360);
  }
  function pillars(d, hour) {      // [stem, branch] of year, month, day, hour
    var sun = sunAt(d), mo = d.getMonth(), y = d.getFullYear() - (mo < 2 && sun > 270 && sun < 315 ? 1 : 0), ys = mod(y - 4, 10), m = fl(mod(sun - 315, 360) / 30);
    var n = mod(Math.round(Date.UTC(d.getFullYear(), mo, d.getDate()) / 864e5) + 2440588 + (hour && d.getHours() >= 23 ? 1 : 0) + 49, 60), hb = fl((d.getHours() + 1) / 2) % 12;
    return [[ys, mod(y - 4, 12)], [(ys % 5 * 2 + 2 + m) % 10, (2 + m) % 12], [n % 10, n % 12], hour ? [(n % 10 % 5 * 2 + hb) % 10, hb] : null];
  }
  function chart(b) {
    var p = pillars(b.date, b.hour), five = [0, 0, 0, 0, 0], all = 0, me = fl(p[2][0] / 2), stem = function (s, w) { five[fl(s / 2)] += w; all += w; }, branch = function (x, w) { spread(x).forEach(function (h) { stem(h[0], w * h[1]); }); };
    branch(p[1][1], 40); branch(p[2][1], 15); branch(p[0][1], 10); stem(p[1][0], 12); stem(p[0][0], 8); if (p[3]) { branch(p[3][1], 10); stem(p[3][0], 12); }
    var share = five.map(function (x) { return x / all; }), help = share[me] + share[(me + 4) % 5], build = help <= .45 ? 0 : help >= .55 ? 2 : 1, low = [.8, -.5, -.5, -1, 1], high = [-1, 1, .7, .5, -.7], want = [];
    (build === 0 ? low : build === 2 ? high : (help < .5 ? low : high).map(function (x) { return x * .5; })).forEach(function (x, k) { var i = (me + k) % 5; want[i] = x + .6 * (.2 - share[i]); });
    if ([11, 0, 1].indexOf(p[1][1]) >= 0) want[1] += .35; if ([5, 6, 7].indexOf(p[1][1]) >= 0) want[4] += .35;
    return { pillars: p, share: share, build: build, want: want, me: me, need: [0, 1, 2, 3, 4].filter(function (i) { return want[i] > 0; }).sort(function (a, b) { return want[b] - want[a]; }).slice(0, 3) };
  }
  function wantNow(c, d) {
    var p = pillars(d, true), now = [0, 0, 0, 0, 0]; now[toneAt(d.getHours())] += .5; now[fl(p[2][0] / 2)] += .2;
    spread(p[2][1]).forEach(function (h) { now[fl(h[0] / 2)] += .2 * h[1]; }); spread(p[1][1]).forEach(function (h) { now[fl(h[0] / 2)] += .35 * h[1]; });
    return c.want.map(function (w, i) { var v = w + 1.1 * (now[i] - .2); return w > 0 ? Math.max(.05, v) : Math.min(0, v); });
  }
  var listed = function (a) { try { return new Intl.ListFormat(root.lang, { type: "conjunction" }).format(a); } catch (e) { return a.join(", "); } };
  // The birth fields keep their values in this tab only, so the two tools can share them.
  function birthForm(form, change) {
    var bd = $("[name=bd]", form), bt = $("[name=bt]", form), KEY = "tp-birth", s = ""; try { s = sessionStorage.getItem(KEY) || ""; } catch (e) {}
    if (s) { bd.value = s.split("T")[0]; bt.value = s.split("T")[1] || ""; }
    var read = function () {
      var a = /^(\d{4})-(\d\d)-(\d\d)$/.exec(bd.value), h = /^(\d\d):(\d\d)/.exec(bt.value); if (!a || a[1] < 1900 || a[1] > 2100) return null;
      return { date: new Date(+a[1], a[2] - 1, +a[3], h ? +h[1] : 12, h ? +h[2] : 0), hour: !!h };
    };
    function full() { [bd, bt].forEach(function (x) { x.classList.toggle("full", !!x.value); }); }
    full(); [bd, bt].forEach(function (x) { x.addEventListener("input", full); });
    [bd, bt].forEach(function (x) { x.addEventListener("change", function () { try { if (read()) sessionStorage.setItem(KEY, bd.value + "T" + bt.value); else sessionStorage.removeItem(KEY); } catch (e) {} change(); }); });
    return read;
  }

  var birth = $("#birth");
  if (birth) {
    var bd = JSON.parse($("#birthdata").textContent), bf = $("form", birth), getBirth = birthForm(bf, function () { showBirth(); });
    var showBirth = function () {
      var b = getBirth(), out = $("#br"), sub = $("#bs"); $(".bz", birth).hidden = !b; if (!b) { out.textContent = bd.bad; sub.textContent = ""; return; }
      var c = chart(b), names = c.need.map(function (i) { return bd.tones[i]; }), stuff = listed(c.need.map(function (i) { return bd.stuff[i]; })), rep = [bd.stuff[c.me], stuff];
      out.textContent = bd.title.replace("%@", listed(names)); sub.textContent = bd.why[c.build].replace(/%@/g, function () { return rep.shift(); });
      $(".bz ol", birth).innerHTML = c.pillars.map(function (p, i) { var cell = function (s, t) { return '<b data-tone="' + T[t] + '" lang="zh-Hant">' + s + "</b>"; }; return "<li><span>" + esc(bd.cols[i]) + "</span>" + (p ? cell("甲乙丙丁戊己庚辛壬癸"[p[0]], fl(p[0] / 2)) + cell("子丑寅卯辰巳午未申酉戌亥"[p[1]], fl(HID[p[1]][0] / 2)) : "<i>?</i>") + "</li>"; }).join("");
      var top = Math.max.apply(null, c.share.concat(.5)); $(".bz ul", birth).innerHTML = c.share.map(function (v, i) { return '<li data-tone="' + T[i] + '"><span>' + esc(bd.stuff[i]) + '</span><u style="--w:' + (v / top * 100).toFixed(0) + '%"></u><span>' + Math.round(v * 100) + "%</span></li>"; }).join("");
      birth.dataset.tone = T[c.need[0]]; var w = $(".bwalk", birth).walk; w.o.line = c.need.length > 1 ? c.need.map(function (i, k) { return [T[i], .82 - k * .3, k ? .7 : .95]; }) : [[T[c.need[0]], .5, .95]]; w.redraw();
    };
    bf.addEventListener("submit", function (e) { e.preventDefault(); showBirth(); }); if (!$("[name=bd]", bf).value) $("[name=bd]", bf).value = "1990-06-15"; showBirth();
  }

  // ── home ──
  var info = $("#i18n");
  if (!info) return;
  var L = JSON.parse(info.textContent), NEEDS = ["ease", "focus", "lift", "sleep", "overthinking", "low", "irritated", "tense", "elated"];
  var START = { ease: 2, focus: 3, lift: 0, sleep: 4, overthinking: 0, low: 1, irritated: 3, tense: 2, elated: 4 };
  var AIM = { ease: [[4, 5, 8, 4, 7], [3, 5, 8, 3, 8]], focus: [[4, 5, 5, 4, 5], [4, 5, 5, 4, 5]], lift: [[5, 7, 6, 5, 5], [8, 9, 6, 7, 3]], sleep: [[2, 3, 6, 2, 7], [1, 2, 6, 1, 7]], overthinking: [[5, 7, 6, 4, 7], [4, 6, 8, 4, 7]], low: [[5, 6, 7, 5, 6], [7, 8, 7, 6, 5]], irritated: [[4, 5, 4, 4, 5], [3, 4, 6, 3, 6]], tense: [[3, 5, 8, 3, 7], [3, 6, 7, 3, 7]], elated: [[5, 6, 6, 5, 5], [3, 5, 6, 3, 6]] };
  var fill = function (s) { var a = [].slice.call(arguments, 1); return s.replace(/%@|%lld/g, function () { return a.shift(); }); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  function season(d) {
    var z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    var south = /^Australia\/|^(Pacific\/Auckland|America\/(Sao_Paulo|Argentina\/Buenos_Aires|Buenos_Aires|Santiago|Montevideo|Asuncion)|Africa\/Johannesburg)$/.test(z), m = d.getMonth() + 1; if (south) m = (m + 5) % 12 + 1; var md = m * 100 + d.getDate();
    return md >= 204 && md < 505 ? 0 : md >= 505 && md < 707 ? 1 : md >= 707 && md < 807 ? 2 : md >= 807 && md < 1107 ? 3 : 4;
  }
  var part = function (h) { return h < 3 ? 7 : h < 6 ? 0 : h < 9 ? 1 : h < 11 ? 2 : h < 13 ? 3 : h < 17 ? 4 : h < 19 ? 5 : h < 22 ? 6 : 7; };
  var orbAt = function (el, h, wide) { var day = h >= 6 && h < 18, u = day ? (h - 6) / 12 : ((h < 6 ? h + 24 : h) - 18) / 12; el.style.setProperty("--ox", (wide ? 52 + 38 * u : 26 + 58 * u) + "%"); el.style.setProperty("--oy", (wide ? 46 - 16 * Math.sin(u * PI) : 52 - 12 * Math.sin(u * PI)) + "%"); };
  function hero() {
    var d = new Date(), h = d.getHours(), t = toneAt(h), m = L.moments[season(d)][part(h)]; root.dataset.tone = T[t];
    $("#moment").textContent = m; $("#time").textContent = h + ":" + pad(d.getMinutes()); $("#time").dateTime = pad(h) + ":" + pad(d.getMinutes()); $("#reason").textContent = fill(L.both, m, L.open[t]); orbAt($("#hero .orb"), h + d.getMinutes() / 60, innerWidth >= 900);
    var w = $(".herowalk").walk; if (w.lead !== t) { w.lead = t; w.redraw(); }
  }
  hero(); setInterval(hero, 20000); addEventListener("resize", hero);

  // today's note
  (function () { var n = L.daily[dayNo()], b = $("#today"); b.dataset.tone = n[3]; var w = $(".todaywalk").walk, i = T.indexOf(n[3]); w.o.line = i < 0 ? "all" : [[n[3], .5, .95]]; w.redraw(); $("#dt").textContent = n[0]; $("#db").textContent = n[1]; $("#ds").textContent = n[2]; })();

  // a day in five parts
  var hour = $("#hour"), day = $("#day");
  function setHour() {
    var v = +hour.value, h = v / 60, t = T[toneAt(h)]; $("#clock").textContent = fl(h) + ":" + pad(v % 60); hour.setAttribute("aria-valuetext", fl(h) + ":" + pad(v % 60) + " " + L.tones[T.indexOf(t)]); day.dataset.tone = t; (function () { var up = h >= 6 && h < 18, u = up ? (h - 6) / 12 : ((h < 6 ? h + 24 : h) - 18) / 12, o = $(".orb", day); o.style.setProperty("--ox", (66 + 26 * u) + "%"); o.style.setProperty("--oy", (72 - 40 * Math.sin(u * PI)) + "%"); })();
    $$(".part", day).forEach(function (p) { p.hidden = p.dataset.slot !== t; });
  }
  hour.addEventListener("input", setHour); (function () { var d = new Date(); hour.value = d.getHours() * 60 + fl(d.getMinutes() / 15) * 15; setHour(); })();

  // the tool: the same rules as the app
  var form = $("#tool"), mix = $("#mix"), list = $("#msongs"), songs = null, last = [], open = false;
  var W5 = [1.6, 1, 1, .8, .6], WS = 5, near = function (a, b) { for (var i = 0, s = 0; i < 5; i++) { var d = (a[i] - b[i]) / 9; s += W5[i] * d * d; } return Math.max(0, 1 - Math.sqrt(s / WS) * 1.6); };
  function load() {
    if (songs) return songs;
    return songs = fetch(L.songs).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (rows) {
      var a = rows.map(function (r) { return { id: r[0], title: r[1], artist: r[2], latin: r[3], tone: r[4], genre: r[5], feel: r.slice(6, 11), bpm: r[11], sung: r[12], sec: r[13], std: r[14], key: (r[3] || r[2]).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") }; });
      var std = [0, 1, 2, 3, 4].map(function (t) { return a.filter(function (s) { return s.std && s.tone === t; }); });
      a.forEach(function (s) { s.fit = std.map(function (g, t) { var n = g.map(function (q) { return near(q.feel, s.feel); }).sort(function (x, y) { return y - x; }).slice(0, 3), m = n.reduce(function (x, y) { return x + y; }, 0) / 3; return s.tone === t ? Math.min(1, m * .7 + .3) : m * .7; }); });
      return a;
    });
  }
  function plan(need, minutes, d, want) {
    if (want && need !== "sleep") {      // only the tones the chart asks for, in the generating order
      var most = function (x, y) { return want[y] - want[x]; }, lead = need === "now" ? [0, 1, 2, 3, 4].sort(most)[0] : START[need], n = minutes <= 30 ? 1 : minutes <= 75 ? 2 : 3;
      var go = [lead].concat([0, 1, 2, 3, 4].filter(function (t) { return t !== lead && want[t] > 0; }).sort(most).slice(0, n - 1).sort(function (a, b) { return mod(a - lead, 5) - mod(b - lead, 5); })), ws = go.map(function (t, i) { return Math.max(.4, (i ? 1 : 1.3) + .4 * want[t]); }), total = ws.reduce(function (a, b) { return a + b; }, 0);
      return go.map(function (t, i) { return [t, ws[i] / total]; });
    }
    var slot = toneAt(d.getHours()), start = need === "now" ? slot : START[need], stops = need === "sleep" || need === "now" && slot === 4 || minutes <= 30 ? 1 : minutes <= 75 ? 2 : 3, legs = [], se = season(d), sum = 0;
    for (var i = 0; i < stops; i++) { var t = (start + i) % 5, w = (i ? 1 : 1.3) + (t === se ? .25 : 0); legs.push([t, w]); sum += w; }
    return legs.map(function (l) { return [l[0], l[1] / sum]; });
  }
  function jump(a, b) { var c = Math.max(0, Math.abs(a.feel[0] - b.feel[0]) - 2) * .09; if (a.bpm && b.bpm) { var r = Math.max(a.bpm, b.bpm) / Math.min(a.bpm, b.bpm); c += Math.min(Math.max(0, r - 1.25), Math.abs(r - 2)) * .25; } return c; }
  function compose(all, legs, minutes, need, genres, d, avoid, want) {
    var lo = want && Math.min.apply(null, want), wide = want && Math.max(.01, Math.max.apply(null, want) - lo), suits = function (s) { if (s.w === want) return s.wv; var a = 0, b = 0; s.fit.forEach(function (f, t) { f = Math.pow(f, 4); a += f * (want[t] - lo) / wide; b += f; }); s.w = want; return s.wv = b ? a / b : .5; };
    var pool = genres.length ? all.filter(function (s) { return genres.indexOf(s.genre) >= 0; }) : all, whole = minutes * 60, clock = 0, due = 0, out = [], used = {}, singers = {}, styles = {}, en = [5, 7, 5, 5, 2.5][toneAt(d.getHours())];
    legs.forEach(function (leg, i) {
      due = i === legs.length - 1 ? whole : due + whole * leg[1]; var n = 0;
      while (!n || clock < due) {
        var t = Math.min(1, clock / whole), prev = out.length && out[out.length - 1][0], best = null, bs = -9;
        pool.forEach(function (s) {
          if (used[s.id] || avoid[s.id] || prev && prev.key === s.key) return; var fit, v;
          if (need === "now") fit = Math.max(0, 1 - Math.abs(s.feel[0] - en) / 6); else { fit = near(AIM[need][0].map(function (x, k) { return x + (AIM[need][1][k] - x) * t; }), s.feel); if ((need === "focus" || need === "sleep") && s.sung) fit *= .75; }
          v = (want ? .45 * fit + .2 * s.fit[leg[0]] + .24 * suits(s) : .65 * fit + .25 * s.fit[leg[0]]) + (s.tone === leg[0] ? .1 : -.02) + Math.random() * .16 - (singers[s.key] ? .25 : 0) - (prev ? jump(prev, s) : 0) + (genres.length ? 0 : (s.genre === L.home ? .05 : 0) - .03 * (styles[s.genre] || 0)) - .045 * Math.max(0, (styles[s.genre] || 0) - 1) - Math.min(.14, Math.max(0, (s.sec || 235) - 390) / 2000);
          if (v > bs) { bs = v; best = s; }
        });
        if (!best) break; var span = best.sec || 235; if (n && clock + span / 2 > due) break;
        n++; clock += span; used[best.id] = singers[best.key] = 1; styles[best.genre] = (styles[best.genre] || 0) + 1; out.push([best, leg[0]]);
      }
    });
    return out;
  }
  var badge = function (t) { return '<i class="g" data-tone="' + T[t] + '" style="--g:var(--g-' + T[t] + ')" aria-hidden="true"></i>'; }, arrow = ($(".route .to") || { outerHTML: '<b class="to" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24"><path d="M4 12.4c5-.6 10-.5 15-.2M13.5 6.5c1.9 2 3.900 3.900 6 5.7-2.2 1.6-4.2 3.5-5.8 5.6"/></svg></b>' }).outerHTML;
  function words(s) {
    var f = s.feel, B = L.body, o = [[Math.abs(f[4] - 5.5), f[4] > 5.5 ? B.acoustic : B.electric, f[4] >= 7.5 || f[4] <= 2.5], [Math.abs(f[3] - 5.2), f[3] > 5.2 ? B.full : B.sparse, f[3] >= 7 || f[3] <= 3], [Math.abs(f[2] - 5.8), f[2] > 5.8 ? B.warm : B.cool, f[2] >= 7.5 || f[2] <= 3.5], [Math.abs(f[1] - 5.5), f[1] > 5.5 ? B.bright : B.dim, f[1] >= 7.5 || f[1] <= 3]];
    return o.filter(function (x) { return x[2]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 2).map(function (x) { return x[1]; });
  }
  function named(s, both) { return !L.cjk && s.latin && !/[A-Za-z]{2}/.test(s.artist) ? both ? s.latin + " (" + s.artist + ")" : s.latin : s.artist; }
  function steps(legs) { return '<span class="route">' + legs.map(function (l) { return "<span>" + badge(l[0]) + esc(L.tones[l[0]]) + "</span>"; }).join(arrow) + "</span>"; }
  function row(p) {
    var s = p[0], m = [L.genres[s.genre]], who = named(s, true); if (s.bpm) m.push(L.tempo[(s.bpm >= 76) + (s.bpm >= 96) + (s.bpm >= 116) + (s.bpm >= 132)] + " (" + s.bpm + ")"); m = m.concat(words(s), s.sung ? L.sung : L.unsung, s.sec ? fl(s.sec / 60) + ":" + pad(s.sec % 60) : []);
    return "<li>" + badge(p[1]) + '<span class="sg"><span class="st"><b>' + esc(s.title) + "</b> <span>" + esc(who) + '</span></span><span class="sm">' + esc(m.join(L.sep)) + '</span><span class="sm go2"><a href="https://open.spotify.com/search/' + encodeURIComponent(s.title + " " + s.artist) + '" target="_blank" rel="noopener">Spotify</a> <a href="https://music.apple.com/' + L.cc + "/song/" + s.id + '" target="_blank" rel="noopener">Apple Music</a></span></span></li>';
  }
  function curve(ps) {
    var w = 640, h = 190, tot = ps.reduce(function (a, p) { return a + (p[0].sec || 235); }, 0), x = 0, pts = [], bands = "", d = "";
    ps.forEach(function (p) { var k = (p[0].sec || 235) / tot * w; pts.push([x + k / 2, h - 26 - (p[0].feel[0] - 1) / 9 * (h - 52)]); bands += '<rect x="' + x.toFixed(1) + '" y="0" width="' + (k + .6).toFixed(1) + '" height="' + h + '" class="f-' + T[p[1]] + '"/>'; x += k; });
    pts.forEach(function (p, i) { if (!i) { d = "M" + p[0].toFixed(0) + " " + p[1].toFixed(0); return; } var q = pts[i - 1], m = ((q[0] + p[0]) / 2).toFixed(0); d += "C" + m + " " + q[1].toFixed(0) + " " + m + " " + p[1].toFixed(0) + " " + p[0].toFixed(0) + " " + p[1].toFixed(0); });
    return '<figure class="curve"><svg viewBox="0 0 640 190" role="img" aria-label="' + esc(L.energy[3]) + '">' + bands + '<path d="' + d + '"/>' + pts.map(function (p) { return '<circle cx="' + p[0].toFixed(0) + '" cy="' + p[1].toFixed(0) + '" r="6"/>'; }).join("") + "</svg><figcaption><span>" + esc(L.energy[0]) + "</span><b>" + esc(L.energy[1]) + "</b><span>" + esc(L.energy[2]) + "</span></figcaption></figure>";
  }
  function whole(v) { open = v; list.classList.toggle("short", !v); var b = $("#whole"); b.setAttribute("aria-expanded", v); b.textContent = v ? L.less : L.whole; b.hidden = last.length < 9; }
  function serve(fresh) {
    var d = new Date(), born = getBorn(), ch = born && chart(born), want = ch ? wantNow(ch, d) : null, need = form.need.value, minutes = +form.min.value, genres = $$("[name=genre]:checked", form).map(function (x) { return $$("[name=genre]", form).indexOf(x); });
    mix.classList.add("busy");
    load().then(function (all) {
      var legs = plan(need, minutes, d, want), avoid = {}, few = false; if (fresh) last.forEach(function (p) { avoid[p[0].id] = 1; });
      var ps = compose(all, legs, minutes, need, genres, d, avoid, want); if (ps.length < Math.max(3, minutes * 60 / 235 / 2)) { few = genres.length > 0; ps = compose(all, legs, minutes, need, [], d, avoid, want); }
      last = ps; mix.dataset.tone = T[legs[0][0]]; var w = $(".mixwalk").walk; w.o.line = [[T[legs[0][0]], .8, .92]]; w.redraw();
      $("#why").textContent = ch && need === "now" ? fill(L.fate, listed(legs.map(function (l) { return L.stuff[l[0]]; })), L.open[legs[0][0]]) : need === "now" ? fill(L.both, L.moments[season(d)][part(d.getHours())], L.open[legs[0][0]]) : L.why[need];
      $("#mroute").innerHTML = steps(legs);
      $("#mcount").textContent = fill(L.count, ps.length, Math.round(ps.reduce(function (a, p) { return a + (p[0].sec || 235); }, 0) / 60)) + (few ? " " + L.few : "");
      $("#mcurve").innerHTML = curve(ps); list.innerHTML = ps.map(row).join(""); whole(open); mix.classList.remove("busy");
    }).catch(function () { songs = null; mix.classList.remove("busy"); $("#mcount").textContent = L.fail; });
  }
  // The same person at five times of today.
  function shift() {
    var born = getBorn(), ch = born && chart(born), now = new Date(), slot = toneAt(now.getHours()), used = {};
    load().then(function (all) {
      $("#shwho").textContent = L.shift[ch ? 1 : 0];
      $$("#shift .fives li").forEach(function (li) {
        var d = new Date(now), h = +li.dataset.hour; d.setHours(h, 0, 0, 0);
        var want = ch ? wantNow(ch, d) : null, legs = plan("now", 60, d, want), ps = compose(all, legs, 60, "now", [], d, used, want);
        ps.forEach(function (p) { used[p[0].id] = 1; });
        li.dataset.tone = T[legs[0][0]]; $("time + b", li).hidden = toneAt(h) !== slot; $(".fr", li).innerHTML = steps(legs);
        $(".fs", li).innerHTML = ps.slice(0, 3).map(function (p) { return "<span><b>" + esc(p[0].title) + "</b> " + esc(named(p[0])) + "</span>"; }).join("");
      });
    }).catch(function () {});
  }
  var getBorn = birthForm(form, function () {});
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.addEventListener("change", function (e) {
    var any = $("[name=any]", form), gs = $$("[name=genre]", form);
    if (e.target === any) { any.checked = true; gs.forEach(function (g) { g.checked = false; }); } else if (e.target.name === "genre") any.checked = !gs.some(function (g) { return g.checked; });
    serve(false); if (e.target.name === "bd" || e.target.name === "bt") shift();
  });
  $("#again").addEventListener("click", function () { serve(true); }); $("#whole").addEventListener("click", function () { whole(!open); }); $("#copy").addEventListener("click", function () { copyList(this, list, L.copied); });
  function preset() { var m = /^#make=(\w+)$/.exec(location.hash); if (!m || !AIM[m[1]]) return false; form.need.value = m[1]; serve(false); $("#make").scrollIntoView(); return true; }
  addEventListener("hashchange", preset);
  if (!preset()) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); serve(false); } }, { rootMargin: "500px" }); io.observe(mix); }
  var far = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { far.disconnect(); shift(); } }, { rootMargin: "700px" }); far.observe($("#shift"));
})();
