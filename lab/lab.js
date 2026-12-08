/* Zeta Radar LAB · ortak üst şerit (08.12.2026)
   Bütün LAB sayfalarında aynı gezinme: İlçe raporları (rehber · harita · sunumlar) ve İlan tarama.
   Sayfaya <script src="../lab.js"></script> (giriş sayfasında "lab.js") eklemek yeterli. */
(function () {
  var kok = new URL('.', document.currentScript.src).href;   // .../lab/
  var yol = location.pathname.replace(/\/index\.html$/, '/');
  var aktif = /\/lab\/bornova\//.test(yol) ? 'rehber' : /\/lab\/bolge\//.test(yol) ? 'harita' : /\/lab\/sunum\//.test(yol) ? 'sunum'
            : /\/lab\/rapor\//.test(yol) ? 'tarama' : 'giris';
  var css = document.createElement('style');
  css.textContent =
    '.lab-serit{background:#24384a;color:#dfe7ee;font:500 13.5px/1.2 Inter,system-ui,sans-serif}' +
    '.lab-serit .ic{max-width:1200px;margin:0 auto;padding:7px max(2vw,12px);display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}' +
    '.lab-serit b{font:800 11px Manrope,Inter,sans-serif;letter-spacing:.12em;background:#c4532f;color:#fff;border-radius:4px;padding:3px 7px;margin-right:6px}' +
    '.lab-serit a{color:#dfe7ee;text-decoration:none;padding:6px 10px;border-radius:6px;white-space:nowrap}' +
    '.lab-serit a:hover{background:rgba(255,255,255,.08)}.lab-serit a.on{background:#fff;color:#18232d;font-weight:700}' +
    '.lab-serit .grp{color:#8fa3b5;font-size:12px;margin:0 2px 0 8px}.lab-serit .ayr{width:1px;height:20px;background:#41576b;margin:0 8px}' +
    'body.sunum .lab-serit{display:none}@media print{.lab-serit{display:none!important}}';
  document.head.appendChild(css);
  var a = function (k, href, ad) { return '<a href="' + kok + href + '"' + (k === aktif ? ' class="on" aria-current="page"' : '') + '>' + ad + '</a>'; };
  var d = document.createElement('nav');
  d.className = 'lab-serit'; d.setAttribute('aria-label', 'LAB sayfaları');
  d.innerHTML = '<div class="ic"><b>LAB</b>' + a('giris', '', 'Giriş') +
    '<span class="grp">İlçe raporları · Bornova</span>' + a('rehber', 'bornova/', 'Rehber') + a('harita', 'bolge/', 'Harita') + a('sunum', 'sunum/', 'Sunumlar') +
    '<span class="ayr"></span>' + a('tarama', 'rapor/', 'İlan tarama') + '</div>';
  // Zeta Radar üst barı (zr.js) varsa onun altına, yoksa en üste; bar sonradan gelirse yine en üste kendisi yerleşir.
  var koy = function () { var u = document.querySelector('.zr-ust'); if (u) u.after(d); else document.body.insertBefore(d, document.body.firstChild); };
  if (document.body) koy(); else document.addEventListener('DOMContentLoaded', koy);
})();
