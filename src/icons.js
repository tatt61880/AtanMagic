(function () {
  'use strict';

  const stage = document.getElementById('icon-animation');
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!stage.showModal || !ctx) return;

  function bind(selector, scene) {
    const button = document.querySelector(selector);
    const image = button.querySelector('img');
    const enable = () => {
      button.disabled = !image.naturalWidth;
    };
    if (image.complete) enable();
    else image.addEventListener('load', enable, { once: true });
    button.addEventListener('click', (event) => play(event, image, scene));
  }

  function ease(t) {
    const v = Math.max(0, Math.min(1, t));
    return v * v * (3 - 2 * v);
  }

  function play(event, image, scene) {
    if (stage.open) return;
    selectLine();
    const rect = image.getBoundingClientRect();
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = motion.matches;
    const controller = new AbortController();
    const { signal } = controller;
    stage.setAttribute('aria-label', scene.label);
    stage.classList.toggle('from-pointer', event.detail > 0);
    stage.showModal();
    const { clientWidth: width, clientHeight: height } = canvas;
    const density = Math.min(window.devicePixelRatio, 3, 2880 / Math.max(width, height));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    const scale = Math.min(width / 400, height / 400, 1.5);
    const start = performance.now();
    image.style.visibility = 'hidden';
    const x = window.scrollX;
    const y = window.scrollY;
    window.addEventListener(
      'scroll',
      () => {
        if (x !== window.scrollX || y !== window.scrollY) stop();
      },
      { signal },
    );
    for (const type of ['pagehide', 'resize', 'orientationchange']) window.addEventListener(type, stop, { signal });
    motion.addEventListener('change', stop, { signal });
    document.addEventListener('visibilitychange', stop, { signal });
    stage.addEventListener('click', stop, { signal });
    stage.addEventListener('cancel', stop, { signal });
    stage.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Tab') stop();
      },
      { signal },
    );
    let frame;
    tick(start);

    function tick(now) {
      const elapsed = Math.max(0, (now - start) / 1000);
      if (elapsed >= scene.duration) return stop();
      const t = reduced ? scene.still : elapsed;
      const amount = ease(Math.min(t, scene.duration - t) / 0.4);
      stage.style.backgroundColor = 'rgba(255,255,255,' + amount + ')';
      ctx.save();
      ctx.scale(density, density);
      ctx.clearRect(0, 0, width + 1, height + 1);
      ctx.translate(
        (rect.left + rect.width / 2) * (1 - amount) + (width / 2) * amount,
        (rect.top + rect.height / 2) * (1 - amount) + (height / 2) * amount,
      );
      const size = (rect.width / scene.size) * (1 - amount) + scale * amount;
      ctx.scale(size, size);
      if (amount < 1) {
        ctx.globalAlpha = 1 - amount;
        ctx.drawImage(image, -scene.size / 2, -scene.size / 2, scene.size, scene.size);
      }
      ctx.globalAlpha = amount;
      scene.draw(t, image);
      ctx.restore();
      frame = reduced ? setTimeout(stop, 1800) : requestAnimationFrame(tick);
    }

    function stop() {
      controller.abort();
      if (reduced) clearTimeout(frame);
      else cancelAnimationFrame(frame);
      image.style.removeProperty('visibility');
      stage.close();
      canvas.width = 0;
    }
  }

  const tau = Math.PI * 2;
  const colors = ['#e5cdff', '#cccdff', '#b3d9ff', '#bbf0ff', '#a6efd9', '#b8f4bd', '#dcf5ac', '#fff5ac'];
  const { parseData, createLines, dataStr } = window.AtanMagicMath;
  let lines;
  let line;

  // 再生開始時の並びを使う。本体が自動再生で次の行に進んでも、この1周は変えない。
  function selectLine() {
    lines ??= createLines(parseData(dataStr));
    line = lines[document.getElementById('line-select').selectedIndex] ?? lines[0];
  }

  function dot(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }

  function drawFan(t) {
    ctx.translate(0, -14);
    const phase = Math.max(0, (t - 0.48) / 0.2);
    let angle = 0;
    let current = 0;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d9e2f4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 158, 0, tau);
    ctx.stroke();

    for (const [i, f] of line.fractions.entries()) {
      const amount = ease(phase - i);
      const arc = f.angle * amount;
      ctx.save();
      ctx.rotate(-angle);
      dot(158, 0, 3, '#8799bf');
      if (amount) {
        // 直角を保って開き、開き切ったら分母と分子をそのまま辺の長さにする。
        const x = f.denom * 0.21;
        const y = amount === 1 ? f.numer * 0.21 : x * Math.tan(arc);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(x, 0);
        ctx.lineTo(x, -y);
        ctx.closePath();
        ctx.fillStyle = colors[i % 8];
        ctx.fill();
        ctx.lineWidth = 1.35;
        ctx.strokeStyle = '#354578';
        ctx.stroke();
      }
      ctx.restore();
      angle += f.angle;
      current += arc;
    }
    drawAngle(phase, current, 158, 0);
    dot(0, 0, 3.5, '#263969');
  }

  function drawAngle(phase, total, radius, start) {
    const count = Math.min(16, Math.floor(phase));
    const finished = count === 16;
    const current = finished ? tau : total;
    const ink = finished ? '#087761' : '#2354af';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, -current, true);
    ctx.stroke();
    ctx.save();
    ctx.rotate(-current);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(start, 0);
    ctx.lineTo(radius, 0);
    ctx.stroke();
    dot(radius, 0, 6, ink);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#415477';
    ctx.fillText(line.label, -101, 181);
    ctx.fillText(count + ' / 16', 1, 181);
    ctx.fillStyle = ink;
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(finished ? '360°' : ((current * 360) / tau).toFixed(1) + '°', 105, 181);
  }

  bind('.header-icon', { size: 364, duration: 5.34, still: 4.1, label: stage.getAttribute('aria-label'), draw: drawFan });

  // 400pxの原画から緑の子を除いた部分を切り抜く。
  const lower = new Path2D(
    'M131 43L291 45V100H255V129H264L270 146L350 150V245L287 258V267L314 352L304 349V365L275 376V367' +
      'L261 371V380L230 390V380L215 385L188 377L183 397L150 391L156 368L142 361V289L129 292L56 275V164L174 153V103H131Z',
  );
  // 拡大しても輪郭がぼやけないよう、緑の子は原画と同じ座標で描く。
  const green = [
    ['#00bb00', new Path2D('M169 -21L258 -19V14L238 13V43H192V12H169Z')],
    ['#058700', new Path2D('M169 -21L191 -20V12H169ZM192 12H204V43H192Z')],
    ['#939044', new Path2D('M238 18L245 43H238Z')],
    ['#fffd99', new Path2D('M210 14H216L206 43H199Z')],
    ['#baba55', new Path2D('M218 31H227V43H218ZM232 30L240 31V43H232Z')],
  ];
  const smile = new Path2D('M222 3Q226 8 230 3');

  function drawAuthor(t, image) {
    const lift = ease((Math.min(t, 6.52 - t) - 0.54) / 0.7);
    const phase = Math.max(0, (t - 1.32) / 0.225);
    const startX = 9.1 * (1 - lift);
    const startY = -129.3 + 115.3 * lift;
    if (lift < 1) {
      ctx.save();
      ctx.globalAlpha *= 1 - lift;
      ctx.translate(-140, -137 + lift * 340);
      ctx.scale(0.7, 0.7);
      ctx.clip(lower);
      ctx.drawImage(image, 0, 0);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(0, -14);
    ctx.globalAlpha *= lift;
    let angle = 0;
    let current = 0;
    for (const [i, f] of line.fractions.entries()) {
      const next = angle + f.angle;
      ctx.beginPath();
      ctx.arc(0, 0, 146, -angle, -next, true);
      ctx.strokeStyle = colors[i % 8];
      ctx.lineWidth = 24;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(134 * Math.cos(angle), -134 * Math.sin(angle));
      ctx.lineTo(158 * Math.cos(angle), -158 * Math.sin(angle));
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      current += f.angle * ease(phase - i);
      angle = next;
    }
    drawAngle(phase, current, 161, 112);
    ctx.restore();

    ctx.translate(startX, startY);
    ctx.rotate(phase < 16 ? -current : 0);
    const zoom = 0.7 + 1.25 * lift;
    ctx.scale(zoom, zoom);
    ctx.translate(-213, -11);
    ctx.strokeStyle = '#004800';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 0.75;
    for (const [color, path] of green) {
      ctx.fillStyle = color;
      ctx.fill(path);
      ctx.stroke(path);
    }
    ctx.fillStyle = '#004800';
    ctx.fillRect(202, -12, 4, 10);
    ctx.fillRect(241, -11, 4, 10);
    ctx.lineWidth = 1.8;
    ctx.stroke(smile);
  }

  bind('.profile-icon', {
    size: 280,
    duration: 6.52,
    still: 5.1,
    label: '頭上の緑のTが、選択した16個の角度で順に回転して1周する',
    draw: drawAuthor,
  });
})();
