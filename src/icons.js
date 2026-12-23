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
    const finished = phase >= 16;
    const ink = finished ? '#087761' : '#2354af';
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
    const count = Math.min(16, Math.floor(phase));
    if (finished) current = tau;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 158, 0, -current, true);
    ctx.stroke();
    ctx.save();
    ctx.rotate(-current);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(158, 0);
    ctx.stroke();
    dot(158, 0, 6, ink);
    ctx.restore();
    dot(0, 0, 3.5, '#263969');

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
})();
