/* İlçe ayarları (08.12.2026) — sayfalar ZRLAB_ILCE'den okur. Seçim: ?ilce=balcova (son seçim hatırlanır). */
window.ZRLAB_ILCELER = {
  bornova: { kod: 'bornova', id: 493, ad: 'Bornova', haric: ['Kırsal'], bolgeSay: '12 bölgede tanıyoruz (köyler hariç)',
    renk: {'Yeni Bornova – Rezidans aksı':'#c4532f','Evka 3 – Erzene':'#7b4fa0','Yeşilova – Point':'#e08a1e','Işıkkent':'#1f9e8f','Mevlana – Öğrenci konutu':'#d4568f','Doğanlar – Naldöken':'#8a6232','Çamdibi':'#2f74c8','Kuzey yamaç':'#4f8f3a','Bornova Merkez':'#2b3a8c','Pınarbaşı':'#b39b14','Altındağ':'#7d8c99','Çamdibi Batı – Bayraklı sınırı':'#b5179e','Kırsal':'#a9b8a2'},
    metro: [['Evka 3', 38.4650, 27.2286], ['Ege Üniversitesi', 38.4595, 27.2287], ['Bornova', 38.4584, 27.2127], ['Bölge · Yaşar Üni.', 38.4549, 27.2012], ['Sanayi', 38.4482, 27.1902]],
    nokta: [['Ege Üni. Hastanesi', 38.4561, 27.2100, 'H', '#0f7b6c'], ['Ege Üni. kampüsü', 38.4561, 27.2250, 'Ü', '#2d5fa8'], ['Forum Bornova', 38.4497, 27.2097, 'AVM', '#7a4bb5']] },
  balcova: { kod: 'balcova', id: 488, ad: 'Balçova', haric: ['Kapsam dışı'], bolgeSay: '5 bölgede tanıyoruz (İnciraltı ve Bahçelerarası hariç)',
    renk: {'Korutürk':'#2d5fa8','Teleferik – Çetin Emeç yamacı':'#0f7b6c','Çetin Emeç güney – siteler':'#7a4bb5','Balçova Merkez':'#e08a1e','Eğitim':'#c0392b','Kapsam dışı':'#a9b8a2'},
    metro: [['Balçova', 38.3950, 27.0555], ['Çağdaş', 38.3945, 27.0454], ['DEÜ Hastanesi', 38.3943, 27.0387]],
    nokta: [['İzmir Ekonomi Üni.', 38.3877, 27.0432, 'Ü', '#2d5fa8']] }
};
window.ZRLAB_ILCE = (function () {
  var q = new URLSearchParams(location.search).get('ilce'), k = null;
  try { k = q || localStorage.getItem('zrlab_ilce'); } catch (e) { k = q; }
  var c = window.ZRLAB_ILCELER[k] || window.ZRLAB_ILCELER.bornova;
  try { localStorage.setItem('zrlab_ilce', c.kod); } catch (e) {}
  c.disla = function (b) { return !b || b[0] === '(' || c.haric.indexOf(b) >= 0; };
  c.url = function (u) { return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'ilce=' + c.kod; };
  return c;
})();

/* Zeta Radar LAB · ortak üst şerit (08.12.2026)
   Bütün LAB sayfalarında aynı gezinme: İlçe raporları (rehber · harita · sunumlar) ve İlan tarama.
   Sayfaya <script src="../lab.js"></script> (giriş sayfasında "lab.js") eklemek yeterli. */
(function () {
  var kok = new URL('.', document.currentScript.src).href;   // .../lab/
  var yol = location.pathname.replace(/\/index\.html$/, '/');
  var aktif = /\/lab\/bornova\//.test(yol) ? 'rehber' : /\/lab\/bolge\//.test(yol) ? 'harita' : /\/lab\/sunum\//.test(yol) ? 'sunum' : /\/lab\/siteler\//.test(yol) ? 'siteler'
            : /\/lab\/rapor\//.test(yol) ? 'tarama' : /\/lab\/yatirim\//.test(yol) ? 'yatirim' : /\/lab\/karne\//.test(yol) ? 'karne' : /\/lab\/hareket\//.test(yol) ? 'hareket' : 'giris';
  var css = document.createElement('style');
  css.textContent =
    '.lab-serit{background:#24384a;color:#dfe7ee;font:500 13.5px/1.2 Inter,system-ui,sans-serif}' +
    '.lab-serit .ic{max-width:1200px;margin:0 auto;padding:7px max(2vw,12px);display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}' +
    '.lab-serit b{font:800 11px Manrope,Inter,sans-serif;letter-spacing:.12em;background:#c4532f;color:#fff;border-radius:4px;padding:3px 7px;margin-right:6px}' +
    '.lab-serit a{color:#dfe7ee;text-decoration:none;padding:6px 10px;border-radius:6px;white-space:nowrap}' +
    '.lab-serit a:hover{background:rgba(255,255,255,.08)}.lab-serit a.on{background:#fff;color:#18232d;font-weight:700}' +
    '.lab-serit .grp{color:#8fa3b5;font-size:12px;margin:0 2px 0 8px}.lab-serit .ayr{width:1px;height:20px;background:#41576b;margin:0 8px}' +
    '.lab-serit .ilsec{font:600 13px Inter,system-ui,sans-serif;background:#34495d;color:#fff;border:1px solid #4d6378;border-radius:6px;padding:4px 6px;margin-right:4px}' +
    'body.sunum .lab-serit{display:none}@media print{.lab-serit{display:none!important}}';
  document.head.appendChild(css);
  var IL = window.ZRLAB_ILCE;
  var a = function (k, href, ad) { return '<a href="' + kok + href + (k === 'tarama' || k === 'giris' || k === 'yatirim' ? '' : '?ilce=' + IL.kod) + '"' + (k === aktif ? ' class="on" aria-current="page"' : '') + '>' + ad + '</a>'; };
  var secim = '<select class="ilsec" aria-label="İlçe">' + Object.keys(window.ZRLAB_ILCELER).map(function (k) {
    return '<option value="' + k + '"' + (k === IL.kod ? ' selected' : '') + '>' + window.ZRLAB_ILCELER[k].ad + '</option>'; }).join('') + '</select>';
  var d = document.createElement('nav');
  d.className = 'lab-serit'; d.setAttribute('aria-label', 'LAB sayfaları');
  d.innerHTML = '<div class="ic"><b>LAB</b>' + a('giris', '', 'Giriş') +
    '<span class="grp">İlçe raporları</span>' + secim + a('rehber', 'bornova/', 'Rehber') + a('harita', 'bolge/', 'Harita') + a('sunum', 'sunum/', 'Sunumlar') + a('siteler', 'siteler/', 'Siteler') + a('karne', 'karne/', 'Karne') + a('hareket', 'hareket/', 'Hareketlilik') +
    '<span class="ayr"></span>' + a('tarama', 'rapor/', 'İlan tarama') + a('yatirim', 'yatirim/', 'Yatırım bölgesi tarama') + '</div>';
  // Zeta Radar üst barı (zr.js) varsa onun altına, yoksa en üste; bar sonradan gelirse yine en üste kendisi yerleşir.
  d.querySelector('.ilsec').onchange = function () {
    try { localStorage.setItem('zrlab_ilce', this.value); } catch (e) {}
    var u = new URL(location.href); u.searchParams.set('ilce', this.value); u.searchParams.delete('b'); u.searchParams.delete('site'); u.hash = '';
    location.href = (aktif === 'giris' || aktif === 'tarama') ? u.href : u.href;
  };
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
