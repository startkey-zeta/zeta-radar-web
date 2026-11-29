/* Zeta Radar · FSBO / Startkey ilan listesi (İlan Defteri düzeni) */
(function () {
  'use strict';
  var CFG = window.ZR_ILAN; // { tur:'fsbo'|'startkey', marka:'mulk_sahibi'|'startkey', sayfa, baslik }
  var Z, $ = function (id) { return document.getElementById(id); };
  var bolgem = [], varsayilanMi = false, gecici = '', tumu = [], goster = 60;
  var F = { ilce: '', islem: '', oda: [], f1: '', f2: '', ara: '', sira: 'yeni' };
  var ODALAR = ['1+0', '1+1', '2+1', '3+1', '4+1', '5+'];

  ZR.basla(CFG.sayfa).then(function () {
    Z = ZR;
    return Z.sb.rpc('zr_pazar_bolgeleri', { p_tur: CFG.tur }).then(function (r) {
      bolgem = (r.data || []).map(Z.ilceNorm);
      if (bolgem.length) return;
      return Z.sb.rpc('zr_bolgelerim').then(function (r2) {
        bolgem = (r2.data || []).map(Z.ilceNorm).slice(0, 4);
        varsayilanMi = bolgem.length > 0;
      });
    }).then(function () { aracCiz(); bolgeBarCiz(); yukle(); window.addEventListener('hashchange', hashKontrol); });
  });

  /* ── veri ── */
  function etkinIlceler() { var l = bolgem.slice(); if (gecici && l.indexOf(gecici) < 0) l.push(gecici); return l; }
  function yukle() {
    var il = etkinIlceler();
    if (!il.length) { $('liste').innerHTML = '<div class="kutu bos">Henüz bölge seçmedin.<br><button class="link-btn" id="ilkSec">Bölgelerini seç</button></div>'; $('ilkSec').onclick = bolgeModal; $('sayac').textContent = ''; return; }
    $('liste').innerHTML = '<div class="yukleniyor">İlanlar yükleniyor…</div>';
    Z.sb.rpc('zr_pazar_ilanlar', { p_marka: CFG.marka, p_ilceler: il }).then(function (r) {
      if (r.error) { $('liste').innerHTML = '<div class="hata">İlanlar alınamadı: ' + Z.esc(r.error.message) + '</div>'; return; }
      tumu = (r.data || []).map(hazirla);
      goster = 60; ciz(); hashKontrol();
    });
  }
  function sayi(v) { if (v === null || v === undefined || v === '') return null; var n = parseFloat(String(v).replace(/\s/g, '')); return isNaN(n) ? null : n; }
  function tarihCoz(s) {
    s = String(s || '').trim(); if (!s) return null;
    var m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    var d = new Date(s); return isNaN(d) ? null : d;
  }
  function hazirla(v) {
    v._fiyat = sayi(v.fiyat);
    v._birim = sayi(v.birim_fiyat);
    v._m2 = sayi(v.m2);
    if (v._birim === null && v._fiyat && v._m2) v._birim = v._fiyat / v._m2;
    var gun = sayi(v.ilan_suresi);
    if (gun === null) { var t = tarihCoz(v.ilan_tarihi); if (t) gun = Math.max(0, Math.floor((Date.now() - t.getTime()) / 86400000)); }
    v._gun = gun;
    v._oda = String(v.oda_sayisi || '').replace(/\s/g, '');
    v._islem = Z.islemNorm(v);
    v._ilce = Z.ilceNorm(v.ilce);
    var m = String(v.ilan_linki || '').match(/(\d{6,})(?!.*\d{6,})/);
    v._no = m ? m[1] : '';
    return v;
  }
  function tl(n) { return n === null || n === undefined ? '-' : Math.round(n).toLocaleString('tr-TR') + ' TL'; }
  function baslik(v) {
    var tur = String(v.mulk_turu || v.mulk_tipi || '').trim();
    return [v._islem !== 'Belirsiz' ? v._islem : '', v.oda_sayisi, tur].filter(Boolean).join(' ') || 'İlan';
  }
  function yer(v) { return [v._ilce, v.mahalle].filter(Boolean).join(' · '); }
  function evet(x) { var s = Z.trKucuk(x); return s === 'evet' || s === 'var' || s === 'true' || s === '1'; }

  /* ── süzme ── */
  function odaUyar(v) {
    if (!F.oda.length) return true;
    return F.oda.some(function (o) {
      if (o === '5+') return /^([5-9]|\d{2})\+/.test(v._oda);
      return v._oda.indexOf(o) === 0;
    });
  }
  function liste() {
    var ara = Z.norm(F.ara), f1 = sayi(F.f1), f2 = sayi(F.f2);
    var l = tumu.filter(function (v) {
      if (F.ilce && v._ilce !== F.ilce) return false;
      if (F.islem && v._islem !== F.islem) return false;
      if (!odaUyar(v)) return false;
      if (f1 !== null && (v._fiyat === null || v._fiyat < f1)) return false;
      if (f2 !== null && (v._fiyat === null || v._fiyat > f2)) return false;
      if (ara && Z.norm([v.mahalle, v._ilce, v.ofis, v.talep_eden_danisan, v._no, baslik(v)].join(' ')).indexOf(ara) < 0) return false;
      return true;
    });
    var s = {
      yeni: function (a, b) { return (a._gun === null ? 9e9 : a._gun) - (b._gun === null ? 9e9 : b._gun); },
      artan: function (a, b) { return (a._fiyat || 9e15) - (b._fiyat || 9e15); },
      azalan: function (a, b) { return (b._fiyat || 0) - (a._fiyat || 0); },
      birim: function (a, b) { return (a._birim || 9e15) - (b._birim || 9e15); }
    }[F.sira];
    return l.sort(s);
  }

  /* ── araç çubuğu ── */
  function aracCiz() {
    $('arac').innerHTML =
      '<div class="il-satir"><input type="search" id="aAra" placeholder="mahalle, ofis, ilan no…" aria-label="Ara">' +
      '<select id="aIlce" aria-label="İlçe"></select>' +
      '<select id="aSira" aria-label="Sırala"><option value="yeni">En yeni</option><option value="artan">Fiyat (artan)</option><option value="azalan">Fiyat (azalan)</option><option value="birim">m² fiyatı (artan)</option></select></div>' +
      '<div class="il-satir">' +
      ['', 'Satılık', 'Kiralık'].map(function (x) { return '<button class="cip' + (F.islem === x ? ' on' : '') + '" data-islem="' + x + '">' + (x || 'Tümü') + '</button>'; }).join('') +
      '<span class="il-ayrac"></span>' +
      ODALAR.map(function (o) { return '<button class="cip" data-oda="' + o + '">' + o + '</button>'; }).join('') +
      '<span class="il-ayrac"></span>' +
      '<input id="aF1" inputmode="numeric" placeholder="min TL" aria-label="En düşük fiyat"><input id="aF2" inputmode="numeric" placeholder="max TL" aria-label="En yüksek fiyat">' +
      '</div>';
    ilceSecenek();
    var t; $('aAra').oninput = function () { var v = this.value; clearTimeout(t); t = setTimeout(function () { F.ara = v; goster = 60; ciz(); }, 200); };
    $('aSira').onchange = function () { F.sira = this.value; ciz(); };
    $('aIlce').onchange = function () {
      var v = this.value;
      if (v === '@gecici') { geciciSec(); return; }
      F.ilce = v; goster = 60; ciz();
    };
    var fz; [$('aF1'), $('aF2')].forEach(function (i) {
      i.oninput = function () {
        var temiz = this.value.replace(/\D/g, ''); this.value = temiz ? (+temiz).toLocaleString('tr-TR') : '';
        clearTimeout(fz); fz = setTimeout(function () { F.f1 = $('aF1').value.replace(/\D/g, ''); F.f2 = $('aF2').value.replace(/\D/g, ''); goster = 60; ciz(); }, 300);
      };
    });
    $('arac').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-islem')) { F.islem = b.getAttribute('data-islem'); $('arac').querySelectorAll('[data-islem]').forEach(function (x) { x.classList.toggle('on', x === b); }); }
      else if (b.hasAttribute('data-oda')) { var o = b.getAttribute('data-oda'); var i = F.oda.indexOf(o); if (i >= 0) F.oda.splice(i, 1); else F.oda.push(o); b.classList.toggle('on'); }
      goster = 60; ciz();
    };
  }
  function ilceSecenek() {
    var il = etkinIlceler();
    $('aIlce').innerHTML = '<option value="">Tüm bölgelerim (' + il.length + ')</option>' +
      il.map(function (i) { return '<option' + (F.ilce === i ? ' selected' : '') + '>' + Z.esc(i) + (i === gecici && bolgem.indexOf(i) < 0 ? ' (geçici)' : '') + '</option>'; }).join('') +
      '<option value="@gecici">+ Başka ilçeye bak…</option>';
  }
  function geciciSec() {
    var z = document.createElement('div'); z.className = 'modal-zemin';
    z.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="gB"><h3 id="gB">Başka ilçeye bak</h3><p>Bugün bakmak istediğin ilçeyi seç. Kaydedilmez, bölgelerin değişmez.</p>' +
      '<div class="ilce-sec">' + Z.IZMIR_ILCELERI.filter(function (i) { return bolgem.indexOf(i) < 0; }).map(function (i) { return '<label><input type="radio" name="gi" value="' + Z.esc(i) + '"' + (gecici === i ? ' checked' : '') + '>' + Z.esc(i) + '</label>'; }).join('') + '</div>' +
      '<div class="modal-dip">' + (gecici ? '<button class="btn" id="gKaldir">Geçiciyi kaldır</button>' : '') + '<button class="btn" id="gVaz">Vazgeç</button><button class="btn ana" id="gTamam">Göster</button></div></div>';
    document.body.appendChild(z);
    var kapat = function () { z.remove(); ilceSecenek(); };
    z.onclick = function (e) { if (e.target === z) kapat(); };
    z.querySelector('#gVaz').onclick = kapat;
    if (z.querySelector('#gKaldir')) z.querySelector('#gKaldir').onclick = function () { gecici = ''; F.ilce = ''; z.remove(); ilceSecenek(); yukle(); };
    z.querySelector('#gTamam').onclick = function () {
      var s = z.querySelector('input[name=gi]:checked'); if (!s) return kapat();
      gecici = s.value; F.ilce = gecici; z.remove(); ilceSecenek(); yukle();
    };
  }

  /* ── bölgelerim ── */
  function bolgeBarCiz() {
    var b = $('bolgeBar');
    b.innerHTML = '<span class="bas">' + CFG.baslik + ' bölgelerim (' + bolgem.length + '/4)</span>' +
      (bolgem.map(function (i) { var r = Z.ilceRenk(i); return '<span class="etiket" style="color:' + r + ';background:' + r + '14;border-color:' + r + '40">' + Z.esc(i) + '</span>'; }).join('') || '<span style="font-size:13px;color:var(--yazi3)">Henüz bölge seçmedin.</span>') +
      '<button class="link-btn" id="bDuz">' + (bolgem.length && !varsayilanMi ? 'Düzenle' : 'Bölge seç') + '</button>' +
      (varsayilanMi ? '<span style="font-size:12.5px;color:var(--yazi3)">Talep bölgelerin kullanılıyor; kendi seçimini kaydedebilirsin.</span>' : '');
    $('bDuz').onclick = bolgeModal;
  }
  function bolgeModal() {
    var secili = bolgem.slice();
    var z = document.createElement('div'); z.className = 'modal-zemin';
    z.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mB"><h3 id="mB">' + CFG.baslik + ' bölgelerim</h3>' +
      '<p>' + CFG.baslik + ' ilanlarını takip edeceğin en fazla 4 ilçe. Talep / portföy bölgelerinden bağımsızdır.</p><div class="ilce-sec" id="ilceSec"></div>' +
      '<div class="modal-dip"><button class="btn" id="mVaz">Vazgeç</button><button class="btn ana" id="mKay">Kaydet</button></div></div>';
    document.body.appendChild(z);
    function c() {
      z.querySelector('#ilceSec').innerHTML = Z.IZMIR_ILCELERI.map(function (i) {
        var s = secili.indexOf(i) >= 0, p = !s && secili.length >= 4;
        return '<label class="' + (s ? 'secili' : '') + (p ? ' pasif' : '') + '"><input type="checkbox" value="' + Z.esc(i) + '"' + (s ? ' checked' : '') + (p ? ' disabled' : '') + '>' + Z.esc(i) + '</label>';
      }).join('');
    }
    c();
    z.querySelector('#ilceSec').onchange = function (e) {
      var v = e.target.value;
      if (e.target.checked) { if (secili.length < 4) secili.push(v); } else secili = secili.filter(function (x) { return x !== v; });
      c();
    };
    var kapat = function () { z.remove(); };
    z.onclick = function (e) { if (e.target === z) kapat(); };
    z.querySelector('#mVaz').onclick = kapat;
    z.querySelector('#mKay').onclick = function () {
      var btn = this; btn.disabled = true; btn.textContent = 'Kaydediliyor…';
      Z.sb.rpc('zr_pazar_bolge_kaydet', { p_tur: CFG.tur, p_ilceler: secili }).then(function (r) {
        if (r.error) { btn.disabled = false; btn.textContent = 'Kaydet'; Z.bildir('Kaydedilemedi: ' + r.error.message); return; }
        bolgem = (r.data || []).map(Z.ilceNorm); varsayilanMi = false; F.ilce = '';
        kapat(); bolgeBarCiz(); ilceSecenek(); yukle(); Z.bildir('Bölgelerin kaydedildi');
      });
    };
  }

  /* ── liste ── */
  var FOTO_YOK = '<div class="il-foto il-yok">Fotoğraf yok</div>';
  function satir(v) {
    var roz = [];
    if (v._gun !== null && v._gun <= 3) roz.push('<span class="il-rozet yesil">Yeni</span>');
    if (v.site_icerisinde && evet(v.site_icerisinde)) roz.push('<span class="il-rozet">Site içi</span>');
    if (v.esyali && evet(v.esyali)) roz.push('<span class="il-rozet">Eşyalı</span>');
    if (v.ilan_kaynagi) roz.push('<span class="il-rozet gri">' + Z.esc(String(v.ilan_kaynagi).replace(/\.com$/i, '')) + '</span>');
    var kim = CFG.tur === 'startkey' ? [v.ofis, Z.isimAyikla(v.talep_eden_danisan)].filter(Boolean).join(' · ') : Z.isimAyikla(v.talep_eden_danisan);
    return '<article class="il-kart" data-id="' + Z.esc(v.id) + '" tabindex="0" role="button" aria-label="' + Z.esc(baslik(v) + ', ' + yer(v)) + '">' + FOTO_YOK +
      '<div class="il-ic"><div class="il-bas">' + Z.esc(baslik(v)) + '</div>' +
      '<div class="il-yer">' + Z.esc(yer(v)) + '</div>' +
      '<div class="il-fiyat">' + tl(v._fiyat) + (v._birim ? ' <small>' + tl(v._birim) + '/m²</small>' : '') + '</div>' +
      '<div class="il-alt">' + Z.esc([v._m2 ? v._m2 + ' m²' : '', v.kat ? v.kat + (/kat/i.test(v.kat) ? '' : '. kat') : '', v.bina_yasi !== null && v.bina_yasi !== undefined && v.bina_yasi !== '' ? v.bina_yasi + ' yaş' : '', v._gun !== null ? v._gun + ' gündür yayında' : ''].filter(Boolean).join(' · ')) + '</div>' +
      (kim ? '<div class="il-alt">' + Z.esc(kim) + '</div>' : '') +
      (roz.length ? '<div>' + roz.join('') + '</div>' : '') + '</div></article>';
  }
  function ciz() {
    var l = liste();
    $('sayac').textContent = l.length + ' ilan' + (F.ilce ? ' · ' + F.ilce : ' · ' + etkinIlceler().join(', '));
    if (!l.length) { $('liste').innerHTML = '<div class="kutu bos">Bu filtrelerle ilan bulunamadı.</div>'; return; }
    $('liste').innerHTML = l.slice(0, goster).map(satir).join('') +
      (l.length > goster ? '<button class="btn il-daha" id="daha">Daha fazla göster (' + (l.length - goster) + ')</button>' : '');
    if ($('daha')) $('daha').onclick = function () { goster += 60; ciz(); };
  }
  document.addEventListener('click', function (e) {
    var k = e.target.closest && e.target.closest('.il-kart');
    if (k) location.hash = 'ilan-' + k.getAttribute('data-id');
  });
  document.addEventListener('keydown', function (e) {
    var k = e.target.closest && e.target.closest('.il-kart');
    if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); location.hash = 'ilan-' + k.getAttribute('data-id'); }
  });

  /* ── detay katmanı ── */
  function hashKontrol() {
    var m = location.hash.match(/^#ilan-(.+)$/);
    var eski = $('katman');
    if (!m) { if (eski) { eski.remove(); document.body.style.overflow = ''; } return; }
    var v = tumu.find(function (x) { return String(x.id) === m[1]; });
    if (!v) return;
    if (eski) eski.remove();
    var satirlar = [
      ['Fiyat', tl(v._fiyat)], ['m² fiyatı', v._birim ? tl(v._birim) : ''], ['İşlem', v._islem !== 'Belirsiz' ? v._islem : ''],
      ['Emlak tipi', v.mulk_turu || v.mulk_tipi], ['Oda', v.oda_sayisi], ['m²', v._m2 ? v._m2 + ' m²' : ''],
      ['Bulunduğu kat', v.kat], ['Bina yaşı', v.bina_yasi], ['Site içinde', v.site_icerisinde], ['Eşyalı', v.esyali],
      ['Kullanım durumu', v.kullanim_durumu], ['İlan tarihi', v.ilan_tarihi], ['Yayında', v._gun !== null ? v._gun + ' gün' : ''],
      ['İlan kaynağı', v.ilan_kaynagi], ['İlan no', v._no], [CFG.tur === 'startkey' ? 'Ofis' : '', CFG.tur === 'startkey' ? v.ofis : ''],
      [CFG.tur === 'startkey' ? 'Danışman' : 'İlan sahibi', Z.isimAyikla(v.talep_eden_danisan)], ['Son görülme', v.guncelleme_tarihi ? Z.zamanYaz(v.guncelleme_tarihi) : '']
    ].filter(function (s) { return s[0] && s[1] !== null && s[1] !== undefined && String(s[1]).trim() !== ''; });
    var k = document.createElement('div'); k.className = 'il-katman'; k.id = 'katman';
    k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true'); k.setAttribute('aria-label', baslik(v));
    k.innerHTML = '<div class="il-kbas"><button id="kGeri" aria-label="Listeye dön"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div>' + Z.esc(baslik(v)) + '</div></div>' +
      '<div class="il-ic2">' +
      '<div class="il-galeri"><span>Fotoğraflar Revy bağlantısı kurulunca burada görünecek</span></div>' +
      '<div class="il-blok"><div class="il-dbas">' + Z.esc(baslik(v)) + '</div><div class="il-yer">' + Z.esc(yer(v)) + '</div>' +
      '<div class="il-dfiyat">' + tl(v._fiyat) + '</div>' +
      '<div class="il-linkler">' + (v.ilan_linki ? '<a class="btn ana" href="' + Z.esc(v.ilan_linki) + '">Portalda aç</a>' : '') +
      (v._no ? '<button class="btn" id="kNo">İlan no kopyala</button>' : '') + '</div></div>' +
      '<div class="il-blok"><h3>İlan detayları</h3><div class="il-ptablo">' +
      satirlar.map(function (s) { return '<div><span>' + Z.esc(s[0]) + '</span><b>' + Z.esc(s[1]) + '</b></div>'; }).join('') + '</div></div>' +
      '<div class="il-blok il-not">' + (CFG.tur === 'fsbo' ? 'Mülk sahibinin telefonu' : 'Danışmanın telefonu') + ' ve ilan tarihçesi, Revy detay bağlantısı kurulunca bu sayfaya eklenecek.</div>' +
      '</div>';
    document.body.appendChild(k); document.body.style.overflow = 'hidden';
    $('kGeri').onclick = function () { history.length > 1 ? history.back() : (location.hash = ''); };
    $('kGeri').focus();
    if ($('kNo')) $('kNo').onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(v._no) : Promise.reject()).then(function () { Z.bildir('İlan no kopyalandı: ' + v._no); }, function () { Z.bildir('İlan no: ' + v._no); });
    };
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('katman')) $('kGeri').click(); });
})();
