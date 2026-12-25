/* 9Basta intro v2 — bunny → backpack (exact logo) → 9BASTA. Add to <head> of your home page. */
var NB_WORD={"w":580.05859375,"asc":-173.4375,"desc":1.5625,"letters":[{"d":"M49.1 1.6Q38.3 1.6 28.9-2.2Q19.5-6 13.8-13.5Q8-21 8-32.1L8-50.7L41.1-50.7L41.1-47.2Q41.1-42.9 41.6-38.6Q42-34.3 43.8-31.4Q45.6-28.6 49.7-28.6Q55.5-28.6 57.7-31.8Q60-35 60-40.9L60-75.4Q57.5-70.9 52.6-68.1Q47.8-65.2 40.7-65.2Q26.6-65.2 18.8-70.9Q11.1-76.7 8.2-88Q5.3-99.3 5.3-116.3Q5.3-133.5 9.5-146.3Q13.7-159.2 23.5-166.3Q33.3-173.4 50.1-173.4Q68.1-173.4 78.1-167.3Q88.2-161.2 92.3-149Q96.5-136.7 96.5-118.3L96.5-71.8Q96.5-53.9 95-40.2Q93.5-26.6 88.7-17.3Q83.9-8 74.4-3.2Q64.9 1.6 49.1 1.6M50.9-95.6Q60-95.6 60-107.8L60-129.1Q60-141.8 51.4-141.8Q45.3-141.8 44.1-136.7Q43-131.5 43-123.5L43-109.7Q43-95.6 50.9-95.6","x0":0,"adv":98.8},{"d":"M157 0L110.4 0L110.4-171.9L157-171.9Q175.8-171.9 184.3-162.7Q192.9-153.6 192.9-132.6L192.9-125.1Q192.9-113 188.5-105.5Q184.2-97.9 175.3-95.6Q186.9-92.7 190.9-81.9Q194.8-71.1 194.8-55.6Q194.8-38.9 191.7-26.4Q188.6-13.9 180.4-6.9Q172.2 0 157 0M144-145.3L144-107.1L151.1-107.1Q155.9-107.1 157.2-110.8Q158.6-114.6 158.6-119.7L158.6-137Q158.6-145.3 151.3-145.3L144-145.3M147.5-30.3Q160.8-30.3 160.8-43L160.8-64.5Q160.8-71.8 158.6-76Q156.4-80.3 150.4-80.3L144-80.3L144-30.5Q146.2-30.3 147.5-30.3","x0":102.8,"adv":95.7},{"d":"M238.9 0L205.5 0L222.1-171.9L280.4-171.9L296.7 0L264.2 0L261.7-27.7L241-27.7L238.9 0M250-142.6L243.4-55.2L259.1-55.2L251.6-142.6","x0":202.5,"adv":97.1},{"d":"M352 1.6Q328.5 1.6 318.1-10.2Q307.7-21.9 307.7-47.5L307.7-64.3L341.7-64.3L341.7-42.8Q341.7-36.8 343.5-33.4Q345.3-30.1 349.8-30.1Q354.5-30.1 356.3-32.8Q358.1-35.5 358.1-41.8Q358.1-49.7 356.5-55Q355-60.4 351.1-65.2Q347.3-70 340.4-76.5L325-91.1Q307.7-107.4 307.7-128.4Q307.7-150.4 317.9-161.9Q328.1-173.4 347.4-173.4Q371.1-173.4 381-160.8Q390.9-148.2 390.9-122.6L355.9-122.6L355.9-134.4Q355.9-137.9 353.9-139.8Q351.9-141.8 348.5-141.8Q344.4-141.8 342.5-139.5Q340.6-137.2 340.6-133.6Q340.6-130 342.6-125.8Q344.5-121.6 350.3-116.1L370.1-97.1Q376.1-91.4 381-85.1Q386-78.8 389.1-70.5Q392.1-62.1 392.1-50.1Q392.1-25.9 383.1-12.2Q374.2 1.6 352 1.6","x0":303.6,"adv":92.3},{"d":"M456.6 0L422.3 0L422.3-138.9L401.8-138.9L401.8-171.9L477-171.9L477-138.9L456.6-138.9","x0":399.9,"adv":79.1},{"d":"M519.3 0L485.9 0L502.5-171.9L560.8-171.9L577.1 0L544.6 0L542.2-27.7L521.5-27.7L519.3 0M530.4-142.6L523.9-55.2L539.5-55.2L532-142.6","x0":483,"adv":97.1}]};
/* 9Basta intro — scene renderer.
 * nbScene(t, w, h) returns an SVG string for time t (seconds).
 * Pure function of time: the browser player and the video exporter both call it,
 * so the website intro and the MP4 are frame-identical.
 * Requires NB_WORD (wordmark glyph paths) to be defined first.
 */
var NB_COLORS = { bg: '#E8A317', ink: '#151412' };
var NB_DURATION = 4.4; // animation length; the page hands off after this

(function () {
  var C = NB_COLORS;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  var prog = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
  var eIO = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  var eOut = function (p) { return 1 - Math.pow(1 - p, 3); };
  var eIn = function (p) { return p * p * p; };
  var eBack = function (p, s) { s = s || 1.6; var c3 = s + 1; return 1 + c3 * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2); };
  // decaying wobble that starts at time t0 (spring settle)
  var spring = function (t, t0, amp, freq, decay) {
    if (t < t0) return 0;
    var d = t - t0;
    return amp * Math.exp(-d * decay) * Math.cos(d * freq);
  };
  var f = function (n) { return Math.round(n * 10) / 10; };

  // ---------- shapes ----------
  // Final pose = the 9Basta logo, traced from the master artwork (1600 px canvas,
  // origin moved to the bottom centre at 800,1300) and scaled by K.
  var K = 0.44;
  var LOGO = {
    body: [ // cubic / line segments, left half then right half
      ['C', -201.2, 0, -332, -50, -321.5, -170.5],
      ['L', -282.7, -541.9],
      ['C', -282.7, -672, -187.7, -698.5, 0, -698.5],
      ['C', 187.7, -698.5, 282.7, -672, 282.7, -541.9],
      ['L', 321.5, -170.5],
      ['C', 332, -50, 201.2, 0, 0, 0]
    ],
    knot: 'M-79 -776L79 -776Q118 -776 118 -737L118 -716Q118 -691 93 -691L-93 -691Q-118 -691 -118 -716L-118 -737Q-118 -776 -79 -776Z',
    knotCY: -733.5,
    ear: { bx: 33.6, by: -720.6, rx: 49.8, ry: 157.6, a: 36.4 },
    eye: { x: 97.5, y: -374, rx: 44.5, ry: 59 },
    flap: { x0: -149, x1: 149, y: -660.5, h: 23 },
    bodyTop: -698.5
  };
  var BUNNY = { H: 235, aTop: 112, aBot: 128, n: 2.25 };
  var N = 200;

  // the logo body as SVG path (exact) and as N evenly spaced points (for morphing)
  var PACK_D = (function () {
    var d = 'M0 0';
    LOGO.body.forEach(function (sg) {
      d += sg[0];
      for (var i = 1; i < sg.length; i++) d += (i > 1 ? ' ' : '') + f(sg[i] * K);
    });
    return d + 'Z';
  })();
  var PACK_PTS = (function () {
    var poly = [[0, 0]], x = 0, y = 0;
    LOGO.body.forEach(function (sg) {
      var steps = sg[0] === 'C' ? 80 : 40;
      for (var j = 1; j <= steps; j++) {
        var u = j / steps, px, py;
        if (sg[0] === 'L') { px = lerp(x, sg[1], u); py = lerp(y, sg[2], u); }
        else {
          var a = (1 - u) * (1 - u) * (1 - u), b = 3 * (1 - u) * (1 - u) * u, c = 3 * (1 - u) * u * u, e = u * u * u;
          px = a * x + b * sg[1] + c * sg[3] + e * sg[5];
          py = a * y + b * sg[2] + c * sg[4] + e * sg[6];
        }
        poly.push([px, py]);
      }
      x = sg[sg.length - 2]; y = sg[sg.length - 1];
    });
    var len = [0];
    for (var i = 1; i < poly.length; i++) len.push(len[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
    var total = len[len.length - 1], out = [], k = 1;
    for (var n = 0; n < N; n++) {
      var target = total * n / N;
      while (len[k] < target) k++;
      var r = (target - len[k - 1]) / (len[k] - len[k - 1] || 1);
      out.push([lerp(poly[k - 1][0], poly[k][0], r) * K, lerp(poly[k - 1][1], poly[k][1], r) * K]);
    }
    return out;
  })();
  // bunny head: rounded superellipse, sampled from the bottom centre in the same direction as the logo path
  var BUNNY_PTS = (function () {
    var pts = [];
    for (var i = 0; i < N; i++) {
      var th = Math.PI / 2 + (i / N) * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      var ex = Math.sign(c) * Math.pow(Math.abs(c), 2 / BUNNY.n);
      var ey = Math.sign(s) * Math.pow(Math.abs(s), 2 / BUNNY.n);
      var fr = (ey + 1) / 2;
      pts.push([lerp(BUNNY.aTop, BUNNY.aBot, Math.pow(fr, 1.3)) * ex, -BUNNY.H / 2 + (BUNNY.H / 2) * ey]);
    }
    return pts;
  })();

  function smoothClosed(pts) {
    var n = pts.length, d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + 'Z';
  }
  function bodyPath(m) {
    if (m >= 0.999) return PACK_D;
    var pts = [];
    for (var i = 0; i < N; i++) pts.push([lerp(BUNNY_PTS[i][0], PACK_PTS[i][0], m), lerp(BUNNY_PTS[i][1], PACK_PTS[i][1], m)]);
    return smoothClosed(pts);
  }
  var bodyTop = function (m) { return lerp(-BUNNY.H, LOGO.bodyTop * K, m); };

  // ---------- timeline ----------
  // 0.00–0.58 hops in · 0.58–1.15 looks around · 1.15–1.50 squashes
  // 1.50–2.25 morphs into the logo · 2.30–2.85 bounce · 2.95–3.60 logo in · 3.85 ear twitch · rests exactly on the logo
  var EAR_B = { bx: 40, by: -188, rx: 28, ry: 92, a: 14 };
  var EAR_F = { bx: LOGO.ear.bx * K, by: LOGO.ear.by * K, rx: LOGO.ear.rx * K, ry: LOGO.ear.ry * K, a: LOGO.ear.a };

  function charState(t) {
    var s = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, m: 0, scale: 1, lookX: 0, lookY: 0, eyeSY: 1,
      earA: EAR_B.a, earRY: EAR_B.ry, earRX: EAR_B.rx, earBX: EAR_B.bx, earBY: EAR_B.by, earA_R: 0, flap: 0, knot: 0 };

    // A. two hops from the left
    var hopEar = 0;
    if (t < 0.58) {
      var hop = t < 0.3 ? { a: 0, b: 0.3, x0: -1250, x1: -380, h: 190 } : { a: 0.3, b: 0.58, x0: -380, x1: 0, h: 120 };
      var p = prog(t, hop.a, hop.b);
      s.x = lerp(hop.x0, hop.x1, p);
      s.y = -hop.h * 4 * p * (1 - p);
      var air = Math.sin(Math.PI * p);
      s.sy = 1 + 0.14 * air; s.sx = 1 - 0.08 * air;
      s.rot = lerp(-10, 6, p) * air;
      hopEar = -16 * air; // ears trail back in the air
    }
    var sq = (t >= 0.58 ? 0 : spring(t, 0.3, 0.16, 26, 14)) + spring(t, 0.58, 0.2, 24, 9);
    if (t >= 0.3 && t < 0.58) { s.sy -= spring(t, 0.3, 0.16, 26, 14); }
    if (t >= 0.58) { s.sy -= sq; s.sx += sq * 0.7; }

    // B. look around
    var lk = -12 * eIO(prog(t, 0.66, 0.76)) + 24 * eIO(prog(t, 0.86, 0.96)) - 12 * eIO(prog(t, 1.04, 1.12));
    s.lookX = lk;
    s.rot += lk * -0.35;
    s.earA_R += 10 * Math.sin(Math.PI * prog(t, 0.78, 0.9));
    var bl = prog(t, 0.99, 1.07); s.eyeSY *= 1 - 0.9 * Math.sin(Math.PI * bl);

    // C. squash down, ears flop
    var c = eIO(prog(t, 1.15, 1.48));
    var rel = eOut(prog(t, 1.5, 1.85));
    var squash = c * (1 - rel);
    s.sy *= 1 - 0.24 * squash; s.sx *= 1 + 0.16 * squash;
    s.eyeSY *= 1 - 0.45 * squash;
    s.lookY = 6 * squash;

    // D. morph into the logo
    var m = eIO(prog(t, 1.48, 2.25));
    s.m = m;
    s.sy *= 1 + 0.1 * Math.sin(Math.PI * prog(t, 1.5, 2.1));
    s.rot += 7 * Math.sin(prog(t, 1.55, 2.4) * Math.PI * 3) * (1 - prog(t, 1.55, 2.4));
    var earsBack = eBack(prog(t, 1.75, 2.25), 2.2);
    s.earA = lerp(lerp(EAR_B.a, 80, c), EAR_F.a, earsBack) + hopEar;
    s.earRY = lerp(lerp(EAR_B.ry, 70, c), EAR_F.ry, earsBack);
    s.earRX = lerp(EAR_B.rx, EAR_F.rx, m);
    s.earBX = lerp(EAR_B.bx, EAR_F.bx, m);
    s.earBY = lerp(EAR_B.by, EAR_F.by, m);
    s.knot = eBack(prog(t, 1.8, 2.2), 1.8);
    s.flap = eOut(prog(t, 1.95, 2.35));

    // E. hop + land with a bounce
    var hp = prog(t, 2.32, 2.72);
    if (hp > 0 && hp < 1) {
      s.y += -80 * 4 * hp * (1 - hp);
      s.rot += -9 * Math.sin(Math.PI * hp);
      s.sy *= 1 + 0.07 * Math.sin(Math.PI * hp);
    }
    var b2 = spring(t, 2.72, 0.17, 24, 8);
    if (t >= 2.72) { s.sy *= 1 - b2; s.sx *= 1 + b2 * 0.7; }

    // F. move up to make room for the wordmark
    var up = eIO(prog(t, 2.95, 3.45));
    s.y += lerp(0, -205, up);
    s.scale = lerp(1, 0.74, up);
    var b3 = spring(t, 3.45, 0.06, 22, 9) * (1 - prog(t, 3.9, 4.2));
    if (t >= 3.45) { s.sy *= 1 - b3; s.sx *= 1 + b3 * 0.6; }

    // G. final ear twitch, fully settled before the end
    if (t > 3.85) s.earA += spring(t, 3.85, 9, 32, 7) * Math.sin(Math.min((t - 3.85) * 40, Math.PI / 2)) * (1 - eIO(prog(t, 4.05, 4.3)));

    // H. lock to the exact logo pose for the final frames
    var lock = eIO(prog(t, 4.1, 4.3));
    s.sx = lerp(s.sx, 1, lock); s.sy = lerp(s.sy, 1, lock); s.rot = lerp(s.rot, 0, lock);
    if (t >= 4.3) { s.sx = s.sy = 1; s.rot = 0; s.earA = EAR_F.a; s.earA_R = 0; s.lookX = s.lookY = 0; s.eyeSY = 1; }
    return s;
  }

  function burst(cx, cy, t, t0, dur, rIn, angles, len, sw) {
    var p = prog(t, t0, t0 + dur);
    if (p <= 0 || p >= 1) return '';
    var o = '', r0 = rIn + 40 * eOut(p), l = len * (1 - eIn(p)), op = 1 - eIn(p);
    for (var i = 0; i < angles.length; i++) {
      var a = angles[i] * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      o += '<line x1="' + f(cx + ca * r0) + '" y1="' + f(cy + sa * r0) + '" x2="' + f(cx + ca * (r0 + l)) + '" y2="' + f(cy + sa * (r0 + l)) +
        '" stroke="' + C.ink + '" stroke-width="' + sw + '" stroke-linecap="round" opacity="' + f(op * 100) / 100 + '"/>';
    }
    return o;
  }

  function arcs(cx, cy, t, t0, dur, r, side) {
    var p = prog(t, t0, t0 + dur);
    if (p <= 0 || p >= 1) return '';
    var op = Math.sin(Math.PI * p), o = '';
    for (var i = 0; i < 2; i++) {
      var rr = r + i * 28 + 20 * p, a0 = (side > 0 ? -35 : 215) * Math.PI / 180, a1 = (side > 0 ? 25 : 155) * Math.PI / 180;
      o += '<path d="M' + f(cx + Math.cos(a0) * rr) + ' ' + f(cy + Math.sin(a0) * rr) + 'A' + f(rr) + ' ' + f(rr) + ' 0 0 ' + (side > 0 ? 1 : 0) + ' ' +
        f(cx + Math.cos(a1) * rr) + ' ' + f(cy + Math.sin(a1) * rr) + '" fill="none" stroke="' + C.ink + '" stroke-width="6" stroke-linecap="round" opacity="' + f(op * 100) / 100 + '"/>';
    }
    return o;
  }

  function character(s) {
    var top = bodyTop(s.m);
    var ears = '';
    [-1, 1].forEach(function (side) {
      var a = (s.earA + (side > 0 ? s.earA_R : 0)) * Math.PI / 180;
      // ellipse centre sits ry along the ear's axis from its base
      var cx = side * (s.earBX + Math.sin(a) * s.earRY), cy = s.earBY - Math.cos(a) * s.earRY;
      ears += '<ellipse cx="0" cy="0" rx="' + f(s.earRX) + '" ry="' + f(s.earRY) + '" transform="translate(' + f(cx) + ' ' + f(cy) + ') rotate(' + f(side * a * 180 / Math.PI) + ')" fill="' + C.ink + '"/>';
    });
    var knot = '';
    if (s.knot > 0.001) {
      var kcy = top + (LOGO.knotCY - LOGO.bodyTop) * K;
      knot = '<path d="' + LOGO.knot + '" transform="translate(0 ' + f(kcy) + ') scale(' + f(K * s.knot * 1000) / 1000 + ') translate(0 ' + (-LOGO.knotCY) + ')" fill="' + C.ink + '"/>';
    }
    var E = LOGO.eye, eyes = '';
    var eyY = lerp(-110, E.y * K, s.m) + s.lookY, eDX = lerp(44, E.x * K, s.m);
    var rx = lerp(23, E.rx * K, s.m), ry = lerp(31, E.ry * K, s.m) * s.eyeSY;
    [-1, 1].forEach(function (side) {
      eyes += '<ellipse cx="' + f(side * eDX + s.lookX) + '" cy="' + f(eyY) + '" rx="' + f(rx) + '" ry="' + f(Math.max(ry, 2)) + '" fill="' + C.bg + '"/>';
    });
    var flap = '';
    if (s.flap > 0.001) {
      var F = LOGO.flap, hh = F.h / 2 * K, hw = Math.max((F.x1 * K - hh) * s.flap, 0.01), fy = top + (F.y - LOGO.bodyTop) * K;
      flap = '<line x1="' + f(-hw) + '" y1="' + f(fy) + '" x2="' + f(hw) + '" y2="' + f(fy) + '" stroke="' + C.bg + '" stroke-width="' + f(F.h * K) + '" stroke-linecap="round"/>';
    }
    return ears + knot + '<path d="' + bodyPath(s.m) + '" fill="' + C.ink + '"/>' + eyes + flap;
  }

  function wordmark(t) {
    var p = prog(t, 3.0, 3.6);
    if (p <= 0) return { svg: '', puff: '' };
    var W = NB_WORD, sc = 0.78;
    var x = lerp(-1300, 0, eBack(p, 1.25));
    var skew = -16 * (1 - eOut(prog(t, 3.0, 3.75)));
    var stretch = 1 + 0.25 * (1 - eOut(p));
    var g = '';
    for (var i = 0; i < W.letters.length; i++) g += '<path d="' + W.letters[i].d + '"/>';
    var cx = -W.w / 2;
    var svg = '<g transform="translate(' + f(x) + ' 172) scale(' + f(sc * stretch * 1000) / 1000 + ' ' + sc + ') skewX(' + f(skew) + ') translate(' + f(cx) + ' 0)" fill="' + C.ink + '">' + g + '</g>';
    // dust puff at the left edge as it brakes
    var pp = prog(t, 3.3, 3.85), puff = '';
    if (pp > 0 && pp < 1) {
      var op = 1 - eIn(pp);
      [[-260, 160, 26], [-300, 150, 18], [-232, 146, 15], [-325, 168, 12]].forEach(function (c, i) {
        var r = c[2] * (0.4 + eOut(pp) * (1 + i * 0.15));
        puff += '<circle cx="' + f(c[0] - 40 * eOut(pp) * (i % 2 + 0.5)) + '" cy="' + f(c[1] - 14 * eOut(pp)) + '" r="' + f(r) + '" fill="none" stroke="' + C.ink + '" stroke-width="4" opacity="' + f(op * 70) / 100 + '"/>';
      });
    }
    return { svg: svg, puff: puff };
  }

  function nbScene(t, w, h) {
    var k = 1080 / Math.min(w, h);
    var VW = w * k, VH = h * k;
    var s = charState(t);
    var groundY = 150; // base line of the character in the centre composition
    var shiftY = 95, zoom = 1.42;
    var air = -s.y;
    var o = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + f(-VW / 2) + ' ' + f(-VH / 2) + ' ' + f(VW) + ' ' + f(VH) + '" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid meet">';
    o += '<rect x="' + f(-VW / 2) + '" y="' + f(-VH / 2) + '" width="' + f(VW) + '" height="' + f(VH) + '" fill="' + C.bg + '"/>';
    o += '<g transform="scale(' + zoom + ') translate(0 ' + shiftY + ')">';
    // ground shadow
    var up = prog(t, 2.95, 3.45);
    var hopAir = Math.max(0, air - 205 * eIO(up));
    var shW = lerp(lerp(150, 170, s.m), 120, eIO(up)) * (1 - Math.min(hopAir / 400, 0.45));
    var shY = groundY + 6 - 205 * eIO(up) * 0.98;
    o += '<ellipse cx="' + f(s.x) + '" cy="' + f(shY) + '" rx="' + f(shW) + '" ry="' + f(shW * 0.09) + '" fill="#8a5a00" opacity="' + f(lerp(0.35, 0.22, Math.min(hopAir / 200, 1)) * (1 - eIO(prog(t, 3.9, 4.3))) * 100) / 100 + '"/>';
    // motion accents
    o += burst(s.x, groundY - 120, t, 0.6, 0.35, 150, [195, 215, -15, -35], 34, 6);
    o += arcs(0, groundY - 150, t, 1.6, 0.7, 175, 1) + arcs(0, groundY - 150, t, 1.6, 0.7, 175, -1);
    o += burst(0, groundY - 150, t, 2.72, 0.4, 175, [160, 180, 200, -20, 0, 20], 40, 6);
    o += burst(0, groundY - 205 - 110, t, 3.45, 0.42, 150, [150, 170, 190, -10, 10, 30], 34, 6);
    // ear-twitch ticks
    o += burst(0, groundY - 205 - 300, t, 3.86, 0.34, 80, [-150, -30], 22, 5);
    var wm = wordmark(t);
    o += wm.puff;
    // character (transform about the bottom centre)
    o += '<g transform="translate(' + f(s.x) + ' ' + f(groundY + s.y) + ') rotate(' + f(s.rot) + ') scale(' + f(s.sx * s.scale * 1000) / 1000 + ' ' + f(s.sy * s.scale * 1000) / 1000 + ')">' + character(s) + '</g>';
    o += wm.svg;
    o += '</g></svg>';
    return o;
  }

  var root = typeof window !== 'undefined' ? window : globalThis;
  root.nbScene = nbScene;
  // static logo pieces for headers/footers, drawn from the same geometry as the animation
  root.nbMark = function (cls) {
    var s = charState(NB_DURATION); s.sx = s.sy = s.scale = 1; s.rot = 0; s.x = 0; s.y = 0;
    return '<svg class="' + (cls || '') + '" viewBox="-145 -432 290 434" aria-hidden="true">' + character(s) + '</svg>';
  };
  root.nbWordmark = function (cls) {
    var W = NB_WORD, g = '';
    for (var i = 0; i < W.letters.length; i++) g += '<path d="' + W.letters[i].d + '"/>';
    return '<svg class="' + (cls || '') + '" viewBox="0 ' + f(W.asc - 2) + ' ' + f(W.w + 2) + ' ' + f(-W.asc + 6) + '" role="img" aria-label="9BASTA"><g fill="currentColor">' + g + '</g></svg>';
  };
  if (typeof module !== 'undefined') module.exports = { nbScene: nbScene, NB_DURATION: NB_DURATION, NB_COLORS: NB_COLORS };
})();
/* 9Basta intro — browser player.
 * Plays the intro full-screen over the page, then lifts it away to reveal the home page.
 *   nbIntro.play()          replay it any time
 *   window.NB_INTRO = { once: true }  (set before this script) to show it once per browser session
 *   window.NB_INTRO = { auto: false } to start it yourself
 * Click, tap, Esc, Enter or Space skips. Reduced-motion users get a short still frame instead.
 */
(function () {
  var cfg = window.NB_INTRO || {};
  var LIFT_MS = 750;
  var css =
    '#nb-intro{position:fixed;inset:0;z-index:2147483000;background:' + NB_COLORS.bg + ';cursor:pointer;' +
    'transition:transform ' + LIFT_MS + 'ms cubic-bezier(.76,0,.24,1),border-radius ' + LIFT_MS + 'ms cubic-bezier(.76,0,.24,1)}' +
    '#nb-intro svg{display:block;width:100%;height:100%}' +
    '#nb-intro.nb-lift{transform:translateY(-100%);border-radius:0 0 50% 50%/0 0 12vh 12vh}' +
    '#nb-intro .nb-skip{position:absolute;right:max(20px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));' +
    'font:600 12px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:' + NB_COLORS.ink + ';opacity:.55;' +
    'background:none;border:1.5px solid currentColor;border-radius:99px;padding:9px 14px;cursor:pointer}' +
    '#nb-intro .nb-skip:focus-visible{outline:3px solid ' + NB_COLORS.ink + ';outline-offset:3px;opacity:1}' +
    'html.nb-intro-on{overflow:hidden}' +
    'html.nb-intro-on [data-nb-reveal]{opacity:0;transform:translateY(24px)}' +
    '[data-nb-reveal]{transition:opacity .7s ease,transform .8s cubic-bezier(.2,.8,.2,1)}';

  var raf = 0, el = null, svgHost = null, done = null;

  function injectStyle() {
    if (document.getElementById('nb-intro-style')) return;
    var s = document.createElement('style'); s.id = 'nb-intro-style'; s.textContent = css;
    document.head.appendChild(s);
  }

  function draw(t) {
    svgHost.innerHTML = nbScene(t, window.innerWidth || 1280, window.innerHeight || 720);
  }

  function finish() {
    if (!el || el.classList.contains('nb-lift')) return;
    cancelAnimationFrame(raf);
    draw(NB_DURATION);
    document.documentElement.classList.remove('nb-intro-on');
    // stagger the page in as the curtain lifts
    var items = document.querySelectorAll('[data-nb-reveal]');
    for (var i = 0; i < items.length; i++) items[i].style.transitionDelay = (120 + i * 70) + 'ms';
    el.classList.add('nb-lift');
    var node = el;
    setTimeout(function () {
      node.remove();
      for (var j = 0; j < items.length; j++) items[j].style.transitionDelay = '';
      if (done) done();
    }, LIFT_MS + 50);
    el = null;
  }

  function play(opts) {
    opts = opts || {};
    done = opts.onDone || cfg.onDone || null;
    injectStyle();
    if (el) el.remove();
    document.documentElement.classList.add('nb-intro-on');
    el = document.createElement('div');
    el.id = 'nb-intro';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', '9Basta intro: a bunny folds into a backpack and the 9BASTA logo slides in');
    svgHost = document.createElement('div');
    svgHost.style.cssText = 'width:100%;height:100%';
    var skip = document.createElement('button');
    skip.className = 'nb-skip'; skip.type = 'button'; skip.textContent = 'Skip';
    el.appendChild(svgHost); el.appendChild(skip);
    document.body.appendChild(el);
    el.addEventListener('click', finish);
    skip.focus({ preventScroll: true });

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { draw(NB_DURATION); setTimeout(finish, 900); return; }

    var start = null;
    function tick(now) {
      if (start === null) start = now;
      var t = (now - start) / 1000;
      if (t >= NB_DURATION + 0.25) { finish(); return; } // short hold on the logo, then hand off
      draw(Math.min(t, NB_DURATION));
      raf = requestAnimationFrame(tick);
    }
    draw(0);
    raf = requestAnimationFrame(tick);
  }

  window.addEventListener('keydown', function (e) {
    if (el && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); finish(); }
  });

  window.nbIntro = { play: play, skip: finish };

  function auto() {
    if (cfg.auto === false) return;
    if (cfg.once) {
      try {
        if (sessionStorage.getItem('nb-intro-seen')) { document.documentElement.classList.remove('nb-intro-on'); return; }
        sessionStorage.setItem('nb-intro-seen', '1');
      } catch (e) {}
    }
    play();
  }
  // hide the page immediately so it never flashes before the intro
  if (cfg.auto !== false) document.documentElement.classList.add('nb-intro-on');
  injectStyle();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();