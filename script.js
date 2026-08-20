(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------------------------------------------------
     Sticky nav surface change on scroll
  --------------------------------------------------------- */
  const nav = document.getElementById('site-nav');
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------------------
     Mobile menu toggle
  --------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  navToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
    });
  });

  /* ---------------------------------------------------------
     Scroll reveal via IntersectionObserver
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------------------------------------------------------
     Custom cursor (desktop, fine pointer only)
  --------------------------------------------------------- */
  if (isFinePointer && !prefersReducedMotion) {
    document.body.classList.add('has-fine-pointer');

    const dot = document.querySelector('.cursor-dot');
    const halo = document.querySelector('.cursor-halo');

    let dotX = window.innerWidth / 2, dotY = window.innerHeight / 2;
    let haloX = dotX, haloY = dotY;
    let targetX = dotX, targetY = dotY;

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    }, { passive: true });

    function raf() {
      dotX = targetX;
      dotY = targetY;
      haloX += (targetX - haloX) * 0.18;
      haloY += (targetY - haloY) * 0.18;

      dot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
      halo.style.transform = `translate(${haloX}px, ${haloY}px) translate(-50%, -50%)`;

      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    document.querySelectorAll('[data-hover]').forEach(el => {
      el.addEventListener('mouseenter', () => halo.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => halo.classList.remove('is-hover'));
    });
  }

  /* ---------------------------------------------------------
     Cursor-reactive radial highlight on buttons & project cards
  --------------------------------------------------------- */
  if (isFinePointer) {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        btn.style.setProperty('--bx', `${e.clientX - rect.left}px`);
        btn.style.setProperty('--by', `${e.clientY - rect.top}px`);
      });
    });

    document.querySelectorAll('.project').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--gx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--gy', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ---------------------------------------------------------
     Magnetic buttons (desktop only)
  --------------------------------------------------------- */
  if (isFinePointer && !prefersReducedMotion) {
    const magnets = document.querySelectorAll('.magnetic');
    const strength = 10;

    magnets.forEach(el => {
      let raf1 = null;
      let tx = 0, ty = 0, cx = 0, cy = 0;

      const loop = () => {
        cx += (tx - cx) * 0.2;
        cy += (ty - cy) * 0.2;
        el.style.transform = `translate(${cx}px, ${cy}px)`;
        if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
          raf1 = requestAnimationFrame(loop);
        } else {
          raf1 = null;
        }
      };

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        tx = (relX / (rect.width / 2)) * strength;
        ty = (relY / (rect.height / 2)) * strength;
        if (!raf1) raf1 = requestAnimationFrame(loop);
      });

      el.addEventListener('mouseleave', () => {
        tx = 0; ty = 0;
        if (!raf1) raf1 = requestAnimationFrame(loop);
      });
    });
  }

  /* ---------------------------------------------------------
     Tactile click / flip feedback on buttons
  --------------------------------------------------------- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (prefersReducedMotion) return;
      btn.classList.remove('is-clicked');
      // force reflow so the animation can restart on rapid clicks
      void btn.offsetWidth;
      btn.classList.add('is-clicked');
    });
    btn.addEventListener('animationend', () => btn.classList.remove('is-clicked'));
  });

  /* ---------------------------------------------------------
     Hero parallax blobs, subtle cursor reaction
  --------------------------------------------------------- */
  if (isFinePointer && !prefersReducedMotion) {
    const hero = document.querySelector('.hero');
    const blobs = document.querySelectorAll('.blob');
    if (hero) {
      hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        blobs.forEach((blob, i) => {
          const factor = (i + 1) * 10;
          blob.style.transform = `translate(${px * factor}px, ${py * factor}px)`;
        });
      }, { passive: true });
    }
  }

  /* ---------------------------------------------------------
     Mobile Dialer App Modal Controller
  --------------------------------------------------------- */
  const openModalBtn = document.getElementById('openDialerModal');
  const closeModalBtn = document.getElementById('closeDialerModal');
  const dialerModal = document.getElementById('dialerModal');

  if (openModalBtn && closeModalBtn && dialerModal) {
    const toggleModal = (open) => {
      dialerModal.classList.toggle('is-open', open);
      dialerModal.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    openModalBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleModal(true);
    });

    closeModalBtn.addEventListener('click', () => toggleModal(false));

    // Close modal when clicking outside content area on overlay
    dialerModal.addEventListener('click', (e) => {
      if (e.target === dialerModal) {
        toggleModal(false);
      }
    });

    // Close modal on Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && dialerModal.classList.contains('is-open')) {
        toggleModal(false);
      }
    });
  }
})();
