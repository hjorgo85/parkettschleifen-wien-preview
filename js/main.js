// Mobile navigation + enquiry form (AJAX with no-JS fallback)
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    });
  }

  // Prefill the enquiry form from the calculator (?flaeche=..&behandlung=..)
  var form = document.getElementById('anfrage-form');
  if (!form) return;
  var params = new URLSearchParams(location.search);
  ['flaeche', 'bezirk', 'behandlung'].forEach(function (k) {
    var el = form.elements[k];
    if (el && params.get(k)) el.value = params.get(k);
  });
  var status = document.getElementById('form-status');
  if (params.get('status') === 'fehler' && status) {
    status.className = 'form-status err';
    status.textContent = 'Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie uns eine E-Mail.';
  }

  form.addEventListener('submit', function (e) {
    if (!window.fetch || !window.FormData) return; // normal POST fallback
    e.preventDefault();
    var button = form.querySelector('button[type=submit]');
    button.disabled = true;
    button.textContent = 'Wird gesendet …';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.ok) { location.href = '/parkettschleifen-wien-preview/danke/'; return; }
        throw new Error(d.message || 'Fehler');
      })
      .catch(function (err) {
        status.className = 'form-status err';
        status.textContent = (err && err.message) || 'Die Anfrage konnte nicht gesendet werden.';
        button.disabled = false;
        button.textContent = 'Anfrage senden';
      });
  });
})();
