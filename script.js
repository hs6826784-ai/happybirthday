/* ============================================================
   script.js — Mahnoor Birthday Website
   All vanilla JavaScript, no frameworks
============================================================ */

'use strict';

/* ── DOM REFS ──────────────────────────────────────────── */
const splash          = document.getElementById('splash');
const splashBtn       = document.getElementById('splashBtn');
const mainSite        = document.getElementById('mainSite');
const starsCanvas     = document.getElementById('starsCanvas');
const particlesCanvas = document.getElementById('particlesCanvas');
const cursorGlow      = document.getElementById('cursorGlow');
const bgMusic         = document.getElementById('bgMusic');
const musicBtn        = document.getElementById('musicBtn');
const musicIcon       = document.getElementById('musicIcon');
const typedText       = document.getElementById('typedText');
const surpriseBtn     = document.getElementById('surpriseBtn');
const popupOverlay    = document.getElementById('popupOverlay');
const popupClose      = document.getElementById('popupClose');
const popupHearts     = document.getElementById('popupHearts');
const petalsContainer = document.getElementById('petalsContainer');
const floatHearts     = document.getElementById('floatHearts');

/* ============================================================
   1. CURSOR GLOW
============================================================ */
let mouseX = -100, mouseY = -100;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorGlow.style.left = mouseX + 'px';
  cursorGlow.style.top  = mouseY + 'px';
});

/* ============================================================
   2. STARFIELD (splash background canvas)
============================================================ */
(function initStars() {
  const ctx = starsCanvas.getContext('2d');
  let stars = [];

  function resize() {
    starsCanvas.width  = window.innerWidth;
    starsCanvas.height = window.innerHeight;
    buildStars();
  }

  function buildStars() {
    stars = [];
    const count = Math.floor((starsCanvas.width * starsCanvas.height) / 5000);
    for (let i = 0; i < count; i++) {
      stars.push({
        x:       Math.random() * starsCanvas.width,
        y:       Math.random() * starsCanvas.height,
        r:       Math.random() * 1.4 + 0.2,
        alpha:   Math.random(),
        speed:   Math.random() * 0.004 + 0.002,
        phase:   Math.random() * Math.PI * 2
      });
    }
  }

  function drawStars(t) {
    ctx.clearRect(0, 0, starsCanvas.width, starsCanvas.height);
    stars.forEach(s => {
      const a = 0.3 + 0.7 * Math.abs(Math.sin(t * s.speed + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,245,249,${a})`;
      ctx.fill();
    });
    requestAnimationFrame(drawStars);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(drawStars);
})();

/* ============================================================
   3. FALLING PETALS (splash)
============================================================ */
(function spawnPetals() {
  const symbols = ['🌸', '🌺', '💮', '🪷'];
  function addPetal() {
    const el = document.createElement('span');
    el.classList.add('petal');
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    const size = Math.random() * 16 + 12;
    const dur  = Math.random() * 6 + 7;
    el.style.cssText = `
      left:     ${Math.random() * 105}vw;
      font-size:${size}px;
      animation-duration: ${dur}s;
      animation-delay:    ${Math.random() * 4}s;
    `;
    petalsContainer.appendChild(el);
    setTimeout(() => el.remove(), (dur + 4) * 1000);
  }

  for (let i = 0; i < 14; i++) addPetal();
  setInterval(addPetal, 900);
})();

/* ============================================================
   4. MUSIC TOGGLE
============================================================ */
let musicPlaying = false;

function tryPlay() {
  bgMusic.volume = 0.35;
  bgMusic.play().then(() => {
    musicPlaying = true;
    musicIcon.textContent = '🎵';
  }).catch(() => {
    // Autoplay blocked — wait for splash click
  });
}

musicBtn.addEventListener('click', () => {
  if (musicPlaying) {
    bgMusic.pause();
    musicPlaying = false;
    musicIcon.textContent = '🔇';
  } else {
    bgMusic.play();
    musicPlaying = true;
    musicIcon.textContent = '🎵';
  }
});

/* ============================================================
   5. SPLASH → MAIN TRANSITION
============================================================ */
splashBtn.addEventListener('click', () => {
  // Try to start music on user gesture
  tryPlay();

  // Animate splash out
  splash.classList.add('exit');
  setTimeout(() => {
    splash.style.display = 'none';
    mainSite.style.display = 'block';
    // Tiny tick so the browser registers the display change before opacity
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        mainSite.classList.add('visible');
        initParticles();
        startTyping();
        startFloatingHearts();
        observeReveal();
        updateCountdown();
        setInterval(updateCountdown, 1000);
      });
    });
  }, 900);
});

// Hide main site initially
mainSite.style.display = 'none';

/* ============================================================
   6. HEART PARTICLES (main site background)
============================================================ */
function initParticles() {
  const canvas = particlesCanvas;
  const ctx    = canvas.getContext('2d');
  const hearts = [];
  const HW     = ['💗', '💕', '✨', '💖', '🌸', '💜'];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function spawn() {
    hearts.push({
      x:     Math.random() * canvas.width,
      y:     canvas.height + 30,
      char:  HW[Math.floor(Math.random() * HW.length)],
      size:  Math.random() * 14 + 8,
      vx:    (Math.random() - 0.5) * 0.6,
      vy:    -(Math.random() * 0.8 + 0.4),
      alpha: Math.random() * 0.45 + 0.05,
      life:  1
    });
  }

  setInterval(spawn, 700);

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.x    += h.vx;
      h.y    += h.vy;
      h.alpha = Math.max(0, h.alpha - 0.0012);
      if (h.y < -50 || h.alpha <= 0) { hearts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = h.alpha;
      ctx.font        = `${h.size}px serif`;
      ctx.fillText(h.char, h.x, h.y);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  }
  draw();
}

/* ============================================================
   7. TYPING EFFECT (hero section)
============================================================ */
function startTyping() {
  const sentences = [
    "You are my favourite kind of magic ✨",
    "Every heartbeat spells your name 💕",
    "A love like ours was written in the stars 🌙",
    "Today the whole world celebrates you 🌸"
  ];
  let sIdx = 0, cIdx = 0, deleting = false;
  const speed = { type: 60, delete: 35, pause: 2000 };

  function tick() {
    const current = sentences[sIdx];
    if (!deleting) {
      typedText.textContent = current.slice(0, cIdx + 1);
      cIdx++;
      if (cIdx === current.length) {
        setTimeout(() => { deleting = true; tick(); }, speed.pause);
        return;
      }
    } else {
      typedText.textContent = current.slice(0, cIdx - 1);
      cIdx--;
      if (cIdx === 0) {
        deleting = false;
        sIdx     = (sIdx + 1) % sentences.length;
      }
    }
    setTimeout(tick, deleting ? speed.delete : speed.type);
  }
  tick();
}

/* ============================================================
   8. SCROLL REVEAL (IntersectionObserver)
============================================================ */
function observeReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

/* ============================================================
   9. COUNTDOWN TIMER (to 15 June of current/next year)
============================================================ */
function updateCountdown() {
  const now      = new Date();
  let   target   = new Date(now.getFullYear(), 5, 15, 0, 0, 0); // June = month 5
  const heading  = document.getElementById('countdownHeading');
  const sub      = document.getElementById('countdownSub');

  // If birthday has passed this year, aim for next year
  if (now >= target) {
    target = new Date(now.getFullYear() + 1, 5, 15, 0, 0, 0);
  }

  // Check if TODAY is the birthday
  const isBirthday = (now.getMonth() === 5 && now.getDate() === 15);

  if (isBirthday) {
    document.getElementById('countdownGrid').innerHTML =
      `<div class="countdown-box" style="padding:32px 48px;">
         <span class="countdown-num" style="font-size:clamp(1.6rem,5vw,2.8rem)">Today is the day! 🎂</span>
       </div>`;
    if (heading) heading.textContent = '🎉 Happy Birthday, Mahnoor! 🎉';
    if (sub)     sub.textContent     = 'The most special day of the year is finally here 💖';
    return;
  }

  const diff = target - now;
  const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins  = Math.floor((diff % (1000 * 60 * 60))      / (1000 * 60));
  const secs  = Math.floor((diff % (1000 * 60))            / 1000);

  const pad = n => String(n).padStart(2, '0');
  document.getElementById('cdDays').textContent  = pad(days);
  document.getElementById('cdHours').textContent = pad(hours);
  document.getElementById('cdMins').textContent  = pad(mins);
  document.getElementById('cdSecs').textContent  = pad(secs);
}

/* ============================================================
   10. SURPRISE POPUP
============================================================ */
surpriseBtn.addEventListener('click', () => {
  popupOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  launchPopupHearts();
});

popupClose.addEventListener('click', closePopup);
popupOverlay.addEventListener('click', e => {
  if (e.target === popupOverlay) closePopup();
});

function closePopup() {
  popupOverlay.classList.remove('open');
  document.body.style.overflow = '';
  popupHearts.innerHTML = '';
}

function launchPopupHearts() {
  const chars = ['💖', '💗', '💕', '✨', '🌸', '💜'];
  popupHearts.innerHTML = '';

  for (let i = 0; i < 18; i++) {
    const h   = document.createElement('span');
    h.classList.add('popup-heart');
    h.textContent = chars[Math.floor(Math.random() * chars.length)];
    const dur  = Math.random() * 2.5 + 2;
    h.style.cssText = `
      left:              ${Math.random() * 100}%;
      font-size:         ${Math.random() * 14 + 10}px;
      animation-duration:${dur}s;
      animation-delay:   ${Math.random() * 1.5}s;
    `;
    popupHearts.appendChild(h);
  }
}

// ESC key closes popup
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && popupOverlay.classList.contains('open')) closePopup();
});

/* ============================================================
   11. FINAL SECTION — FLOATING HEARTS
============================================================ */
function startFloatingHearts() {
  const chars = ['💗', '💕', '💖', '🌸', '✨', '💜'];

  function spawn() {
    const el  = document.createElement('span');
    el.classList.add('fheart');
    el.textContent = chars[Math.floor(Math.random() * chars.length)];
    const size = Math.random() * 20 + 10;
    const dur  = Math.random() * 8 + 10;
    el.style.cssText = `
      left:             ${Math.random() * 100}%;
      font-size:        ${size}px;
      animation-duration:${dur}s;
      animation-delay:  ${Math.random() * 4}s;
    `;
    floatHearts.appendChild(el);
    setTimeout(() => el.remove(), (dur + 4) * 1000);
  }

  for (let i = 0; i < 12; i++) spawn();
  setInterval(spawn, 1800);
}

/* ============================================================
   12. SMOOTH PARALLAX SCROLL (subtle orbs shift)
============================================================ */
window.addEventListener('scroll', () => {
  const y    = window.scrollY;
  const orb1 = document.querySelector('.orb-1');
  const orb2 = document.querySelector('.orb-2');
  if (orb1) orb1.style.transform = `translateY(${y * 0.15}px)`;
  if (orb2) orb2.style.transform = `translateY(${-y * 0.10}px)`;
}, { passive: true });
