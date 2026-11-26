# Personel

Personel ve görev tanımlama uygulaması (Mini Puantaj'ın Tanımlar ekranından ayrılmış ayrı program).

- Web: https://deenizacar.github.io/Personel/
- Android APK: https://deenizacar.github.io/Personel/apk/

## Personel Tanımları (ana ekran)
- **Arama:** Yazılan her kelime boşluk/Enter ile etikete dönüşür; kelimelerden herhangi birine uyan personel listelenir.
- **Personel Ekle** / satıra çift dokunma: Adı Soyadı, Cinsiyeti, **Görevi** (Görevler ekranındaki kayıt sırasıyla açılır kutu), **Puantajda Görünsün** (varsayılan işaretli), Pasife Al. Aynı isim ikinci kez eklenemez.
- **Basılı tutma:** `Kaydı Sil` / `Pasif Yap`–`Aktif Yap` / `Vazgeç`. Silinen personel **Silinen Personel Arşivi**'ne gider.
- **Alt panel:** Dışa Aktar, İçe Aktar, Arşiv (yan yana), ortada **Görevler**, sağda Kapat (sadece Android).
  Ekran darsa önce butonlar sıkışır, yine sığmazsa buton **Görev** yazar.
- **Excel:** `Personel` (Adı Soyadı, Cinsiyeti, Görevi, Puantajda Görünsün, Durumu) ve `Görevler` sayfaları.
  İçe aktarma sadece yeni kayıtları ekler; dosyadaki bilinmeyen görevler de eklenir.

## Görevler
Markalar uygulamasının ekranıyla aynıdır, **pasife alma yoktur**:
arama, Görev Ekle / çift dokunma ile düzenleme, Kayıt Sırasına Göre (yukarı/aşağı taşıma) / Ada Göre sıralama,
seçili satırda taşı / düzenle / sil simgeleri, basılı tutma ile `Kaydı Sil / Vazgeç`, Excel (`Görevler` sayfası),
**Silinen Görev Arşivi**. Kullanımdaki bir görev silinirse ilgili personelin görevi boşaltılır (onayda sayısı yazar).

## Teknik
Saf HTML/CSS/JS (`www/`), Capacitor 7 ile Android'e paketlenir. Veriler cihazda `localStorage`'da tutulur:

| Anahtar | İçerik |
|---|---|
| `ps_personel` | `[{id, ad, cinsiyet, gorevId, puantaj, pasif}]` |
| `ps_silinen` | `[{id, zaman, ad, pasif}]` |
| `ps_gorev` | `[{id, ad}]` (dizi sırası = kayıt sırası) |
| `ps_gorev_silinen` | `[{id, zaman, ad}]` |

`main` dalına her push'ta `.github/workflows/deploy.yml` APK'yı derler ve siteyle birlikte GitHub Pages'e yayınlar.
İmza için repo'da `DEBUG_KEYSTORE_B64` secret'ı gerekir (paket kimliği: `com.deenizacar.personel`).

Yerelde: `npm run serve` → http://localhost:5175
