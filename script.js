// ==========================================
// STARFIELD & COSMIC CANVAS ENGINE
// ==========================================
const canvas = document.getElementById('space-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;

let stars = [];
let meteors = [];
let mouse = { x: -1000, y: -1000, radius: 120 };
let width = 0;
let height = 0;

function resizeCanvas() {
  if (!canvas) return;
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  initStars();
}

class Star {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.size = Math.random() * 1.8 + 0.3;
    this.baseAlpha = Math.random() * 0.7 + 0.3;
    this.alpha = this.baseAlpha;
    this.twinkleSpeed = Math.random() * 0.02 + 0.005;
    this.twinkleFactor = Math.random() * Math.PI;
    // Color tints: mostly white, some blue, cyan, and slight violet
    const colors = ['#ffffff', '#bae6fd', '#7dd3fc', '#c4b5fd', '#e0f2fe'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.vx = (Math.random() - 0.5) * 0.08;
    this.vy = (Math.random() - 0.5) * 0.08;
  }

  update() {
    this.twinkleFactor += this.twinkleSpeed;
    this.alpha = this.baseAlpha + Math.sin(this.twinkleFactor) * 0.35;
    if (this.alpha < 0.1) this.alpha = 0.1;
    if (this.alpha > 1) this.alpha = 1;

    this.x += this.vx;
    this.y += this.vy;

    // Gentle mouse repulsion
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < mouse.radius) {
      const force = (mouse.radius - distance) / mouse.radius;
      this.x -= (dx / distance) * force * 1.5;
      this.y -= (dy / distance) * force * 1.5;
    }

    // Wrap around screen
    if (this.x < 0) this.x = width;
    if (this.x > width) this.x = 0;
    if (this.y < 0) this.y = height;
    if (this.y > height) this.y = 0;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.shadowBlur = this.size > 1.2 ? 6 : 0;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class Meteor {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * width + 200;
    this.y = -50;
    this.length = Math.random() * 80 + 70;
    this.speed = Math.random() * 10 + 12;
    this.size = Math.random() * 1.5 + 1;
    this.angle = (Math.PI / 4) + (Math.random() * 0.2 - 0.1); // ~45 degrees
    this.alpha = 1;
    this.active = false;
    this.tailColor = 'rgba(56, 189, 248, ';
  }

  spawn() {
    this.reset();
    this.x = Math.random() * (width * 0.8) + (width * 0.2);
    this.y = Math.random() * (height * 0.3);
    this.active = true;
  }

  update() {
    if (!this.active) return;
    this.x -= Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    this.alpha -= 0.012;

    if (this.alpha <= 0 || this.x < -100 || this.y > height + 100) {
      this.active = false;
    }
  }

  draw() {
    if (!this.active) return;
    ctx.save();
    ctx.beginPath();
    const headX = this.x;
    const headY = this.y;
    const tailX = this.x + Math.cos(this.angle) * this.length;
    const tailY = this.y - Math.sin(this.angle) * this.length;

    const gradient = ctx.createLinearGradient(headX, headY, tailX, tailY);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`);
    gradient.addColorStop(0.3, `${this.tailColor}${this.alpha * 0.8})`);
    gradient.addColorStop(1, `${this.tailColor}0)`);

    ctx.strokeStyle = gradient;
    ctx.lineWidth = this.size;
    ctx.lineCap = 'round';
    ctx.moveTo(headX, headY);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();

    // Meteor head glow
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
    ctx.beginPath();
    ctx.arc(headX, headY, this.size * 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function initStars() {
  stars = [];
  const count = Math.floor((width * height) / (width < 768 ? 6500 : 3800)); // dynamic density optimized for mobile & desktop
  for (let i = 0; i < count; i++) {
    stars.push(new Star());
  }
  meteors = [new Meteor(), new Meteor(), new Meteor()];
}

// Randomly trigger meteors
let meteorTimer = 0;
function handleMeteors() {
  meteorTimer++;
  if (meteorTimer > 160) {
    const inactive = meteors.find(m => !m.active);
    if (inactive && Math.random() < 0.6) {
      inactive.spawn();
      meteorTimer = 0;
    }
  }
}

function animateSpace() {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);

  for (let i = 0; i < stars.length; i++) {
    stars[i].update();
    stars[i].draw();
  }

  handleMeteors();
  for (let i = 0; i < meteors.length; i++) {
    meteors[i].update();
    meteors[i].draw();
  }

  requestAnimationFrame(animateSpace);
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});
window.addEventListener('mouseleave', () => {
  mouse.x = -1000;
  mouse.y = -1000;
});

// Initialize canvas
if (canvas) {
  resizeCanvas();
  animateSpace();
}

// ==========================================
// TYPING EFFECT (JUNIOR DEVELOPER, ETC.)
// ==========================================
const typingElement = document.getElementById('typing-text');
const titles = [
  'Junior Web Developer',
  'Sarjana Farmasi (S.Farm)',
  'Health-Tech Enthusiast',
  'Frontend & UI/UX Explorer',
  'Creative Problem Solver'
];

let titleIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingSpeed = 100;

function typeEffect() {
  if (!typingElement) return;

  const currentTitle = titles[titleIndex];

  if (isDeleting) {
    typingElement.textContent = currentTitle.substring(0, charIndex - 1);
    charIndex--;
    typingSpeed = 45;
  } else {
    typingElement.textContent = currentTitle.substring(0, charIndex + 1);
    charIndex++;
    typingSpeed = 95;
  }

  if (!isDeleting && charIndex === currentTitle.length) {
    isDeleting = true;
    typingSpeed = 1800; // pause at end of sentence
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    titleIndex = (titleIndex + 1) % titles.length;
    typingSpeed = 400; // pause before typing next
  }

  setTimeout(typeEffect, typingSpeed);
}

// ==========================================
// STATS COUNTER ANIMATION
// ==========================================
function initCounters() {
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  if (!statNumbers.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.getAttribute('data-target'), 10);
        const suffix = entry.target.getAttribute('data-suffix') || '';
        animateCounter(entry.target, target, suffix);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  statNumbers.forEach(el => observer.observe(el));
}

function animateCounter(element, target, suffix) {
  let start = 0;
  const duration = 1800;
  const stepTime = 20;
  const steps = duration / stepTime;
  const increment = target / steps;

  const timer = setInterval(() => {
    start += increment;
    if (start >= target) {
      element.textContent = target + suffix;
      clearInterval(timer);
    } else {
      element.textContent = Math.floor(start) + suffix;
    }
  }, stepTime);
}

// ==========================================
// ACTIVE NAVBAR & SCROLL REVEAL
// ==========================================
function initNavbar() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinksContainer = document.getElementById('nav-links');

  // Close menu when clicking link or outside
  if (mobileToggle && navLinksContainer) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      navLinksContainer.classList.toggle('active');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navLinksContainer.classList.remove('active');
      });
    });

    document.addEventListener('click', (e) => {
      if (navLinksContainer.classList.contains('active')) {
        if (!navLinksContainer.contains(e.target) && !mobileToggle.contains(e.target)) {
          navLinksContainer.classList.remove('active');
        }
      }
    });
  }

  // Active link on scroll
  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPos = window.pageYOffset + 200;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

// ==========================================
// COSMIC CLICK SPARK EFFECT
// ==========================================
document.addEventListener('click', (e) => {
  // Prevent sparks on buttons/links if clicking directly
  const spark = document.createElement('div');
  spark.style.position = 'fixed';
  spark.style.left = `${e.clientX}px`;
  spark.style.top = `${e.clientY}px`;
  spark.style.width = '6px';
  spark.style.height = '6px';
  spark.style.borderRadius = '50%';
  spark.style.backgroundColor = '#38bdf8';
  spark.style.boxShadow = '0 0 16px #38bdf8, 0 0 30px #06b6d4';
  spark.style.pointerEvents = 'none';
  spark.style.transform = 'translate(-50%, -50%) scale(1)';
  spark.style.transition = 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
  spark.style.zIndex = '99999';
  document.body.appendChild(spark);

  requestAnimationFrame(() => {
    spark.style.transform = 'translate(-50%, -50%) scale(6)';
    spark.style.opacity = '0';
  });

  setTimeout(() => {
    spark.remove();
  }, 600);
});

// ==========================================
// BACKGROUND MUSIC CONTROLLER
// Bleachers - Merry Christmas, Please Don't Call
// Dual Mode: Local audio (music.mp3) + YouTube Audio Stream fallback
// ==========================================
let ytPlayer = null;
let ytReady = false;
let isYtPlaying = false;
let useLocalAudio = false;

window.onYouTubeIframeAPIReady = function() {
  ytPlayer = new YT.Player('youtube-audio-player', {
    height: '1',
    width: '1',
    videoId: 'aMqOtlVwQYM', // Bleachers - Merry Christmas, Please Don't Call (Official Audio)
    playerVars: {
      autoplay: 0,
      loop: 1,
      playlist: 'aMqOtlVwQYM',
      controls: 0,
      playsinline: 1
    },
    events: {
      onReady: function(e) {
        ytReady = true;
        e.target.setVolume(70);
      },
      onStateChange: function(e) {
        if (e.data === YT.PlayerState.PLAYING) {
          isYtPlaying = true;
          if (window.updateMusicUI) window.updateMusicUI(true);
        } else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
          isYtPlaying = false;
          if (window.updateMusicUI) window.updateMusicUI(false);
        }
      }
    }
  });
};

function initMusicPlayer() {
  const bgMusic = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-player-btn');
  const musicDisc = document.getElementById('music-disc');
  const musicIcon = document.getElementById('music-disc-icon');
  const equalizer = document.getElementById('equalizer-bars');
  const musicToast = document.getElementById('music-toast');

  let isPlaying = false;

  window.updateMusicUI = function(playing) {
    isPlaying = playing;
    if (playing) {
      if (musicDisc) musicDisc.classList.add('playing');
      if (equalizer) equalizer.classList.add('playing');
      if (musicIcon) {
        musicIcon.classList.remove('fa-play');
        musicIcon.classList.add('fa-pause');
      }
      if (musicToast) {
        musicToast.style.opacity = '0';
        setTimeout(() => {
          musicToast.style.display = 'none';
        }, 400);
      }
    } else {
      if (musicDisc) musicDisc.classList.remove('playing');
      if (equalizer) equalizer.classList.remove('playing');
      if (musicIcon) {
        musicIcon.classList.remove('fa-pause');
        musicIcon.classList.add('fa-play');
      }
    }
  };

  if (bgMusic) {
    bgMusic.volume = 0.6;
    bgMusic.addEventListener('canplaythrough', () => {
      useLocalAudio = true;
    });
    bgMusic.addEventListener('play', () => window.updateMusicUI(true));
    bgMusic.addEventListener('pause', () => window.updateMusicUI(false));
    bgMusic.addEventListener('error', () => {
      useLocalAudio = false;
    });
  }

  function startMusic() {
    if (useLocalAudio && bgMusic) {
      bgMusic.play()
        .then(() => window.updateMusicUI(true))
        .catch(() => {
          if (ytReady && ytPlayer && ytPlayer.playVideo) {
            ytPlayer.playVideo();
          }
        });
    } else {
      if (ytReady && ytPlayer && ytPlayer.playVideo) {
        ytPlayer.playVideo();
      } else if (bgMusic) {
        bgMusic.play().catch(() => {});
      }
    }
  }

  function stopMusic() {
    if (bgMusic && !bgMusic.paused) {
      bgMusic.pause();
    }
    if (ytReady && ytPlayer && ytPlayer.pauseVideo) {
      ytPlayer.pauseVideo();
    }
    window.updateMusicUI(false);
  }

  window.toggleCosmicMusic = function() {
    if (isPlaying || (bgMusic && !bgMusic.paused) || isYtPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  };

  if (musicBtn) {
    musicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.toggleCosmicMusic();
    });
  }

  // Attempt autoplay immediately
  startMusic();

  // On first interaction (tap/click/keypress anywhere), resume/start playback if blocked by browser policy
  let hasInteracted = false;
  function onFirstUserGesture() {
    if (hasInteracted) return;
    hasInteracted = true;
    if (!isPlaying && !isYtPlaying) {
      startMusic();
    }
    window.removeEventListener('click', onFirstUserGesture);
    window.removeEventListener('touchstart', onFirstUserGesture);
    window.removeEventListener('keydown', onFirstUserGesture);
  }

  window.addEventListener('click', onFirstUserGesture);
  window.addEventListener('touchstart', onFirstUserGesture);
  window.addEventListener('keydown', onFirstUserGesture);
}

// ==========================================
// POV SWITCHER (LAPTOP & HP SIMULATOR)
// ==========================================
function initPOVSwitcher() {
  const btnLaptop = document.getElementById('btn-pov-laptop');
  const btnHp = document.getElementById('btn-pov-hp');

  if (!btnLaptop || !btnHp) return;

  btnLaptop.addEventListener('click', () => {
    document.body.classList.remove('pov-hp-active');
    btnLaptop.classList.add('active');
    btnHp.classList.remove('active');
    if (typeof resizeCanvas === 'function') resizeCanvas();
  });

  btnHp.addEventListener('click', () => {
    document.body.classList.add('pov-hp-active');
    btnHp.classList.add('active');
    btnLaptop.classList.remove('active');
    if (typeof resizeCanvas === 'function') resizeCanvas();
  });
}

// ==========================================
// CERTIFICATE LIGHTBOX MODAL
// ==========================================
function initCertificateModal() {
  const cards = Array.from(document.querySelectorAll('.cert-card'));
  const modal = document.getElementById('cert-modal');
  const modalImg = document.getElementById('cert-modal-img');
  const modalTitle = document.getElementById('cert-modal-title');
  const modalMeta = document.getElementById('cert-modal-meta');
  const modalCounter = document.getElementById('cert-modal-counter');
  const closeBtn = document.getElementById('cert-modal-close');
  const prevBtn = document.getElementById('cert-modal-prev');
  const nextBtn = document.getElementById('cert-modal-next');

  if (!cards.length || !modal) return;

  let currentIndex = 0;
  let hasDragged = false;

  function renderModal(index) {
    currentIndex = (index + cards.length) % cards.length;
    const card = cards[currentIndex];
    if (modalImg) {
      modalImg.src = card.getAttribute('data-cert-src') || '';
      modalImg.alt = card.getAttribute('data-cert-title') || 'Sertifikat';
    }
    if (modalTitle) modalTitle.textContent = card.getAttribute('data-cert-title') || '';
    if (modalMeta) modalMeta.innerHTML = card.getAttribute('data-cert-meta') || '';
    if (modalCounter) modalCounter.textContent = `${currentIndex + 1} / ${cards.length}`;
  }

  function openModal(index) {
    renderModal(index);
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  cards.forEach((card, idx) => {
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      if (hasDragged) return;
      openModal(idx);
    });
  });

  // Horizontal Carousel Controls & Drag-to-Scroll
  const track = document.getElementById('cert-carousel-track');
  const scrollPrevBtn = document.getElementById('cert-scroll-prev');
  const scrollNextBtn = document.getElementById('cert-scroll-next');
  const dots = Array.from(document.querySelectorAll('.cert-dot'));

  if (track) {
    function getStepSize() {
      const firstCard = cards[0];
      if (!firstCard) return 320;
      const gap = parseFloat(getComputedStyle(track).gap) || 16;
      return firstCard.getBoundingClientRect().width + gap;
    }

    function updateDots() {
      if (!dots.length) return;
      const step = getStepSize();
      const maxScroll = track.scrollWidth - track.clientWidth;
      let activeIdx = Math.round(track.scrollLeft / step);
      if (maxScroll > 0 && track.scrollLeft >= maxScroll - 10) {
        activeIdx = dots.length - 1;
      }
      activeIdx = Math.max(0, Math.min(dots.length - 1, activeIdx));
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === activeIdx);
      });
    }

    if (scrollPrevBtn) {
      scrollPrevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        track.scrollBy({ left: -getStepSize(), behavior: 'smooth' });
      });
    }

    if (scrollNextBtn) {
      scrollNextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        track.scrollBy({ left: getStepSize(), behavior: 'smooth' });
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        track.scrollTo({ left: i * getStepSize(), behavior: 'smooth' });
      });
    });

    track.addEventListener('scroll', updateDots, { passive: true });

    // Mouse drag support on desktop
    let isDown = false;
    let startX = 0;
    let scrollLeftStart = 0;

    track.addEventListener('mousedown', (e) => {
      isDown = true;
      hasDragged = false;
      startX = e.pageX - track.offsetLeft;
      scrollLeftStart = track.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
      isDown = false;
      setTimeout(() => { hasDragged = false; }, 50);
    });

    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const x = e.pageX - track.offsetLeft;
      const walk = x - startX;
      if (Math.abs(walk) > 6) {
        hasDragged = true;
        e.preventDefault();
        track.scrollLeft = scrollLeftStart - walk;
      }
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (prevBtn) prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderModal(currentIndex - 1);
  });
  if (nextBtn) nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderModal(currentIndex + 1);
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') renderModal(currentIndex - 1);
    if (e.key === 'ArrowRight') renderModal(currentIndex + 1);
  });
}

// ==========================================
// DOCUMENT READY
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  typeEffect();
  initCounters();
  initNavbar();
  initMusicPlayer();
  initPOVSwitcher();
  initCertificateModal();
});
