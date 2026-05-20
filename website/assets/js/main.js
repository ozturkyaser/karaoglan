/* ==========================================================================
   main.js — Navigation, Mega-Menue, Mobile-Menue, Akkordeon,
   Sticky-Header, Scroll-Reveal
   Vanilla JS, keine Abhaengigkeiten. Bezug: 02-Designsystem.md Abschnitt 5, 8
   ========================================================================== */
(function () {
  'use strict';

  /* JS-Verfuegbarkeit markieren (CSS-Fallbacks) */
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');

  var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------------------
     1. STICKY-HEADER — Verschlanken + Schatten beim Scrollen
     ---------------------------------------------------------------------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 80) {
        header.classList.add('is-stuck');
      } else {
        header.classList.remove('is-stuck');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ----------------------------------------------------------------------
     2. MEGA-MENUE (Desktop) — "Leistungen"
     Oeffnet bei Hover und bei Klick/Tastatur; schliesst bei Blur/ESC/Outside
     ---------------------------------------------------------------------- */
  var megaItem = document.querySelector('.main-nav__item--mega');
  if (megaItem) {
    var megaTrigger = megaItem.querySelector('.main-nav__trigger');
    var closeTimer = null;

    var openMega = function () {
      window.clearTimeout(closeTimer);
      megaItem.classList.add('is-open');
      if (megaTrigger) megaTrigger.setAttribute('aria-expanded', 'true');
    };
    var closeMega = function () {
      megaItem.classList.remove('is-open');
      if (megaTrigger) megaTrigger.setAttribute('aria-expanded', 'false');
    };
    var closeMegaDelayed = function () {
      closeTimer = window.setTimeout(closeMega, 120);
    };

    megaItem.addEventListener('mouseenter', openMega);
    megaItem.addEventListener('mouseleave', closeMegaDelayed);

    if (megaTrigger) {
      megaTrigger.addEventListener('click', function (e) {
        e.preventDefault();
        if (megaItem.classList.contains('is-open')) {
          closeMega();
        } else {
          openMega();
        }
      });
    }

    /* ESC schliesst, Fokus zurueck auf Trigger */
    megaItem.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && megaItem.classList.contains('is-open')) {
        closeMega();
        if (megaTrigger) megaTrigger.focus();
      }
    });

    /* Klick ausserhalb schliesst */
    document.addEventListener('click', function (e) {
      if (megaItem.classList.contains('is-open') && !megaItem.contains(e.target)) {
        closeMega();
      }
    });

    /* Fokus verlaesst Menue (Tab) -> schliessen */
    megaItem.addEventListener('focusout', function (e) {
      if (!megaItem.contains(e.relatedTarget)) {
        closeMega();
      }
    });
  }

  /* ----------------------------------------------------------------------
     3. MOBILE NAVIGATION — Vollflaechen-Overlay mit Fokus-Falle
     ---------------------------------------------------------------------- */
  var burger = document.querySelector('.burger');
  var mobileNav = document.querySelector('.mobile-nav');

  if (burger && mobileNav) {
    var navCloseBtn = mobileNav.querySelector('.mobile-nav__close');
    var lastFocused = null;

    var getFocusable = function () {
      return mobileNav.querySelectorAll(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
      );
    };

    var openNav = function () {
      lastFocused = document.activeElement;
      mobileNav.classList.add('is-open');
      mobileNav.setAttribute('aria-hidden', 'false');
      burger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('nav-open');
      if (navCloseBtn) navCloseBtn.focus();
    };
    var closeNav = function () {
      mobileNav.classList.remove('is-open');
      mobileNav.setAttribute('aria-hidden', 'true');
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    burger.addEventListener('click', openNav);
    if (navCloseBtn) navCloseBtn.addEventListener('click', closeNav);

    mobileNav.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeNav();
        return;
      }
      if (e.key === 'Tab') {
        var focusable = getFocusable();
        if (focusable.length === 0) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    /* Untermenue-Akkordeons im Mobil-Overlay */
    var subToggles = mobileNav.querySelectorAll('.mobile-nav__sub-toggle');
    subToggles.forEach(function (toggle) {
      toggle.addEventListener('click', function () {
        var expanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!expanded));
        var panel = document.getElementById(toggle.getAttribute('aria-controls'));
        if (panel) panel.classList.toggle('is-open', !expanded);
      });
    });

    /* Beim Wechsel zu Desktop-Breite Overlay schliessen */
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) {
      if (e.matches && mobileNav.classList.contains('is-open')) {
        closeNav();
      }
    });
  }

  /* ----------------------------------------------------------------------
     4. AKKORDEON — Leistungs-Detailseiten (mehrere offen erlaubt)
     ---------------------------------------------------------------------- */
  var accordionTriggers = document.querySelectorAll('.accordion__trigger');
  accordionTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      var panel = document.getElementById(trigger.getAttribute('aria-controls'));
      if (panel) panel.classList.toggle('is-open', !expanded);
    });
  });

  /* ----------------------------------------------------------------------
     5. SCROLL-REVEAL — Sektionen sanft einblenden (einmalig, gestaffelt)
     ---------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var delay = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);
            window.setTimeout(function () { el.classList.add('is-visible'); }, delay);
            observer.unobserve(el);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(function (el) { observer.observe(el); });
    }
  }

  /* ----------------------------------------------------------------------
     6. AKTUELLES JAHR im Footer
     ---------------------------------------------------------------------- */
  var yearEl = document.querySelector('[data-current-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ----------------------------------------------------------------------
     7. KONTAKT/TERMIN-TABS (Kontaktseite)
     ---------------------------------------------------------------------- */
  var tabList = document.querySelector('[data-form-tabs]');
  if (tabList) {
    var tabs = tabList.querySelectorAll('[role="tab"]');
    var activateTab = function (tab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
    };
    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { activateTab(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
        if (e.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (next) {
          e.preventDefault();
          activateTab(next);
          next.focus();
        }
      });
    });

    /* Bei #termin im URL-Hash direkt den Terminanfrage-Tab aktivieren und,
       falls der Hash erst nachtraeglich gesetzt wird (Klick auf "Termin
       anfragen", waehrend man bereits auf kontakt.html ist), zur Sektion
       scrollen. Behebt Audit F-1/F-2. */
    var terminAnchor = document.getElementById('termin');

    var openTerminTab = function (doScroll) {
      var termTab = tabList.querySelector('[data-tab="termin"]');
      if (termTab) activateTab(termTab);
      if (doScroll && terminAnchor) {
        terminAnchor.scrollIntoView({
          behavior: REDUCED_MOTION ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    };

    /* Initialer Seitenaufruf mit #termin (z. B. von einer anderen Seite) */
    if (window.location.hash === '#termin') {
      openTerminTab(false);
    }

    /* Hash aendert sich, ohne dass die Seite neu geladen wird */
    window.addEventListener('hashchange', function () {
      if (window.location.hash === '#termin') {
        openTerminTab(true);
      }
    });
  }
})();
