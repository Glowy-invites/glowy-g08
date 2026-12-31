/**
 * Royal Maroon Wedding Invitation — Main JavaScript
 * Plain vanilla JS, no framework, no build step.
 */

// ============================================================
// 1. INVITATION CONFIGURATION
// Easily editable for another couple or event
// ============================================================
const CONFIG = {
  // Couple
  groom: 'Miles',
  groomRole: 'Groom',
  groomParents: {
    father: 'James Walker',
  },
  bride: 'Scarlett',
  brideRole: 'Bride',
  brideParents: {
    father: 'William Reed',
  },

  // Date & Time
  weddingDayName: 'Saturday',
  weddingTimeText: '6:00 PM',
  weddingDateDay: 9,
  weddingMonthName: 'October',
  weddingYear: 2027,
  eventDateTimeISO: '2027-10-09T18:00:00-05:00', // Target for countdown & .ics

  // Venue & Maps
  venueName: 'Chicago Cultural Center',
  venueCity: 'Chicago, IL',
  venueAddress: 'Chicago Cultural Center, Chicago, IL',
  mapEmbedUrl: 'https://www.google.com/maps?q=Chicago+Cultural+Center+Chicago+IL&output=embed',
  mapShareUrl: 'https://www.google.com/maps/search/?api=1&query=Chicago+Cultural+Center+Chicago+IL',

  // Reception mini items
  receptionTiming: {
    guestReception: '19:30',
    partyStart: '20:00'
  },

  // Dress code palette
  dressColors: ['#E7D9B4', '#2B2B2B', '#5C1420'],

  // Timeline program
  timeline: [
    { label: 'Welcome', time: '5:00 PM', icon: 'reception' },
    { label: 'Wedding ceremony', time: '6:00 PM', icon: 'rings' },
    { label: 'Reception', time: '7:00 PM', icon: 'cocktail' },
    { label: 'Dinner', time: '8:00 PM', icon: 'dinner' },
    { label: 'Dancing', time: '9:00 PM', icon: 'party' }
  ],

  // Couple hero photo
  heroPhoto: './assets/photo-2.webp',

  // Pre-made wishes for magic wand button
  wandPhrases: [
    'Congratulations! May your home be filled with love and peace.',
    'May your love last forever and God bless your marriage.',
    'May God bring you together in goodness and lasting happiness.',
    'So happy for you both. Congratulations on your special day.'
  ],

  // Gift section text
  thanksMessage: 'Thank you for making our evening special.',
  footerText: 'Miles & Scarlett · 2027 ♡'
};

// ============================================================
// 2. SVG ICON REGISTRY
// Crisp, clean inline SVGs for timeline and buttons
// ============================================================
const ICONS = {
  reception: `<svg viewBox="0 0 24 24" fill="none" stroke="var(--maroon)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 18h16"></path>
    <path d="M12 4v2"></path>
    <path d="M6 18a6 6 0 0 1 12 0"></path>
    <circle cx="12" cy="4" r="1.5" fill="var(--maroon)"></circle>
  </svg>`,

  rings: `<svg viewBox="0 0 24 24" fill="none" stroke="var(--maroon)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="9" cy="13" r="5"></circle>
    <circle cx="15" cy="11" r="5"></circle>
    <path d="M15 6l1.5-2 1.5 2"></path>
  </svg>`,

  cocktail: `<svg viewBox="0 0 24 24" fill="none" stroke="var(--maroon)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M8 22h8"></path>
    <path d="M12 15v7"></path>
    <path d="M5 3l7 12 7-12H5z"></path>
    <path d="M17 7l3-3"></path>
  </svg>`,

  dinner: `<svg viewBox="0 0 24 24" fill="none" stroke="var(--maroon)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 18h18"></path>
    <path d="M4 18a8 8 0 0 1 16 0"></path>
    <path d="M12 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"></path>
    <path d="M12 6v4"></path>
  </svg>`,

  party: `<svg viewBox="0 0 24 24" fill="none" stroke="var(--maroon)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 21v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7"></path>
    <path d="M4 21h16"></path>
    <path d="M7 12V9a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"></path>
    <path d="M12 7V4"></path>
    <circle cx="12" cy="2.6" r="1"></circle>
    <path d="M4 17h16"></path>
  </svg>`
};

// ============================================================
// 3. TOAST COMPONENT
// ============================================================
let toastTimer = null;
function showToast(msg) {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2800);
}

// ============================================================
// 4. AUDIO CONTROLLER (DISABLED)
// ============================================================
const AudioController = {
  init() {},
  play() {},
  pause() {},
  toggle() {}
};

// ============================================================
// 5. INTRO OVERLAY CONTROLLER
// ============================================================
function initIntroOverlay() {
  const overlay = document.getElementById('introOverlay');
  const video = document.getElementById('introVideo') || (overlay ? overlay.querySelector('.intro-video') : null);
  const hint = document.getElementById('introHint') || (overlay ? overlay.querySelector('.intro-hint') : null);
  const mainContent = document.getElementById('mainContent');

  if (!overlay || !video) return;

  // Lock scroll on load
  document.body.style.overflow = 'hidden';

  // Video must be muted for 100% reliable mobile inline playback
  video.muted = true;
  video.setAttribute('muted', '');

  let started = false;
  let finished = false;
  let startTimestamp = 0;

  function finishIntro() {
    if (finished) return;
    finished = true;

    try { video.pause(); } catch (e) {}

    // Unlock body scrolling immediately
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';

    // Fade out overlay (.45s)
    overlay.classList.add('intro-fade');

    if (mainContent) {
      mainContent.classList.add('show');
    }
    playHeroEntrance();

    setTimeout(() => {
      overlay.style.display = 'none';
      if (window.WeddingAutoScroll && window.WeddingAutoScroll.onIntroFinished) {
        window.WeddingAutoScroll.onIntroFinished();
      }
    }, 450);
  }

  function startVideo() {
    if (started) return;
    started = true;
    startTimestamp = Date.now();

    if (hint) hint.style.display = 'none';


    // Ensure muted & playsinline for mobile inline playback
    video.muted = true;
    video.setAttribute('muted', '');
    video.currentTime = 0;

    const revealVideo = () => {
      video.classList.add('playing');
    };
    video.addEventListener('playing', revealVideo, { once: true });
    video.addEventListener('timeupdate', () => {
      if (video.currentTime > 0.05) revealVideo();
    }, { once: true });

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Fallback: if browser blocks video playback, finish after short delay
        setTimeout(() => {
          if (!finished) finishIntro();
        }, 800);
      });
    }

    // Safety timeout in case video stalls
    setTimeout(() => {
      if (!finished && (video.paused || video.ended)) {
        finishIntro();
      }
    }, 5500);
  }

  // Tapping overlay starts video; tapping after 400ms skips straight in
  overlay.addEventListener('click', () => {
    if (!started) {
      startVideo();
    } else if (Date.now() - startTimestamp > 400) {
      finishIntro();
    }
  });

  video.addEventListener('ended', finishIntro);
}

// ============================================================
// 6. HERO ENTRANCE ANIMATION
// ============================================================
function playHeroEntrance() {
  const polaroid = document.getElementById('polaroid');
  if (polaroid) {
    polaroid.style.opacity = '0';
    polaroid.style.transform = 'translateX(-46%) rotate(7deg) translateY(30px)';
    requestAnimationFrame(() => {
      setTimeout(() => {
        polaroid.style.opacity = '1';
        polaroid.style.transform = 'translateX(-46%) rotate(7deg) translateY(0)';
      }, 80);
    });
  }

  document.querySelectorAll('.hero .reveal').forEach((el, i) => {
    el.style.transitionDelay = `${i * 120}ms`;
    requestAnimationFrame(() => {
      el.classList.add('in');
    });
  });
}

// ============================================================
// 7. SCROLL REVEAL (INTERSECTION OBSERVER & TEXT ANIMATIONS)
// ============================================================
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal, .text-reveal');
  if (!window.IntersectionObserver) {
    reveals.forEach((el) => {
      el.classList.add('in');
      el.querySelectorAll('.anim-line').forEach((l) => l.classList.add('in'));
    });
    return;
  }

  // Stagger items inside the royal wedding card for a cascading entrance
  const card = document.getElementById('weddingInfoCard');
  if (card) {
    const cardChildren = card.querySelectorAll('.text-reveal');
    cardChildren.forEach((child, idx) => {
      child.style.transitionDelay = `${(idx + 1) * 110}ms`;
    });
  }

  // Stagger countdown units
  const cdUnits = document.querySelectorAll('.cd-unit.text-reveal');
  cdUnits.forEach((unit, idx) => {
    unit.style.transitionDelay = `${idx * 100}ms`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        const lines = entry.target.querySelectorAll('.anim-line');
        lines.forEach((l, i) => {
          setTimeout(() => l.classList.add('in'), i * 150);
        });
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -25px 0px'
  });

  reveals.forEach((el) => observer.observe(el));
}

// ============================================================
// 8. PHOTO ALBUM CAROUSEL (RTL, SWIPE & AUTO-ADVANCE)
// ============================================================
function initCarousel() {
  const carouselEl = document.getElementById('carousel');
  const track = document.getElementById('carouselTrack');
  const dotsWrap = document.getElementById('carouselDots');
  if (!carouselEl || !track || !dotsWrap) return;

  // Build slides from CONFIG.photos
  track.innerHTML = '';
  dotsWrap.innerHTML = '';
  CONFIG.photos.forEach((photoSrc, idx) => {
    const slide = document.createElement('div');
    slide.className = 'slide';
    const img = document.createElement('img');
    img.src = photoSrc;
    img.alt = `Wedding photo ${idx + 1}`;
    img.loading = 'lazy';
    slide.appendChild(img);
    track.appendChild(slide);

    const dot = document.createElement('span');
    if (idx === 0) dot.className = 'active';
    dot.addEventListener('click', () => {
      goTo(idx);
      resetAutoTimer();
    });
    dotsWrap.appendChild(dot);
  });

  const total = CONFIG.photos.length;
  let current = 0;

  function getStep() {
    const firstSlide = track.querySelector('.slide');
    return firstSlide ? firstSlide.getBoundingClientRect().width : 0;
  }

  function goTo(index) {
    if (!total) return;
    current = (index + total) % total;
    const step = getStep();
    const centering = (carouselEl.clientWidth - step) / 2;
    // In RTL, positive shift pulls slide into centered position
    track.style.transform = `translateX(${(current * step - centering)}px)`;

    Array.from(dotsWrap.children).forEach((dot, idx) => {
      dot.classList.toggle('active', idx === current);
    });
  }

  // Auto-advance every 3.5s
  let autoTimer = null;
  function startAutoTimer() {
    autoTimer = setInterval(() => {
      goTo(current + 1);
    }, 3500);
  }
  function stopAutoTimer() {
    clearInterval(autoTimer);
  }
  function resetAutoTimer() {
    stopAutoTimer();
    startAutoTimer();
  }

  carouselEl.addEventListener('mouseenter', stopAutoTimer);
  carouselEl.addEventListener('mouseleave', startAutoTimer);
  startAutoTimer();

  window.addEventListener('resize', () => goTo(current));

  // Touch and mouse drag swipe support
  let startX = 0;
  let isDragging = false;

  track.addEventListener('touchstart', (e) => {
    stopAutoTimer();
    isDragging = true;
    startX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 36) {
      // In RTL, swipe left (dx < 0) advances forward (+1), swipe right (dx > 0) goes back (-1)
      goTo(current + (dx < 0 ? 1 : -1));
    }
    startAutoTimer();
  }, { passive: true });

  track.addEventListener('mousedown', (e) => {
    stopAutoTimer();
    isDragging = true;
    startX = e.clientX;
    e.preventDefault();
  });

  window.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 36) {
      goTo(current + (dx < 0 ? 1 : -1));
    }
    startAutoTimer();
  });

  // Keyboard navigation for accessibility
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      goTo(current + 1);
      resetAutoTimer();
    } else if (e.key === 'ArrowRight') {
      goTo(current - 1);
      resetAutoTimer();
    }
  });

  // Initial position
  setTimeout(() => goTo(0), 100);
}

// ============================================================
// 9. LIVE COUNTDOWN
// ============================================================
function initCountdown() {
  const cdEl = document.getElementById('countdown');
  if (!cdEl) return;

  const target = new Date(CONFIG.eventDateTimeISO).getTime();

  function tick() {
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      cdEl.className = 'countdown cd-done';
      cdEl.textContent = 'The celebration has begun. Congratulations to the newlyweds ♡';
      return;
    }

    const sTotal = Math.floor(diff / 1000);
    const days = Math.floor(sTotal / (3600 * 24));
    const hours = Math.floor((sTotal % (3600 * 24)) / 3600);
    const minutes = Math.floor((sTotal % 3600) / 60);
    const seconds = sTotal % 60;

    const daysEl = document.getElementById('cdDays');
    const hoursEl = document.getElementById('cdHours');
    const minsEl = document.getElementById('cdMins');
    const secsEl = document.getElementById('cdSecs');

    if (daysEl) daysEl.textContent = days;
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minsEl) minsEl.textContent = String(minutes).padStart(2, '0');
    if (secsEl) secsEl.textContent = String(seconds).padStart(2, '0');
  }

  tick();
  setInterval(tick, 1000);
}

// ============================================================
// 10. CALENDAR GENERATOR
// ============================================================
function initCalendar() {
  const grid = document.getElementById('calGrid');
  const title = document.getElementById('calTitle');
  if (!grid || !title) return;

  title.textContent = `${CONFIG.weddingMonthName} ${CONFIG.weddingYear}`;

  grid.innerHTML = '';
  // Mon .. Sun headers
  const headers = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  headers.forEach((h) => {
    const hd = document.createElement('div');
    hd.className = 'cal-head';
    hd.textContent = h;
    grid.appendChild(hd);
  });

  const year = CONFIG.weddingYear;
  // Month is 0-indexed: 11 for December
  const month = 9;
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Monday = 0, ..., Sunday = 6
  const firstCol = (firstDay.getDay() + 6) % 7;

  for (let i = 0; i < firstCol; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    grid.appendChild(empty);
  }

  const markedDay = CONFIG.weddingDateDay;
  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement('div');
    const isToday = (day === markedDay);
    cell.className = 'cal-day' + (isToday ? ' today' : '');

    const span = document.createElement('span');
    span.className = 'hd';
    span.textContent = day;
    cell.appendChild(span);

    grid.appendChild(cell);
  }
}

// ============================================================
// 11. ADD TO CALENDAR (.ICS DOWNLOAD)
// ============================================================
function initAddToCalendar() {
  const link = document.getElementById('addToCalendar');
  if (!link) return;

  link.addEventListener('click', (e) => {
    e.preventDefault();

    const start = new Date(CONFIG.eventDateTimeISO);
    const end = new Date(start.getTime() + 5 * 60 * 60 * 1000); // 5 hours duration

    function formatICSDate(d) {
      return d.toISOString().replace(/[-:]|\.\d{3}/g, '');
    }

    const title = `Wedding of ${CONFIG.groom} & ${CONFIG.bride}`;
    const desc = `Please join us for the wedding of ${CONFIG.groom} & ${CONFIG.bride} ${CONFIG.weddingDayName}, ${CONFIG.weddingMonthName} ${CONFIG.weddingDateDay}, ${CONFIG.weddingYear}`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Royal Maroon//Wedding Invitation//AR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:wedding-${start.getTime()}@royalmaroon`,
      `DTSTAMP:${formatICSDate(new Date())}`,
      `DTSTART:${formatICSDate(start)}`,
      `DTEND:${formatICSDate(end)}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${desc}`,
      `LOCATION:${CONFIG.venueAddress}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wedding-${CONFIG.groom}-${CONFIG.bride}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast('Calendar event downloaded');
  });
}

// ============================================================
// 12. CLOUD DATA SYNC HELPERS (CROSS-DEVICE WISHES & RSVP)
// RESTful API Endpoint with CORS & UTF-8 URI Encoding
// ============================================================
const CLOUD_API_URL = 'https://api.restful-api.dev/objects/ff808181a09d98f701a1f02bcf8f43f4';

function safeEncode(val) {
  if (val === null || val === undefined) return '';
  try {
    return encodeURIComponent(String(val));
  } catch (e) {
    return String(val);
  }
}

function safeDecode(val) {
  if (val === null || val === undefined) return '';
  try {
    return decodeURIComponent(String(val));
  } catch (e) {
    return String(val);
  }
}

async function fetchCloudData() {
  try {
    const res = await fetch(CLOUD_API_URL);
    if (!res.ok) return null;
    const json = await res.json();
    if (json && json.data) {
      return json.data;
    }
  } catch (e) {
    console.warn('Cloud sync offline or blocked:', e);
  }
  return null;
}

async function updateCloudData(updaterFn) {
  try {
    const current = (await fetchCloudData()) || { wishes: [], rsvps: [] };
    if (!Array.isArray(current.wishes)) current.wishes = [];
    if (!Array.isArray(current.rsvps)) current.rsvps = [];

    const updated = updaterFn(current);

    await fetch(CLOUD_API_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Royal Maroon Wedding',
        data: updated
      })
    });
  } catch (e) {
    console.warn('Cloud update failed:', e);
  }
}

// ============================================================
// 12.1 RSVP FORM WITH CLOUD & LOCALSTORAGE PERSISTENCE
// Simplified: Name + Message + Submit Button
// ============================================================
function initRSVP() {
  const form = document.getElementById('rsvpForm');
  const card = document.getElementById('rsvpCard');
  if (!form || !card) return;

  const nameInput = document.getElementById('rsvpName');
  const msgInput = document.getElementById('rsvpMessage');
  const successBox = document.getElementById('rsvpSuccessBox');
  const successTitle = document.getElementById('rsvpSuccessTitle');
  const successMsg = document.getElementById('rsvpSuccessMsg');
  const successDetails = document.getElementById('rsvpSuccessDetails');
  const editBtn = document.getElementById('rsvpEditBtn');

  const STORAGE_KEY = 'royal_maroon_my_rsvp';

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function showSuccessUI(data) {
    form.style.display = 'none';
    successBox.style.display = 'block';

    successTitle.textContent = `Welcome, ${data.name}!`;
    successMsg.textContent = 'Your RSVP is confirmed. We can’t wait to celebrate with you ♡';

    if (data.message && data.message.trim()) {
      successDetails.style.display = 'inline-block';
      successDetails.innerHTML = `<strong>Your message:</strong><br>«${escapeHTML(data.message.trim())}»`;
    } else {
      successDetails.style.display = 'none';
    }
  }

  function showFormUI() {
    form.style.display = '';
    successBox.style.display = 'none';
  }

  // Load existing RSVP if present in localStorage
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.name) {
        showSuccessUI(parsed);
      }
    }
  } catch (e) {}

  // Edit button
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      showFormUI();
      if (nameInput) nameInput.focus();
    });
  }

  // Form submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (nameInput.value || '').trim();
    const message = (msgInput ? msgInput.value || '' : '').trim();
    if (!name) return;

    const rsvpData = {
      name,
      message,
      status: 'confirmed',
      timestamp: Date.now()
    };

    // Save locally
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvpData));
    } catch (err) {}

    // Show success immediately
    showSuccessUI(rsvpData);
    fireCelebrationConfetti();
    showToast(`Welcome, ${name}! Your RSVP is confirmed ❤️`);

    // Push to cloud in background
    updateCloudData((data) => {
      const encoded = {
        name: safeEncode(rsvpData.name),
        message: safeEncode(rsvpData.message),
        status: 'confirmed',
        timestamp: rsvpData.timestamp
      };
      data.rsvps = data.rsvps.filter(
        (r) => safeDecode(r.name).trim().toLowerCase() !== rsvpData.name.toLowerCase()
      );
      data.rsvps.push(encoded);

      // If guest wrote a message, also add it to the guestbook wishes!
      if (rsvpData.message) {
        const wishEncoded = {
          id: 'rsvp_w_' + Date.now(),
          name: safeEncode(rsvpData.name),
          msg: safeEncode(rsvpData.message),
          timestamp: rsvpData.timestamp
        };
        data.wishes.unshift(wishEncoded);
        if (data.wishes.length > 100) data.wishes = data.wishes.slice(0, 100);
      }

      return data;
    });
  });
}

// ============================================================
// 12.2 SMOOTH CINEMATIC AUTO-SCROLL
// Automatically glides down page after intro, pauses on touch
// ============================================================
let isAutoScrolling = false;
let autoScrollUserPaused = false;
let userTouchTimeout = null;
let autoScrollRAF = null;
let lastScrollTimestamp = null;
const AUTO_SCROLL_SPEED = 3.0; // Fast & crisp scroll speed (~185px/sec)

function initAutoScroll() {
  const btn = document.getElementById('autoScrollBtn');
  if (!btn) return;

  const iconPlay = btn.querySelector('.icon-play');
  const iconPause = btn.querySelector('.icon-pause');
  const btnText = document.getElementById('autoScrollText');

  function updateUI(scrolling) {
    if (scrolling) {
      btn.classList.add('scrolling');
      if (iconPause) iconPause.style.display = 'block';
      if (iconPlay) iconPlay.style.display = 'none';
      if (btnText) btnText.textContent = 'Pause scrolling';
    } else {
      btn.classList.remove('scrolling');
      if (iconPause) iconPause.style.display = 'none';
      if (iconPlay) iconPlay.style.display = 'block';
      if (btnText) btnText.textContent = 'Auto-scroll';
    }
  }

  function getCurrentScrollY() {
    return window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }

  function isAtBottom() {
    const currY = getCurrentScrollY();
    // If near the top, definitely not at bottom
    if (currY < 60) return false;

    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      document.documentElement.offsetHeight,
      document.body.offsetHeight
    );
    const winHeight = window.innerHeight || document.documentElement.clientHeight || 800;
    return (currY + winHeight) >= (docHeight - 15);
  }

  function performScroll(stepY) {
    const prevY = getCurrentScrollY();
    const targetY = prevY + stepY;

    // Direct scroll with fallback for 100% browser compatibility
    try {
      window.scrollBy({ top: stepY, left: 0, behavior: 'instant' });
    } catch (e) {
      window.scrollBy(0, stepY);
    }

    const newY = getCurrentScrollY();
    if (Math.abs(newY - prevY) < 0.2) {
      document.documentElement.scrollTop = targetY;
      document.body.scrollTop = targetY;
    }
  }

  function step(timestamp) {
    if (!isAutoScrolling) return;

    if (!lastScrollTimestamp) lastScrollTimestamp = timestamp;
    const elapsed = Math.min(timestamp - lastScrollTimestamp, 64);
    lastScrollTimestamp = timestamp;

    if (isAtBottom()) {
      stopAutoScroll(false);
      return;
    }

    const stepY = (elapsed / 16.67) * AUTO_SCROLL_SPEED;
    if (stepY > 0) {
      performScroll(stepY);
    }

    autoScrollRAF = requestAnimationFrame(step);
  }

  function startAutoScroll() {
    if (isAutoScrolling) return;
    if (isAtBottom()) {
      // If at bottom, reset to top and start
      window.scrollTo(0, 0);
    }
    isAutoScrolling = true;
    lastScrollTimestamp = null;
    updateUI(true);
    cancelAnimationFrame(autoScrollRAF);
    autoScrollRAF = requestAnimationFrame(step);
  }

  function stopAutoScroll(userTriggered = false) {
    isAutoScrolling = false;
    cancelAnimationFrame(autoScrollRAF);
    autoScrollRAF = null;
    if (userTriggered) {
      autoScrollUserPaused = true;
    }
    updateUI(false);
  }

  // Toggle button click / touch
  function handleToggle(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isAutoScrolling) {
      stopAutoScroll(true);
      showToast('Auto-scroll paused');
    } else {
      autoScrollUserPaused = false;
      if (isAtBottom()) {
        window.scrollTo({ top: 0, behavior: 'auto' });
        setTimeout(() => startAutoScroll(), 300);
      } else {
        startAutoScroll();
      }
      showToast('Auto-scroll started ▶');
    }
  }

  btn.addEventListener('click', handleToggle);

  // Pause on user manual interaction (touch / wheel), resume gently after 2.0s
  function onUserGesture(e) {
    // Ignore gestures on the toggle button
    if (e && e.target && (e.target.closest('#autoScrollBtn') || e.target.id === 'autoScrollBtn')) {
      return;
    }

    if (!isAutoScrolling || autoScrollUserPaused) return;

    // Temporarily pause while guest touches or scrolls
    isAutoScrolling = false;
    cancelAnimationFrame(autoScrollRAF);
    updateUI(false);

    clearTimeout(userTouchTimeout);
    userTouchTimeout = setTimeout(() => {
      if (!autoScrollUserPaused && !isAtBottom()) {
        startAutoScroll();
      }
    }, 2000);
  }

  window.addEventListener('touchstart', onUserGesture, { passive: true });
  window.addEventListener('touchmove', onUserGesture, { passive: true });
  window.addEventListener('wheel', onUserGesture, { passive: true });

  // Expose global methods for intro hook
  window.WeddingAutoScroll = {
    start: startAutoScroll,
    stop: stopAutoScroll,
    onIntroFinished: () => {
      btn.classList.add('visible');
      setTimeout(() => {
        if (!autoScrollUserPaused) {
          startAutoScroll();
        }
      }, 400);
    }
  };

  // If overlay doesn't exist or main content is already shown
  const overlay = document.getElementById('introOverlay');
  if (!overlay || overlay.style.display === 'none') {
    btn.classList.add('visible');
    setTimeout(() => startAutoScroll(), 600);
  }
}

// ============================================================
// 12.1 INTERACTIVE POLAROID 3D FLIP
// ============================================================
function initPolaroidFlip() {
  const polaroid = document.getElementById('polaroid');
  if (!polaroid) return;

  polaroid.addEventListener('click', (e) => {
    e.stopPropagation();
    polaroid.classList.toggle('flipped');
  });
}

// ============================================================
// 12.2 VENUE ACTIONS (COPY ADDRESS & WAZE)
// ============================================================
function initVenueActions() {
  const copyBtn = document.getElementById('copyAddressBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const textToCopy = CONFIG.venueAddress;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast('Venue address copied ✓');
        }).catch(() => {
          fallbackCopyText(textToCopy);
        });
      } else {
        fallbackCopyText(textToCopy);
      }
    });
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Venue address copied ✓');
    } catch (e) {
      showToast(text);
    }
    document.body.removeChild(ta);
  }
}

// ============================================================
// 12.3 WHATSAPP SHARE INVITATION
// ============================================================
function initWhatsAppShare() {
  const shareBtn = document.getElementById('shareWhatsappBtn');
  if (!shareBtn) return;

  shareBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const url = window.location.href;
    const msg = `💍 Please join us for the wedding of ${CONFIG.groom} & ${CONFIG.bride}\n` +
      `📅 on ${CONFIG.weddingDayName}, ${CONFIG.weddingMonthName} ${CONFIG.weddingDateDay}, ${CONFIG.weddingYear}\n` +
      `📍 at ${CONFIG.venueAddress}\n\n` +
      `✨ View the invitation and RSVP:\n${url}`;

    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
  });
}

// ============================================================
// 12.4 AMBIENT PARTICLES (GOLD DUST & ROSE PETALS)
// ============================================================
function initBgParticles() {
  const canvas = document.getElementById('bgParticles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const COUNT = window.innerWidth < 600 ? 22 : 36;

  for (let i = 0; i < COUNT; i++) {
    const isPetal = i % 3 === 0;
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: isPetal ? 5 + Math.random() * 5 : 1 + Math.random() * 2.5,
      speedY: isPetal ? 0.35 + Math.random() * 0.45 : 0.2 + Math.random() * 0.3,
      speedX: isPetal ? (Math.random() - 0.5) * 0.4 : (Math.random() - 0.5) * 0.2,
      angle: Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() - 0.5) * 0.02,
      opacity: isPetal ? 0.2 + Math.random() * 0.25 : 0.25 + Math.random() * 0.45,
      pulse: Math.random() * Math.PI,
      isPetal
    });
  }

  let animId;
  function render() {
    ctx.clearRect(0, 0, width, height);

    for (let p of particles) {
      p.y += p.speedY;
      p.x += Math.sin(p.angle) * 0.5 + p.speedX;
      p.angle += p.spinSpeed;
      p.pulse += 0.03;

      if (p.y > height + 20) {
        p.y = -15;
        p.x = Math.random() * width;
      }
      if (p.x < -20) p.x = width + 10;
      if (p.x > width + 20) p.x = -10;

      if (p.isPetal) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = `rgba(140, 24, 40, ${p.opacity})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 1.5, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const alpha = p.opacity * (0.6 + 0.4 * Math.sin(p.pulse));
        ctx.fillStyle = `rgba(201, 152, 87, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    animId = requestAnimationFrame(render);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animId);
    } else {
      animId = requestAnimationFrame(render);
    }
  });

  animId = requestAnimationFrame(render);
}

// ============================================================
// 12.5 CELEBRATORY CONFETTI & HEARTS EXPLOSION
// ============================================================
let activeConfettiAnim = null;
function fireCelebrationConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  if (activeConfettiAnim) cancelAnimationFrame(activeConfettiAnim);

  const colors = ['#C99857', '#E8CB98', '#4E141B', '#7A1C28', '#FFFFFF', '#FFD700'];
  const confetti = [];
  const COUNT = 80;

  for (let i = 0; i < COUNT; i++) {
    const isHeart = Math.random() < 0.28;
    confetti.push({
      x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 80,
      y: window.innerHeight * 0.72,
      vx: (Math.random() - 0.5) * 15,
      vy: -11 - Math.random() * 12,
      size: isHeart ? 11 + Math.random() * 6 : 7 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 0.22,
      gravity: 0.36,
      opacity: 1,
      isHeart
    });
  }

  let frames = 0;
  function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    for (let c of confetti) {
      c.x += c.vx;
      c.y += c.vy;
      c.vy += c.gravity;
      c.vx *= 0.98;
      c.angle += c.vAngle;

      if (frames > 45) {
        c.opacity -= 0.016;
      }

      if (c.opacity > 0 && c.y < canvas.height + 30) {
        alive = true;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);
        ctx.globalAlpha = Math.max(0, c.opacity);

        if (c.isHeart) {
          ctx.fillStyle = c.color;
          ctx.font = `${c.size}px serif`;
          ctx.fillText('♥', -c.size / 2, c.size / 2);
        } else {
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.6);
        }
        ctx.restore();
      }
    }

    frames++;
    if (alive && frames < 180) {
      activeConfettiAnim = requestAnimationFrame(update);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      activeConfettiAnim = null;
    }
  }

  activeConfettiAnim = requestAnimationFrame(update);
}

// ============================================================
// 13. DRESS CODE & TIMELINE RENDERING
// ============================================================
function initDressCode() {
  const wrap = document.getElementById('dressColors');
  if (!wrap) return;
  wrap.innerHTML = '';
  CONFIG.dressColors.forEach((color) => {
    const dot = document.createElement('span');
    dot.className = 'dress-dot';
    dot.style.backgroundColor = color;
    wrap.appendChild(dot);
  });
}

function initTimeline() {
  const timelineEl = document.getElementById('timeline');
  if (!timelineEl) return;
  timelineEl.innerHTML = '';

  CONFIG.timeline.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'tl-item';

    const line = document.createElement('div');
    line.className = 'tl-line';
    row.appendChild(line);

    const dot = document.createElement('div');
    dot.className = 'tl-dot';
    row.appendChild(dot);

    const label = document.createElement('div');
    label.className = 'tl-label';
    label.textContent = item.label;
    row.appendChild(label);

    const time = document.createElement('div');
    time.className = 'tl-time';
    time.textContent = item.time;
    row.appendChild(time);

    const icon = document.createElement('div');
    icon.className = 'tl-icon';
    icon.innerHTML = ICONS[item.icon] || ICONS.party;
    row.appendChild(icon);

    timelineEl.appendChild(row);
  });
}

// ============================================================
// 14. GUESTBOOK (WISHES) WITH CLOUD SYNC & LOCALSTORAGE
// Cross-device persistence across all guests and phones
// ============================================================
function initGuestbook() {
  const form = document.getElementById('wishForm');
  const nameInput = document.getElementById('wishName');
  const msgInput = document.getElementById('wishMsg');
  const wandBtn = document.getElementById('wandBtn');
  const list = document.getElementById('wishesList');
  if (!form || !list) return;

  const STORAGE_KEY = 'royal_maroon_wishes';

  function formatRelativeTime(ts) {
    const diffMs = Date.now() - ts;
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return ` ${diffMin} min ago`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return ` ${diffHour} hr ago`;
    const diffDays = Math.floor(diffHour / 24);
    return ` ${diffDays} days ago`;
  }

  function getStoredWishes() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  function saveStoredWishes(wishes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch (e) {}
  }

  function renderWish(w, prepend = false) {
    const item = document.createElement('div');
    item.className = 'wish-item';
    item.setAttribute('data-id', w.id || w.timestamp);

    const meta = document.createElement('div');
    meta.className = 'wish-meta';

    const name = document.createElement('span');
    name.className = 'wish-name';
    name.textContent = w.name;

    const time = document.createElement('span');
    time.className = 'wish-time';
    time.textContent = formatRelativeTime(w.timestamp);

    meta.appendChild(name);
    meta.appendChild(time);

    const msg = document.createElement('div');
    msg.className = 'wish-msg';
    msg.textContent = w.msg;

    item.appendChild(meta);
    item.appendChild(msg);

    if (prepend && list.firstChild) {
      list.insertBefore(item, list.firstChild);
    } else {
      list.appendChild(item);
    }
  }

  function renderAllWishes() {
    list.innerHTML = '';
    const wishes = getStoredWishes();
    if (wishes.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'wishes-empty';
      empty.textContent = 'Be the first to send your wishes to the couple!';
      list.appendChild(empty);
      return;
    }
    wishes.forEach((w) => renderWish(w));
  }

  // 1. Instant local render (0ms load time)
  renderAllWishes();

  // 2. Cloud Sync: fetch and merge wishes from cloud across all devices
  let isSyncing = false;
  async function syncFromCloud() {
    if (isSyncing) return;
    isSyncing = true;
    try {
      const cloudData = await fetchCloudData();
      if (cloudData && Array.isArray(cloudData.wishes) && cloudData.wishes.length > 0) {
        const decodedCloudWishes = cloudData.wishes.map((w) => ({
          id: w.id || (w.timestamp + '_' + (w.name || '')),
          name: safeDecode(w.name),
          msg: safeDecode(w.msg),
          timestamp: Number(w.timestamp) || Date.now()
        }));

        const localWishes = getStoredWishes();
        const map = new Map();

        // Add cloud wishes
        decodedCloudWishes.forEach((w) => {
          const key = w.id || (w.name + '_' + w.msg);
          map.set(key, w);
        });

        // Add local wishes (so locally submitted wishes aren't lost)
        localWishes.forEach((w) => {
          const key = w.id || (w.name + '_' + w.msg);
          if (!map.has(key)) map.set(key, w);
        });

        const merged = Array.from(map.values()).sort((a, b) => b.timestamp - a.timestamp);
        saveStoredWishes(merged);
        renderAllWishes();
      }
    } catch (err) {
      console.warn('Sync failed:', err);
    } finally {
      isSyncing = false;
    }
  }

  // Initial cloud sync
  syncFromCloud();

  // Periodic polling every 25 seconds for new wishes across all devices
  setInterval(() => {
    if (document.visibilityState === 'visible') {
      syncFromCloud();
    }
  }, 25000);

  // Sync when user returns to page/tab
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      syncFromCloud();
    }
  });

  // Wand button
  if (wandBtn && msgInput) {
    wandBtn.addEventListener('click', () => {
      const phrases = CONFIG.wandPhrases;
      const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
      msgInput.value = randomPhrase;
      msgInput.focus();
    });
  }

  // Form submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (nameInput.value || '').trim();
    const msg = (msgInput.value || '').trim();
    if (!name || !msg) return;

    const newWish = {
      id: 'w_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      name,
      msg,
      timestamp: Date.now()
    };

    // 1. Optimistic local update
    const wishes = getStoredWishes();
    wishes.unshift(newWish);
    saveStoredWishes(wishes);

    const emptyHint = list.querySelector('.wishes-empty');
    if (emptyHint) emptyHint.remove();

    renderWish(newWish, true);

    nameInput.value = '';
    msgInput.value = '';

    fireCelebrationConfetti();
    showToast('Thank you! Your message has been sent ❤️');

    // 2. Background push to Cloud API (broadcast to all devices)
    updateCloudData((data) => {
      const encoded = {
        id: newWish.id,
        name: safeEncode(newWish.name),
        msg: safeEncode(newWish.msg),
        timestamp: newWish.timestamp
      };
      data.wishes.unshift(encoded);
      if (data.wishes.length > 100) {
        data.wishes = data.wishes.slice(0, 100);
      }
      return data;
    });
  });
}

// ============================================================
// 15. GIFT BOX POP & REVEAL
// ============================================================
function initGiftBox() {
  const btn = document.getElementById('giftBtn');
  const label = document.getElementById('giftTapLabel');
  const thanks = document.getElementById('giftThanks');
  if (!btn || !thanks) return;

  let opened = false;
  btn.addEventListener('click', () => {
    opened = !opened;
    btn.classList.toggle('opened', opened);
    btn.setAttribute('aria-expanded', String(opened));
    thanks.classList.toggle('show', opened);
    if (label) {
      label.textContent = opened ? 'Tap to close' : 'Tap to open';
    }
  });
}

// ============================================================
// 16. DATA BINDING FROM CONFIG
// Populate text fields so invitation is completely data-driven
// ============================================================
function bindConfigData() {
  // Hero names
  const heroGroom = document.getElementById('heroGroom');
  const heroBride = document.getElementById('heroBride');
  if (heroGroom) heroGroom.textContent = CONFIG.groom;
  if (heroBride) heroBride.textContent = CONFIG.bride;

  // Parents
  const groomFather = document.getElementById('groomFather');
  const brideFather = document.getElementById('brideFather');
  if (groomFather) groomFather.textContent = CONFIG.groomParents.father;
  if (brideFather) brideFather.textContent = CONFIG.brideParents.father;

  // Invitation text
  const inviteParagraph = document.getElementById('inviteParagraph');
  if (inviteParagraph) {
    inviteParagraph.innerHTML = `<span class="anim-line">We warmly invite you</span><br>` +
      `<span class="anim-line">to celebrate the wedding of our children</span>`;
  }

  const cardVenueText = document.getElementById('cardVenueText');
  if (cardVenueText) {
    const rawName = CONFIG.venueName.replace(/^at\s*/, '').replace(/^Venue\s*/, '');
    cardVenueText.textContent = `at ${rawName}`;
  }

  // Card couple names
  const cardGroom = document.getElementById('cardGroom');
  const cardGroomRole = document.getElementById('cardGroomRole');
  const cardBride = document.getElementById('cardBride');
  const cardBrideRole = document.getElementById('cardBrideRole');
  if (cardGroom) cardGroom.textContent = CONFIG.groom;
  if (cardGroomRole) cardGroomRole.textContent = CONFIG.groomRole;
  if (cardBride) cardBride.textContent = CONFIG.bride;
  if (cardBrideRole) cardBrideRole.textContent = CONFIG.brideRole;

  // Day & Time rows (in info card and reception card)
  document.querySelectorAll('.day-time-row').forEach((row) => {
    const spans = row.querySelectorAll('span');
    if (spans.length >= 2) {
      spans[0].textContent = CONFIG.weddingDayName;
      spans[1].textContent = CONFIG.weddingTimeText;
    }
  });

  // Date rows
  document.querySelectorAll('.date-row').forEach((row) => {
    const stackSpans = row.querySelectorAll('.my-stack span');
    if (stackSpans.length >= 2) {
      stackSpans[0].textContent = CONFIG.weddingMonthName;
      stackSpans[1].textContent = CONFIG.weddingYear;
    }
    const dayNum = row.querySelector('.day-num');
    if (dayNum) dayNum.textContent = CONFIG.weddingDateDay;
  });

  // Reception mini items
  const receptionGuests = document.getElementById('receptionGuests');
  const receptionStart = document.getElementById('receptionStart');
  if (receptionGuests) receptionGuests.textContent = CONFIG.receptionTiming.guestReception;
  if (receptionStart) receptionStart.textContent = CONFIG.receptionTiming.partyStart;

  // Location
  const venueSubtitle = document.getElementById('venueSubtitle');
  if (venueSubtitle) venueSubtitle.textContent = CONFIG.venueAddress;

  const venueMapFrame = document.getElementById('venueMapFrame');
  if (venueMapFrame) venueMapFrame.src = CONFIG.mapEmbedUrl;

  const venueMapLink = document.getElementById('venueMapLink');
  if (venueMapLink) venueMapLink.href = CONFIG.mapShareUrl;

  // Thanks & footer
  const giftThanks = document.getElementById('giftThanks');
  if (giftThanks) giftThanks.textContent = CONFIG.thanksMessage;

  const siteFooter = document.getElementById('siteFooter');
  if (siteFooter) siteFooter.textContent = CONFIG.footerText;
}

// ============================================================
// INITIALIZATION ON DOM READY
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  AudioController.init();
  bindConfigData();
  initIntroOverlay();
  initAutoScroll();
  initScrollReveal();
  initBgParticles();
  initPolaroidFlip();
  initCountdown();
  initCalendar();
  initAddToCalendar();
  initRSVP();
  initVenueActions();
  initWhatsAppShare();
  initDressCode();
  initTimeline();
  initGuestbook();
  initGiftBox();
});
