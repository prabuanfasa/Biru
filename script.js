(() => {
  'use strict';

  /* ============ PENGATURAN ============ */
  const CONFIG = {
    eventDate: '2027-01-23T09:00:00+07:00', // waktu akad (WIB)
    sheetsUrl: 'https://script.google.com/macros/s/AKfycbxwS_P_s6Rh-ck0OOg8seimQMS3DphkPiPQwoRq3sGUue-QrxqXJ7Cb2WDxrWU_2t9pKg/exec',                          // tempel URL Web App Google Apps Script di sini
    pageSize: 4,                            // jumlah ucapan per halaman
    musicVolume: 1,
    fadeInMs: 600,
    fadeOutMs: 600
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const html = document.documentElement;
  const body = document.body;

  /* tinggi layar sebenarnya (HP) */
  function setVh() { html.style.setProperty('--vh', window.innerHeight * 0.01 + 'px'); }
  setVh();
  window.addEventListener('resize', setVh);

  /* ============ NAMA TAMU dari ?to=Nama ============ */
  const toParam = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 60);
  $('#guestName').textContent = toParam || 'Tamu Undangan';
  if (toParam) $('#fName').value = toParam;

  /* ============ EFEK MUNCUL (reveal) ============ */
  let revealOn = false;
  let lastY = window.scrollY || 0;
  let direction = 'down';
  const efs = $$('.ef');

  function startReveal() {
    if (revealOn) return;
    revealOn = true;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      html.classList.add('no-reveal');
      efs.forEach((el) => el.classList.add('active'));
      return;
    }
    window.addEventListener('scroll', () => {
      const y = window.scrollY || 0;
      if (y - lastY > 4) { direction = 'down'; lastY = y; }
      else if (y - lastY < -4) { direction = 'up'; lastY = y; }
    }, { passive: true });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const el = e.target._ef || e.target;
        if (e.isIntersecting) {
          if (direction === 'up') el.classList.add('static');
          requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('active')));
        } else {
          el.classList.remove('active', 'static');
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -10px 0px' });
    efs.forEach((el) => {
      // ornamen yang mulai dari ukuran nol/di luar layar diamati lewat pembungkusnya
      const host = el.closest('.orn') || el;
      host._ef = el;
      io.observe(host);
    });
  }

  /* ============ MUNCUL SEKALI (Bride Groom) ============ */
  (function () {
    const items = $$('.ai');
    if (reduceMotion || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-visible')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const d = parseInt(e.target.getAttribute('data-delay') || '0', 10);
      setTimeout(() => e.target.classList.add('is-visible'), d);
      io.unobserve(e.target);
    }), { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  })();

  /* ============ MUSIK ============ */
  const audio = $('#bgm');
  const musicBtn = $('#musicBtn');
  const musicIcon = $('#musicIcon');
  const PLAY = 'M8 5v14l11-7z';
  const PAUSE = 'M6 5h4v14H6zM14 5h4v14h-4z';
  let fadeRaf = 0;
  let wasPlaying = false;
  let musicBroken = false;

  function fadeTo(target, ms, done) {
    cancelAnimationFrame(fadeRaf);
    const from = audio.volume;
    const t0 = performance.now();
    if (!ms) { audio.volume = target; if (done) done(); return; }
    (function step(now) {
      const k = Math.min(1, (now - t0) / ms);
      audio.volume = Math.max(0, Math.min(1, from + (target - from) * k));
      if (k < 1) fadeRaf = requestAnimationFrame(step); else if (done) done();
    })(t0);
  }
  function uiPlaying(on) {
    musicIcon.setAttribute('d', on ? PAUSE : PLAY);
    musicBtn.classList.toggle('rot', on);
    musicBtn.setAttribute('aria-pressed', String(on));
  }
  function hideMusic() { musicBroken = true; musicBtn.hidden = true; }
  function playMusic() {
    if (musicBroken) return;
    audio.volume = 0;
    const p = audio.play();
    if (p && p.catch) p.then(() => { uiPlaying(true); fadeTo(CONFIG.musicVolume, CONFIG.fadeInMs); })
      .catch((err) => {
        if (err && (err.name === 'NotSupportedError')) hideMusic(); else uiPlaying(false);
      });
  }
  function pauseMusic() {
    uiPlaying(false);
    fadeTo(0, CONFIG.fadeOutMs, () => audio.pause());
  }
  audio.addEventListener('error', hideMusic);
  const srcs = $$('#bgm source');
  if (srcs.length) srcs[srcs.length - 1].addEventListener('error', hideMusic); // semua format gagal
  musicBtn.addEventListener('click', () => { if (audio.paused) playMusic(); else pauseMusic(); });
  document.addEventListener('visibilitychange', () => {
    if (musicBroken) return;
    if (document.visibilityState === 'hidden') { wasPlaying = !audio.paused; if (wasPlaying) { audio.pause(); uiPlaying(false); } }
    else if (wasPlaying) { wasPlaying = false; playMusic(); }
  });


  /* ============ VIDEO PENDEK PADA FOTO (opsional) ============
     Kalau ada assets/bride.mp4 dst., video diputar berulang tanpa suara di atas foto.
     Kalau file tidak ada, foto biasa tetap tampil. */
  if (!reduceMotion) {
    $$('img[data-video]').forEach((img) => {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'metadata';
      v.className = 'photo-video';
      v.setAttribute('aria-hidden', 'true');
      v.addEventListener('loadeddata', () => { img.after(v); v.play().catch(() => {}); });
      v.addEventListener('error', () => v.remove());
      v.src = img.dataset.video;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((es) => es.forEach((e) => {
          if (!v.isConnected) return;
          if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
        }), { threshold: 0.1 }).observe(img.parentNode);
      }
    });
  }

  /* ============ BUKA UNDANGAN ============ */
  const sec = $('#sec');
  const kolom = $('#kolom');
  let opened = false;

  const heroVideo = $('#hero-bg-video');
  if (heroVideo) heroVideo.addEventListener('error', () => heroVideo.remove());
  const heroSrc = heroVideo && heroVideo.querySelector('source');
  if (heroSrc) heroSrc.addEventListener('error', () => heroVideo.remove());

  function revealSequence() {
    const box = $('#hero-white-box');
    if (box) setTimeout(() => box.classList.add('is-visible'), reduceMotion ? 0 : 280);
    $$('.hero-text-reveal').forEach((el) => {
      const d = parseInt(el.getAttribute('data-delay') || '180', 10) + 220;
      setTimeout(() => el.classList.add('is-visible'), reduceMotion ? 0 : d);
    });
    $$('.desktop-reveal').forEach((el) => {
      const d = parseInt(el.getAttribute('data-delay') || '220', 10);
      setTimeout(() => el.classList.add('is-visible'), reduceMotion ? 0 : d);
    });
  }

  function openInvitation(e) {
    if (e) e.preventDefault();
    if (opened) return;
    opened = true;
    window.scrollTo(0, 0);
    html.classList.remove('locked');
    body.classList.remove('locked');
    if (reduceMotion) {
      sec.style.visibility = 'hidden';
    } else {
      kolom.style.cssText += 'transform:translateY(-100%) scale(1.02);opacity:0;transition:transform 1.15s cubic-bezier(.22,1,.36,1),opacity .95s ease-in-out;';
      sec.style.cssText += 'opacity:0;transition:opacity 1.15s ease-in-out;';
      setTimeout(() => { sec.style.visibility = 'hidden'; }, 1150);
    }
    sec.style.pointerEvents = 'none';
    musicBtn.hidden = false;
    musicBtn.classList.add('attn');
    if (heroVideo && heroVideo.isConnected) { try { heroVideo.currentTime = 0; } catch (_) {} heroVideo.play().catch(() => {}); }
    playMusic();
    revealSequence();
    startReveal();
  }
  $('#open').addEventListener('click', openInvitation);

  /* ============ HITUNG MUNDUR ============ */
  const target = new Date(CONFIG.eventDate).getTime();
  const pad = (n) => String(n).padStart(2, '0');
  function tick() {
    const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    $('#cdD').textContent = Math.floor(s / 86400);
    $('#cdH').textContent = pad(Math.floor((s % 86400) / 3600));
    $('#cdM').textContent = pad(Math.floor((s % 3600) / 60));
    $('#cdS').textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);

  /* ============ TOAST + COPY REKENING ============ */
  const toast = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (__) {}
      ta.remove();
    }
    showToast('Nomor rekening disalin');
  }
  $$('[data-copy]').forEach((b) => b.addEventListener('click', () => copyText(b.dataset.copy)));

  /* ============ AMPLOP DIGITAL (buka-tutup) ============ */
  const klik = $('#klik');
  const amplop = $('#amplop');
  let amplopOpen = false;
  klik.addEventListener('click', (e) => {
    e.preventDefault();
    amplopOpen = !amplopOpen;
    klik.setAttribute('aria-expanded', String(amplopOpen));
    amplop.style.height = amplopOpen ? amplop.scrollHeight + 'px' : '0px';
    if (amplopOpen) setTimeout(() => { amplop.style.height = 'auto'; }, 520);
    else { amplop.style.height = amplop.scrollHeight + 'px'; requestAnimationFrame(() => { amplop.style.height = '0px'; }); }
  });

  /* ============ UCAPAN & RSVP ============ */
  const LS_KEY = 'undangan-firda-prabu-wishes';
  let wishes = [];
  let page = 1;
  let attend = '';

  const readLocal = () => { try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch (_) { return []; } };

  async function loadWishes() {
    if (CONFIG.sheetsUrl) {
      try {
        const res = await fetch(CONFIG.sheetsUrl);
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch (err) { console.warn('Gagal memuat ucapan:', err); return []; }
    }
    return readLocal(); // mode uji coba tanpa Google Sheets
  }
  async function saveWish(w) {
    if (CONFIG.sheetsUrl) {
      await fetch(CONFIG.sheetsUrl, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(w)
      });
    } else {
      const list = readLocal(); list.push(w);
      try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch (_) {}
    }
  }

  function fmtTime(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    const p = (n) => String(n).padStart(2, '0');
    return p(d.getDate()) + '-' + p(d.getMonth() + 1) + '-' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  const USER_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z"/></svg>';

  function render() {
    const list = wishes.slice().sort((a, b) => new Date(b.time) - new Date(a.time));
    $('#cntYes').textContent = list.filter((w) => w.attend === 'Hadir').length;
    $('#cntNo').textContent = list.filter((w) => w.attend === 'Tidak Hadir').length;

    const pages = Math.max(1, Math.ceil(list.length / CONFIG.pageSize));
    page = Math.min(Math.max(1, page), pages);

    const ul = $('#wishList');
    ul.textContent = '';
    if (!list.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Jadilah yang pertama memberikan ucapan.';
      ul.appendChild(li);
    }
    list.slice((page - 1) * CONFIG.pageSize, page * CONFIG.pageSize).forEach((w) => {
      const li = document.createElement('li');
      const ava = document.createElement('span'); ava.className = 'ava'; ava.innerHTML = USER_SVG;
      const wrap = document.createElement('div'); wrap.className = 'w-body';
      const head = document.createElement('div'); head.className = 'w-head';
      const name = document.createElement('strong'); name.textContent = w.name;
      const chip = document.createElement('span');
      chip.className = 'chip-s ' + (w.attend === 'Tidak Hadir' ? 'no' : 'yes');
      chip.textContent = w.attend;
      head.append(name, chip);
      const time = document.createElement('span'); time.className = 'w-time'; time.textContent = fmtTime(w.time);
      const text = document.createElement('p'); text.className = 'w-text'; text.textContent = w.message;
      wrap.append(head, time, text);
      li.append(ava, wrap);
      ul.appendChild(li);
    });

    $('#pageInfo').textContent = page + ' / ' + pages;
    $('#prevBtn').disabled = page <= 1;
    $('#nextBtn').disabled = page >= pages;
  }
  $('#prevBtn').addEventListener('click', () => { page--; render(); });
  $('#nextBtn').addEventListener('click', () => { page++; render(); });

  /* pilihan Hadir / Tidak Hadir */
  const pills = $$('.pill-b');
  pills.forEach((b) => b.addEventListener('click', () => {
    attend = b.dataset.val;
    pills.forEach((x) => x.classList.toggle('on', x === b));
  }));

  const form = $('#rsvpForm');
  const formMsg = $('#formMsg');
  const sendBtn = $('#sendBtn');
  function setMsg(text, isErr) { formMsg.textContent = text; formMsg.classList.toggle('err', !!isErr); }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if ($('#fHp').value) return; // jebakan bot
    const name = $('#fName').value.trim();
    const message = $('#fMsg').value.trim();
    if (!name) return setMsg('Nama wajib diisi.', true);
    if (!message) return setMsg('Ucapan wajib diisi.', true);
    if (!attend) return setMsg('Silakan pilih konfirmasi kehadiran.', true);

    const wish = { time: new Date().toISOString(), name: name.slice(0, 60), attend, message: message.slice(0, 300) };
    sendBtn.disabled = true;
    setMsg('Mengirim...');
    try {
      await saveWish(wish);
      wishes.push(wish);
      page = 1;
      render();
      $('#fMsg').value = '';
      attend = '';
      pills.forEach((x) => x.classList.remove('on'));
      setMsg('Terima kasih atas ucapan dan doa restunya.');
    } catch (err) {
      console.warn(err);
      setMsg('Gagal mengirim. Coba lagi sebentar.', true);
    } finally {
      sendBtn.disabled = false;
    }
  });

  loadWishes().then((data) => { wishes = data; render(); });
})();
