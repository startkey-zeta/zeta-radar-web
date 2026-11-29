/* Zeta Radar · Talep / Portföy panosu (ortak) */
(function () {
  var CFG = window.ZR_PANO;
  var Z;
  var durum = { kapali: CFG.tur === 'portfoy' ? 'kapali' : '', gorunum: 'kart', kapsam: 'bolgem', ilce: '', islem: '', mulk: '', oda: '', gun: 60, sira: 'yeni', ara: '', sayfa: 0, tSira: 'tarih', tYon: -1 };
  var bolgem = [], tumu = [], acikDetay = null;
  var $ = function (id) { return document.getElementById(id); };

  ZR.basla(CFG.sayfa).then(function () {
    Z = ZR;
    var kayitli = {};
    try { kayitli = JSON.parse(localStorage.getItem('zr_' + CFG.tur + '_ayar') || '{}'); } catch (e) {}
    if (kayitli.gorunum) durum.gorunum = kayitli.gorunum;
    if (durum.gorunum === 'tablo') durum.gun = 183;
    return Z.sb.rpc('zr_bolgelerim').then(function (r) {
      bolgem = (r.data || []).map(Z.ilceNorm);
      if (!bolgem.length) durum.kapsam = 'tum';
      bolgeBarCiz(); olaylar(); gorunumButon(); return yukle();
    });
  });

  function ayarSakla() { try { localStorage.setItem('zr_' + CFG.tur + '_ayar', JSON.stringify({ gorunum: durum.gorunum })); } catch (e) {} }

  function yukle() {
    $('icerik').innerHTML = '<div class="yukleniyor">Yükleniyor…</div>';
    return Z.liste(CFG.tur, durum.gun).then(function (l) {
      tumu = l; secenekleriDoldur(); ciz();
    }).catch(function (e) {
      $('icerik').innerHTML = '<div class="hata">Veriler alınamadı: ' + Z.esc(e.message || e) + '</div>';
    });
  }

  /* Bölgelerim */
  function bolgeBarCiz() {
    var b = $('bolgeBar');
    var etiketler = bolgem.map(function (i) {
      var r = Z.ilceRenk(i);
      return '<span class="etiket" style="color:' + r + ';background:' + r + '14;border-color:' + r + '40">' + Z.esc(i) + '</span>';
    }).join('');
    b.innerHTML = '<span class="bas">Bölgelerim (' + bolgem.length + '/4)</span>' +
      (etiketler || '<span style="font-size:13px;color:var(--yazi3)">Henüz bölge seçmedin.</span>') +
      '<button class="link-btn" id="bolgeDuzenle">' + (bolgem.length ? 'Düzenle' : 'Bölge seç') + '</button>' +
      '<label class="anahtar"><input type="checkbox" id="tumIlceler"' + (durum.kapsam === 'tum' ? ' checked' : '') + '><span class="ray"></span>Tüm ilçeler</label>';
    $('bolgeDuzenle').onclick = bolgeModal;
    $('tumIlceler').onchange = function () {
      durum.kapsam = this.checked ? 'tum' : 'bolgem'; durum.ilce = '';
      if (durum.kapsam === 'bolgem' && !bolgem.length) { this.checked = true; durum.kapsam = 'tum'; bolgeModal(); return; }
      secenekleriDoldur(); durum.sayfa = 0; ciz();
    };
  }

  function bolgeModal() {
    var secili = bolgem.slice();
    var z = document.createElement('div'); z.className = 'modal-zemin';
    z.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mB"><h3 id="mB">Bölgelerim</h3>' +
      '<p>Takip ettiğin en fazla 4 ilçeyi seç. Pano açılınca bu ilçeler gösterilir.</p><div class="ilce-sec" id="ilceSec"></div>' +
      '<div class="modal-dip"><button class="btn" id="mVaz">Vazgeç</button><button class="btn ana" id="mKay">Kaydet</button></div></div>';
    document.body.appendChild(z);
    function ciz2() {
      z.querySelector('#ilceSec').innerHTML = Z.IZMIR_ILCELERI.map(function (i) {
        var s = secili.indexOf(i) >= 0, p = !s && secili.length >= 4;
        return '<label class="' + (s ? 'secili' : '') + (p ? ' pasif' : '') + '"><input type="checkbox" value="' + Z.esc(i) + '"' + (s ? ' checked' : '') + (p ? ' disabled' : '') + '>' + Z.esc(i) + '</label>';
      }).join('');
    }
    ciz2();
    z.querySelector('#ilceSec').onchange = function (e) {
      var v = e.target.value;
      if (e.target.checked) { if (secili.length < 4) secili.push(v); } else secili = secili.filter(function (x) { return x !== v; });
      ciz2();
    };
    var kapat = function () { z.remove(); };
    z.onclick = function (e) { if (e.target === z) kapat(); };
    z.querySelector('#mVaz').onclick = kapat;
    z.querySelector('#mKay').onclick = function () {
      var btn = this; btn.disabled = true; btn.textContent = 'Kaydediliyor…';
      Z.sb.rpc('zr_bolge_kaydet', { p_ilceler: secili }).then(function (r) {
        if (r.error) { btn.disabled = false; btn.textContent = 'Kaydet'; Z.bildir('Kaydedilemedi: ' + r.error.message); return; }
        bolgem = (r.data || []).map(Z.ilceNorm);
        durum.kapsam = bolgem.length ? 'bolgem' : 'tum'; durum.ilce = '';
        kapat(); bolgeBarCiz(); secenekleriDoldur(); durum.sayfa = 0; ciz(); Z.bildir('Bölgelerin kaydedildi');
      });
    };
  }

  /* Filtre seçenekleri */
  function secenekleriDoldur() {
    var ilceler = {}, mulkler = {};
    tumu.forEach(function (v) {
      Z.ilceleri(v).forEach(function (i) { ilceler[i] = 1; });
      var m = String(v.mulk_tipi || '').trim(); if (m) mulkler[Z.ilceNorm(m)] = 1;
    });
    var s = $('fIlce');
    s.innerHTML = (bolgem.length ? '<option value="@bolgem">Bölgelerim (' + bolgem.length + ')</option>' : '') +
      '<option value="@tum">Tüm ilçeler</option>' +
      Object.keys(ilceler).sort(function (a, b) { return a.localeCompare(b, 'tr'); }).map(function (i) { return '<option>' + Z.esc(i) + '</option>'; }).join('');
    s.value = durum.ilce || (durum.kapsam === 'bolgem' ? '@bolgem' : '@tum');
    var mv = $('fMulk').value;
    $('fMulk').innerHTML = '<option value="">Tümü</option>' + Object.keys(mulkler).sort(function (a, b) { return a.localeCompare(b, 'tr'); }).map(function (m) { return '<option>' + Z.esc(m) + '</option>'; }).join('');
    $('fMulk').value = mv;
    $('fZaman').value = String(durum.gun);
  }

  function olaylar() {
    $('fIlce').onchange = function () {
      var v = this.value;
      if (v === '@bolgem') { durum.kapsam = 'bolgem'; durum.ilce = ''; }
      else if (v === '@tum') { durum.kapsam = 'tum'; durum.ilce = ''; }
      else { durum.ilce = v; }
      $('tumIlceler').checked = durum.kapsam === 'tum' || !!durum.ilce;
      durum.sayfa = 0; ciz();
    };
    if ($('fKapali')) $('fKapali').onchange = function () { durum.kapali = this.value; durum.sayfa = 0; ciz(); };
    $('fIslem').onchange = function () { durum.islem = this.value; durum.sayfa = 0; ciz(); };
    $('fMulk').onchange = function () { durum.mulk = this.value; durum.sayfa = 0; ciz(); };
    $('fOda').onchange = function () { durum.oda = this.value; durum.sayfa = 0; ciz(); };
    $('fSira').onchange = function () { durum.sira = this.value; durum.tSira = this.value === 'yeni' ? 'tarih' : 'butce'; durum.tYon = this.value === 'artan' ? 1 : -1; ciz(); };
    $('fZaman').onchange = function () { zamanAyarla(parseInt(this.value, 10)); };
    var t; $('fAra').oninput = function () { var v = this.value; clearTimeout(t); t = setTimeout(function () { durum.ara = v; durum.sayfa = 0; ciz(); }, 200); };
    $('hapTumu').onclick = function () { zamanAyarla(durum.gorunum === 'tablo' ? 183 : 60); };
    $('hapYeni').onclick = function () { zamanAyarla(1); };
    $('gKart').onclick = function () { gorunumDegis('kart'); };
    $('gTablo').onclick = function () { gorunumDegis('tablo'); };
    $('filtreAc').onclick = function () { $('filtre').classList.toggle('kapali'); };
  }

  function zamanAyarla(g) {
    var eski = durum.gun; durum.gun = g; durum.sayfa = 0;
    $('fZaman').value = String(g);
    if (g > 60 && eski <= 60) yukle(); else ciz();
  }
  function gorunumDegis(g) {
    durum.gorunum = g; durum.sayfa = 0; ayarSakla(); gorunumButon();
    if (g === 'tablo' && durum.gun === 60) zamanAyarla(183);
    else if (g === 'kart' && durum.gun === 183) zamanAyarla(60);
    else ciz();
  }
  function gorunumButon() {
    $('gKart').classList.toggle('aktif', durum.gorunum === 'kart');
    $('gTablo').classList.toggle('aktif', durum.gorunum === 'tablo');
  }

  /* Süzme */
  function odaUyar(v, oda) {
    if (!oda) return true;
    var s = String(v.oda_sayisi_m2 || '').replace(/\s/g, '');
    if (oda === '5') return /(^|[^0-9])([5-9]|\d{2})\+\d/.test(s);
    return s.indexOf(oda) >= 0;
  }
  function suz() {
    var esik = Date.now() - durum.gun * 86400000;
    var ara = Z.norm(durum.ara);
    var bset = bolgem.map(Z.norm);
    return tumu.filter(function (v) {
      if (v._t && v._t < esik) return false;
      var il = Z.ilceleri(v);
      if (durum.ilce) { if (il.indexOf(durum.ilce) < 0) return false; }
      else if (durum.kapsam === 'bolgem') { if (!il.some(function (i) { return bset.indexOf(Z.norm(i)) >= 0; })) return false; }
      if (durum.kapali === 'kapali' && !Z.kapaliMi(v)) return false;
      if (durum.kapali === 'acik' && Z.kapaliMi(v)) return false;
      if (durum.islem && Z.islemNorm(v) !== durum.islem) return false;
      if (durum.mulk && Z.ilceNorm(String(v.mulk_tipi || '').trim()) !== durum.mulk) return false;
      if (!odaUyar(v, durum.oda)) return false;
      if (ara) {
        var h = Z.norm([v.ozet, v.ozel_kriterler, v.ozellikler, v.bolge_mahalle, v.talep_eden_danisan, v.iletisim_not, il.join(' '), v.mulk_tipi, v.oda_sayisi_m2].join(' '));
        if (h.indexOf(ara) < 0) return false;
      }
      return true;
    });
  }
  function sirala(l, alan, yon) {
    var deger = {
      tarih: function (v) { return v._t || 0; },
      butce: function (v) { return Z.butceSayi(v._deger); },
      islem: function (v) { return Z.islemNorm(v); },
      ilce: function (v) { return Z.anaIlce(v); },
      mahalle: function (v) { return String(v.bolge_mahalle || ''); },
      tip: function (v) { return String(v.mulk_tipi || '') + ' ' + String(v.oda_sayisi_m2 || ''); },
      talep: function (v) { return String(v.ozet || ''); },
      danisman: function (v) { return Z.isimAyikla(v.talep_eden_danisan); },
      kaynak: function (v) { return Z.kaynakEtiket(v); }
    }[alan];
    return l.slice().sort(function (a, b) {
      var x = deger(a), y = deger(b);
      if (x === null && y === null) return 0;
      if (x === null) return 1;
      if (y === null) return -1;
      if (typeof x === 'number') return (x - y) * yon;
      return String(x).localeCompare(String(y), 'tr') * yon;
    });
  }

  /* Çizim */
  function ciz() {
    var l = suz();
    var son24 = tumu.filter(function (v) { return v._t && Date.now() - v._t < 86400000; });
    $('hapYeni').textContent = 'Son 24 saat · ' + son24.length;
    $('hapYeni').classList.toggle('aktif', durum.gun === 1);
    $('hapTumu').classList.toggle('aktif', durum.gun !== 1);
    $('hapTumu').textContent = 'Tümü';
    $('altBaslik').textContent = 'Zeta + Startkey · ' + ({ 1: 'son 24 saat', 7: 'son 7 gün', 30: 'son 30 gün', 60: 'son 60 gün', 183: 'son 6 ay' }[durum.gun] || '');
    var kapsamYazi = durum.ilce ? durum.ilce : (durum.kapsam === 'bolgem' ? 'bölgelerin' : 'tüm ilçeler');
    if (durum.gorunum === 'kart') kartCiz(l, kapsamYazi); else tabloCiz(l, kapsamYazi);
  }

  function kartCiz(l, kapsamYazi) {
    if (durum.sira === 'yeni') l = sirala(l, 'tarih', -1); else l = sirala(l, 'butce', durum.sira === 'artan' ? 1 : -1);
    var gruplar = {};
    l.forEach(function (v) {
      var il = Z.ilceleri(v);
      var anahtar = durum.ilce || (durum.kapsam === 'bolgem' ? (il.find(function (i) { return bolgem.indexOf(i) >= 0; }) || il[0]) : il[0]) || 'Diğer';
      (gruplar[anahtar] = gruplar[anahtar] || []).push(v);
    });
    var adlar = Object.keys(gruplar).sort(function (a, b) { return a === 'Diğer' ? 1 : b === 'Diğer' ? -1 : a.localeCompare(b, 'tr'); });
    $('ozetSatir').innerHTML = (adlar.length > 1 ? '<span style="font-size:13px;color:var(--yazi3)">İlçeye atla:</span><div class="atla">' +
      adlar.map(function (a, i) { return '<a href="#g' + i + '" style="background:' + Z.ilceRenk(a) + '">' + Z.esc(a) + '</a>'; }).join('') + '</div>' : '') +
      '<span class="sag">' + l.length + ' ' + CFG.birim + ' · ' + Z.esc(kapsamYazi) + '</span>';
    if (!l.length) { $('icerik').innerHTML = bosMesaj(); return; }
    $('icerik').innerHTML = adlar.map(function (a, i) {
      var r = Z.ilceRenk(a);
      return '<section class="grup"><h2 id="g' + i + '"><span class="harf" style="background:' + r + '">' + Z.esc(a.charAt(0)) + '</span>' + Z.esc(a) +
        '<span class="say">' + gruplar[a].length + ' ' + CFG.birim + '</span></h2><div class="izgara">' + gruplar[a].map(function (v) { return Z.kart(v, CFG.tur); }).join('') + '</div></section>';
    }).join('');
  }

  var SUTUNLAR = [['tarih', 'Tarih'], ['islem', 'İşlem'], ['ilce', 'İlçe'], ['mahalle', 'Mahalle'], ['tip', 'Tip · oda'], ['talep', CFG.metinAd], ['butce', CFG.degerAd], ['danisman', 'Danışman'], ['kaynak', 'Kaynak']];
  var SAYFA = 50;
  function tabloCiz(l, kapsamYazi) {
    l = sirala(l, durum.tSira, durum.tYon);
    var sayfaSay = Math.max(1, Math.ceil(l.length / SAYFA));
    if (durum.sayfa >= sayfaSay) durum.sayfa = sayfaSay - 1;
    var dilim = l.slice(durum.sayfa * SAYFA, (durum.sayfa + 1) * SAYFA);
    $('ozetSatir').innerHTML = '<span>' + l.length + ' ' + CFG.birim + ' · ' + Z.esc(kapsamYazi) + ' · satıra tıklayınca metin açılır</span>' +
      '<span class="sag"><button class="link-btn" id="excelBtn">Excel’e aktar</button></span>';
    $('excelBtn').onclick = function () { excelAktar(l); };
    if (!l.length) { $('icerik').innerHTML = bosMesaj(); return; }
    var bas = SUTUNLAR.map(function (s) {
      var ok = durum.tSira === s[0] ? (durum.tYon > 0 ? ' ↑' : ' ↓') : '';
      return '<th scope="col"' + (s[0] === 'butce' ? ' style="text-align:right"' : '') + '><button data-sira="' + s[0] + '">' + s[1] + ok + '</button></th>';
    }).join('') + '<th scope="col" style="text-align:center">★</th>';
    var satirlar = dilim.map(function (v, sira) {
      var islem = Z.islemNorm(v), rz = islem === 'Satılık' ? 'r-satilik' : islem === 'Kiralık' ? 'r-kiralik' : 'r-belirsiz';
      var k = Z.kaynakEtiket(v);
      var acik = String(acikDetay) === String(v.id);
      return '<tr class="satir' + (sira % 2 ? ' zebra' : '') + (acik ? ' acik' : '') + '" data-id="' + Z.esc(v.id) + '" tabindex="0" aria-expanded="' + acik + '">' +
        '<td class="nw" style="color:var(--yazi3)">' + Z.esc(Z.zamanYaz(v.tarih)) + (v._adet > 1 ? ' <b>×' + v._adet + '</b>' : '') + '</td>' +
        '<td><span class="rozet ' + rz + '">' + islem + '</span></td>' +
        '<td style="font-weight:600">' + Z.esc(Z.ilceleri(v).join(', ') || '-') + '</td>' +
        '<td>' + Z.esc(v.bolge_mahalle || '') + '</td>' +
        '<td class="nw">' + Z.esc([v.mulk_tipi, v.oda_sayisi_m2].filter(Boolean).join(' · ')) + '</td>' +
        '<td style="min-width:200px;max-width:320px">' + Z.esc(v.ozet || v.ozel_kriterler || v.ozellikler || '') +
          (/^https?:\/\//i.test(String(v.ilan_linki || '').trim()) ? ' <a class="ilan-link" href="' + Z.esc(String(v.ilan_linki).trim()) + '" target="_blank" rel="noopener noreferrer">↗ İlan</a>' : '') + '</td>' +
        '<td class="sayi">' + Z.esc(Z.butceYaz(v._deger)) + '</td>' +
        '<td class="nw">' + Z.esc(Z.isimAyikla(v.talep_eden_danisan)) + (Z.iletisimHtml(v) ? '<div class="iletisim" style="white-space:normal;max-width:220px">' + Z.iletisimHtml(v) + '</div>' : '') + '</td>' +
        '<td><span class="kaynak ' + (k === 'Zeta' ? 'k-zeta' : 'k-startkey') + '">' + k + '</span></td>' +
        '<td style="text-align:center">' + Z.yildizHtml(CFG.tablo, v.id) + '</td></tr>' +
        (acik ? '<tr class="detay"><td colspan="10"><div class="metin-ic" id="tDetay"></div></td></tr>' : '');
    }).join('');
    $('icerik').innerHTML = '<div class="kutu tablo-kap"><table class="zr"><thead><tr>' + bas + '</tr></thead><tbody>' + satirlar + '</tbody></table></div>' +
      (sayfaSay > 1 ? '<div class="sayfalama" style="margin-top:12px"><button id="sOnce"' + (durum.sayfa === 0 ? ' disabled' : '') + '>Önceki</button><span>' + (durum.sayfa + 1) + ' / ' + sayfaSay + '</span><button id="sSonra"' + (durum.sayfa >= sayfaSay - 1 ? ' disabled' : '') + '>Sonraki</button></div>' : '');
    if (acikDetay !== null && $('tDetay')) Z.detayDoldur($('tDetay'), acikDetay, CFG.tur);
    $('icerik').querySelectorAll('th button').forEach(function (b) {
      b.onclick = function () {
        var s = b.getAttribute('data-sira');
        if (durum.tSira === s) durum.tYon = -durum.tYon; else { durum.tSira = s; durum.tYon = (s === 'tarih' || s === 'butce') ? -1 : 1; }
        ciz();
      };
    });
    $('icerik').querySelectorAll('tr.satir').forEach(function (tr) {
      var ac = function (e) { if (e && e.target.closest && e.target.closest('.yildiz, a')) return; var id = tr.getAttribute('data-id'); acikDetay = String(acikDetay) === id ? null : id; ciz(); };
      tr.onclick = ac;
      tr.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ac(); } };
    });
    if ($('sOnce')) $('sOnce').onclick = function () { durum.sayfa--; acikDetay = null; ciz(); window.scrollTo(0, 0); };
    if ($('sSonra')) $('sSonra').onclick = function () { durum.sayfa++; acikDetay = null; ciz(); window.scrollTo(0, 0); };
  }

  function bosMesaj() {
    return '<div class="kutu bos">Bu filtrelerle ' + CFG.birim + ' bulunamadı.' +
      (durum.kapsam === 'bolgem' && !durum.ilce ? '<br><button class="link-btn" onclick="document.getElementById(\'tumIlceler\').click()">Tüm ilçeleri göster</button>' : '') + '</div>';
  }

  function excelAktar(l) {
    var yap = function () {
      var satir = l.map(function (v) {
        return {
          'Tarih': v.tarih ? new Date(v.tarih).toLocaleString('tr-TR') : '', 'İşlem': Z.islemNorm(v), 'İlçe': Z.ilceleri(v).join(', '),
          'Mahalle': v.bolge_mahalle || '', 'Mülk tipi': v.mulk_tipi || '', 'Oda': v.oda_sayisi_m2 || '', [CFG.metinAd]: v.ozet || '',
          [CFG.degerAd]: Z.butceSayi(v._deger) !== null ? Z.butceSayi(v._deger) : (v._deger || ''), 'İlan linki': v.ilan_linki || '',
          'Danışman': Z.isimAyikla(v.talep_eden_danisan), 'İletişim': String(v.iletisim_not || '').trim(), 'E-posta': Z.epostaAyikla(v.talep_eden_danisan), 'Kaynak': Z.kaynakEtiket(v), 'Gönderim': v._adet || 1
        };
      });
      var ws = XLSX.utils.json_to_sheet(satir), wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, CFG.excelAd);
      XLSX.writeFile(wb, CFG.excelDosya + '_' + new Date().toISOString().slice(0, 10) + '.xlsx');
    };
    if (window.XLSX) return yap();
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
    s.onload = yap; s.onerror = function () { Z.bildir('Excel kütüphanesi yüklenemedi'); };
    document.head.appendChild(s);
  }

  document.addEventListener('zr-fav', function () { /* yıldızlar zr.js'te güncelleniyor */ });
})();
