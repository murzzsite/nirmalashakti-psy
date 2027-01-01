const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/3A6J8TWGXU';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Магия жизни"],
    ["max_2/channel", "MAX · КНИГИ ПО ЭЗОТЕРИКЕ И ПСИХОЛОГИИ · Библиотека"],
    ["max_3/channel", "MAX · Тайна Судьбы · Астро"],
    ["max_4/channel", "MAX · ЦЕННАЯ ПРОСТО ТАК · Психология самоценности"],
    ["max_5/channel", "MAX · Смыслы жизни / Психология между строк"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
// Ссылка на бота (гайд «7 ловушек»). После переноса бота на аккаунт клиента поменять только здесь.
const BOT_LINK = 'https://t.me/evgeniya_terapiya_bot';

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  $$('[data-bot]').forEach(a => { a.href = BOT_LINK; });
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ===== HERO: качели с физикой маятника. Тянем сиденье, отпускаем, они сами затихают ===== */
  const svg = $('#swing'), pend = $('#pend'), hit = $('#seatHit');
  if (svg && pend) {
    const PX = 260, PY = 58;
    const chR = $('#chR'), chL = $('#chL'), chM = $('#chM'), chMt = $('#chMt'), hint = $('#swingHint');
    let th = 0, v = 0, drag = false, raf = 0, last = 0, started = false;
    const W0 = 4.6, C = 0.22; // ω², затухание
    const render = () => {
      pend.setAttribute('transform', `rotate(${(-th * 180 / Math.PI).toFixed(2)} ${PX} ${PY})`);
      const settled = Math.abs(th) < .035 && Math.abs(v) < .06 && !drag;
      chR.classList.toggle('on', th > .3);
      chL.classList.toggle('on', th < -.3);
      chM.classList.toggle('calm', settled);
      chMt.textContent = settled ? 'опора' : 'ожидание';
    };
    const tick = now => {
      const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
      if (!drag) {
        for (let i = 0; i < 4; i++) {
          const h = dt / 4;
          v += (-W0 * Math.sin(th) - C * v) * h;
          th += v * h;
        }
        if (Math.abs(th) < .002 && Math.abs(v) < .01) { th = 0; v = 0; render(); raf = 0; return; }
      }
      render();
      raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const toAngle = e => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      return clamp(Math.atan2(p.x - PX, p.y - PY), -.95, .95);
    };
    let lastA = 0, lastT = 0;
    hit.addEventListener('pointerdown', e => {
      drag = true; v = 0; started = true; svg.classList.add('drag');
      hit.setPointerCapture(e.pointerId); hit.style.cursor = 'grabbing';
      th = toAngle(e); lastA = th; lastT = performance.now(); render(); kick();
      if (hint) hint.style.opacity = '0';
      e.preventDefault();
    });
    hit.addEventListener('pointermove', e => {
      if (!drag) return;
      const a = toAngle(e), n = performance.now();
      const dtm = Math.max(n - lastT, 8) / 1000;
      v = clamp((a - lastA) / dtm, -4, 4) * .6 + v * .4;
      lastA = a; lastT = n; th = a; render();
    });
    const up = () => {
      if (!drag) return;
      drag = false; svg.classList.remove('drag'); hit.style.cursor = 'grab';
      if (performance.now() - lastT > 90) v = 0;
      kick();
    };
    hit.addEventListener('pointerup', up);
    hit.addEventListener('pointercancel', up);
    render();
    if (!reduce) setTimeout(() => { if (!started) { th = .62; v = 0; started = true; kick(); } }, 700);
  }

  /* ===== СЦЕНА: качели раскачиваются и затихают по скроллу ===== */
  const scene = $('#scene');
  if (scene) {
    const sPend = $('#sPend'), live = $('#trLive'), ghost = $('#trGhost'), dot = $('#trDot');
    const stages = $$('.stage', scene);
    const X0 = 30, X1 = 570, MID = 470, AMP = 96, T = .2;
    const env = p => {
      if (p < .5) { const s = clamp(p / .3); return .42 + .58 * (s * s * (3 - 2 * s)); }
      if (p < .9) return .5 * (1 + Math.cos(Math.PI * (p - .5) / .4));
      return 0;
    };
    const f = p => Math.sin(2 * Math.PI * p / T) * env(p);
    const X = p => X0 + (X1 - X0) * p;
    const Y = p => MID - AMP * f(p);
    let d = '';
    for (let i = 0; i <= 320; i++) { const p = i / 320; d += (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(p).toFixed(1); }
    live.setAttribute('d', d); ghost.setAttribute('d', d);
    let cur = -1;
    const draw = () => {
      const r = scene.getBoundingClientRect();
      const p = reduce ? .5 : clamp(-r.top / Math.max(1, r.height - innerHeight));
      live.setAttribute('stroke-dashoffset', (1 - p).toFixed(4));
      dot.setAttribute('cx', X(p).toFixed(1)); dot.setAttribute('cy', Y(p).toFixed(1));
      sPend.setAttribute('transform', `rotate(${(-38 * f(p)).toFixed(2)} 300 40)`);
      let idx = 0;
      stages.forEach((s, i) => { if (p >= parseFloat(s.dataset.from)) idx = i; });
      if (idx !== cur) { cur = idx; stages.forEach((s, i) => s.classList.toggle('is-on', i === idx)); }
    };
    let tk = false;
    const onScroll = () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; draw(); }); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    draw();
  }

  /* ===== Повторяемость: качки накапливаются ===== */
  const row = $('#repRow');
  if (row) {
    const out = $('#repOut'), add = $('#repAdd'), reset = $('#repReset');
    const slots = [];
    for (let i = 0; i < 4; i++) {
      const s = document.createElement('div'); s.className = 'rep__slot';
      s.innerHTML = '<svg viewBox="0 0 60 120"><path d="M6 6H54" stroke="#6A3B71" stroke-width="4" stroke-linecap="round"/><g><path d="M30 6V84" stroke="#77519A" stroke-width="2" stroke-linecap="round"/><rect x="14" y="82" width="32" height="8" rx="4" fill="#6A3B71"/></g></svg>';
      row.appendChild(s); slots.push(s);
    }
    const msgs = [
      'Пока ни одного. Нажмите, если было.',
      'Один раз. Это может быть случайностью.',
      'Два раза. Пока рано делать выводы, но стоит присмотреться.',
      'Три раза. Уже заметна повторяемость.',
      'Три-четыре раза. Это способ общения, контроля партнёра, а не случайность.'
    ];
    let n = 0;
    const show = () => { slots.forEach((s, i) => s.classList.toggle('on', i < n)); out.textContent = msgs[n]; };
    add.addEventListener('click', () => { n = Math.min(4, n + 1); show(); });
    reset.addEventListener('click', () => { n = 0; show(); });
    show();
  }

  /* ===== Цены: переключение панелей ===== */
  const tabs = $$('[data-p]');
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', on);
        const p = document.getElementById(x.dataset.p);
        if (p) p.hidden = !on;
      });
    });
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const nx = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      nx.focus(); nx.click();
    });
  });

  /* ===== якоря ===== */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = href === '#top' ? document.body : $(href);
      if (!target) return;
      e.preventDefault();
      const top = href === '#top' ? 0 : target.getBoundingClientRect().top + scrollY - 64;
      scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ===== FORM -> CLOUDFLARE WORKER -> TELEGRAM ===== */
  const form = $('#leadForm');
  const msg = $('#formMsg');
  const submitButton = form?.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = false;
  let sendingLead = false;
  async function submitLead(options) {
    const request = new AbortController();
    const deadline = setTimeout(() => request.abort(), 15000);
    sendingLead = true;
    try {
      const response = await fetch(LEAD_ENDPOINT, { ...options, signal: request.signal });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const receipt = await response.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
    } finally {
      clearTimeout(deadline);
      sendingLead = false;
    }
  }

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    if (sendingLead) return;
    {
      const fields = e.currentTarget.elements;
      if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
      const feedback = document.getElementById('formMsg');
      const contactField = fields.contact;
      const value = contactField.value.trim();
      const digits = value.replace(/\D/g, '');
      const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
        && (!/^\+7/.test(value) || digits.length === 11);
      const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
      if (!fields.name.value.trim()) {
        feedback.textContent = 'Укажите, как к вам обращаться.';
        fields.name.focus();
        return;
      }
      if (!phone && !handle) {
        feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
        contactField.focus();
        return;
      }
    }
    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.textContent;
    const fd = new FormData(form);
    const payload = {};
    fd.forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.classList.remove('err');
    if (!String(payload.name || '').trim() || !String(payload.contact || '').trim()) { msg.textContent = 'Заполните имя и контакт'; msg.classList.add('err'); return; }
    if (!payload.consent) { msg.textContent = 'Нужно согласие на обработку персональных данных'; msg.classList.add('err'); return; }
    delete payload.consent;
    payload.source = document.body.classList.contains('tarot') ? 'Евгения, консультации с Таро' : 'Nirmalashakti, психолог - лендинг';
    btn.disabled = true;
    btn.textContent = 'Отправляем...';
    try {
      await submitLead({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(withChecklistSource(payload)),
      });
      btn.textContent = 'Отправлено';
      try { if (window.ym) ym(114996162, 'reachGoal', 'lead'); } catch { /* Receipt already confirmed. */ }
      msg.textContent = 'Спасибо! Я напишу вам в ближайшее время.';
      form.reset();
    } catch (err) {
      console.error(err);
      btn.textContent = 'Нет подтверждения';
      msg.textContent = 'Не удалось подтвердить отправку. Данные остались в форме. Попробуйте ещё раз или напишите в Telegram @Nirmalashakti.';
      msg.classList.add('err');
    } finally {
      setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 3000);
    }
  });
})();
