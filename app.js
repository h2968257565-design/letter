/*
 * 表白页逻辑：读 config → 封面 → 情书 → 提问（拒绝按钮会躲）→ 拥抱
 * 纯原生 JS，不依赖任何外部库。
 */
(function () {
  'use strict';

  var C = window.LOVE_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var fill = function (s) { return String(s == null ? '' : s).replace(/\{name\}/g, C.herName || ''); };

  var screens = { s1: $('s1'), s2: $('s2'), s3: $('s3') };
  var btnStart = $('btnStart'), btnNext = $('btnNext'), btnYes = $('btnYes'), btnNo = $('btnNo');
  var letter = $('letter'), card = $('card'), stage = $('stage'), dog = $('dog');
  var ask = $('ask'), action = $('action'), btns = $('btns'), finalLine = $('final');
  var bgm = $('bgm'), musicBtn = $('musicBtn');

  function show(id) {
    for (var k in screens) screens[k].classList.toggle('active', k === id);
  }

  function setMeta(prop, value) {
    var m = document.querySelector('meta[property="' + prop + '"]');
    if (m) m.setAttribute('content', value);
  }

  function noMenu(el) {
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  /* ---------- 把 config 写进页面 ---------- */
  document.title = fill(C.pageTitle || '');
  setMeta('og:title', document.title);
  setMeta('og:description', fill(C.shareDesc || ''));
  $('coverLine').textContent = fill(C.coverLine || '');
  btnStart.textContent = C.startButton || '点击开启';
  btnNext.textContent = C.letterButton || '继续';
  $('qTitle').textContent = fill(C.question || '');
  $('qSub').textContent = fill(C.questionHint || '');
  btnYes.textContent = C.yesButton || '同意';
  btnNo.textContent = C.noButton || '拒绝';
  $('finalText').textContent = fill(C.finalLine || '');

  /* ---------- 音乐：点“点击开启”时才开始播 ---------- */
  bgm.volume = Math.max(0, Math.min(1, C.musicVolume == null ? 0.6 : C.musicVolume));
  if (C.music) bgm.src = C.music; else bgm.removeAttribute('src');
  bgm.addEventListener('error', function () { musicBtn.classList.remove('show', 'playing'); });

  function playMusic() {
    if (!bgm.getAttribute('src')) return;
    var p = bgm.play();
    if (p && p.then) {
      p.then(function () { musicBtn.classList.add('show', 'playing'); }, function () {});
    }
  }

  musicBtn.addEventListener('click', function () {
    if (bgm.paused) {
      playMusic();
    } else {
      bgm.pause();
      musicBtn.classList.remove('playing');
    }
  });

  /* ---------- 第 2 步 · 打字机 ---------- */
  function typeLetter(done) {
    var lines = (C.letterLines || []).map(fill);
    var speed = C.typeSpeed || 110, pause = C.linePause || 700;
    var caret = document.createElement('span');
    caret.className = 'caret';
    var index = 0, chars = [], span = null, skipped = false, timer = 0;

    function finish() {
      letter.innerHTML = '';
      lines.forEach(function (t) {
        var p = document.createElement('p');
        p.textContent = t;
        letter.appendChild(p);
      });
      done();
    }

    function nextLine() {
      if (skipped) return;
      if (index >= lines.length) { done(); return; }
      var p = document.createElement('p');
      span = document.createElement('span');
      p.appendChild(span);
      p.appendChild(caret);
      letter.appendChild(p);
      chars = Array.from(lines[index]);
      index++;
      step();
    }

    function step() {
      if (skipped) return;
      if (!chars.length) {
        if (caret.parentNode) caret.parentNode.removeChild(caret);
        timer = setTimeout(nextLine, pause);
        return;
      }
      span.textContent += chars.shift();
      timer = setTimeout(step, speed);
    }

    // 点一下信纸：直接显示全部
    card.addEventListener('pointerdown', function () {
      if (skipped) return;
      skipped = true;
      clearTimeout(timer);
      finish();
    });

    nextLine();
  }

  // 舞台最矮也要能完整看到两只（拥抱时小狗的耳朵最高）：高度不够时裁天空，不裁角色
  function fitStage() {
    stage.style.minHeight = Math.round(stage.clientWidth * 0.631) + 'px';
  }
  fitStage();

  /* ---------- 第 3 步 · “拒绝”会躲 ---------- */
  var noCount = 0, lastFlee = 0, accepted = false;
  var qTitle = $('qTitle'), qSub = $('qSub'), fleeZone = $('fleeZone'), hearts = $('hearts');
  var maxEscapes = Math.max(1, parseInt(C.noMaxEscapes, 10) || 7);

  // 按钮变成绝对定位后，以 .action 为基准；这里把可视范围换算成 .action 里的坐标
  function moveNo() {
    var ar = ask.getBoundingClientRect();
    var hr = action.getBoundingClientRect();
    var stageTop = stage.getBoundingClientRect().top - ar.top;
    var ox = hr.left - ar.left, oy = hr.top - ar.top;
    var bw = btnNo.offsetWidth, bh = btnNo.offsetHeight;
    var minX = 10 - ox, maxX = Math.max(minX, ar.width - bw - 10 - ox);
    var minY = fleeZone.getBoundingClientRect().top - ar.top - oy;
    var maxY = Math.max(minY, stageTop - bh - 10 - oy);
    var cur = btnNo.getBoundingClientRect();
    var cx = cur.left - hr.left + cur.width / 2, cy = cur.top - hr.top + cur.height / 2;

    // 尽量不挡住题目、“同意”按钮和音乐开关
    var avoid = [qTitle, qSub, btnYes, musicBtn].map(function (el) {
      var r = el.getBoundingClientRect();
      return { l: r.left - hr.left - 8, t: r.top - hr.top - 8, r: r.right - hr.left + 8, b: r.bottom - hr.top + 8 };
    });
    function blocked(tx, ty) {
      for (var j = 0; j < avoid.length; j++) {
        var a = avoid[j];
        if (tx < a.r && tx + bw > a.l && ty < a.b && ty + bh > a.t) return true;
      }
      return false;
    }

    var x = minX, y = minY, best = -1, far = -1, fx = minX, fy = minY;
    for (var i = 0; i < 24; i++) {
      var tx = minX + Math.random() * (maxX - minX);
      var ty = minY + Math.random() * (maxY - minY);
      var d = Math.sqrt(Math.pow(tx + bw / 2 - cx, 2) + Math.pow(ty + bh / 2 - cy, 2));
      if (d > far) { far = d; fx = tx; fy = ty; }
      if (blocked(tx, ty)) continue;
      if (d > best) { best = d; x = tx; y = ty; }
      if (d > 110) break;
    }
    if (best < 0) { x = fx; y = fy; }
    btnNo.classList.add('free');
    btnNo.style.left = x.toFixed(1) + 'px';
    btnNo.style.top = y.toFixed(1) + 'px';
  }

  function flee(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var now = Date.now();
    if (accepted || now - lastFlee < 350) return;
    lastFlee = now;
    noCount++;
    if (noCount >= maxEscapes) {
      btnNo.classList.add('gone');
      setTimeout(function () { btnNo.style.display = 'none'; }, 350);
      return;
    }
    var lines = C.noLines || [];
    if (lines.length) btnNo.textContent = fill(lines[(noCount - 1) % lines.length]);
    btnNo.style.transform = 'scale(' + (1 - noCount * 0.07).toFixed(3) + ')';
    btnYes.style.transform = 'scale(' + (1 + noCount * 0.07).toFixed(3) + ')';
    moveNo();
  }

  btnNo.addEventListener('touchstart', flee, { passive: false });
  btnNo.addEventListener('pointerdown', flee);
  // 键盘回车触发 click 时没有 pointerdown，也让它躲
  btnNo.addEventListener('click', function (e) {
    if (Date.now() - lastFlee > 400) flee(e);
  });
  noMenu(btnNo);
  noMenu(btnYes);

  window.addEventListener('resize', function () {
    fitStage();
    if (btnNo.classList.contains('free') && !btnNo.classList.contains('gone')) moveNo();
  });

  /* ---------- 第 4 步 · 追上、拥抱、最后一句 ---------- */
  function slowScroll() {
    var els = stage.querySelectorAll('.scroll'), list = [];
    for (var i = 0; i < els.length; i++) {
      var a = els[i].getAnimations ? els[i].getAnimations() : [];
      if (a.length && a[0].updatePlaybackRate) list.push(a[0]);
    }
    if (!list.length) { stage.classList.add('stop'); return; }
    var rates = [0.6, 0.35, 0.18, 0.07];
    rates.forEach(function (r, i) {
      setTimeout(function () { list.forEach(function (a) { a.updatePlaybackRate(r); }); }, i * 110);
    });
    setTimeout(function () {
      list.forEach(function (a) { a.pause(); });
      stage.classList.add('stop');
    }, rates.length * 110 + 30);
  }

  function sayYes(e) {
    if (accepted) return;
    // 只认真正落在“同意”按钮上的点击（键盘回车除外），防止“拒绝”躲开后的那一下点到别的元素上
    if (e && e.detail > 0) {
      var r = btnYes.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    }
    accepted = true;
    ask.classList.add('accepted');
    btns.classList.add('done');
    setTimeout(function () { btnNo.style.display = 'none'; }, 500);
    slowScroll();
    setTimeout(function () { stage.classList.add('stop'); }, 380);
    setTimeout(function () { dog.classList.add('catch'); }, 480);
    setTimeout(function () { stage.classList.add('hug'); hearts.classList.add('loved'); }, 2100);
    setTimeout(function () { finalLine.classList.add('show'); }, 3700);
  }

  btnYes.addEventListener('click', sayYes);

  /* ---------- 流程 ---------- */
  btnStart.addEventListener('click', function () {
    playMusic();
    show('s2');
    typeLetter(function () { btnNext.classList.add('show'); });
  });

  btnNext.addEventListener('click', function () {
    show('s3');
    stage.classList.add('running');
  });
})();
