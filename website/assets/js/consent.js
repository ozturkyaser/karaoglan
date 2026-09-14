/* ==========================================================================
   consent.js — Consent-Banner (TDDDG/DSGVO) + 2-Klick-Maps
   Bezug: 02-Designsystem.md Abschnitt 5.12 / 5.2 (Audit D-1, R-1, A-2)

   Die statische Website setzt selbst KEINE Tracking-/Marketing-Cookies.
   Es gibt genau einen einwilligungsfreien Sachverhalt (Speichern der
   Entscheidung in localStorage) und genau einen optionalen, einwilligungs-
   pflichtigen Dienst: die Google-Maps-Karte auf der Kontaktseite.

   Banner-Zustaende:
     A (initial)  — Erstbesuch: zwei gleichwertige Buttons.
     B (settings) — ueber den Footer-Button "Cookie-Einstellungen" erreichbar:
                    detaillierte, jederzeit aenderbare Auswahl + Schliessen.

   Speicher-Schluessel (localStorage, keine Cookies, keine Drittuebertragung):
     karaoglan_consent = 'all' | 'necessary'   (Banner-Entscheidung)
     karaoglan_maps    = 'granted'             (Maps-Freigabe; nur bei 'all')
     karaoglan_consent_date = ISO-Datum        (Nachvollziehbarkeit)
   ========================================================================== */
(function () {
  'use strict';

  var STORE_CONSENT = 'karaoglan_consent';
  var STORE_MAPS = 'karaoglan_maps';
  var STORE_DATE = 'karaoglan_consent_date';

  var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getStore(key) {
    try { return window.localStorage.getItem(key); }
    catch (e) { return null; }
  }
  function setStore(key, value) {
    try { window.localStorage.setItem(key, value); }
    catch (e) { /* localStorage nicht verfuegbar — Banner erscheint erneut */ }
  }

  /* ----------------------------------------------------------------------
     1. CONSENT-BANNER
     ---------------------------------------------------------------------- */
  var banner = document.querySelector('.consent');
  if (banner) {
    var stateInitial = banner.querySelector('[data-consent-state="initial"]');
    var stateSettings = banner.querySelector('[data-consent-state="settings"]');
    var titleInitial = banner.querySelector('#consent-title');
    var titleSettings = banner.querySelector('#consent-settings-title');
    var mapsToggle = banner.querySelector('[data-consent-maps-toggle]');
    var btnClose = banner.querySelector('[data-consent-close]');
    var btnSave = banner.querySelector('[data-consent-save]');
    var btnAll = banner.querySelectorAll('[data-consent="all"]');
    var btnNecessary = banner.querySelectorAll('[data-consent="necessary"]');

    /* Element, auf das der Fokus nach dem Schliessen zurueckkehrt
       (gesetzt, wenn der Banner ueber den Footer-Button geoeffnet wird). */
    var returnFocusTo = null;

    /* --- Sichtbarkeit --- */
    var showBanner = function (focusEl) {
      banner.hidden = false;
      /* Reflow erzwingen, damit die Transition greift */
      void banner.offsetWidth;
      banner.classList.add('is-shown');
      /* Audit A-2: Fokus beim Einblenden in den Banner setzen */
      var target = focusEl || (banner.querySelector('[data-consent-state]:not([hidden])')
        && banner.querySelector('[data-consent-state]:not([hidden]) .consent__title'));
      if (target && typeof target.focus === 'function') {
        target.focus();
      }
    };

    var hideBanner = function () {
      banner.classList.remove('is-shown');
      var finish = function () {
        banner.hidden = true;
        if (returnFocusTo && typeof returnFocusTo.focus === 'function') {
          returnFocusTo.focus();
          returnFocusTo = null;
        }
      };
      if (REDUCED_MOTION) {
        finish();
      } else {
        window.setTimeout(finish, 280);
      }
    };

    /* --- Zustand wechseln --- */
    var setState = function (name) {
      var initial = name === 'initial';
      if (stateInitial) stateInitial.hidden = !initial;
      if (stateSettings) stateSettings.hidden = initial;
      banner.setAttribute(
        'aria-labelledby',
        initial ? 'consent-title' : 'consent-settings-title'
      );
    };

    /* --- Toggle-Schalter (Zustand B) --- */
    var setToggle = function (on) {
      if (mapsToggle) mapsToggle.setAttribute('aria-checked', String(!!on));
    };
    var isToggleOn = function () {
      return mapsToggle && mapsToggle.getAttribute('aria-checked') === 'true';
    };

    /* --- Entscheidung speichern --- */
    var saveDecision = function (value) {
      setStore(STORE_CONSENT, value);
      setStore(STORE_DATE, new Date().toISOString());
      if (value === 'all') {
        setStore(STORE_MAPS, 'granted');
        document.dispatchEvent(new CustomEvent('consent:maps-granted'));
      } else {
        /* Widerruf: Maps-Freigabe entfernen */
        setStore(STORE_MAPS, 'denied');
      }
    };

    /* --- Banner im Erstbesuch-Zustand anzeigen, falls keine Entscheidung --- */
    if (!getStore(STORE_CONSENT)) {
      setState('initial');
      window.setTimeout(function () { showBanner(); }, 600);
    }

    /* --- "Alle akzeptieren" (in Zustand A und B vorhanden) --- */
    Array.prototype.forEach.call(btnAll, function (btn) {
      btn.addEventListener('click', function () {
        saveDecision('all');
        hideBanner();
      });
    });

    /* --- "Nur notwendige" (nur Zustand A) --- */
    Array.prototype.forEach.call(btnNecessary, function (btn) {
      btn.addEventListener('click', function () {
        saveDecision('necessary');
        hideBanner();
      });
    });

    /* --- Toggle umschalten (Maus/Touch/Tastatur) --- */
    if (mapsToggle) {
      mapsToggle.addEventListener('click', function () {
        setToggle(!isToggleOn());
      });
    }

    /* --- "Auswahl speichern" (nur Zustand B) --- */
    if (btnSave) {
      btnSave.addEventListener('click', function () {
        saveDecision(isToggleOn() ? 'all' : 'necessary');
        hideBanner();
      });
    }

    /* --- Schliessen-Icon (nur Zustand B; behaelt gespeicherten Stand) --- */
    if (btnClose) {
      btnClose.addEventListener('click', function () {
        hideBanner();
      });
    }

    /* --- ESC: schliesst nur in Zustand B (Zustand A erzwingt Entscheidung) --- */
    banner.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && stateSettings && !stateSettings.hidden) {
        hideBanner();
      }
    });

    /* --- Footer-Button "Cookie-Einstellungen" oeffnet Zustand B --- */
    var openSettings = function (trigger) {
      returnFocusTo = trigger || null;
      setState('settings');
      /* Maps-Toggle mit zuletzt gespeichertem Stand vorbelegen */
      setToggle(getStore(STORE_CONSENT) === 'all');
      showBanner(titleSettings);
    };

    var settingsTriggers = document.querySelectorAll('[data-consent-open]');
    Array.prototype.forEach.call(settingsTriggers, function (trigger) {
      trigger.addEventListener('click', function () {
        openSettings(trigger);
      });
    });
  }

  /* ----------------------------------------------------------------------
     2. 2-KLICK-MAPS — Karte erst nach Einwilligung laden
     ---------------------------------------------------------------------- */
  var mapMount = document.querySelector('[data-map-consent]');
  if (mapMount) {
    var mapsUrl = mapMount.getAttribute('data-map-src');

    var loadMap = function () {
      if (!mapsUrl || !document.body.contains(mapMount)) return;
      var iframe = document.createElement('iframe');
      iframe.src = mapsUrl;
      iframe.className = 'map-embed';
      iframe.title = 'Standort der Kanzlei auf der OpenStreetMap-Karte';
      iframe.loading = 'lazy';
      iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      iframe.allowFullscreen = true;
      mapMount.replaceWith(iframe);
    };

    /* Bereits frueher zugestimmt -> direkt laden */
    if (getStore(STORE_MAPS) === 'granted') {
      loadMap();
    } else {
      var loadBtn = mapMount.querySelector('[data-map-load]');
      if (loadBtn) {
        loadBtn.addEventListener('click', function () {
          setStore(STORE_MAPS, 'granted');
          loadMap();
        });
      }
      /* Falls ueber den Consent-Banner global zugestimmt wird */
      document.addEventListener('consent:maps-granted', loadMap);
    }
  }
})();
