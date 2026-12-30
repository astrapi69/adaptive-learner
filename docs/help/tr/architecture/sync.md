# Sync mimarisi

Adaptive Learner yerel-önceliklidir. Sunucu depolama modunda (dahili
adı API) öğrenme verilerini masaüstü uygulamasının arka ucu kaydeder;
bu sırada tarayıcıda yalnızca az şey kalır, örneğin bazı ayarlar ve,
aktarılana kadar, çevrimdışı kaydedilen değişiklikler (bkz.
[Ayarlar](../user-guide/settings.md)). Dahili adı Dexie olan Yerel
(Tarayıcı) depolama modunda veriler, uygulamanın çalıştığı tarayıcının
IndexedDB'sinde bulunur. **Senkronizasyonun** ileride cihazları yerel
ağ üzerinden bağlaması planlanıyor; henüz kullanılabilir değil (bkz.
aşağıdaki SYNC-UI-GATE bölümü). Eksiksiz referans
[`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md)
içinde bulunur.

---

## Üç cihaz rolü

Sync arayüzü, cihazın rolüne göre farklı planlanmıştır:

| Rol | Depolama modu | Sync arayüzü |
|---|---|---|
| Masaüstü (Sunucu) | API | QR üret, durum, "Şimdi senkronize et" |
| Mobil (İstemci) | Dexie | QR tara / bağlantı yapıştır, eşleştirme sonrası durum |
| Yalnızca-PWA | Dexie | yok |

---

## SYNC-UI-GATE: ilke ve bugünkü durum

İlke şudur: yalnızca çalışanı göster. LAN modu (Aşama 1) yalnızca
kısmen uygulandı ve henüz kullanılabilir değil; bu yüzden *Ayarlar >
Veri > Eşitleme* bölümünde iki depolama modunun hiçbirinde çalışan bir
denetim yoktur:

- Yalnızca masaüstü uygulamasında bulunan **Sunucu** (dahili adı API):
  host ve port için alanlar ve "Eşleştirme kodu oluştur" düğmesi. Hepsi
  devre dışıdır; yanlarında "Eşleştirme hazırlık aşamasında: henüz
  hiçbir cihaz eşleştirme kodunu kullanamıyor." bildirimi durur.
- Dahili adı Dexie olan **Yerel (Tarayıcı)**: hiçbir denetim yok,
  yalnızca "Eşitleme henüz kullanılamıyor." bildirimi. Tarayıcı sürümü,
  yüklenmiş web uygulaması (PWA) olarak da, bu depolama modunu her
  zaman kullanır; masaüstü uygulamasında da seçilebilir.

Eşleştirme bağlantısını başka bir cihazda kullanan görünüm (bağlantıyı
yapıştırma, QR kodunu tarama) bilerek kapatılmıştır; bu yüzden hiçbir
cihaz eşleştirilemez. Eşleştirilmiş bir cihazın görünümü ve onun "Şimdi
Senkronize Et" düğmesi bu nedenle hiçbir zaman görünmez; senkronizasyon
hiçbir veri alışverişi yapmaz.

LAN modu uygulandığında ikili gate'in (API'ye karşı Dexie) yukarıdaki
tablodaki üç değerli gate'e dönüşmesi planlanıyor. Bağlantıyı kullanan
görünümün ancak bu gate ile yeniden açılması planlanıyor: ikili gate
"Mobil (İstemci)" rolünü "Yalnızca-PWA" rolünden ayırt etmez; orada bu
görünüm ölü bir kontrol öğesi olurdu.

---

## İlgili sayfalar

- [Storage katmanı](../developer/storage-layer.md) - ikili depolama soyutlaması
- [Yedekleme ve geri yükleme](../features/backup.md) - Sync olmadan manuel veri aktarımı
- [`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md)
