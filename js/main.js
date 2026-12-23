// Granite Hills Baseball - Main JavaScript

// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', function () {
  const hamburger = document.getElementById('hamburger');
  const mainNav = document.getElementById('mainNav');

  if (hamburger && mainNav) {
    const groups = mainNav.querySelectorAll('.nav-group');

    function closeGroups(except) {
      groups.forEach(function (group) {
        if (group === except) return;
        group.classList.remove('open');
        group.querySelector('.nav-group-toggle').setAttribute('aria-expanded', 'false');
      });
    }

    // The open menu never runs past the bottom of the screen; it scrolls instead.
    function fitMenu() {
      if (!mainNav.classList.contains('open')) return;
      mainNav.style.maxHeight = (window.innerHeight - mainNav.getBoundingClientRect().top) + 'px';
    }

    function setMenu(open) {
      mainNav.classList.toggle('open', open);
      document.documentElement.classList.toggle('nav-open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) fitMenu();
      else closeGroups();
    }

    hamburger.addEventListener('click', function () {
      setMenu(!mainNav.classList.contains('open'));
    });

    groups.forEach(function (group) {
      const toggle = group.querySelector('.nav-group-toggle');
      toggle.addEventListener('click', function () {
        const open = !group.classList.contains('open');
        closeGroups(group);
        group.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
      });
    });

    // Close nav when clicking a link (mobile)
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });

    // Close with Escape or a click anywhere outside the menu
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (mainNav.classList.contains('open')) {
        setMenu(false);
        hamburger.focus();
      } else {
        closeGroups();
      }
    });
    document.addEventListener('click', function (e) {
      if (mainNav.contains(e.target) || hamburger.contains(e.target)) return;
      if (mainNav.classList.contains('open')) setMenu(false);
      else closeGroups();
    });
    window.addEventListener('resize', function () {
      if (getComputedStyle(hamburger).display === 'none') setMenu(false);
      else fitMenu();
    });
  }

  // ===== Scroll Reveal Animations =====
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    // Fallback: just show everything
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  // ===== Count-up Animation for Stat Numbers =====
  const countEls = document.querySelectorAll('.count-up');
  if (countEls.length && 'IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    countEls.forEach(function (el) { countObserver.observe(el); });
  }
});

// Count-up helper: animates numeric content toward its final value.
// Supports integers, decimals, and strings with suffixes like "+".
function animateCount(el) {
  const target = el.getAttribute('data-target');
  if (!target) return;
  const isDecimal = target.indexOf('.') !== -1;
  const suffix = el.getAttribute('data-suffix') || '';
  const num = parseFloat(target);
  if (isNaN(num)) return;
  const duration = 1200;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    // ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = num * eased;
    el.textContent = (isDecimal ? current.toFixed(num < 10 ? 3 : 2) : Math.round(current)) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(tick);
}

// Contact Form Handler
function handleContact(e) {
  e.preventDefault();
  var form = document.getElementById('contactForm');
  var name = form.querySelector('#name').value;
  alert('Thanks, ' + name + '! Your message has been sent. We\'ll get back to you soon.');
  form.reset();
  return false;
}

// Header: compacts and goes more opaque once the page is scrolled
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// Time-limited notices: anything with data-expires is removed once that moment has passed.
// While a meeting notice (data-meeting) is still live, the Sign Up tab in the menu pulses.
(function () {
  var now = Date.now();
  var live = false;
  document.querySelectorAll('[data-expires]').forEach(function (el) {
    var t = Date.parse(el.getAttribute('data-expires'));
    if (!isNaN(t) && now >= t) el.remove();
    else if (el.hasAttribute('data-meeting')) live = true;
  });
  if (live) document.documentElement.classList.add('meeting-live');

  // "Show Me the Tab": scroll to the top and light up the real Sign Up tab,
  // opening the phone menu first when the menu is collapsed.
  document.querySelectorAll('[data-show-signup]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var tab = document.querySelector('.main-nav a.nav-signup');
      if (!tab) return;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      var nav = document.getElementById('mainNav');
      var burger = document.getElementById('hamburger');
      if (burger && nav && getComputedStyle(burger).display !== 'none' && !nav.classList.contains('open')) {
        burger.click();
      }
      tab.classList.remove('show-me');
      void tab.offsetWidth; // restart the animation on repeat clicks
      tab.classList.add('show-me');
      clearTimeout(tab._showMeTimer);
      tab._showMeTimer = setTimeout(function () { tab.classList.remove('show-me'); }, 6000);
    });
  });
})();

// Keep the footer copyright year current.
(function () {
  var p = document.querySelector('.footer-bottom p');
  if (p) p.textContent = p.textContent.replace(/\b20\d\d\b/, String(Math.max(2026, new Date().getFullYear())));
})();
