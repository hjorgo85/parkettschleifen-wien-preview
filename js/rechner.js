// Kostenrechner Parkett schleifen Wien – Richtpreise inkl. 20 % USt.
// Basis: veröffentlichte Wiener Preislisten 2026 (Schleifen + Versiegeln, gestaffelt nach Fläche).
(function () {
  var form = document.querySelector('[data-rechner]');
  if (!form) return;

  var MIN_ORDER = 1050;               // Pauschale für kleine Flächen
  function basis(m2) {                // Schleifen + Versiegeln, € pro m²
    if (m2 >= 110) return 38.4;
    if (m2 >= 80) return 39.6;
    if (m2 >= 50) return 40.8;
    return 42.0;
  }
  var BEHANDLUNG = { versiegeln: 0, oelen: 3, hartwachsoel: 8.4, farboel: 12 };
  var BEHANDLUNG_TXT = { versiegeln: 'Versiegeln', oelen: 'Ölen', hartwachsoel: 'Hartwachsöl', farboel: 'Farbe / Farböl' };
  var BODEN = { stab: 0, fischgraet: 6, dielen: 5, fertig: 0 };
  var ZUSTAND = { gut: -2, normal: 0, stark: 6 };
  var FUGEN = 6, STAUB = 15, LEISTE = 14.4, MOEBEL = 72;

  var eur = new Intl.NumberFormat('de-AT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  var eur2 = new Intl.NumberFormat('de-AT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : null; }
  function num(name) { var n = parseFloat(form.elements[name].value); return isFinite(n) && n > 0 ? n : 0; }
  function round50(x) { return Math.round(x / 50) * 50; }

  function calc() {
    var m2 = Math.min(num('flaeche'), 1000);
    var lines = [];
    if (!m2) {
      document.getElementById('r-total').textContent = '–';
      document.getElementById('r-per').textContent = 'Bitte Fläche eingeben';
      document.getElementById('r-lines').innerHTML = '';
      return;
    }
    var b = val('behandlung'), bo = val('boden'), z = val('zustand');
    var perM2 = basis(m2) + BEHANDLUNG[b] + BODEN[bo] + ZUSTAND[z];
    if (form.elements.fugen.checked) perM2 += FUGEN;
    if (form.elements.staub.checked) perM2 += STAUB;
    var total = perM2 * m2;
    lines.push('Schleifen + ' + BEHANDLUNG_TXT[b] + ': ca. ' + eur2.format(perM2) + ' / m²');
    var leisten = num('leisten');
    if (leisten) { total += leisten * LEISTE; lines.push('Sockelleisten: ' + leisten + ' lfm'); }
    if (form.elements.moebel.checked) { total += MOEBEL; lines.push('Möbel verrücken: Pauschale'); }
    if (total < MIN_ORDER) { total = MIN_ORDER; lines.push('Mindestauftrag für kleine Flächen berücksichtigt'); }
    if (bo === 'fertig') lines.push('Fertigparkett: Nutzschicht vorher prüfen lassen');
    var low = round50(total * 0.9), high = round50(total * 1.15);
    document.getElementById('r-total').textContent = eur.format(low) + ' – ' + eur.format(high);
    document.getElementById('r-per').textContent = 'für ' + m2 + ' m² · ca. ' + eur2.format(total / m2) + ' pro m²';
    document.getElementById('r-lines').innerHTML = lines.map(function (l) { return '<li>' + l + '</li>'; }).join('');
    document.getElementById('r-cta').href = '/parkettschleifen-wien-preview/angebot/?flaeche=' + encodeURIComponent(m2) + '&behandlung=' + encodeURIComponent(BEHANDLUNG_TXT[b]);
  }
  form.addEventListener('input', calc);
  form.addEventListener('change', calc);
  calc();
})();
