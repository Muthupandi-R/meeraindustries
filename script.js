/**
 * ============================================
 * GUSHWORK - SCRIPT.JS
 * Interactive functionality for the landing page
 * ============================================
 */

'use strict';

// ============================================
// DOM ELEMENT REFERENCES
// ============================================
const DOM = {
  stickyHeader: document.getElementById('stickyHeader'),
  mainNavbar: document.getElementById('mainNavbar'),
  hamburgerBtn: document.getElementById('hamburgerBtn'),
  mobileNav: document.getElementById('mobileNav'),
  heroSection: document.getElementById('hero'),
  carouselTrack: document.getElementById('carouselTrack'),
  carouselPrev: document.getElementById('carouselPrev'),
  carouselNext: document.getElementById('carouselNext'),
  carouselWrapper: document.getElementById('carouselWrapper'),
  faqList: document.getElementById('faqList'),
  catalogueForm: document.getElementById('catalogueForm'),
  processSteps: document.getElementById('processSteps'),
  processImage: document.getElementById('processImage'),
  zoomPreview: document.getElementById('zoomPreview'),
  zoomPreviewImage: document.getElementById('zoomPreviewImage'),
};

// ============================================
// 1. STICKY HEADER FUNCTIONALITY
// ============================================

/**
 * Manages the sticky header visibility based on scroll position.
 * The header appears when scrolling past the hero section and
 * disappears when scrolling back up.
 */
const StickyHeader = (() => {
  let lastScrollY = 0;
  let heroBottom = 0;
  let ticking = false;

  /**
   * Calculate the bottom position of the hero section
   */
  function updateHeroBottom() {
    if (DOM.heroSection) {
      heroBottom = DOM.heroSection.offsetTop + DOM.heroSection.offsetHeight;
    }
  }

  /**
   * Handle scroll events with requestAnimationFrame for performance
   */
  function onScroll() {
    const currentScrollY = window.scrollY;

    if (!ticking) {
      window.requestAnimationFrame(() => {
        // Show sticky header only when scrolled past hero AND scrolling down
        if (currentScrollY > heroBottom) {
          if (currentScrollY > lastScrollY) {
            // Scrolling DOWN - show sticky header
            DOM.stickyHeader.classList.add('visible');
          } else {
            // Scrolling UP - hide sticky header
            DOM.stickyHeader.classList.remove('visible');
          }
        } else {
          // Above hero section boundary - always hide
          DOM.stickyHeader.classList.remove('visible');
        }

        lastScrollY = currentScrollY;
        ticking = false;
      });

      ticking = true;
    }
  }

  function init() {
    updateHeroBottom();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateHeroBottom);
  }

  return { init };
})();

// ============================================
// 2. MOBILE NAVIGATION
// ============================================

/**
 * Handles mobile menu toggle with smooth animations
 */
const MobileNav = (() => {
  let isOpen = false;

  function toggle() {
    isOpen = !isOpen;

    DOM.hamburgerBtn.classList.toggle('active', isOpen);
    DOM.mobileNav.classList.toggle('active', isOpen);
    DOM.hamburgerBtn.setAttribute('aria-expanded', isOpen);

    // Prevent body scroll when mobile nav is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function close() {
    isOpen = false;
    DOM.hamburgerBtn.classList.remove('active');
    DOM.mobileNav.classList.remove('active');
    DOM.hamburgerBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function init() {
    if (DOM.hamburgerBtn) {
      DOM.hamburgerBtn.addEventListener('click', toggle);
    }

    // Close mobile nav when clicking on links
    const mobileLinks = document.querySelectorAll('.mobile-nav__link, .mobile-nav__cta');
    mobileLinks.forEach(link => {
      link.addEventListener('click', close);
    });
  }

  return { init, close };
})();

// ============================================
// 3. IMAGE CAROUSEL WITH ZOOM
// ============================================

/**
 * Manages the image carousel navigation and zoom preview functionality.
 * - Left/right arrow navigation
 * - Smooth CSS transform transitions
 * - Hover zoom preview that follows the mouse cursor
 */
const Carousel = (() => {
  let currentIndex = 0;
  let cardWidth = 0;
  let gap = 24;
  let visibleCards = 4;
  let totalCards = 0;
  let maxIndex = 0;
  let isZooming = false;

  /**
   * Calculate dimensions based on viewport width
   */
  function calculateDimensions() {
    const wrapper = DOM.carouselWrapper;
    if (!wrapper) return;

    const wrapperWidth = wrapper.offsetWidth;

    // Responsive visible cards
    if (window.innerWidth <= 768) {
      visibleCards = 1;
    } else if (window.innerWidth <= 1024) {
      visibleCards = 3;
    } else {
      visibleCards = 4;
    }

    cardWidth = (wrapperWidth - gap * (visibleCards - 1)) / visibleCards;
    totalCards = DOM.carouselTrack.children.length;
    maxIndex = Math.max(0, totalCards - visibleCards);

    // Update card widths
    const cards = DOM.carouselTrack.querySelectorAll('.carousel__card');
    cards.forEach(card => {
      card.style.flex = `0 0 ${cardWidth}px`;
    });
  }

  /**
   * Slide the carousel to the current index
   */
  function updatePosition() {
    const offset = currentIndex * (cardWidth + gap);
    DOM.carouselTrack.style.transform = `translateX(-${offset}px)`;

    // Update button states
    DOM.carouselPrev.disabled = currentIndex <= 0;
    DOM.carouselNext.disabled = currentIndex >= maxIndex;
  }

  /**
   * Navigate to previous slide
   */
  function prev() {
    if (currentIndex > 0) {
      currentIndex--;
      updatePosition();
    }
  }

  /**
   * Navigate to next slide
   */
  function next() {
    if (currentIndex < maxIndex) {
      currentIndex++;
      updatePosition();
    }
  }

  /**
   * Handle zoom preview on carousel card hover.
   * Shows a magnified version of the image following the cursor.
   */
  function handleZoomEnter(e) {
    const card = e.currentTarget;
    const img = card.querySelector('img');

    if (!img || window.innerWidth <= 768) return;

    isZooming = true;
    DOM.zoomPreviewImage.src = img.src;
    DOM.zoomPreview.classList.add('active');
  }

  function handleZoomMove(e) {
    if (!isZooming) return;

    const card = e.currentTarget;
    const img = card.querySelector('img');
    const rect = card.getBoundingClientRect();

    // Position zoom preview near cursor
    const previewWidth = 280;
    const previewHeight = 280;
    let x = e.clientX + 20;
    let y = e.clientY - previewHeight / 2;

    // Keep preview within viewport bounds
    if (x + previewWidth > window.innerWidth) {
      x = e.clientX - previewWidth - 20;
    }
    if (y < 10) y = 10;
    if (y + previewHeight > window.innerHeight - 10) {
      y = window.innerHeight - previewHeight - 10;
    }

    DOM.zoomPreview.style.left = `${x}px`;
    DOM.zoomPreview.style.top = `${y}px`;

    // Calculate zoom origin based on mouse position within the card
    const percentX = ((e.clientX - rect.left) / rect.width) * 100;
    const percentY = ((e.clientY - rect.top) / rect.height) * 100;
    DOM.zoomPreviewImage.style.transformOrigin = `${percentX}% ${percentY}%`;
  }

  function handleZoomLeave() {
    isZooming = false;
    DOM.zoomPreview.classList.remove('active');
  }

  function init() {
    if (!DOM.carouselTrack) return;

    calculateDimensions();
    updatePosition();

    // Navigation buttons
    DOM.carouselPrev.addEventListener('click', prev);
    DOM.carouselNext.addEventListener('click', next);

    // Zoom hover events on carousel cards
    const cards = DOM.carouselTrack.querySelectorAll('.carousel__card');
    cards.forEach(card => {
      card.addEventListener('mouseenter', handleZoomEnter);
      card.addEventListener('mousemove', handleZoomMove);
      card.addEventListener('mouseleave', handleZoomLeave);
    });

    // Recalculate on resize
    window.addEventListener('resize', () => {
      calculateDimensions();
      updatePosition();
    });
  }

  return { init };
})();

// ============================================
// 4. FAQ ACCORDION
// ============================================

/**
 * Handles FAQ accordion toggle with smooth expand/collapse animations.
 */
const FAQ = (() => {
  function toggleItem(item) {
    const isActive = item.classList.contains('active');
    const answer = item.querySelector('.faq__answer');
    const question = item.querySelector('.faq__question');

    // Close all other items first
    const allItems = DOM.faqList.querySelectorAll('.faq__item');
    allItems.forEach(otherItem => {
      if (otherItem !== item) {
        otherItem.classList.remove('active');
        const otherQuestion = otherItem.querySelector('.faq__question');
        if (otherQuestion) otherQuestion.setAttribute('aria-expanded', 'false');
      }
    });

    // Toggle current item
    if (isActive) {
      item.classList.remove('active');
      question.setAttribute('aria-expanded', 'false');
    } else {
      item.classList.add('active');
      question.setAttribute('aria-expanded', 'true');
    }
  }

  function init() {
    if (!DOM.faqList) return;

    const questions = DOM.faqList.querySelectorAll('.faq__question');
    questions.forEach(question => {
      question.addEventListener('click', () => {
        const item = question.closest('.faq__item');
        if (item) toggleItem(item);
      });
    });
  }

  return { init };
})();

// ============================================
// 5. MANUFACTURING PROCESS TABS
// ============================================

/**
 * Manages the manufacturing process step selector.
 * Each step shows a different phase of the manufacturing process.
 */
const ProcessTabs = (() => {
  const processImages = [
    'assets/images/manufacturing-process.png',
    'assets/images/manufacturing-process.png',
    'assets/images/manufacturing-process.png',
    'assets/images/manufacturing-process.png',
    'assets/images/manufacturing-process.png',
    'assets/images/manufacturing-process.png',
  ];

  function setActiveStep(index) {
    if (!DOM.processSteps) return;

    const steps = DOM.processSteps.querySelectorAll('.process__step');
    steps.forEach((step, i) => {
      step.classList.toggle('active', i === index);
    });

    // Update image with fade effect
    if (DOM.processImage) {
      DOM.processImage.style.opacity = '0';
      setTimeout(() => {
        DOM.processImage.src = processImages[index] || processImages[0];
        DOM.processImage.style.opacity = '1';
      }, 200);
    }
  }

  function init() {
    if (!DOM.processSteps) return;

    // Add transition for process image
    if (DOM.processImage) {
      DOM.processImage.style.transition = 'opacity 0.3s ease';
    }

    const steps = DOM.processSteps.querySelectorAll('.process__step');
    steps.forEach((step, index) => {
      step.addEventListener('click', () => setActiveStep(index));
    });
  }

  return { init };
})();

// ============================================
// 6. SCROLL ANIMATIONS (Intersection Observer)
// ============================================

/**
 * Uses Intersection Observer to trigger fade-in animations
 * when elements enter the viewport.
 */
const ScrollAnimations = (() => {
  function init() {
    const fadeElements = document.querySelectorAll('.fade-in');

    if (!fadeElements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Unobserve after animation triggers (performance)
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    fadeElements.forEach(el => observer.observe(el));
  }

  return { init };
})();

// ============================================
// 7. CATALOGUE FORM
// ============================================

/**
 * Handles the catalogue request form submission.
 */
const CatalogueForm = (() => {
  function handleSubmit(e) {
    e.preventDefault();

    const email = document.getElementById('catalogueEmail');
    if (!email || !email.value) return;

    // Visual feedback
    const submitBtn = document.getElementById('catalogueSubmit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    // Simulate submission
    setTimeout(() => {
      submitBtn.textContent = '✓ Catalogue Requested!';
      submitBtn.style.background = '#059669';

      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.background = '';
        submitBtn.disabled = false;
        email.value = '';
      }, 2500);
    }, 1000);
  }

  function init() {
    if (DOM.catalogueForm) {
      DOM.catalogueForm.addEventListener('submit', handleSubmit);
    }
  }

  return { init };
})();

// ============================================
// 8. SMOOTH SCROLL FOR ANCHOR LINKS
// ============================================

/**
 * Enables smooth scrolling for all anchor links that reference
 * sections within the page.
 */
const SmoothScroll = (() => {
  function init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();

          // Close mobile nav if open
          MobileNav.close();

          const offsetTop = target.offsetTop - 80;
          window.scrollTo({
            top: offsetTop,
            behavior: 'smooth',
          });
        }
      });
    });
  }

  return { init };
})();

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize all modules when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
  StickyHeader.init();
  MobileNav.init();
  Carousel.init();
  FAQ.init();
  ProcessTabs.init();
  ScrollAnimations.init();
  CatalogueForm.init();
  SmoothScroll.init();

  // Log initialization
  console.log('[Gushwork] All modules initialized successfully.');
});
