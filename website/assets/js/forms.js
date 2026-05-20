/* ==========================================================================
   forms.js — Client-Validierung fuer Kontakt-, Terminanfrage- und
   Bewerbungsformulare. Honeypot-Spamschutz.

   HINWEIS ZUM VERSAND (fuer spaetere Anbindung):
   Diese Formulare versenden aktuell NICHT an einen Server — die statische
   Auslieferung hat kein Backend. Bei Absenden wird die Eingabe geprueft und
   eine Erfolgsmeldung angezeigt.
   Spaeterer echter Versand (im WordPress-Theme oder per eigenem Endpunkt):
   1) WordPress: Formular durch ein DSGVO-konformes Formular-Plugin ersetzen
      (z. B. Forminator / WPForms) — die Feld-"name"-Attribute hier sind die
      Vorgabe fuer den Plugin-Aufbau.
   2) Eigenes Backend: in handleSubmit() den fetch()-Aufruf an einen
      EU-gehosteten POST-Endpunkt aktivieren (siehe markierte Stelle).
   Der Honeypot ("website"-Feld) bleibt auch dann als Spamschutz erhalten.
   ========================================================================== */
(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^[+0-9 ()/-]{6,}$/;

  /* Eine Pflichtfeld-/Format-Pruefung fuer ein einzelnes Feld */
  function validateField(field) {
    var input = field.querySelector('input, select, textarea');
    if (!input || input.classList.contains('hp-input')) return true;

    var errorEl = field.querySelector('.field__error');
    var value = (input.value || '').trim();
    var required = input.hasAttribute('required');
    var type = input.getAttribute('data-validate') || input.type;
    var message = '';

    if (required && !value) {
      message = 'Bitte fuellen Sie dieses Pflichtfeld aus.';
    } else if (value && type === 'email' && !EMAIL_RE.test(value)) {
      message = 'Bitte geben Sie eine gueltige E-Mail-Adresse ein.';
    } else if (value && type === 'tel' && !PHONE_RE.test(value)) {
      message = 'Bitte geben Sie eine gueltige Telefonnummer ein.';
    } else if (input.type === 'checkbox' && required && !input.checked) {
      message = 'Bitte bestaetigen Sie diese Angabe, um fortzufahren.';
    } else if (input.type === 'file' && required && input.files.length === 0) {
      message = 'Bitte waehlen Sie mindestens eine Datei aus.';
    }

    /* Datei-Pruefung: Typ und Groesse */
    if (input.type === 'file' && input.files.length > 0) {
      var allowed = ['application/pdf', 'image/jpeg', 'image/png'];
      var maxBytes = 10 * 1024 * 1024;
      for (var i = 0; i < input.files.length; i++) {
        var f = input.files[i];
        if (allowed.indexOf(f.type) === -1) {
          message = 'Nur PDF-, JPG- oder PNG-Dateien sind zulaessig.';
          break;
        }
        if (f.size > maxBytes) {
          message = 'Jede Datei darf maximal 10 MB gross sein.';
          break;
        }
      }
    }

    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.querySelector('.field__error-text').textContent = message;
        errorEl.classList.add('is-shown');
      }
      return false;
    }

    input.removeAttribute('aria-invalid');
    if (errorEl) errorEl.classList.remove('is-shown');
    return true;
  }

  /* Erfolgsmeldung anzeigen, Fokus dorthin */
  function showSuccess(form) {
    var box = form.querySelector('[data-form-success]');
    if (!box) return;
    box.hidden = false;
    box.setAttribute('tabindex', '-1');
    box.focus();
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function handleSubmit(form) {
    return function (e) {
      e.preventDefault();

      /* Honeypot — von Bots ausgefuellt -> stillschweigend abbrechen */
      var hp = form.querySelector('.hp-input');
      if (hp && hp.value !== '') {
        return;
      }

      var fields = form.querySelectorAll('.field');
      var valid = true;
      var firstInvalid = null;

      fields.forEach(function (field) {
        var ok = validateField(field);
        if (!ok && !firstInvalid) {
          firstInvalid = field.querySelector('input, select, textarea');
        }
        if (!ok) valid = false;
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      /* ----- ECHTER VERSAND (spaeter aktivieren) -----
         var data = new FormData(form);
         fetch('/api/kontakt', { method: 'POST', body: data })
           .then(function () { showSuccess(form); form.reset(); })
           .catch(function () { ...Fehlerbox... });
         return;
         ------------------------------------------------ */

      /* Statische Auslieferung: nur clientseitige Erfolgsmeldung */
      showSuccess(form);
      form.reset();
    };
  }

  /* Live-Validierung: Fehler verschwindet, sobald korrigiert */
  function attachLiveValidation(form) {
    form.querySelectorAll('.field').forEach(function (field) {
      var input = field.querySelector('input, select, textarea');
      if (!input || input.classList.contains('hp-input')) return;
      var revalidate = function () {
        if (input.getAttribute('aria-invalid') === 'true') {
          validateField(field);
        }
      };
      input.addEventListener('blur', function () { validateField(field); });
      input.addEventListener('input', revalidate);
      input.addEventListener('change', revalidate);
    });
  }

  var forms = document.querySelectorAll('[data-validate-form]');
  forms.forEach(function (form) {
    form.setAttribute('novalidate', 'novalidate');
    form.addEventListener('submit', handleSubmit(form));
    attachLiveValidation(form);
  });
})();
