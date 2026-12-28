/* 강남입주청소 v3 · 바람에 살랑이는 햇살 커튼 배경 모션 (4개 페이지 공통)
   스크롤 패럴랙스 + 사인파 스웨이, PC 포인터 미세 반응, 17~21초 기본 호흡을
   requestAnimationFrame으로 부드럽게 보간(lerp)해 각 레이어에 GPU transform으로 적용한다. */
(function () {
  'use strict';

  var root = document.querySelector('.ambient-home-bg');
  if (!root) return;

  var photo = root.querySelector('.ambient-photo');
  var sheer = root.querySelector('.ambient-sheer');
  var beam = root.querySelector('.ambient-sunbeam');
  if (!photo || !sheer || !beam) return;

  var layers = [photo, sheer, beam];
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var raf = 0;
  var last = 0;
  var tick = 0;

  var clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
  var rd = function (v) { return Math.round(v * 100) / 100; };

  var vw = 1;
  var vh = 1;
  var maxScroll = 1;

  function measure() {
    vw = window.innerWidth || document.documentElement.clientWidth || 1;
    vh = window.innerHeight || document.documentElement.clientHeight || 1;
    maxScroll = Math.max(1, (document.documentElement.scrollHeight || document.body.scrollHeight || vh) - vh);
  }
  measure();

  // 보간(lerp) 상태: 스크롤 위치·페이지 진행률·포인터
  var s = { sy: 0, p: 0, nx: 0, ny: 0, init: false };
  var pointer = { x: 0, y: 0 };

  function clearTransforms() {
    for (var i = 0; i < layers.length; i++) layers[i].style.transform = '';
  }

  function frame(now) {
    raf = 0;
    if (mq && mq.matches) { stop(); return; }

    var dt = last ? (now - last) / 1000 : 0.016;
    last = now;
    dt = clamp(dt, 0.004, 0.05);
    var k = 1 - Math.exp(-dt * 5.0); // 스크롤·포인터 부드러운 추적
    var t = now / 1000;

    var yPx = window.pageYOffset || document.documentElement.scrollTop || 0;
    var prog = clamp(yPx / maxScroll, 0, 1);

    if (!s.init) { s.sy = yPx; s.p = prog; s.init = true; }

    s.sy += (yPx - s.sy) * k;
    s.p += (prog - s.p) * k;
    s.nx += (pointer.x - s.nx) * k;
    s.ny += (pointer.y - s.ny) * k;

    var S = s.sy;
    var P = s.p;
    var NX = s.nx;
    var NY = s.ny;
    // 짧은 화면(가로 모드·작은 창)에서는 진폭을 줄여 배경 모서리가 드러나지 않게
    var amp = clamp(vh / 640, 0.5, 1) * (vw < 720 ? 0.85 : 1);

    // Layer 1 · 커튼 사진 — 스크롤 패럴랙스 + 사인파 스웨이 + 20초 호흡
    var x1 = (Math.sin(S * 0.0013 + 0.9) * 10 + Math.sin(t * 0.314 + 0.4) * 4.5 - NX * 9) * amp;
    var y1 = ((P - 0.5) * 46 + Math.sin(S * 0.0017 + 0.3) * 14 + Math.sin(t * 0.314) * 5) * amp - NY * 4;
    var r1 = Math.sin(S * 0.0011 + 0.2) * 0.42 + NX * 0.22 + Math.sin(t * 0.314 + 1.3) * 0.08;
    var z1 = 1.045 + Math.sin(t * 0.314 + 0.7) * 0.008;
    photo.style.transform = 'translate3d(' + rd(x1) + 'px, ' + rd(y1) + 'px, 0) rotate(' + rd(r1) + 'deg) scale(' + z1.toFixed(3) + ')';

    // Layer 2 · 린넨 베일 — 조금 빠르게, 다른 위상 (17.5초 호흡)
    var x2 = (Math.sin(S * 0.0019 + 2.1) * 14 + Math.sin(t * 0.36 + 1.1) * 6 - NX * 13) * amp;
    var y2 = ((P - 0.5) * 34 + Math.sin(S * 0.0023 + 1.2) * 11 + Math.sin(t * 0.36) * 5) * amp - NY * 5;
    var r2 = Math.sin(S * 0.0015 + 1.0) * 0.58 + NX * 0.32;
    var z2 = 1.05 + Math.sin(t * 0.36 + 0.5) * 0.01;
    sheer.style.transform = 'translate3d(' + rd(x2) + 'px, ' + rd(y2) + 'px, 0) rotate(' + rd(r2) + 'deg) scale(' + z2.toFixed(3) + ')';

    // Layer 3 · 아침 햇살 줄기 — 느리게, 반대 위상 (22초 호흡)
    var x3 = (Math.sin(S * 0.0009 + 2.6) * 16 + Math.sin(t * 0.286 + 2.0) * 6 + NX * 14) * amp;
    var y3 = ((P - 0.5) * -26 + Math.sin(S * 0.0012 + 0.8) * 9 + Math.sin(t * 0.286 + 1.0) * 5) * amp + NY * 5;
    var r3 = Math.sin(S * 0.0008 + 0.5) * 0.45 + Math.sin(t * 0.286) * 0.25 + NX * 0.28;
    var z3 = 1.06 + Math.sin(t * 0.286 + 0.2) * 0.012;
    beam.style.transform = 'translate3d(' + rd(x3) + 'px, ' + rd(y3) + 'px, 0) rotate(' + rd(r3) + 'deg) scale(' + z3.toFixed(3) + ')';

    // 검증용 실측값(과도한 DOM 갱신을 막기 위해 가끔만 기록)
    if ((tick++ % 12) === 0) {
      root.setAttribute('data-ambient', JSON.stringify({
        sy: Math.round(S), p: Math.round(P * 1000) / 1000,
        photo: [rd(x1), rd(y1), rd(r1)],
        sheer: [rd(x2), rd(y2), rd(r2)],
        beam: [rd(x3), rd(y3), rd(r3)]
      }));
    }

    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf) return;
    if (mq && mq.matches) { stop(); return; }
    root.classList.add('is-live');
    root.classList.remove('is-still');
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    root.classList.remove('is-live');
    root.classList.add('is-still');
    clearTransforms();
  }

  // PC(마우스·펜) 포인터 미세 반응
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    pointer.x = clamp((e.clientX / vw) * 2 - 1, -1, 1);
    pointer.y = clamp((e.clientY / vh) * 2 - 1, -1, 1);
  }, { passive: true });
  document.addEventListener('mouseleave', function () { pointer.x = 0; pointer.y = 0; });
  window.addEventListener('blur', function () { pointer.x = 0; pointer.y = 0; });

  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure);

  if (mq) {
    var onChange = function () { if (mq.matches) stop(); else start(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  if (mq && mq.matches) {
    root.classList.add('is-still');
    return;
  }
  start();
})();
