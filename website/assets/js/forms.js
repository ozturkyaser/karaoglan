/* ==========================================================================
   forms.js — Client-Validierung fuer Kontakt-, Terminanfrage- und
   Bewerbungsformulare. Honeypot-Spamschutz.

   VERSAND:
   Alle Formulare mit data-anfrage-art (Kontakt, Terminanfrage, Bewerbung)
   senden nach erfolgreicher Client-Validierung per POST an den
   Strapi-Endpunkt {cms-api-base}/api/anfragen. Die API-Basis kommt aus dem
   <meta name="cms-api-base">; ohne Meta greift der lokale Fallback
   http://127.0.0.1:1337.

   Zwei Wege, je nachdem ob Dateien ausgewaehlt wurden:
     - ohne Dateien: JSON  { data: { feld: wert, ... } }
     - mit Dateien:  multipart/form-data (FormData). Die Textfelder gehen
       unveraendert mit, jede Datei wird unter dem Feldnamen "anhaenge"
       angehaengt. Der Browser setzt den Content-Type samt Boundary selbst,
       deshalb wird hier KEIN Content-Type-Header gesetzt.

   Dateien werden vor dem Absenden clientseitig auf Typ (Endung), Groesse
   (10 MB je Datei), Anzahl (max. 5) und Gesamtgroesse (25 MB) geprueft.
   Die gleichen Grenzen gelten serverseitig nochmals — das hier ist nur die
   freundliche Rueckmeldung, nicht der Schutz.

   Bei Erfolg wird die Erfolgsmeldung gezeigt und das Formular geleert, bei
   Fehler die [data-form-error]-Box eingeblendet (mit der Server-Meldung,
   wenn es eine gibt).
   Der Honeypot ("website"-Feld) bleibt als Spamschutz erhalten und wird nicht
   mitgesendet.
   ========================================================================== */
(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^[+0-9 ()/-]{6,}$/;

  /* Grenzen — identisch zu den serverseitigen Grenzen in Strapi
     (cms/src/api/anfrage/services/anhaenge.js). */
  var MAX_FILE_BYTES = 10 * 1024 * 1024;
  var MAX_FILES = 5;
  var MAX_TOTAL_BYTES = 25 * 1024 * 1024;
  var DEFAULT_EXT = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'];

  /* Erlaubte Endungen eines Datei-Feldes aus dem accept-Attribut lesen.
     Das accept-Attribut ist nur ein Vorschlag an den Browser — die echte
     Pruefung passiert hier und nochmals im Backend. */
  function allowedExtensions(input) {
    var accept = (input.getAttribute('accept') || '').split(',');
    var list = [];
    for (var i = 0; i < accept.length; i++) {
      var entry = accept[i].trim().toLowerCase();
      if (entry.charAt(0) === '.') list.push(entry);
    }
    return list.length ? list : DEFAULT_EXT;
  }

  /* Endung eines Dateinamens inkl. Punkt, kleingeschrieben ("" wenn keine) */
  function extensionOf(fileName) {
    var name = String(fileName || '').toLowerCase();
    var dot = name.lastIndexOf('.');
    return dot > 0 ? name.slice(dot) : '';
  }

  /* Endungsliste fuer Meldungen lesbar machen: ".pdf,.jpg" -> "PDF, JPG" */
  function extLabel(exts) {
    var seen = [];
    for (var i = 0; i < exts.length; i++) {
      var label = exts[i].replace('.', '').toUpperCase();
      if (label === 'JPEG') label = 'JPG';
      if (seen.indexOf(label) === -1) seen.push(label);
    }
    if (seen.length <= 1) return seen.join('');
    return seen.slice(0, -1).join(', ') + ' oder ' + seen[seen.length - 1];
  }

  /* Datei-Feld pruefen -> Meldung oder '' */
  function validateFileInput(input) {
    var files = input.files;
    if (!files || files.length === 0) {
      return input.hasAttribute('required') ? 'Bitte waehlen Sie mindestens eine Datei aus.' : '';
    }
    if (files.length > MAX_FILES) {
      return 'Bitte hoechstens ' + MAX_FILES + ' Dateien auswaehlen.';
    }
    var exts = allowedExtensions(input);
    var total = 0;
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (exts.indexOf(extensionOf(f.name)) === -1) {
        return 'Nur ' + extLabel(exts) + ' sind als Anhang zulaessig.';
      }
      if (f.size > MAX_FILE_BYTES) {
        return 'Jede Datei darf hoechstens 10 MB gross sein.';
      }
      total += f.size;
    }
    if (total > MAX_TOTAL_BYTES) {
      return 'Die Dateien sind zusammen zu gross (hoechstens 25 MB).';
    }
    return '';
  }

  /* Eine Pflichtfeld-/Format-Pruefung fuer ein einzelnes Feld */
  function validateField(field) {
    var input = field.querySelector('input, select, textarea');
    if (!input || input.classList.contains('hp-input')) return true;

    var errorEl = field.querySelector('.field__error');
    var value = (input.value || '').trim();
    var required = input.hasAttribute('required');
    var type = input.getAttribute('data-validate') || input.type;
    var message = '';

    if (input.type === 'file') {
      message = validateFileInput(input);
    } else if (required && !value) {
      message = 'Bitte fuellen Sie dieses Pflichtfeld aus.';
    } else if (value && type === 'email' && !EMAIL_RE.test(value)) {
      message = 'Bitte geben Sie eine gueltige E-Mail-Adresse ein.';
    } else if (value && type === 'tel' && !PHONE_RE.test(value)) {
      message = 'Bitte geben Sie eine gueltige Telefonnummer ein.';
    } else if (input.type === 'checkbox' && required && !input.checked) {
      message = 'Bitte bestaetigen Sie diese Angabe, um fortzufahren.';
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

  /* Fehlermeldung anzeigen bzw. verbergen.
     Kommt vom Server eine konkrete Meldung (z. B. „Datei zu gross"), wird
     der zweite Absatz der Box damit ersetzt; der Standardtext wird beim
     ersten Mal gesichert und spaeter wiederhergestellt. */
  function showError(form, serverMessage) {
    var box = form.querySelector('[data-form-error]');
    if (!box) return;
    var textEl = box.querySelector('div p:last-of-type');
    if (textEl) {
      if (!textEl.getAttribute('data-default-text')) {
        textEl.setAttribute('data-default-text', textEl.textContent);
      }
      textEl.textContent = serverMessage
        ? serverMessage
        : textEl.getAttribute('data-default-text');
    }
    box.hidden = false;
    box.setAttribute('tabindex', '-1');
    box.focus();
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function hideError(form) {
    var box = form.querySelector('[data-form-error]');
    if (box) box.hidden = true;
  }

  /* API-Basis aus <meta name="cms-api-base">, sonst lokaler Fallback */
  function getApiBase() {
    var meta = document.querySelector('meta[name="cms-api-base"]');
    var base = meta && meta.content ? meta.content.trim() : '';
    return base ? base.replace(/\/+$/, '') : 'http://127.0.0.1:1337';
  }

  /* Alle ausgewaehlten Dateien eines Formulars einsammeln */
  function collectFiles(form) {
    var files = [];
    form.querySelectorAll('input[type="file"]').forEach(function (input) {
      if (!input.name || input.disabled || !input.files) return;
      for (var i = 0; i < input.files.length; i++) files.push(input.files[i]);
    });
    return files;
  }

  /* Herkunftsseite (fuer das Feld `quelle` im Backend) */
  function sourcePath() {
    return window.location && window.location.pathname
      ? window.location.pathname.replace(/^\//, '')
      : 'kontakt.html';
  }

  /* Nutzlast aus den Formularfeldern bauen (ohne Honeypot, ohne Dateien) */
  function buildPayload(form) {
    var data = {};
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (!el.name || el.classList.contains('hp-input')) return;
      if (el.type === 'file') return; /* Dateien gehen ueber FormData */
      if (el.type === 'checkbox') {
        data[el.name] = el.checked;
      } else {
        data[el.name] = el.value;
      }
    });
    data.art = form.getAttribute('data-anfrage-art') || 'kontakt';
    /* Seit Kundenfassung 11 gibt es keine Einwilligungs-Checkbox mehr: Die
       Verarbeitung stuetzt sich auf Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO. */
    data.datenschutz = true;
    data.quelle = sourcePath();
    return data;
  }

  /* Nutzlast als FormData (multipart) — inkl. Dateien unter "anhaenge" */
  function buildFormData(form, files) {
    var fd = new FormData();
    var data = buildPayload(form);
    Object.keys(data).forEach(function (key) {
      var value = data[key];
      fd.append(key, typeof value === 'boolean' ? String(value) : value);
    });
    for (var i = 0; i < files.length; i++) {
      fd.append('anhaenge', files[i], files[i].name);
    }
    return fd;
  }

  /* Server-Fehlermeldung aus der Strapi-Antwort holen (falls vorhanden) */
  function serverMessageOf(payload) {
    if (!payload || typeof payload !== 'object') return '';
    if (payload.error && payload.error.message) return String(payload.error.message);
    if (payload.message) return String(payload.message);
    return '';
  }

  /* Echter Versand an den Strapi-Endpunkt */
  function sendToBackend(form) {
    var submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    hideError(form);

    var files = collectFiles(form);
    var options;
    if (files.length > 0) {
      /* multipart: Content-Type setzt der Browser inkl. Boundary selbst */
      options = { method: 'POST', body: buildFormData(form, files) };
    } else {
      options = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: buildPayload(form) })
      };
    }

    fetch(getApiBase() + '/api/anfragen', options)
      .then(function (res) {
        return res
          .json()
          .catch(function () { return {}; })
          .then(function (payload) {
            if (!res.ok) {
              var err = new Error('HTTP ' + res.status);
              err.serverMessage = serverMessageOf(payload);
              throw err;
            }
            return payload;
          });
      })
      .then(function () {
        showSuccess(form);
        form.reset();
      })
      .catch(function (err) {
        showError(form, err && err.serverMessage ? err.serverMessage : '');
      })
      .then(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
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

      /* Formulare mit data-anfrage-art: echter Versand an das Strapi-Backend.
         Alles andere zeigt nur die clientseitige Erfolgsmeldung. */
      if (form.hasAttribute('data-anfrage-art')) {
        sendToBackend(form);
        return;
      }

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
