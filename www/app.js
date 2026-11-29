/* Personel - Mini Puantaj Tanımlar ekranından ayrılmış personel tanımlama uygulaması */
(function () {
  'use strict';

  var K_PERSONEL = 'ps_personel', K_SILINEN = 'ps_silinen', K_GOREV = 'ps_gorev', K_GSILINEN = 'ps_gorev_silinen';

  // yüzsüz porte simgeleri
  var IKON = {
    'Erkek': '<svg class="gicon" viewBox="0 0 24 24" aria-label="Erkek"><circle cx="12" cy="7.5" r="4.5" fill="#1f6fb5"/><path d="M3.5 22c0-5 3.8-8.5 8.5-8.5s8.5 3.5 8.5 8.5z" fill="#1f6fb5"/></svg>',
    'Kadın': '<svg class="gicon" viewBox="0 0 24 24" aria-label="Kadın"><path d="M12 2.2c-3.4 0-5.6 2.6-5.6 6 0 2.2-.6 4-1.6 5.3 1.6.6 3.3.8 4.6.7a5 5 0 0 0 5.2 0c1.3.1 3-.1 4.6-.7-1-1.3-1.6-3.1-1.6-5.3 0-3.4-2.2-6-5.6-6z" fill="#c2185b"/><path d="M12 15c-3.5 0-6.2 2.4-7.5 7h15c-1.3-4.6-4-7-7.5-7z" fill="#c2185b"/></svg>'
  };
  var CINS_GERI = { 'erkek': 'Erkek', 'kadın': 'Kadın', 'kadin': 'Kadın', 'bilinmiyor': 'Bilinmiyor' };

  var $ = function (id) { return document.getElementById(id); };
  var Cap = window.Capacitor;
  var isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  var plug = function (n) { return Cap && Cap.Plugins ? Cap.Plugins[n] : null; };

  /* ---------- Depolama ---------- */
  function oku(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast('Kayıt yapılamadı!'); } }

  var personel = oku(K_PERSONEL, []);   // [{id, ad, cinsiyet, gorevId, puantaj, pasif}]
  var silinen = oku(K_SILINEN, []);     // [{id, zaman, ad, pasif}]
  var gorevler = oku(K_GOREV, []);      // [{id, ad}]  (dizi sırası = kayıt sırası)
  var gSilinen = oku(K_GSILINEN, []);   // [{id, zaman, ad}]
  function kaydetPersonel() { yaz(K_PERSONEL, personel); puantajaPaylas(); }
  // Android: Mini Puantaj, Teslim Formu ve Sipariş Hazırlama, listeyi PuantajProvider üzerinden okur (Preferences "puantaj_personel").
  // Web: bu uygulamalar aynı siteden ps_personel'i (ve ps_gorev'i) doğrudan okur.
  function puantajaPaylas() {
    var Pref = plug('Preferences');
    if (!isNative || !Pref) return;
    var gAd = {};
    gorevler.forEach(function (g) { gAd[g.id] = g.ad; });
    var liste = personel.map(function (p) {
      return { id: p.id, ad: p.ad, cinsiyet: p.cinsiyet, puantaj: p.puantaj !== false, pasif: !!p.pasif, gorev: gAd[p.gorevId] || '' };
    });
    Pref.set({ key: 'puantaj_personel', value: JSON.stringify(liste) }).catch(function () {});
  }
  function kaydetSilinen() { yaz(K_SILINEN, silinen); }
  function kaydetGorev() { yaz(K_GOREV, gorevler); puantajaPaylas(); }
  function kaydetGSilinen() { yaz(K_GSILINEN, gSilinen); }

  /* ---------- Yardımcılar ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function gunAnahtar(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function tarihYaz(d) { return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); }
  function saatYaz(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function trKucuk(s) { return (s || '').toLocaleLowerCase('tr-TR'); }
  function adSirala(a, b) { return a.ad.localeCompare(b.ad, 'tr', { sensitivity: 'base' }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function temizAd(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function ayniAd(liste, ad) { return liste.some(function (q) { return trKucuk(q.ad) === trKucuk(ad); }); }
  function zamanSirala(a, b) { return a.zaman < b.zaman ? 1 : a.zaman > b.zaman ? -1 : 0; }

  function gorevBul(id) { for (var i = 0; i < gorevler.length; i++) if (gorevler[i].id === id) return gorevler[i]; return null; }
  function gorevAdla(ad) { for (var i = 0; i < gorevler.length; i++) if (trKucuk(gorevler[i].ad) === trKucuk(ad)) return gorevler[i]; return null; }
  function gorevAdi(id) { var g = gorevBul(id); return g ? g.ad : ''; }

  var toastT;
  function toast(m) {
    var t = $('toast'); t.textContent = m; t.classList.remove('hidden');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.add('hidden'); }, 2500);
  }

  /* ---------- Ekranlar ---------- */
  var aktifEkran = 'scrTanim';
  function ekranGoster(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.id === id); });
    aktifEkran = id;
    menuKapat();
    if (id === 'scrTanim') { renderTanim(); altPanelSigdir(); }
    if (id === 'scrSilinen') renderSilinen();
    if (id === 'scrGorev') renderGorev();
    if (id === 'scrGSilinen') renderGSilinen();
  }

  /* İsimleri sahaya sığdır: taşarsa yazı boyutunu küçült */
  function sigdir(kok) {
    requestAnimationFrame(function () {
      (kok || document).querySelectorAll('.fit').forEach(function (el) {
        el.style.fontSize = '';
        var fs = parseFloat(getComputedStyle(el).fontSize) || 16;
        while (fs > 9 && el.scrollWidth > el.clientWidth + 0.5) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
      });
    });
  }

  /* Personel alt paneli: önce "Görevler"; sığmazsa butonlar sıkışır, yine sığmazsa "Görev" */
  function altPanelSigdir() {
    var bar = $('tanimAlt');
    if (!bar.offsetParent) return;
    var tasiyor = function () { return bar.scrollWidth > bar.clientWidth + 0.5; };
    bar.classList.remove('sik');
    $('gorevlerEk').classList.remove('hidden');
    if (tasiyor()) bar.classList.add('sik');
    if (tasiyor()) $('gorevlerEk').classList.add('hidden');
  }

  var sigT;
  window.addEventListener('resize', function () { clearTimeout(sigT); sigT = setTimeout(function () { sigdir(); altPanelSigdir(); }, 150); });

  /* ---------- Paylaşım / indirme ---------- */
  function paylas(dataUrl, dosyaAdi, baslik, indirMesaji) {
    var Fs = plug('Filesystem'), Sh = plug('Share');
    if (isNative && Fs && Sh) {
      return Fs.writeFile({ path: dosyaAdi, data: dataUrl.split(',')[1], directory: 'CACHE' })
        .then(function (r) { return Sh.share({ title: baslik, files: [r.uri], dialogTitle: baslik }); })
        .catch(function (e) { if (!/cancel/i.test(String(e && e.message))) throw e; });
    }
    return fetch(dataUrl).then(function (r) { return r.blob(); }).then(function (blob) {
      var file = new File([blob], dosyaAdi, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], title: baslik })
          .catch(function (e) { if (e && e.name !== 'AbortError') indir(dataUrl, dosyaAdi); });
      }
      indir(dataUrl, dosyaAdi);
      toast(indirMesaji);
    });
  }
  function indir(dataUrl, ad) { var a = document.createElement('a'); a.href = dataUrl; a.download = ad; document.body.appendChild(a); a.click(); a.remove(); }

  /* ---------- Excel ---------- */
  var xlsxSoz = null;
  function xlsxYukle() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (!xlsxSoz) xlsxSoz = new Promise(function (ok, hata) {
      var s = document.createElement('script'); s.src = 'vendor/xlsx.full.min.js';
      s.onload = function () { ok(window.XLSX); };
      s.onerror = function () { xlsxSoz = null; hata(new Error('xlsx yüklenemedi')); };
      document.head.appendChild(s);
    });
    return xlsxSoz;
  }
  var MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  function hucre(row, adlar) {
    for (var i = 0; i < adlar.length; i++) {
      for (var k in row) if (trKucuk(k).replace(/\s+/g, ' ').trim() === adlar[i]) return row[k];
    }
    return undefined;
  }
  var GOREV_KOLON = ['görev i̇smi', 'görev ismi', 'görev adı', 'görev', 'gorev ismi', 'gorev', 'isim', 'ad'];
  function gorevSayfasi(X) {
    var ws = X.utils.json_to_sheet(gorevler.map(function (g) { return { 'Görev İsmi': g.ad }; }), { header: ['Görev İsmi'] });
    ws['!cols'] = [{ wch: 40 }];
    return ws;
  }
  // Görevler sayfasından yeni görev isimlerini toplar (var olanlar atlanır)
  function gorevleriOku(X, sayfa, yeniG) {
    if (!sayfa) return;
    X.utils.sheet_to_json(sayfa, { defval: '' }).forEach(function (row) {
      var ad = temizAd(hucre(row, GOREV_KOLON) || row[Object.keys(row)[0]]);
      if (!ad || ayniAd(gorevler, ad) || ayniAd(yeniG, ad)) return;
      yeniG.push({ id: uid(), ad: ad });
    });
  }
  function dosyaOku(dosya, isle) {
    Promise.all([xlsxYukle(), dosya.arrayBuffer()]).then(function (r) {
      isle(r[0], r[0].read(r[1], { type: 'array' }));
    }).catch(function (e) { console.error(e); toast('Dosya okunamadı. Excel (.xlsx) dosyası seçiniz.'); });
  }

  // Personel ekranı: Personel + Görevler sayfaları
  function disaAktar() {
    xlsxYukle().then(function (X) {
      var rows = personel.slice().sort(adSirala).map(function (p) {
        return { 'Adı Soyadı': p.ad, 'Cinsiyeti': p.cinsiyet, 'Görevi': gorevAdi(p.gorevId),
          'Puantajda Görünsün': p.puantaj === false ? 'Hayır' : 'Evet', 'Durumu': p.pasif ? 'Pasif' : 'Aktif' };
      });
      var wb = X.utils.book_new();
      var ws = X.utils.json_to_sheet(rows, { header: ['Adı Soyadı', 'Cinsiyeti', 'Görevi', 'Puantajda Görünsün', 'Durumu'] });
      ws['!cols'] = [{ wch: 32 }, { wch: 12 }, { wch: 24 }, { wch: 19 }, { wch: 10 }];
      X.utils.book_append_sheet(wb, ws, 'Personel');
      X.utils.book_append_sheet(wb, gorevSayfasi(X), 'Görevler');
      var b64 = X.write(wb, { bookType: 'xlsx', type: 'base64' });
      return paylas('data:' + MIME_XLSX + ';base64,' + b64, 'personel_' + gunAnahtar() + '.xlsx', 'Personel Excel', 'Excel dosyası indirildi.');
    }).catch(function (e) { console.error(e); toast('Dışa aktarılamadı.'); });
  }

  function iceAktar(dosya) {
    dosyaOku(dosya, function (X, wb) {
      var sPers = wb.Sheets['Personel'] || wb.Sheets[wb.SheetNames[0]];
      var yeniP = [], yeniG = [];
      gorevleriOku(X, wb.Sheets['Görevler'], yeniG);
      if (sPers) X.utils.sheet_to_json(sPers, { defval: '' }).forEach(function (row) {
        var ad = temizAd(hucre(row, ['adı soyadı', 'adi soyadi', 'ad soyad', 'isim soyisim', 'isim']) || row[Object.keys(row)[0]]);
        if (!ad || ayniAd(personel, ad) || ayniAd(yeniP, ad)) return;
        var cins = CINS_GERI[trKucuk(String(hucre(row, ['cinsiyeti', 'cinsiyet']) || '').trim())] || 'Bilinmiyor';
        var pasif = trKucuk(String(hucre(row, ['durumu', 'durum']) || '')).trim() === 'pasif';
        var puantaj = trKucuk(String(hucre(row, ['puantajda görünsün', 'puantaj']) || '')).trim() !== 'hayır';
        var gAd = temizAd(hucre(row, ['görevi', 'görev', 'gorevi', 'gorev'])), gorevId = '';
        if (gAd) {
          var g = gorevAdla(gAd);
          if (!g) { for (var i = 0; i < yeniG.length; i++) if (trKucuk(yeniG[i].ad) === trKucuk(gAd)) g = yeniG[i]; }
          if (!g) { g = { id: uid(), ad: gAd }; yeniG.push(g); }
          gorevId = g.id;
        }
        yeniP.push({ id: uid(), ad: ad, cinsiyet: cins, gorevId: gorevId, puantaj: puantaj, pasif: pasif });
      });
      if (!yeniP.length && !yeniG.length) { toast('Dosyada eklenecek yeni kayıt bulunamadı.'); return; }
      onay('İçe Aktar', yeniP.length + ' yeni personel ve ' + yeniG.length + ' yeni görev eklensin mi? (Var olan kayıtlar silinmez)', function () {
        yeniG.forEach(function (g) { gorevler.push(g); });
        yeniP.forEach(function (p) { personel.push(p); });
        kaydetGorev(); kaydetPersonel(); renderTanim();
        toast(yeniP.length + ' personel, ' + yeniG.length + ' görev eklendi.');
      });
    });
  }

  // Görevler ekranı: yalnız Görevler sayfası (durum kolonu yok)
  function gDisaAktar() {
    xlsxYukle().then(function (X) {
      var wb = X.utils.book_new();
      X.utils.book_append_sheet(wb, gorevSayfasi(X), 'Görevler');
      var b64 = X.write(wb, { bookType: 'xlsx', type: 'base64' });
      return paylas('data:' + MIME_XLSX + ';base64,' + b64, 'gorevler_' + gunAnahtar() + '.xlsx', 'Görevler Excel', 'Excel dosyası indirildi.');
    }).catch(function (e) { console.error(e); toast('Dışa aktarılamadı.'); });
  }
  function gIceAktar(dosya) {
    dosyaOku(dosya, function (X, wb) {
      var yeni = [];
      gorevleriOku(X, wb.Sheets['Görevler'] || wb.Sheets[wb.SheetNames[0]], yeni);
      if (!yeni.length) { toast('Dosyada eklenecek yeni görev bulunamadı.'); return; }
      onay('İçe Aktar', yeni.length + ' yeni görev eklensin mi? (Var olan kayıtlar silinmez)', function () {
        yeni.forEach(function (g) { gorevler.push(g); });
        kaydetGorev(); renderGorev();
        toast(yeni.length + ' görev eklendi.');
      });
    });
  }

  /* ---------- Satır etkileşimi: uzun basma + çift dokunma ---------- */
  function satirEtkilesim(tr, onLong, onDouble) {
    var timer = null, sx = 0, sy = 0, uzun = false, sonTik = 0;
    tr.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      uzun = false; sx = e.clientX; sy = e.clientY;
      clearTimeout(timer);
      timer = setTimeout(function () { uzun = true; satirSec(tr); onLong(tr, sx, sy); if (navigator.vibrate) navigator.vibrate(30); }, 550);
    });
    tr.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) clearTimeout(timer); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { tr.addEventListener(ev, function () { clearTimeout(timer); }); });
    tr.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    tr.addEventListener('click', function () {
      if (uzun) { uzun = false; return; }
      satirSec(tr);
      var t = Date.now();
      if (t - sonTik < 400) { sonTik = 0; onDouble(tr); } else sonTik = t;
    });
  }
  function satirSec(tr) {
    tr.parentNode.querySelectorAll('.selected').forEach(function (r) { r.classList.remove('selected'); });
    tr.classList.add('selected');
  }

  var menuSil = null, menuEk = null;
  // ek: { yazi, fn } verilirse menüde 2. sırada gösterilir
  function menuAc(x, y, silFn, ek) {
    var m = $('popMenu'); menuSil = silFn; menuEk = ek ? ek.fn : null;
    $('popEk').textContent = ek ? ek.yazi : '';
    $('popEk').classList.toggle('hidden', !ek);
    m.classList.remove('hidden');
    var w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + 'px';
    m.style.top = Math.max(8, Math.min(y, window.innerHeight - h - 8)) + 'px';
    $('overlay').classList.remove('hidden'); $('overlay').style.background = 'transparent';
  }
  function menuKapat() {
    $('popMenu').classList.add('hidden'); menuSil = null; menuEk = null;
    if (!acikDialog()) { $('overlay').classList.add('hidden'); }
    $('overlay').style.background = '';
  }
  $('popVazgec').addEventListener('click', menuKapat);
  $('popSil').addEventListener('click', function () { var f = menuSil; menuKapat(); if (f) f(); });
  $('popEk').addEventListener('click', function () { var f = menuEk; menuKapat(); if (f) f(); });

  /* ---------- Pencereler ---------- */
  function acikDialog() { return document.querySelector('.dialog:not(.hidden)'); }
  function dialogAc(id) { $('overlay').classList.remove('hidden'); $('overlay').style.background = ''; $(id).classList.remove('hidden'); }
  function dialogKapat(id) {
    $(id).classList.add('hidden');
    if (!acikDialog() && $('popMenu').classList.contains('hidden')) $('overlay').classList.add('hidden');
  }
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { dialogKapat(b.closest('.dialog').id); });
  });
  $('overlay').addEventListener('click', function () {
    if (!$('popMenu').classList.contains('hidden')) { menuKapat(); return; }
  });

  var onayCb = null;
  function onay(baslik, mesaj, cb) {
    $('onayTitle').textContent = baslik; $('onayMsg').textContent = mesaj; onayCb = cb;
    dialogAc('dlgOnay');
  }
  $('onayEvet').addEventListener('click', function () { var f = onayCb; onayCb = null; dialogKapat('dlgOnay'); if (f) f(); });
  $('onayHayir').addEventListener('click', function () { onayCb = null; dialogKapat('dlgOnay'); });

  /* ---------- Arama: kelimeler saha içinde etiket olur (iki ekranda ortak) ---------- */
  function aramaKur(o) {
    var kelimeler = [], inp = $(o.input);
    function chips() {
      var box = $(o.etiketler); box.innerHTML = '';
      kelimeler.forEach(function (k, i) {
        var c = document.createElement('span'); c.className = 'chip';
        c.innerHTML = '<span>' + esc(k) + '</span><button class="xbtn" title="Kelimeyi sil">✕</button>';
        c.querySelector('button').addEventListener('click', function (e) {
          e.stopPropagation(); kelimeler.splice(i, 1); o.render();
        });
        box.appendChild(c);
      });
      inp.placeholder = kelimeler.length ? '' : o.ipucu;
    }
    inp.addEventListener('input', function () {
      var v = inp.value;
      if (/\s/.test(v)) {
        var parca = v.split(/\s+/), son = parca.pop();
        parca.filter(Boolean).forEach(function (k) { kelimeler.push(k); });
        inp.value = son;
      }
      o.render();
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && inp.value.trim()) { kelimeler.push(inp.value.trim()); inp.value = ''; o.render(); }
      else if (e.key === 'Backspace' && !inp.value && kelimeler.length) { kelimeler.pop(); o.render(); }
    });
    $(o.kutu).addEventListener('click', function () { inp.focus(); });
    $(o.temizle).addEventListener('click', function (e) { e.stopPropagation(); kelimeler = []; inp.value = ''; o.render(); });
    return {
      chips: chips,
      // kelimelerden herhangi birine uyan kayıtlar
      uyar: function (ad) {
        var kel = kelimeler.concat(inp.value.split(/\s+/).filter(Boolean)).map(trKucuk);
        if (!kel.length) return true;
        ad = trKucuk(ad);
        return kel.some(function (k) { return ad.indexOf(k) >= 0; });
      }
    };
  }

  /* ---------- PERSONEL TANIMLARI ---------- */
  var pArama = aramaKur({ kutu: 'araKutu', etiketler: 'araEtiketler', input: 'txtAra', temizle: 'btnAraTemizle', ipucu: 'İsim soyisim ara...', render: function () { renderTanim(); } });

  function renderTanim() {
    pArama.chips();
    var liste = personel.slice().sort(adSirala).filter(function (p) { return pArama.uyar(p.ad); });
    var tb = $('tanimBody'); tb.innerHTML = '';
    var bos = $('tanimEmpty');
    bos.classList.toggle('hidden', liste.length > 0);
    bos.innerHTML = personel.length ? 'Aramaya uyan personel bulunamadı.' : 'Henüz personel yok.<br>“Personel Ekle” ile ekleyebilirsiniz.';
    liste.forEach(function (p) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td><span class="fit"><span class="pname' + (p.pasif ? ' pasif' : '') + '">' + esc(p.ad) + '</span>' +
        (p.pasif ? '<span class="pasiftag">(PASİF)</span>' : '') + '</span></td>' +
        '<td><span class="cins">' + esc(p.cinsiyet) + (IKON[p.cinsiyet] || '') + '</span></td>';
      satirEtkilesim(tr, function (r, x, y) {
        menuAc(x, y, function () {
          onay('Personel Sil', '“' + p.ad + '” silinsin mi?', function () {
            personel = personel.filter(function (q) { return q.id !== p.id; });
            silinen.push({ id: uid(), zaman: new Date().toISOString(), ad: p.ad, pasif: !!p.pasif });
            kaydetPersonel(); kaydetSilinen(); renderTanim(); toast('Personel silindi ve arşive alındı.');
          });
        }, {
          yazi: p.pasif ? 'Aktif Yap' : 'Pasif Yap',
          fn: function () {
            p.pasif = !p.pasif;
            kaydetPersonel(); renderTanim();
            toast('“' + p.ad + '” ' + (p.pasif ? 'pasif yapıldı.' : 'aktif yapıldı.'));
          }
        });
      }, function () { personelDialog(p); });
      tb.appendChild(tr);
    });
    sigdir(tb);
  }

  // Görevi açılır kutusu: Görevler ekranındaki kayıt sırasıyla
  function gorevSecenekleri(seciliId) {
    var s = $('inpGorev');
    s.innerHTML = '<option value="">Seçiniz</option>' + gorevler.map(function (g) {
      return '<option value="' + esc(g.id) + '">' + esc(g.ad) + '</option>';
    }).join('');
    s.value = gorevBul(seciliId) ? seciliId : '';
  }

  var duzenlenen = null;
  function personelDialog(p) {
    duzenlenen = p || null;
    $('dlgPersonelTitle').textContent = p ? 'Personel Düzenle' : 'Personel Ekle';
    $('inpAd').value = p ? p.ad : '';
    $('inpCins').value = p ? p.cinsiyet : 'Bilinmiyor';
    gorevSecenekleri(p ? p.gorevId : '');
    $('inpPuantaj').checked = !(p && p.puantaj === false);
    $('inpPasif').checked = !!(p && p.pasif);
    $('dlgPersonelErr').textContent = '';
    dialogAc('dlgPersonel');
    setTimeout(function () { $('inpAd').focus(); }, 50);
  }
  function personelKaydet() {
    var ad = temizAd($('inpAd').value);
    if (!ad) { $('dlgPersonelErr').textContent = 'Adı soyadı boş olamaz.'; return; }
    var ayni = personel.some(function (q) { return q !== duzenlenen && trKucuk(q.ad) === trKucuk(ad); });
    if (ayni) { $('dlgPersonelErr').textContent = 'Bu isimde bir personel zaten var.'; return; }
    var v = { ad: ad, cinsiyet: $('inpCins').value, gorevId: $('inpGorev').value, puantaj: $('inpPuantaj').checked, pasif: $('inpPasif').checked };
    if (duzenlenen) Object.keys(v).forEach(function (k) { duzenlenen[k] = v[k]; });
    else { v.id = uid(); personel.push(v); }
    kaydetPersonel(); dialogKapat('dlgPersonel'); renderTanim();
  }
  $('btnPersonelKaydet').addEventListener('click', personelKaydet);
  $('inpAd').addEventListener('keydown', function (e) { if (e.key === 'Enter') personelKaydet(); });
  $('btnPersonelEkle').addEventListener('click', function () { personelDialog(null); });
  $('btnSilinenArsiv').addEventListener('click', function () { ekranGoster('scrSilinen'); });
  $('btnGorevler').addEventListener('click', function () { ekranGoster('scrGorev'); });
  $('btnDisaAktar').addEventListener('click', disaAktar);
  $('btnIceAktar').addEventListener('click', function () { $('inpIceAktar').value = ''; $('inpIceAktar').click(); });
  $('inpIceAktar').addEventListener('change', function () { if (this.files && this.files[0]) iceAktar(this.files[0]); });

  /* ---------- SİLİNEN PERSONEL / GÖREV ARŞİVİ ---------- */
  function renderArsivListe(o) {
    var liste = o.liste().slice().sort(zamanSirala);
    var tb = $(o.body); tb.innerHTML = '';
    $(o.bos).classList.toggle('hidden', liste.length > 0);
    liste.forEach(function (k) {
      var d = new Date(k.zaman), z = tarihYaz(d) + ' ' + saatYaz(d);
      var tr = document.createElement('tr');
      tr.innerHTML = '<td><b>' + z + '</b></td><td><span class="fit"><span class="pname">' + esc(k.ad) + '</span>' +
        '</span>' + (k.pasif ? '<span class="pasifken">(PASİFKEN)</span>' : '') + '</td>';
      satirEtkilesim(tr, function (r, x, y) {
        menuAc(x, y, function () {
          onay('Kayıt Sil', '“' + k.ad + '” silme kaydı arşivden silinsin mi?', function () { o.sil(k); toast('Kayıt silindi.'); });
        });
      }, function () {});
      tb.appendChild(tr);
    });
    var ilk = tb.querySelector('tr'); if (ilk) satirSec(ilk);
    sigdir(tb);
  }
  function renderSilinen() {
    renderArsivListe({ liste: function () { return silinen; }, body: 'silinenBody', bos: 'silinenEmpty',
      sil: function (k) { silinen = silinen.filter(function (q) { return q.id !== k.id; }); kaydetSilinen(); renderSilinen(); } });
  }
  function renderGSilinen() {
    renderArsivListe({ liste: function () { return gSilinen; }, body: 'gSilinenBody', bos: 'gSilinenEmpty',
      sil: function (k) { gSilinen = gSilinen.filter(function (q) { return q.id !== k.id; }); kaydetGSilinen(); renderGSilinen(); } });
  }
  $('btnSilinenTumSil').addEventListener('click', function () {
    if (!silinen.length) { toast('Silinecek kayıt yok.'); return; }
    onay('Tümünü Sil', 'Tüm arşiv kayıtları (' + silinen.length + ' adet) silinsin mi?', function () {
      silinen = []; kaydetSilinen(); renderSilinen(); toast('Tüm arşiv silindi.');
    });
  });
  $('gBtnSilinenTumSil').addEventListener('click', function () {
    if (!gSilinen.length) { toast('Silinecek kayıt yok.'); return; }
    onay('Tümünü Sil', 'Tüm arşiv kayıtları (' + gSilinen.length + ' adet) silinsin mi?', function () {
      gSilinen = []; kaydetGSilinen(); renderGSilinen(); toast('Tüm arşiv silindi.');
    });
  });
  $('btnSilinenKapat').addEventListener('click', function () { ekranGoster('scrTanim'); });
  $('gBtnSilinenKapat').addEventListener('click', function () { ekranGoster('scrGorev'); });

  /* ---------- GÖREVLER (Markalar ekranıyla aynı; pasife alma yok) ---------- */
  var gArama = aramaKur({ kutu: 'gAraKutu', etiketler: 'gAraEtiketler', input: 'gTxtAra', temizle: 'gBtnAraTemizle', ipucu: 'Görev ara...', render: function () { renderGorev(); } });

  // Simgeler tek renk: rengini butondan (currentColor) alır
  function svgIco(govde) {
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + govde + '</svg>';
  }
  var ICO = {
    up: svgIco('<path d="M5 15l7-7 7 7"/>'),
    down: svgIco('<path d="M5 9l7 7 7-7"/>'),
    edit: svgIco('<path d="M4 20h4L19 9l-4-4L4 16v4z" stroke-width="2.2"/><path d="M13.5 6.5l4 4" stroke-width="2.2"/>'),
    x: svgIco('<path d="M6 6l12 12M18 6L6 18"/>')
  };
  function ikonBtn(cls, act, html, ipucu, pasifMi) {
    return '<button type="button" class="' + cls + '" data-act="' + act + '" title="' + ipucu + '" aria-label="' + ipucu + '"' +
      (pasifMi ? ' disabled' : '') + '>' + html + '</button>';
  }

  // 'kayit': kayıt sırası (taşınabilir), 'ad': ada göre (taşınamaz)
  var gSira = 'kayit';
  var gSeciliId = null;
  var gGorunen = [];

  function renderGSira() {
    document.querySelectorAll('#gSirala [data-sira]').forEach(function (b) {
      var on = b.dataset.sira === gSira;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    });
  }

  function renderGorev() {
    gArama.chips();
    renderGSira();
    var kaynak = gSira === 'ad' ? gorevler.slice().sort(adSirala) : gorevler.slice();
    gGorunen = kaynak.filter(function (g) { return gArama.uyar(g.ad); });
    if (!gGorunen.some(function (g) { return g.id === gSeciliId; })) gSeciliId = gGorunen.length ? gGorunen[0].id : null;

    var tb = $('gorevBody'); tb.innerHTML = '';
    var bos = $('gorevEmpty');
    bos.classList.toggle('hidden', gGorunen.length > 0);
    bos.innerHTML = gorevler.length ? 'Aramaya uyan görev bulunamadı.' : 'Henüz görev yok.<br>“Görev Ekle” ile ekleyebilirsiniz.';
    gGorunen.forEach(function (g, i) {
      var tr = document.createElement('tr');
      tr.dataset.id = g.id;
      var butonlar = '';
      if (g.id === gSeciliId) {
        tr.className = 'selected';
        if (gSira === 'kayit') butonlar += ikonBtn('icon-btn', 'up', ICO.up, 'Yukarı taşı', i === 0) +
          ikonBtn('icon-btn', 'down', ICO.down, 'Aşağı taşı', i === gGorunen.length - 1);
        butonlar += ikonBtn('icon-btn', 'edit', ICO.edit, 'Görevi düzenle') + ikonBtn('icon-btn del', 'del', ICO.x, 'Görevi sil');
      }
      tr.innerHTML = '<td><span class="fit"><span class="pname">' + esc(g.ad) + '</span></span></td><td class="act">' + butonlar + '</td>';
      tb.appendChild(tr);
    });
    sigdir(tb);
  }

  function gSeciliSatiriGoster() {
    var tr = $('gorevBody').querySelector('tr.selected');
    if (tr) tr.scrollIntoView({ block: 'nearest' });
  }

  function gorevSil(g) {
    var kullanan = personel.filter(function (p) { return p.gorevId === g.id; }).length;
    var mesaj = '“' + g.ad + '” silinsin mi?' + (kullanan ? ' (' + kullanan + ' personelin görevi boşaltılacak)' : '');
    onay('Görev Sil', mesaj, function () {
      var i = gGorunen.indexOf(g);
      gorevler = gorevler.filter(function (q) { return q.id !== g.id; });
      personel.forEach(function (p) { if (p.gorevId === g.id) p.gorevId = ''; });
      gSilinen.push({ id: uid(), zaman: new Date().toISOString(), ad: g.ad });
      var kalan = gGorunen.filter(function (q) { return q !== g; });
      gSeciliId = kalan.length ? kalan[Math.max(0, i - 1)].id : null;
      kaydetGorev(); kaydetGSilinen(); if (kullanan) kaydetPersonel();
      renderGorev(); toast('Görev silindi ve arşive alındı.');
    });
  }
  function gorevTasi(g, yon) {
    if (gSira !== 'kayit') return;
    var komsu = gGorunen[gGorunen.indexOf(g) + yon];
    if (!komsu) return;
    var a = gorevler.indexOf(g), b = gorevler.indexOf(komsu);
    gorevler[a] = komsu; gorevler[b] = g;
    kaydetGorev(); renderGorev(); gSeciliSatiriGoster();
  }
  function gSec(id) { if (gSeciliId !== id) { gSeciliId = id; renderGorev(); } }

  // Dokunma: seç. Çift dokunma: düzenle. Basılı tutma: seç + menü (Kaydı Sil / Vazgeç). Simgeler: taşı / düzenle / sil.
  (function () {
    var tb = $('gorevBody'), son = { id: null, t: 0 }, timer = null, uzun = false, sx = 0, sy = 0;
    tb.addEventListener('click', function (e) {
      var tr = e.target.closest('tr[data-id]'); if (!tr) return;
      if (uzun) { uzun = false; return; }
      var g = gorevBul(tr.dataset.id); if (!g) return;
      var btn = e.target.closest('[data-act]');
      if (btn) {
        son = { id: null, t: 0 };
        var act = btn.dataset.act;
        if (act === 'del') gorevSil(g);
        else if (act === 'edit') gorevDialog(g);
        else gorevTasi(g, act === 'up' ? -1 : 1);
        return;
      }
      gSec(g.id);
      var t = Date.now(), cift = son.id === g.id && t - son.t < 450;
      son = cift ? { id: null, t: 0 } : { id: g.id, t: t };
      if (cift) gorevDialog(g);
    });
    tb.addEventListener('pointerdown', function (e) {
      var tr = e.target.closest('tr[data-id]');
      if (!tr || e.target.closest('[data-act]') || (e.button && e.button !== 0)) return;
      uzun = false; sx = e.clientX; sy = e.clientY;
      clearTimeout(timer);
      timer = setTimeout(function () {
        var g = gorevBul(tr.dataset.id); if (!g) return;
        uzun = true; gSec(g.id);
        if (navigator.vibrate) navigator.vibrate(30);
        menuAc(sx, sy, function () { gorevSil(g); });
      }, 550);
    });
    tb.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) clearTimeout(timer); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { tb.addEventListener(ev, function () { clearTimeout(timer); }); });
    tb.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  })();

  $('gSirala').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sira]');
    if (!b || b.dataset.sira === gSira) return;
    gSira = b.dataset.sira;
    renderGorev(); gSeciliSatiriGoster();
  });

  var gDuzenlenen = null;
  function gorevDialog(g) {
    gDuzenlenen = g || null;
    $('dlgGorevTitle').textContent = g ? 'Görev Düzenle' : 'Görev Ekle';
    $('inpGorevAd').value = g ? g.ad : '';
    $('dlgGorevErr').textContent = '';
    dialogAc('dlgGorev');
    setTimeout(function () { $('inpGorevAd').focus(); }, 50);
  }
  function gorevKaydet() {
    var ad = temizAd($('inpGorevAd').value);
    if (!ad) { $('dlgGorevErr').textContent = 'Görev ismi boş olamaz.'; return; }
    var ayni = gorevler.some(function (q) { return q !== gDuzenlenen && trKucuk(q.ad) === trKucuk(ad); });
    if (ayni) { $('dlgGorevErr').textContent = 'Bu isimde bir görev zaten var.'; return; }
    if (gDuzenlenen) { gDuzenlenen.ad = ad; gSeciliId = gDuzenlenen.id; }
    else { var y = { id: uid(), ad: ad }; gorevler.push(y); gSeciliId = y.id; }
    kaydetGorev(); dialogKapat('dlgGorev'); renderGorev(); gSeciliSatiriGoster();
  }
  $('btnGorevKaydet').addEventListener('click', gorevKaydet);
  $('inpGorevAd').addEventListener('keydown', function (e) { if (e.key === 'Enter') gorevKaydet(); });
  $('btnGorevEkle').addEventListener('click', function () { gorevDialog(null); });
  $('gBtnSilinenArsiv').addEventListener('click', function () { ekranGoster('scrGSilinen'); });
  $('gBtnDisaAktar').addEventListener('click', gDisaAktar);
  $('gBtnIceAktar').addEventListener('click', function () { $('gInpIceAktar').value = ''; $('gInpIceAktar').click(); });
  $('gInpIceAktar').addEventListener('change', function () { if (this.files && this.files[0]) gIceAktar(this.files[0]); });
  $('btnGorevKapat').addEventListener('click', function () { ekranGoster('scrTanim'); });

  /* ---------- Kapat / Android geri tuşu ---------- */
  var App = plug('App');
  function cikisSor() { onay('Çıkış', 'Uygulamadan çıkılsın mı?', function () { if (App) App.exitApp(); }); }
  // Web sürümünde uygulama kapatılamaz; Kapat butonu sadece Android'de görünür
  $('btnTanimKapat').classList.toggle('hidden', !(isNative && App));
  $('btnTanimKapat').addEventListener('click', cikisSor);
  var GERI = { scrSilinen: 'scrTanim', scrGorev: 'scrTanim', scrGSilinen: 'scrGorev' };
  if (isNative && App) {
    App.addListener('backButton', function () {
      if (!$('popMenu').classList.contains('hidden')) { menuKapat(); return; }
      var d = acikDialog();
      if (d) { if (d.id === 'dlgOnay') onayCb = null; dialogKapat(d.id); return; }
      if (GERI[aktifEkran]) { ekranGoster(GERI[aktifEkran]); return; }
      cikisSor();
    });
  }

  // diğer sekmede/pencerede yapılan değişiklikleri al
  window.addEventListener('storage', function () {
    personel = oku(K_PERSONEL, []); silinen = oku(K_SILINEN, []);
    gorevler = oku(K_GOREV, []); gSilinen = oku(K_GSILINEN, []);
    ekranGoster(aktifEkran);
  });

  if ('serviceWorker' in navigator && !isNative && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  puantajaPaylas();
  ekranGoster('scrTanim');
})();
