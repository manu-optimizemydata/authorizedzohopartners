(function () {
  'use strict';

  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');
  const navLinks = document.querySelectorAll('.nav__link');
  const mobileNavMq = window.matchMedia('(max-width: 1100px)');

  function placeNav() {
    if (!nav || !header) return;
    const headerInner = header.querySelector('.header__inner');
    if (mobileNavMq.matches) {
      if (nav.parentElement !== document.body) {
        document.body.appendChild(nav);
      }
      return;
    }
    if (headerInner && nav.parentElement !== headerInner) {
      headerInner.insertBefore(nav, navToggle || null);
    }
  }

  const navMoreGroups = document.querySelectorAll('.nav__more');

  function closeMore() {
    navMoreGroups.forEach(function (group) {
      group.classList.remove('is-open');
      const btn = group.querySelector('.nav__more-btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function closeNav() {
    if (!navToggle || !nav) return;
    navToggle.classList.remove('active');
    nav.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    document.body.style.overflow = '';
    closeMore();
  }

  // Header scroll effect
  function handleScroll() {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile navigation toggle
  placeNav();
  if (typeof mobileNavMq.addEventListener === 'function') {
    mobileNavMq.addEventListener('change', function () {
      closeNav();
      placeNav();
    });
  }

  if (navToggle && nav) {
  navToggle.addEventListener('click', function () {
    const isOpen = nav.classList.toggle('active');
    navToggle.classList.toggle('active', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.classList.toggle('nav-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  }

  // Close mobile nav on link click
  navLinks.forEach(function (link) {
    link.addEventListener('click', closeNav);
  });

  navMoreGroups.forEach(function (group) {
    const btn = group.querySelector('.nav__more-btn');
    if (!btn) return;
    btn.addEventListener('click', function (event) {
      event.stopPropagation();
      const willOpen = !group.classList.contains('is-open');
      closeMore();
      if (willOpen) {
        group.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
  if (navMoreGroups.length) {
    document.addEventListener('click', function (event) {
      const inside = Array.prototype.some.call(navMoreGroups, function (group) {
        return group.contains(event.target);
      });
      if (!inside) closeMore();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMore();
    });
  }

  // Scroll CTA buttons to hero enquiry form
  const formScrollLinks = document.querySelectorAll('.js-scroll-to-form');
  const enquiryFormCard = document.getElementById('enquiry-form');
  const nameInput = document.getElementById('name');

  function scrollToEnquiryForm() {
    if (!enquiryFormCard) return;

    enquiryFormCard.scrollIntoView({ behavior: 'smooth', block: 'center' });

    window.setTimeout(function () {
      enquiryFormCard.classList.add('hero__form-card--highlight');
      if (nameInput && !nameInput.disabled) {
        nameInput.focus({ preventScroll: true });
      }
      window.setTimeout(function () {
        enquiryFormCard.classList.remove('hero__form-card--highlight');
      }, 2000);
    }, 500);
  }

  formScrollLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      closeNav();
      scrollToEnquiryForm();
    });
  });

  if (window.location.hash === '#enquiry-form') {
    window.setTimeout(scrollToEnquiryForm, 300);
  }

  // Hero "Read more" on mobile
  const heroReadMore = document.getElementById('heroReadMore');
  const heroExpandable = document.getElementById('heroExpandable');

  if (heroReadMore && heroExpandable) {
    heroReadMore.addEventListener('click', function () {
      const expanded = heroReadMore.getAttribute('aria-expanded') === 'true';
      heroReadMore.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      heroExpandable.hidden = expanded;
      heroReadMore.textContent = expanded ? 'Read more' : 'Read less';
    });
  }

  // Service cards — expand details on mobile
  document.querySelectorAll('.service-card__toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const card = btn.closest('.service-card');
      if (!card) return;
      const expanded = card.classList.toggle('service-card--expanded');
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      btn.textContent = expanded ? 'Hide details' : 'View details';
    });
  });

  // FAQ — show remaining questions on mobile
  const faqShowMore = document.getElementById('faqShowMore');
  const faqList = document.querySelector('.faq-list');

  if (faqShowMore && faqList) {
    faqShowMore.addEventListener('click', function () {
      faqList.classList.add('faq-list--expanded');
      faqShowMore.setAttribute('aria-expanded', 'true');
      faqShowMore.hidden = true;
      requestAnimationFrame(measureSections);
    });
  }

  // Sticky mobile CTA bar after scrolling past hero
  const mobileCtaBar = document.getElementById('mobileCtaBar');
  const heroSection = document.getElementById('hero');
  const mobileMq = window.matchMedia('(max-width: 768px)');

  let heroHeight = 0;

  function measureHero() {
    heroHeight = heroSection ? heroSection.offsetHeight : 0;
  }

  function updateMobileCtaBar() {
    if (!mobileCtaBar || !heroSection) return;

    if (!mobileMq.matches) {
      mobileCtaBar.hidden = true;
      document.body.classList.remove('has-mobile-cta');
      return;
    }

    const pastHero = window.scrollY > heroHeight * 0.5;
    mobileCtaBar.hidden = !pastHero;
    document.body.classList.toggle('has-mobile-cta', pastHero);
  }

  window.addEventListener('scroll', updateMobileCtaBar, { passive: true });
  mobileMq.addEventListener('change', function () {
    measureHero();
    updateMobileCtaBar();
  });

  // Scroll reveal animation
  const revealElements = document.querySelectorAll(
    '.section__header, .service-card, .industry-card, .journey-step, .why-zoho__grid, .why-us__grid, .cta__inner, .problem-card, .faq-list, .case-study-teaser, .cs-section, .cs-quote, .cs-category-grid, .cs-category-list, .erp-problem-card, .erp-module-card, .erp-cap-card, .erp-phase, .erp-why-card'
  );

  revealElements.forEach(function (el) {
    el.classList.add('reveal');
  });

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach(function (el) {
    observer.observe(el);
  });

  // Active nav link highlighting
  const sections = document.querySelectorAll('section[id]');

  let sectionBoxes = [];

  function measureSections() {
    sectionBoxes = Array.prototype.map.call(sections, function (section) {
      return {
        id: section.getAttribute('id'),
        top: section.offsetTop,
        height: section.offsetHeight
      };
    });
  }

  function highlightNav() {
    const scrollY = window.scrollY + 100;

    sectionBoxes.forEach(function (section) {
      const sectionTop = section.top;
      const sectionHeight = section.height;
      const sectionId = section.id;

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navLinks.forEach(function (link) {
          link.classList.remove('nav__link--active');
          if (link.getAttribute('href') === '#' + sectionId) {
            link.classList.add('nav__link--active');
          }
        });
        if (navMoreBtn) {
          const current = navMore && navMore.querySelector('.nav__link--active');
          navMoreBtn.classList.toggle('nav__link--active', Boolean(current));
        }
      }
    });
  }

  window.addEventListener('scroll', highlightNav, { passive: true });
  window.addEventListener('resize', function () {
    measureHero();
    measureSections();
  });
  requestAnimationFrame(function () {
    measureHero();
    measureSections();
    updateMobileCtaBar();
  });

  // Hero contact form → Brevo API (via server)
  const heroForm = document.getElementById('heroForm');
  const formFeedback = document.getElementById('formFeedback');
  const formFields = document.getElementById('formFields');
  const formSubmitBtn = document.getElementById('formSubmitBtn');

  function showFormFeedback(type, message) {
    if (!formFeedback) return;
    formFeedback.hidden = false;
    formFeedback.className = 'form-feedback form-feedback--' + type;
    formFeedback.textContent = message;
  }

  function clearFormFeedback() {
    if (!formFeedback) return;
    formFeedback.hidden = true;
    formFeedback.textContent = '';
    formFeedback.className = 'form-feedback';
  }

  if (heroForm) {
    heroForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      clearFormFeedback();

      if (!heroForm.checkValidity()) {
        heroForm.reportValidity();
        return;
      }

      const payload = {
        name: document.getElementById('name').value.trim(),
        company: document.getElementById('company').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        message: document.getElementById('message').value.trim(),
      };

      if (formSubmitBtn) {
        formSubmitBtn.disabled = true;
        formSubmitBtn.textContent = 'Submitting...';
      }

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Submission failed. Please try again.');
        }

        showFormFeedback('success', result.message);
        heroForm.reset();

        if (formFields) {
          formFields.hidden = true;
        }
      } catch (error) {
        showFormFeedback('error', error.message || 'Something went wrong. Please try again.');
      } finally {
        if (formSubmitBtn) {
          formSubmitBtn.disabled = false;
          formSubmitBtn.textContent = 'Submit Enquiry';
        }
      }
    });
  }

  // Consultation booking form
  const consultationForm = document.getElementById('consultationForm');
  const consultationFeedback = document.getElementById('consultationFeedback');
  const consultationFields = document.getElementById('consultationFields');
  const consultationSubmitBtn = document.getElementById('consultationSubmitBtn');

  if (consultationForm) {
    function showConsultationFeedback(type, message) {
      if (!consultationFeedback) return;
      consultationFeedback.hidden = false;
      consultationFeedback.className = 'form-feedback form-feedback--' + type;
      consultationFeedback.textContent = message;
      consultationFeedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    consultationForm.addEventListener('submit', async function (event) {
      event.preventDefault();

      if (consultationFeedback) {
        consultationFeedback.hidden = true;
        consultationFeedback.textContent = '';
        consultationFeedback.className = 'form-feedback';
      }

      if (!consultationForm.checkValidity()) {
        consultationForm.reportValidity();
        return;
      }

      const payload = {
        name: document.getElementById('consultName').value.trim(),
        company: document.getElementById('consultCompany').value.trim(),
        email: document.getElementById('consultEmail').value.trim(),
        phone: document.getElementById('consultPhone').value.trim(),
        requirement: document.getElementById('consultRequirement').value.trim(),
        currentTools: document.getElementById('consultTools').value.trim(),
        preferredDate: document.getElementById('consultDate').value,
        preferredTime: document.getElementById('consultTime').value,
      };

      if (consultationSubmitBtn) {
        consultationSubmitBtn.disabled = true;
        consultationSubmitBtn.textContent = 'Submitting...';
      }

      try {
        const response = await fetch('/api/consultation-booking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const contentType = response.headers.get('content-type') || '';
        let result = null;

        if (contentType.includes('application/json')) {
          result = await response.json();
        } else {
          throw new Error('Unable to reach the booking server. Please email manu@optimizemydata.com with your details.');
        }

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Submission failed. Please try again.');
        }

        showConsultationFeedback('success', result.message);
        consultationForm.reset();

        if (consultationFields) {
          consultationFields.hidden = true;
        }
      } catch (error) {
        showConsultationFeedback('error', error.message || 'Something went wrong. Please try again or email manu@optimizemydata.com.');
      } finally {
        if (consultationSubmitBtn) {
          consultationSubmitBtn.disabled = false;
          consultationSubmitBtn.textContent = 'Submit Booking Request';
        }
      }
    });
  }
})();
