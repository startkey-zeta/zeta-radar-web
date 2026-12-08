/* Zeta Radar LAB · ortak üst şerit (08.12.2026)
   Bütün LAB sayfalarında aynı gezinme: İlçe raporları (rehber · harita · sunumlar) ve İlan tarama.
   Sayfaya <script src="../lab.js"></script> (giriş sayfasında "lab.js") eklemek yeterli. */
(function () {
  var kok = new URL('.', document.currentScript.src).href;   // .../lab/
  var yol = location.pathname.replace(/\/index\.html$/, '/');
  var aktif = /\/lab\/bornova\//.test(yol) ? 'rehber' : /\/lab\/bolge\//.test(yol) ? 'harita' : /\/lab\/sunum\//.test(yol) ? 'sunum' : /\/lab\/siteler\//.test(yol) ? 'siteler'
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
    '<span class="grp">İlçe raporları · Bornova</span>' + a('rehber', 'bornova/', 'Rehber') + a('harita', 'bolge/', 'Harita') + a('sunum', 'sunum/', 'Sunumlar') + a('siteler', 'siteler/', 'Siteler') +
    '<span class="ayr"></span>' + a('tarama', 'rapor/', 'İlan tarama') + '</div>';
  // Zeta Radar üst barı (zr.js) varsa onun altına, yoksa en üste; bar sonradan gelirse yine en üste kendisi yerleşir.
  var koy = function () { var u = document.querySelector('.zr-ust'); if (u) u.after(d); else document.body.insertBefore(d, document.body.firstChild); };
  if (document.body) koy(); else document.addEventListener('DOMContentLoaded', koy);
})();

/* Yorum eskime karşılaştırması (08.12.2026) — rehber ve sunum ortak kullanır.
   ZRLAB.rakam(satır, sira) → tabana yazılacak rakamlar; ZRLAB.eskime(satır, sira, taban) → değişiklik listesi (boşsa güncel). */
window.ZRLAB = (function () {
  var T = function (v) { return Math.round(v).toLocaleString('tr-TR'); };
  var A = function (v) { return (+v).toLocaleString('tr-TR', { maximumFractionDigits: 1 }); };
  var oran = function (a, b) { return b ? (a / b - 1) : 0; };
  function rakam(r, sira) {
    return { m2_medyan: r.m2_medyan, stok_ay: r.stok_ay, tkgm_2025: r.tkgm_2025, aktif_daire: r.aktif_daire, fsbo_yuzde: r.fsbo_yuzde,
             yillik_degisim_yuzde: r.yillik_degisim_yuzde, kira_fsbo_yuzde: r.kira_fsbo_yuzde, sira: sira };
  }
  function eskime(r, sira, taban) {
    if (!taban || !taban.rakam) return [];
    var t = taban.rakam, d = [], ok = function (v) { return v != null && t != null; };
    if (ok(r.m2_medyan) && t.m2_medyan && Math.abs(oran(r.m2_medyan, t.m2_medyan)) >= 0.10)
      d.push('m² fiyatı ' + T(t.m2_medyan) + ' → ' + T(r.m2_medyan) + ' TL (' + (r.m2_medyan > t.m2_medyan ? '+' : '') + Math.round(100 * oran(r.m2_medyan, t.m2_medyan)) + '%)');
    if (ok(r.stok_ay) && t.stok_ay && Math.abs(oran(r.stok_ay, t.stok_ay)) >= 0.25 && Math.abs(r.stok_ay - t.stok_ay) >= 1)
      d.push('tahmini stok ' + A(t.stok_ay) + ' → ' + A(r.stok_ay) + ' ay');
    if (ok(r.tkgm_2025) && t.tkgm_2025 && Math.abs(oran(r.tkgm_2025, t.tkgm_2025)) >= 0.15 && Math.abs(r.tkgm_2025 - t.tkgm_2025) >= 5)
      d.push('2025 tapu satışı ' + T(t.tkgm_2025) + ' → ' + T(r.tkgm_2025));
    if (ok(r.aktif_daire) && t.aktif_daire && Math.abs(oran(r.aktif_daire, t.aktif_daire)) >= 0.30 && Math.abs(r.aktif_daire - t.aktif_daire) >= 10)
      d.push('ilandaki daire ' + T(t.aktif_daire) + ' → ' + T(r.aktif_daire));
    if (ok(r.fsbo_yuzde) && t.fsbo_yuzde != null && Math.abs(r.fsbo_yuzde - t.fsbo_yuzde) >= 5)
      d.push('FSBO payı %' + t.fsbo_yuzde + ' → %' + r.fsbo_yuzde);
    if (ok(r.yillik_degisim_yuzde) && t.yillik_degisim_yuzde != null && Math.abs(r.yillik_degisim_yuzde - t.yillik_degisim_yuzde) >= 5)
      d.push('yıllık fiyat değişimi %' + t.yillik_degisim_yuzde + ' → %' + r.yillik_degisim_yuzde);
    if (ok(r.kira_fsbo_yuzde) && t.kira_fsbo_yuzde != null && Math.abs(r.kira_fsbo_yuzde - t.kira_fsbo_yuzde) >= 7)
      d.push('kiralık FSBO %' + t.kira_fsbo_yuzde + ' → %' + r.kira_fsbo_yuzde);
    if (t.sira != null && sira != null && t.sira !== sira) d.push('fiyat sırası ' + t.sira + '. → ' + sira + '.');
    return d;
  }
  function tarih(t) { return t ? new Date(t + 'T12:00:00').toLocaleDateString('tr-TR') : ''; }
  return { rakam: rakam, eskime: eskime, tarih: tarih };
})();
