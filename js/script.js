(function () {
  'use strict';

  var DUMMY_WHATSAPP = '919846664317';
  var DUMMY_EMAIL = 'hello@ajblends.example';
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!reducedMotion && 'IntersectionObserver' in window) {
    document.body.classList.add('reveal-ready');
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  }

  if (!reducedMotion) {
    var parallaxItems = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    var ticking = false;
    function updateParallax() {
      var vh = window.innerHeight;
      parallaxItems.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0;
        var shift = ((rect.top + rect.height / 2) - vh / 2) * speed;
        var base = el.classList.contains('hero-bg') ? ' scale(1.06)' : '';
        el.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0)' + base;
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateParallax); }
    }, { passive: true });
    window.addEventListener('resize', updateParallax);
    updateParallax();
  }

  var header = document.getElementById('siteHeader');
  var menuToggle = document.getElementById('menuToggle');
  var nav = document.getElementById('primaryNav');
  var toast = document.getElementById('toast');
  var toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 3200);
  }

  function setMenu(open) {
    header.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  menuToggle.addEventListener('click', function () {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      if (header.classList.contains('menu-open')) setMenu(false);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && header.classList.contains('menu-open')) setMenu(false);
  });

  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('.nav-link'));
  var sections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (section) { observer.observe(section); });
  }

  var filterButtons = document.querySelectorAll('.filter-btn');
  var serviceGroups = document.querySelectorAll('.service-group');
  function setGroupOpen(group, open) {
    var head = group.querySelector('.service-group-head');
    var body = group.querySelector('.service-group-body');
    if (!head || !body) return;
    head.setAttribute('aria-expanded', String(open));
    body.hidden = !open;
  }
  serviceGroups.forEach(function (group) {
    var head = group.querySelector('.service-group-head');
    if (head) {
      head.addEventListener('click', function () {
        setGroupOpen(group, head.getAttribute('aria-expanded') !== 'true');
      });
    }
  });
  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.getAttribute('data-filter');
      filterButtons.forEach(function (btn) { btn.classList.toggle('active', btn === button); });
      serviceGroups.forEach(function (group) {
        var match = filter === 'all' || group.getAttribute('data-category') === filter;
        group.hidden = !match;
        setGroupOpen(group, filter !== 'all' && match);
      });
    });
  });

  var form = document.getElementById('enquiryForm');
  var formError = document.getElementById('formError');
  var successPanel = document.getElementById('enquirySuccess');
  var whatsappBtn = document.getElementById('whatsappBtn');
  var emailBtn = document.getElementById('emailBtn');
  var copyBtn = document.getElementById('copyBtn');
  var editBtn = document.getElementById('editEnquiryBtn');
  var enquiryText = '';

  document.querySelectorAll('.service-link').forEach(function (button) {
    button.addEventListener('click', function () {
      var service = button.getAttribute('data-service');
      var matches = form.querySelectorAll('input[name="services"]');
      var found = false;
      matches.forEach(function (checkbox) {
        if (checkbox.value === service) {
          checkbox.checked = true;
          found = true;
        }
      });
      if (found) {
        var picker = document.getElementById('servicesPicker');
        if (picker) picker.open = true;
        showToast(service + ' added to your enquiry');
      }
      document.getElementById('enquiry').scrollIntoView({ behavior: 'smooth' });
    });
  });

  function getFormState() {
    var data = new FormData(form);
    var services = data.getAll('services');
    var fields = [
      ['Name', data.get('fullName')],
      ['Phone', data.get('phone')],
      ['Email', data.get('email')],
      ['Event Type', data.get('eventType')],
      ['Preferred Date', data.get('eventDate')],
      ['Approx. Guests', data.get('guestCount')],
      ['Services', services.join(', ')],
      ['Message', data.get('message')]
    ];
    var lines = ['AJ Blends Event Enquiry'];
    fields.forEach(function (pair) {
      if (pair[1] && String(pair[1]).trim()) lines.push(pair[0] + ': ' + String(pair[1]).trim());
    });
    return { text: lines.join('\n'), eventType: data.get('eventType') || 'Event' };
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    formError.hidden = true;
    var name = document.getElementById('fullName').value.trim();
    var phone = document.getElementById('phone').value.trim();
    var email = document.getElementById('email').value.trim();
    var digits = phone.replace(/\D/g, '');

    if (!name) {
      formError.textContent = 'Please enter your name.';
      formError.hidden = false;
      document.getElementById('fullName').focus();
      return;
    }
    if (digits.length < 10) {
      formError.textContent = 'Please enter a valid phone number with at least 10 digits.';
      formError.hidden = false;
      document.getElementById('phone').focus();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formError.textContent = 'Please enter a valid email address.';
      formError.hidden = false;
      document.getElementById('email').focus();
      return;
    }

    enquiryText = getFormState().text;
    var type = getFormState().eventType;
    whatsappBtn.href = 'https://wa.me/' + DUMMY_WHATSAPP + '?text=' + encodeURIComponent(enquiryText);
    emailBtn.href = 'mailto:' + DUMMY_EMAIL + '?subject=' + encodeURIComponent('AJ Blends Enquiry - ' + type) + '&body=' + encodeURIComponent(enquiryText);

    form.hidden = true;
    successPanel.hidden = false;
    showToast('Enquiry ready to send');
  });

  editBtn.addEventListener('click', function () {
    successPanel.hidden = true;
    form.hidden = false;
    document.getElementById('fullName').focus();
  });

  copyBtn.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(enquiryText).then(function () {
        showToast('Enquiry details copied');
      }).catch(function () {
        showToast('Copy unavailable — please use WhatsApp or Email');
      });
    } else {
      showToast('Copy unavailable — please use WhatsApp or Email');
    }
  });

  document.querySelectorAll('[data-placeholder-link]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      showToast('Add your ' + link.getAttribute('data-placeholder-link') + ' link in index.html');
    });
  });

  document.querySelectorAll('[data-dummy-contact]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      showToast('Demo contact — replace it in index.html and js/script.js');
    });
  });

  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightboxImage');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var currentIndex = 0;

  function showImage(index) {
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentIndex];
    lightboxImage.src = item.getAttribute('data-src');
    lightboxImage.alt = item.querySelector('img').alt;
    lightboxCaption.textContent = item.getAttribute('data-caption');
  }

  function openLightbox(index) {
    showImage(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('lightboxClose').focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  galleryItems.forEach(function (item, index) {
    item.addEventListener('click', function () { openLightbox(index); });
  });
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', function () { showImage(currentIndex - 1); });
  document.getElementById('lightboxNext').addEventListener('click', function () { showImage(currentIndex + 1); });
  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function (event) {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showImage(currentIndex - 1);
    if (event.key === 'ArrowRight') showImage(currentIndex + 1);
  });

  var mobileBar = document.querySelector('.mobile-action-bar');
  var enquirySection = document.getElementById('enquiry');
  if (mobileBar && enquirySection && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      mobileBar.classList.toggle('hidden-at-form', entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(enquirySection);
  }

  var eventsRail = document.getElementById('eventsRail');
  var eventsSlides = eventsRail ? Array.prototype.slice.call(eventsRail.querySelectorAll('.event-slide')) : [];
  var eventsDots = Array.prototype.slice.call(document.querySelectorAll('.events-dot'));
  var eventsCounter = document.getElementById('eventsCounter');
  var eventsPrev = document.getElementById('eventsPrev');
  var eventsNext = document.getElementById('eventsNext');
  var activeEvent = 0;

  function setActiveEvent(index) {
    activeEvent = Math.max(0, Math.min(eventsSlides.length - 1, index));
    if (eventsCounter) eventsCounter.textContent = String(activeEvent + 1).padStart(2, '0') + ' / ' + String(eventsSlides.length).padStart(2, '0');
    eventsDots.forEach(function (dot, i) { dot.classList.toggle('active', i === activeEvent); });
    if (eventsPrev) eventsPrev.disabled = activeEvent === 0;
    if (eventsNext) eventsNext.disabled = activeEvent === eventsSlides.length - 1;
  }

  function goToEvent(index) {
    if (!eventsRail || !eventsSlides[index]) return;
    eventsRail.scrollTo({ left: eventsSlides[index].offsetLeft - eventsRail.offsetLeft, behavior: reducedMotion ? 'auto' : 'smooth' });
    setActiveEvent(index);
  }

  var eventsTimer;
  function stopEventsAuto() { clearInterval(eventsTimer); }
  function startEventsAuto() {
    if (reducedMotion || eventsSlides.length < 2) return;
    stopEventsAuto();
    eventsTimer = setInterval(function () {
      goToEvent((activeEvent + 1) % eventsSlides.length);
    }, 3000);
  }

  if (eventsRail && eventsSlides.length) {
    setActiveEvent(0);
    var railTicking = false;
    eventsRail.addEventListener('scroll', function () {
      if (railTicking) return;
      railTicking = true;
      requestAnimationFrame(function () {
        var nearest = 0;
        var best = Infinity;
        eventsSlides.forEach(function (slide, i) {
          var distance = Math.abs(slide.offsetLeft - eventsRail.offsetLeft - eventsRail.scrollLeft);
          if (distance < best) { best = distance; nearest = i; }
        });
        setActiveEvent(nearest);
        railTicking = false;
      });
    }, { passive: true });
    if (eventsPrev) eventsPrev.addEventListener('click', function () { goToEvent(activeEvent - 1); startEventsAuto(); });
    if (eventsNext) eventsNext.addEventListener('click', function () { goToEvent(activeEvent + 1); startEventsAuto(); });
    eventsDots.forEach(function (dot) {
      dot.addEventListener('click', function () { goToEvent(parseInt(dot.getAttribute('data-index'), 10) || 0); startEventsAuto(); });
    });
    eventsRail.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { event.preventDefault(); goToEvent(activeEvent + 1); startEventsAuto(); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); goToEvent(activeEvent - 1); startEventsAuto(); }
    });
    eventsRail.addEventListener('mouseenter', stopEventsAuto);
    eventsRail.addEventListener('mouseleave', startEventsAuto);
    eventsRail.addEventListener('touchstart', stopEventsAuto, { passive: true });
    eventsRail.addEventListener('touchend', startEventsAuto, { passive: true });
    eventsRail.addEventListener('focusin', stopEventsAuto);
    eventsRail.addEventListener('focusout', startEventsAuto);
    startEventsAuto();
  }

  document.getElementById('year').textContent = String(new Date().getFullYear());
})();
