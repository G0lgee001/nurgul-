const countdownScreen = document.getElementById('countdown-screen');
const countdownClock = document.getElementById('countdown-clock');
const appShell = document.getElementById('app-shell');
const pages = document.querySelectorAll('.page');
const dots = document.querySelectorAll('.dot');
const clockSound = document.getElementById('clock-sound');
const bgMusic = document.getElementById('bg-music');
const flameBtn = document.getElementById('flame-btn');
const wick = document.getElementById('wick');
const candleHint = document.getElementById('candle-hint');
const wishResult = document.getElementById('wish-result');

// Ses seviyeleri (%15 saat, %25 şarkı)
const CLOCK_VOLUME = 0.15;
const MUSIC_VOLUME = 0.25;

let experienceStarted = false;
let countdownFinished = false;
let currentPage = 0;
let candleBlown = false;
let heartsEnabled = false;
let audioCtx = null;

clockSound.volume = CLOCK_VOLUME;
bgMusic.volume = MUSIC_VOLUME;
clockSound.load();
bgMusic.load();

function unlockAudioContext() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass && !audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  } catch (e) {}
}

// Siyah ekrana ilk dokunuşta hem saat sesini başlat hem de şarkının tarayıcı kilidini aç
function beginExperience() {
  if (experienceStarted) return;
  experienceStarted = true;

  countdownScreen.classList.add('started');
  unlockAudioContext();

  // 1. Saat sesini %15 seviyesinde başlat
  clockSound.muted = false;
  clockSound.volume = CLOCK_VOLUME;
  clockSound.play().catch(() => {});

  // 2. Şarkının (assets/sarkı.mp3) otomatik çalma kilidini bu dokunuşta çöz ve beklet
  bgMusic.muted = false;
  bgMusic.volume = 0;
  bgMusic
    .play()
    .then(() => {
      if (!countdownFinished) {
        bgMusic.pause();
        bgMusic.currentTime = 0;
      }
      bgMusic.volume = MUSIC_VOLUME;
    })
    .catch(() => {
      bgMusic.volume = MUSIC_VOLUME;
    });

  // 3. Sayacı görünür yap ve 00.00.08'den başlat
  countdownClock.classList.remove('hidden-clock');
  runCountdown();
}

countdownScreen.addEventListener('pointerdown', beginExperience);
countdownScreen.addEventListener('touchstart', beginExperience, { passive: true });
countdownScreen.addEventListener('click', beginExperience);

// 8 Saniyelik Geri Sayım (00.00.08 -> 00.00.01)
const countdownSteps = [
  '00.00.08',
  '00.00.07',
  '00.00.06',
  '00.00.05',
  '00.00.04',
  '00.00.03',
  '00.00.02',
  '00.00.01'
];
let stepIndex = 0;

function runCountdown() {
  countdownClock.textContent = countdownSteps[stepIndex];

  if (stepIndex < countdownSteps.length - 1) {
    stepIndex += 1;
    setTimeout(runCountdown, 1000);
  } else {
    // 00.00.01 tamamlandıktan sonra sayacı gizle, saat sesini durdur ve 1 saniye siyah ekranda bekle
    setTimeout(() => {
      countdownClock.classList.add('hidden-clock');
      clockSound.pause();
      clockSound.currentTime = 0;

      // 1 saniyelik siyah ekran beklemesi sonrası müzikle birlikte doğrudan ana sayfaya geç
      setTimeout(() => {
        countdownFinished = true;
        enterMainPage();
      }, 1000);
    }, 1000);
  }
}

function startBgMusic() {
  unlockAudioContext();
  bgMusic.muted = false;
  bgMusic.volume = MUSIC_VOLUME;
  bgMusic.play().catch(() => {});
}

function enterMainPage() {
  countdownScreen.classList.add('fade-out');
  appShell.classList.remove('hidden');

  heartsEnabled = true;
  spawnInitialHearts();
  wideBurstHearts(window.innerWidth / 2, window.innerHeight * 0.45, 85);

  startBgMusic();
}

// 5 Sayfa Arası Geçiş
function goToPage(index) {
  if (index < 0 || index >= pages.length || index === currentPage) return;

  pages[currentPage].classList.remove('active');
  dots[currentPage].classList.remove('active');

  currentPage = index;

  pages[currentPage].classList.add('active');
  dots[currentPage].classList.add('active');

  const scrollBox = pages[currentPage].querySelector('.page-scroll');
  if (scrollBox) {
    scrollBox.scrollTop = 0;
  }
}

// Alttaki yuvarlaklara tıklayınca ilgili sayfaya git
dots.forEach((dot) => {
  dot.addEventListener('click', (e) => {
    e.stopPropagation();
    const target = Number(dot.dataset.target);
    goToPage(target);
  });
});

// 1. Sayfadaki "Devam Et" butonu 2. sayfaya geçirir
const page1NextBtn = document.getElementById('page1-next-btn');
if (page1NextBtn) {
  page1NextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    goToPage(1);
  });
}

// =========================================================
// SAYFA 2: 3D ANI KİTABI FOTOĞRAFLARI VE SAYFA ÇEVİRME
// =========================================================
function setupBookPhotos() {
  const slots = document.querySelectorAll('.polaroid-slot');
  slots.forEach((slot) => {
    const img = slot.querySelector('img[data-base]');
    if (!img) return;
    const base = img.dataset.base;
    const capBase = base.charAt(0).toUpperCase() + base.slice(1);
    const candidates = [
      `assets/${base}.jpg`,
      `assets/${base}.JPG`,
      `assets/${base}.jpeg`,
      `assets/${base}.JPEG`,
      `assets/${base}.png`,
      `assets/${base}.PNG`,
      `assets/${base}.webp`,
      `assets/${base}.WEBP`,
      `assets/${base}.jpg.jpg`,
      `assets/${base}.jpg.jpeg`,
      `assets/${base}.jpg.png`,
      `assets/foto${base}.jpg`,
      `assets/foto${base}.jpeg`,
      `assets/foto${base}.png`,
      `${base}.jpg`,
      `${base}.jpeg`,
      `${base}.png`
    ];
    let tryIdx = 0;

    function tryNext() {
      if (tryIdx >= candidates.length) return;
      const nextSrc = candidates[tryIdx];
      tryIdx += 1;
      img.src = nextSrc;
    }

    img.addEventListener('load', () => {
      if (img.naturalWidth > 0) {
        slot.classList.add('has-photo');
      }
    });

    img.addEventListener('error', () => {
      tryNext();
    });

    tryNext();
  });
}

setupBookPhotos();

function setupMemoryBook() {
  const book = document.getElementById('memory-book');
  const sheets = Array.from(book.querySelectorAll('.book-sheet'));
  const statusEl = document.getElementById('book-status');
  const bookNextBtn = document.getElementById('book-next-btn');
  const totalSheets = sheets.length; // 0: Kapak, 1..7: Fotoğraflar, 8: Arka Kapak
  let currentSheet = 0;

  function layoutSheets() {
    sheets.forEach((sheet, idx) => {
      sheet.style.zIndex = String(totalSheets - idx + 2);
      sheet.classList.remove('dragging');
      sheet.style.transform = '';
      sheet.style.opacity = '';
      const shade = sheet.querySelector('.sheet-shade');
      if (shade) shade.style.opacity = '0';

      if (idx < currentSheet) {
        sheet.classList.add('flipped');
      } else {
        sheet.classList.remove('flipped');
      }
    });

    if (currentSheet === 0) {
      statusEl.textContent = 'Kapağı yana kaydır';
    } else if (currentSheet >= 1 && currentSheet <= 7) {
      statusEl.textContent = `${currentSheet} / 7  •  Yana kaydır`;
    } else {
      statusEl.textContent = 'Son sayfa';
    }
  }

  layoutSheets();

  if (bookNextBtn) {
    bookNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      goToPage(2);
    });
  }

  // Parmağı yana kaydırdıkça gerçek zamanlı 3D sayfa dönme fiziği
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragDeltaX = 0;
  let dragDirection = null; // 'next' | 'prev'

  function onDragStart(clientX, clientY) {
    isDragging = true;
    dragStartX = clientX;
    dragStartY = clientY;
    dragDeltaX = 0;
    dragDirection = null;
  }

  function onDragMove(clientX, clientY) {
    if (!isDragging) return;
    const dx = clientX - dragStartX;
    const dy = clientY - dragStartY;

    if (Math.abs(dx) < 6) return;
    dragDeltaX = dx;
    const bookWidth = book.offsetWidth || 300;

    if (dx < 0 && currentSheet < totalSheets - 1) {
      if (dragDirection === 'prev' && currentSheet > 0) {
        const prevSheet = sheets[currentSheet - 1];
        prevSheet.classList.remove('dragging');
        prevSheet.classList.add('flipped');
        prevSheet.style.transform = '';
        prevSheet.style.opacity = '';
      }
      dragDirection = 'next';

      const activeSheet = sheets[currentSheet];
      activeSheet.classList.add('dragging');
      const progress = Math.min(Math.max(-dx / bookWidth, 0), 1);
      const angle = -progress * 145;
      const opacity = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;

      activeSheet.style.transform = `rotateY(${angle}deg)`;
      activeSheet.style.opacity = String(opacity);

      const shade = activeSheet.querySelector('.sheet-shade');
      if (shade) {
        shade.style.opacity = String(Math.min(progress * 1.1, 0.85));
      }
    } else if (dx > 0 && currentSheet > 0) {
      if (dragDirection === 'next' && currentSheet < totalSheets - 1) {
        const curSheet = sheets[currentSheet];
        curSheet.classList.remove('dragging');
        curSheet.style.transform = '';
        curSheet.style.opacity = '';
      }
      dragDirection = 'prev';

      const prevSheet = sheets[currentSheet - 1];
      prevSheet.classList.remove('flipped');
      prevSheet.classList.add('dragging');
      prevSheet.style.zIndex = String(totalSheets + 5);

      const progress = Math.min(Math.max(dx / bookWidth, 0), 1);
      const angle = -145 + progress * 145;
      const opacity = progress < 0.35 ? Math.min(1, progress / 0.35) : 1;

      prevSheet.style.transform = `rotateY(${angle}deg)`;
      prevSheet.style.opacity = String(opacity);

      const shade = prevSheet.querySelector('.sheet-shade');
      if (shade) {
        shade.style.opacity = String(Math.max(0, (1 - progress) * 0.85));
      }
    }
  }

  function onDragEnd() {
    if (!isDragging) return;
    isDragging = false;
    const bookWidth = book.offsetWidth || 300;
    const threshold = bookWidth * 0.2;

    if (dragDirection === 'next' && dragDeltaX < -threshold && currentSheet < totalSheets - 1) {
      currentSheet += 1;
    } else if (dragDirection === 'prev' && dragDeltaX > threshold && currentSheet > 0) {
      currentSheet -= 1;
    }

    layoutSheets();
  }

  book.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length > 0) {
        onDragStart(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  book.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 0) {
        onDragMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  book.addEventListener('touchend', onDragEnd);
  book.addEventListener('touchcancel', onDragEnd);

  // Masaüstü fare desteği
  book.addEventListener('mousedown', (e) => {
    if (e.target.closest('#book-next-btn')) return;
    onDragStart(e.clientX, e.clientY);
  });

  window.addEventListener('mousemove', (e) => {
    if (isDragging) {
      onDragMove(e.clientX, e.clientY);
    }
  });

  window.addEventListener('mouseup', () => {
    if (isDragging) {
      onDragEnd();
    }
  });

  // Sayfalar yalnızca yana kaydırarak döner
}

setupMemoryBook();

const wishAction = document.getElementById('wish-action');
const closeSiteBtn = document.getElementById('close-site-btn');
const closingScreen = document.getElementById('closing-screen');

// Mum Ateşine Tıklama (Sönme + Duman + Devam Et Butonu)
flameBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (candleBlown) return;
  candleBlown = true;

  flameBtn.classList.add('blown-out');
  wick.classList.add('ember');
  candleHint.classList.add('hidden');
  wishResult.classList.add('visible');
  if (wishAction) {
    wishAction.classList.add('visible');
  }

  startCandleSmoke();
});

// 3. Sayfadaki "Devam Et" butonuna tıklayınca siteyi kapat
if (closeSiteBtn) {
  closeSiteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    heartsEnabled = false;
    bgMusic.pause();
    bgMusic.currentTime = 0;
    clockSound.pause();
    clockSound.currentTime = 0;

    if (closingScreen) {
      closingScreen.classList.add('active');
    }

    setTimeout(() => {
      try {
        window.open('', '_self');
        window.close();
      } catch (err) {}
    }, 950);
  });
}

// Ön Katman Pembe Kalpler ve Duman Efekti
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let hearts = [];
let smokePuffs = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const heartPalettes = [
  '255, 120, 175',
  '255, 158, 200',
  '255, 92, 152',
  '255, 194, 220'
];

function drawHeartShape(ctx, x, y, size, rotation, alpha, rgb) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(size / 16, size / 16);

  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.bezierCurveTo(-8, -13, -18, -2, 0, 11);
  ctx.bezierCurveTo(18, -2, 8, -13, 0, -4);
  ctx.closePath();

  ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
  ctx.fill();
  ctx.restore();
}

class PinkHeart {
  constructor(x, y, isBurst = false, wideSpread = false) {
    this.x = x ?? Math.random() * canvas.width;
    this.y = y ?? canvas.height + Math.random() * 60;

    if (isBurst && wideSpread) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8.5 + 2.5;
      this.size = Math.random() * 14 + 9;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed - 1.5;
      this.alpha = 0.95;
      this.decay = Math.random() * 0.008 + 0.0045;
    } else if (isBurst) {
      this.size = Math.random() * 11 + 8;
      this.vx = (Math.random() - 0.5) * 5.2;
      this.vy = -(Math.random() * 4.2 + 1.4);
      this.alpha = 0.92;
      this.decay = Math.random() * 0.01 + 0.006;
    } else {
      this.size = Math.random() * 10 + 6;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = -(Math.random() * 0.85 + 0.4);
      this.alpha = Math.random() * 0.4 + 0.22;
      this.decay = 0;
    }

    this.swaySpeed = Math.random() * 0.03 + 0.015;
    this.swayAmount = wideSpread ? Math.random() * 0.35 + 0.1 : Math.random() * 0.65 + 0.2;
    this.phase = Math.random() * Math.PI * 2;
    this.rotation = (Math.random() - 0.5) * 0.45;
    this.rotSpeed = (Math.random() - 0.5) * 0.018;
    this.isBurst = isBurst;
    this.rgb = heartPalettes[Math.floor(Math.random() * heartPalettes.length)];
  }

  update() {
    this.phase += this.swaySpeed;
    this.x += this.vx + Math.sin(this.phase) * this.swayAmount;
    this.y += this.vy;
    this.rotation += this.rotSpeed;

    if (this.isBurst) {
      this.vx *= 0.985;
      this.vy += 0.025;
      this.alpha -= this.decay;
    } else if (this.y < -25) {
      this.y = canvas.height + 20;
      this.x = Math.random() * canvas.width;
    }
  }

  draw() {
    if (this.alpha <= 0) return;
    drawHeartShape(ctx, this.x, this.y, this.size, this.rotation, this.alpha, this.rgb);
  }
}

function spawnInitialHearts() {
  if (hearts.length > 0) return;
  for (let i = 0; i < 28; i++) {
    const h = new PinkHeart(
      Math.random() * canvas.width,
      Math.random() * canvas.height,
      false,
      false
    );
    hearts.push(h);
  }
}

function wideBurstHearts(x, y, count) {
  for (let i = 0; i < count; i++) {
    hearts.push(new PinkHeart(x, y, true, true));
  }
}

class SmokePuff {
  constructor(x, y) {
    this.x = x + (Math.random() - 0.5) * 3;
    this.y = y;
    this.radius = Math.random() * 4 + 3.5;
    this.vy = -(Math.random() * 0.9 + 0.85);
    this.swayAmp = Math.random() * 0.9 + 0.4;
    this.swayFreq = Math.random() * 0.045 + 0.025;
    this.phase = Math.random() * Math.PI * 2;
    this.age = 0;
    this.alpha = Math.random() * 0.25 + 0.28;
    this.decay = Math.random() * 0.0022 + 0.0022;
  }

  update() {
    this.age += 1;
    this.y += this.vy;
    this.x += Math.sin(this.age * this.swayFreq + this.phase) * this.swayAmp;
    this.radius += 0.22;
    this.alpha -= this.decay;
  }

  draw() {
    if (this.alpha <= 0) return;
    const grad = ctx.createRadialGradient(
      this.x,
      this.y,
      this.radius * 0.15,
      this.x,
      this.y,
      this.radius
    );
    grad.addColorStop(0, `rgba(245, 232, 240, ${this.alpha})`);
    grad.addColorStop(0.6, `rgba(225, 205, 218, ${this.alpha * 0.55})`);
    grad.addColorStop(1, 'rgba(225, 205, 218, 0)');

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

function startCandleSmoke() {
  const duration = 3600;
  const startTime = performance.now();

  function emit(now) {
    if (now - startTime > duration) return;
    const rect = wick.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top;

    smokePuffs.push(new SmokePuff(originX, originY));
    if (Math.random() > 0.45) {
      smokePuffs.push(new SmokePuff(originX, originY - 2));
    }
    requestAnimationFrame(emit);
  }

  requestAnimationFrame(emit);
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (heartsEnabled) {
    hearts = hearts.filter((h) => !h.isBurst || h.alpha > 0);
    hearts.forEach((h) => {
      h.update();
      h.draw();
    });
  }

  smokePuffs = smokePuffs.filter((s) => s.alpha > 0);
  smokePuffs.forEach((s) => {
    s.update();
    s.draw();
  });

  requestAnimationFrame(animate);
}
animate();
