/* ============================================================
   ROMANTIC REWARD WEBSITE — APP.JS
   Interactions: Reveals, Particles, Envelope, Confetti, Typewriter
   ============================================================ */

(function () {
  'use strict';

  // ──────────────────────────────────
  // 1. SCROLL REVEAL (Intersection Observer)
  // ──────────────────────────────────

  function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal, .reveal-stagger');

    if (!revealElements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  }


  // ──────────────────────────────────
  // 2. AMBIENT PARTICLE CANVAS
  // ──────────────────────────────────

  function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;
    let width, height;

    // Respect reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createParticle() {
      const isOrange = Math.random() > 0.7;
      return {
        x: Math.random() * width,
        y: height + 10,
        size: Math.random() * 2.5 + 0.5,
        speedY: -(Math.random() * 0.4 + 0.15),
        speedX: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.4 + 0.1,
        color: isOrange ? '255, 138, 61' : '255, 255, 255',
        life: 0,
        maxLife: Math.random() * 400 + 200,
      };
    }

    function update() {
      ctx.clearRect(0, 0, width, height);

      // Spawn particles slowly
      if (particles.length < 35 && Math.random() > 0.95) {
        particles.push(createParticle());
      }

      particles.forEach((p, i) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.life++;

        // Fade in then out
        let alpha = p.opacity;
        if (p.life < 40) {
          alpha = (p.life / 40) * p.opacity;
        } else if (p.life > p.maxLife - 60) {
          alpha = ((p.maxLife - p.life) / 60) * p.opacity;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
        ctx.fill();

        // Remove dead particles
        if (p.life >= p.maxLife || p.y < -10) {
          particles.splice(i, 1);
        }
      });

      animationId = requestAnimationFrame(update);
    }

    resize();
    window.addEventListener('resize', resize);
    update();

    // Cleanup on page hide for battery
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(animationId);
      } else {
        update();
      }
    });
  }


  // ──────────────────────────────────
  // 3. ENVELOPE & LETTER INTERACTION
  // ──────────────────────────────────

  function initEnvelope() {
    const envelope = document.getElementById('envelope');
    const openBtn = document.getElementById('open-letter-btn');
    const overlay = document.getElementById('letter-overlay');
    const closeBtn = document.getElementById('close-letter-btn');
    const letterBody = document.getElementById('letter-body');

    if (!envelope || !openBtn || !overlay || !letterBody) return;

    const letterText = `Hi there, my baby Zia.\n\nI know you have been through so much, and I'm always so proud of how hard you keep trying to reach your dreams and goals in life.\n\nIt still amazes me how we started from a random reply on Messenger Notes, and now here we are loving each other and saying sweet goodnights, good mornings, and "I love you" every single day and night.\n\nI just want you to know that I will always be by your side as your lover, ready to comfort you, support you, help you through everything, and love you with all my heart.\n\nI LOVE YOU SO MUCH MY BABY BUTTERFLY MWAAAA! 🦋🧡`;

    let isOpen = false;
    let typingInterval = null;

    function openLetter() {
      if (isOpen) return;
      isOpen = true;

      // Animate envelope
      envelope.classList.add('opened');

      // Fire confetti
      fireConfetti();

      // Show overlay after short delay
      setTimeout(() => {
        overlay.classList.add('visible');
        document.body.style.overflow = 'hidden';

        // Start typewriter
        typewriterEffect(letterBody, letterText);
      }, 600);
    }

    function closeLetter() {
      overlay.classList.remove('visible');
      document.body.style.overflow = '';

      // Clear typing
      if (typingInterval) {
        clearInterval(typingInterval);
        typingInterval = null;
      }

      // Reset after transition
      setTimeout(() => {
        letterBody.innerHTML = '';
        isOpen = false;
        envelope.classList.remove('opened');
      }, 500);
    }

    function typewriterEffect(element, text) {
      element.innerHTML = '';
      let index = 0;
      const cursor = document.createElement('span');
      cursor.className = 'typed-cursor';

      typingInterval = setInterval(() => {
        if (index < text.length) {
          const char = text[index];
          if (char === '\n') {
            element.appendChild(document.createElement('br'));
          } else {
            element.appendChild(document.createTextNode(char));
          }
          // Keep cursor at end
          if (cursor.parentNode) cursor.remove();
          element.appendChild(cursor);

          index++;
        } else {
          clearInterval(typingInterval);
          typingInterval = null;
          // Remove cursor after a moment
          setTimeout(() => {
            if (cursor.parentNode) cursor.remove();
          }, 2000);
        }
      }, 30); // Speed: 30ms per character
    }

    // Event listeners
    openBtn.addEventListener('click', openLetter);
    envelope.addEventListener('click', openLetter);
    envelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLetter();
      }
    });

    closeBtn.addEventListener('click', closeLetter);

    // Close on overlay background click
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeLetter();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) closeLetter();
    });
  }


  // ──────────────────────────────────
  // 4. CONFETTI BURST
  // ──────────────────────────────────

  function fireConfetti() {
    const container = document.getElementById('confetti-container');
    if (!container) return;

    const colors = ['#FF8A3D', '#FDFBF7', '#F97316', '#ffffff'];
    const shapes = ['butterfly', 'heart', 'circle'];
    const count = 40;

    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';

      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = Math.random() * 10 + 6;
      const startX = 40 + Math.random() * 20; // Center-ish
      const startY = 50 + Math.random() * 10;
      const endX = (Math.random() - 0.5) * 100;
      const endY = -(Math.random() * 60 + 30);
      const rotation = Math.random() * 720 - 360;
      const duration = Math.random() * 1.5 + 1.5;
      const delay = Math.random() * 0.4;

      piece.style.left = `${startX}%`;
      piece.style.top = `${startY}%`;
      piece.style.width = `${size}px`;
      piece.style.height = `${size}px`;

      if (shape === 'butterfly') {
        piece.innerHTML = `<svg viewBox="0 0 20 20" fill="${color}" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 7 Q5 2 3 5 Q2 8 5 10 Q2 12 3 15 Q5 18 10 13Z"/>
          <path d="M10 7 Q15 2 17 5 Q18 8 15 10 Q18 12 17 15 Q15 18 10 13Z"/>
        </svg>`;
        piece.style.width = `${size + 4}px`;
        piece.style.height = `${size + 4}px`;
      } else if (shape === 'heart') {
        piece.innerHTML = `<svg viewBox="0 0 24 24" fill="${color}" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>`;
      } else {
        piece.style.background = color;
        piece.style.borderRadius = '50%';
      }

      // Animate
      piece.style.animation = `confettiFall ${duration}s ${delay}s ease-out forwards`;
      piece.style.setProperty('--endX', `${endX}vw`);
      piece.style.setProperty('--endY', `${endY}vh`);
      piece.style.setProperty('--rotation', `${rotation}deg`);

      container.appendChild(piece);

      // Cleanup
      setTimeout(() => {
        piece.remove();
      }, (duration + delay) * 1000 + 200);
    }

    // Inject confetti keyframes if not already present
    if (!document.getElementById('confetti-keyframes')) {
      const style = document.createElement('style');
      style.id = 'confetti-keyframes';
      style.textContent = `
        @keyframes confettiFall {
          0% {
            opacity: 1;
            transform: translate(0, 0) rotate(0deg) scale(1);
          }
          70% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(var(--endX), var(--endY)) rotate(var(--rotation)) scale(0.3);
          }
        }
      `;
      document.head.appendChild(style);
    }
  }


  // ──────────────────────────────────
  // 5. HERO SCROLL INDICATOR FADE
  // ──────────────────────────────────

  function initScrollFade() {
    const scrollIndicator = document.querySelector('.hero__scroll');
    if (!scrollIndicator) return;

    let ticking = false;

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY || window.pageYOffset;
          const opacity = Math.max(0, 1 - scrollY / 200);
          scrollIndicator.style.opacity = opacity;
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
  }


  // ──────────────────────────────────
  // 6. BUTTERFLY PARALLAX ON SCROLL
  // ──────────────────────────────────

  function initButterflyParallax() {
    const butterfly = document.querySelector('.butterfly-hero');
    if (!butterfly) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let ticking = false;

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY || window.pageYOffset;
          const moveY = scrollY * 0.3;
          const moveX = Math.sin(scrollY * 0.005) * 15;
          const rotate = Math.sin(scrollY * 0.003) * 8;

          butterfly.style.transform = `translate(${moveX}px, ${-moveY}px) rotate(${rotate}deg)`;

          // Fade out as we scroll past hero
          const heroHeight = window.innerHeight;
          const opacity = Math.max(0, 1 - scrollY / heroHeight);
          butterfly.style.opacity = opacity;

          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
  }


  // ──────────────────────────────────
  // 7. TOUCH FEEDBACK ON ADMIRE CARDS
  // ──────────────────────────────────

  function initCardTouchFeedback() {
    const cards = document.querySelectorAll('.admire-card');

    cards.forEach((card) => {
      card.addEventListener('touchstart', () => {
        card.style.transform = 'translateX(4px)';
        card.style.background = 'var(--bg-card-hover)';
        card.style.borderColor = 'rgba(255, 138, 61, 0.15)';
      }, { passive: true });

      card.addEventListener('touchend', () => {
        setTimeout(() => {
          card.style.transform = '';
          card.style.background = '';
          card.style.borderColor = '';
        }, 200);
      }, { passive: true });
    });
  }


  // ──────────────────────────────────
  // INIT ALL
  // ──────────────────────────────────

  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    initParticles();
    initEnvelope();
    initScrollFade();
    initButterflyParallax();
    initCardTouchFeedback();
  });

})();
