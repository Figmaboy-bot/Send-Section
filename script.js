// Draggable currency circles with gravity + stacking collisions
(function () {
  const section     = document.querySelector('.send-money');
  const GRAVITY     = 0.55;
  const BOUNCE      = 0.15;
  const FRICTION    = 0.88;
  const RESTITUTION = 0.15;
  const SLEEP_SPEED = 0.4;
  let dropped = false;
  let loopRunning = false;

  const circles = Array.from(document.querySelectorAll('.flag-circle'));
  const state = new Map();

  circles.forEach(c => {
    state.set(c, { px: 0, py: -200, vx: 0, vy: 0, dragging: false, active: false });
    c.style.cursor = 'grab';
    initDrag(c);
  });

  function initDrag(circle) {
    let startX, startY, origLeft, origTop, prevX, prevY;

    function startDrag(clientX, clientY) {
      const s  = state.get(circle);
      const sr = section.getBoundingClientRect();
      const cr = circle.getBoundingClientRect();
      s.px = cr.left - sr.left;
      s.py = cr.top  - sr.top;
      s.vx = 0; s.vy = 0;
      s.dragging = true;
      circle.style.position = 'absolute';
      circle.style.bottom   = 'auto';
      circle.style.margin   = '0';
      circle.style.left     = s.px + 'px';
      circle.style.top      = s.py + 'px';
      circle.style.zIndex   = '30';
      section.appendChild(circle);
      startX = clientX; startY = clientY;
      origLeft = s.px;  origTop = s.py;
      prevX = clientX;  prevY = clientY;
      circle.style.cursor = 'grabbing';
    }

    function onMove(clientX, clientY) {
      const s = state.get(circle);
      if (!s.dragging) return;
      s.vx = clientX - prevX;
      s.vy = clientY - prevY;
      prevX = clientX; prevY = clientY;
      s.px = origLeft + (clientX - startX);
      s.py = origTop  + (clientY - startY);
      circle.style.left = s.px + 'px';
      circle.style.top  = s.py + 'px';
    }

    function endDrag() {
      const s = state.get(circle);
      if (!s.dragging) return;
      s.dragging = false;
      s.active   = true;
      circle.style.cursor = 'grab';
      circle.style.zIndex = '';
      if (!loopRunning) startLoop();
    }

    circle.addEventListener('mousedown', e => { e.preventDefault(); startDrag(e.clientX, e.clientY); });
    document.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
    document.addEventListener('mouseup', endDrag);
    circle.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    document.addEventListener('touchmove', e => {
      if (!state.get(circle)?.dragging) return;
      e.preventDefault();
      onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    document.addEventListener('touchend', endDrag);
  }

  function startLoop() {
    loopRunning = true;
    function loop() {
      const sr     = section.getBoundingClientRect();
      const active = circles.filter(c => { const s = state.get(c); return s.active && !s.dragging; });
      if (active.length === 0) { loopRunning = false; return; }

      active.forEach(c => {
        const s    = state.get(c);
        const size = c.offsetWidth;
        const maxX = sr.width  - size;
        const maxY = sr.height - size;

        const speed = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
        if (speed < SLEEP_SPEED && s.py >= maxY - 1) {
          s.vx = 0; s.vy = 0; s.py = maxY;
          c.style.left = s.px + 'px'; c.style.top = s.py + 'px';
          return;
        }

        s.vy += GRAVITY;
        s.vx *= FRICTION;
        s.px += s.vx;
        s.py += s.vy;

        if (s.py >= maxY) { s.py = maxY; s.vy *= -BOUNCE; s.vx *= FRICTION; if (Math.abs(s.vy) < 1.2) s.vy = 0; if (Math.abs(s.vx) < 0.3) s.vx = 0; }
        if (s.py < 0)     { s.py = 0;    s.vy = Math.abs(s.vy) * BOUNCE; }
        if (s.px >= maxX) { s.px = maxX; s.vx *= -BOUNCE; }
        if (s.px < 0)     { s.px = 0;    s.vx *= -BOUNCE; }

        c.style.left = s.px + 'px';
        c.style.top  = s.py + 'px';
      });

      // Circle-circle collision
      const allActive = circles.filter(c => !state.get(c).dragging && state.get(c).active);
      for (let i = 0; i < allActive.length; i++) {
        for (let j = i + 1; j < allActive.length; j++) {
          const a = allActive[i], b = allActive[j];
          const sa = state.get(a), sb = state.get(b);
          const r  = a.offsetWidth / 2;
          const ax = sa.px + r, ay = sa.py + r;
          const bx = sb.px + r, by = sb.py + r;
          const dx = bx - ax, dy = by - ay;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = r * 2;
          if (dist < minDist && dist > 0) {
            const overlap = (minDist - dist) / 2;
            const nx = dx / dist, ny = dy / dist;
            sa.px -= nx * overlap; sa.py -= ny * overlap;
            sb.px += nx * overlap; sb.py += ny * overlap;
            const relVx = sb.vx - sa.vx, relVy = sb.vy - sa.vy;
            const dot   = relVx * nx + relVy * ny;
            if (dot < 0) {
              const impulse = dot * RESTITUTION;
              sa.vx += impulse * nx; sa.vy += impulse * ny;
              sb.vx -= impulse * nx; sb.vy -= impulse * ny;
              sa.vx *= 0.92; sa.vy *= 0.92;
              sb.vx *= 0.92; sb.vy *= 0.92;
            }
          }
        }
      }

      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function dropAll() {
    if (dropped) return;
    dropped = true;
    const sr   = section.getBoundingClientRect();
    const size = 128;
    circles.forEach(circle => {
      const s  = state.get(circle);
      s.px     = Math.random() * (sr.width - size);
      s.py     = 0;
      s.vx     = (Math.random() - 0.5) * 4;
      s.vy     = Math.random() * 2;
      circle.style.position = 'absolute';
      circle.style.bottom   = 'auto';
      circle.style.margin   = '0';
      circle.style.left     = s.px + 'px';
      circle.style.top      = s.py + 'px';
      section.appendChild(circle);
      setTimeout(() => {
        s.active = true;
        if (!loopRunning) startLoop();
      }, Math.random() * 1000);
    });
  }

  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) dropAll();
  }, { threshold: 0.2 }).observe(section);
})();

// Phone UI interactivity
(function () {
  const tabs        = document.querySelectorAll('.ctab');
  const currSymbol  = document.querySelector('.curr-symbol');
  const amountInput = document.getElementById('amountInput');
  const feeDisplay  = document.getElementById('feeDisplay');
  const changeBtn   = document.getElementById('changeRecipientBtn');
  const recipName   = document.querySelector('.recipient-name');
  const recipHandle = document.querySelector('.recipient-handle');
  const emojiBtn    = document.getElementById('emojiBtn');
  const msgInput    = document.getElementById('messageInput');

  if (!tabs.length) return;

  const recipAvatar = document.querySelector('.recipient-avatar img');

  const recipients = [
    { name: 'Lina Johnson',  handle: '@lina.usd',  avatar: 'assets/Profile img/Lina Johnson.svg'  },
    { name: 'Sophia Garcia', handle: '@sophia.usd', avatar: 'assets/Profile img/Sophia Garcia.svg' },
    { name: 'Alex Kim',      handle: '@alex.usd',   avatar: 'assets/Profile img/Frame 316-1.svg'   },
    { name: 'Marie Dubois',  handle: '@marie.usd',  avatar: 'assets/Profile img/Frame 316-2.svg'   },
    { name: 'Carlos Mendez', handle: '@carlos.usd',  avatar: 'assets/Profile img/Frame 316.svg'     },
  ];
  let recipIndex   = 0;
  let activeSymbol  = '$';
  let activeFeeRate = 0.01;

  function updateFee() {
    const num = parseFloat(amountInput.value.replace(/[^\d.]/g, '')) || 0;
    feeDisplay.textContent = `${activeSymbol} ${(num * activeFeeRate).toFixed(2)}`;
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeSymbol  = tab.dataset.symbol;
      activeFeeRate = parseFloat(tab.dataset.feeRate);
      currSymbol.textContent = activeSymbol;
      updateFee();
    });
  });

  amountInput.addEventListener('input', () => {
    let val = amountInput.value.replace(/[^\d.]/g, '');
    const parts = val.split('.');
    if (parts.length > 2) val = parts[0] + '.' + parts.slice(1).join('');
    amountInput.value = val;
    updateFee();
  });

  amountInput.addEventListener('blur', () => {
    const num = parseFloat(amountInput.value) || 0;
    if (num > 0) amountInput.value = num.toFixed(2);
    updateFee();
  });

  changeBtn.addEventListener('click', () => {
    recipIndex = (recipIndex + 1) % recipients.length;
    const r = recipients[recipIndex];
    recipName.textContent   = r.name;
    recipHandle.textContent = r.handle;
    if (recipAvatar) { recipAvatar.src = r.avatar; recipAvatar.alt = r.name; }
  });

  const emojis = ['😊','🙏','❤️','🎉','💸','🚀','✨','👍','😎','💯','🤝','🙌','😄','💪','🎁'];
  let pickerEl = null;

  emojiBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (pickerEl) { pickerEl.remove(); pickerEl = null; return; }
    pickerEl = document.createElement('div');
    pickerEl.className = 'emoji-picker';
    emojis.forEach(em => {
      const btn = document.createElement('button');
      btn.textContent = em;
      btn.addEventListener('click', () => {
        msgInput.value += em;
        msgInput.focus();
        pickerEl.remove();
        pickerEl = null;
      });
      pickerEl.appendChild(btn);
    });
    emojiBtn.appendChild(pickerEl);
  });

  document.addEventListener('click', () => {
    if (pickerEl) { pickerEl.remove(); pickerEl = null; }
  });

  document.getElementById('sendBtn').addEventListener('click', () => {
    const amount = parseFloat(amountInput.value) || 0;
    if (amount <= 0) {
      amountInput.focus();
      return;
    }
    const r = recipients[recipIndex];
    const btn = document.getElementById('sendBtn');
    amountInput.value = '';
    msgInput.value = '';
    updateFee();
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = `Sent ${activeSymbol}${amount.toFixed(2)} to ${r.name} ✓`;
      setTimeout(() => {
        btn.textContent = 'Send';
        btn.disabled = false;
      }, 2000);
    }, 1000);
  });
})();
