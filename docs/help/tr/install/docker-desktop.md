# Docker Desktop'ı kurma

Adaptive Learner, kendi bilgisayarında bir Docker konteynerinde
çalışır. Masaüstü başlatıcısı onu senin için başlatır ve durdurur, ancak
bunun için önce **Docker**'ın kurulu ve çalışıyor olması gerekir. Bu
kılavuz, seni Docker Desktop kurulumunda adım adım yönlendirir.

## Neye ihtiyacın var

- Docker Desktop'ın kendisi için yaklaşık 800 MB indirme.
- İlk çalıştırmada Adaptive Learner imajı için yaklaşık 110-120 MB
  indirme ve kabaca 500 MB disk alanı (bu bir kez olur; sonraki
  başlatmalar hızlıdır ve çevrimdışı çalışır).

## Kurulum

1. Resmi Docker Desktop indirme sayfasını aç:
   [docs.docker.com/desktop](https://docs.docker.com/desktop/).
2. İşletim sistemin için (Windows, macOS ya da Linux) kurulum
   programını indir.
3. Kurulum programını çalıştır ve yönergeleri izle. Değiştirmek için
   bir nedenin yoksa varsayılanları olduğu gibi kabul et.
4. Docker Desktop'ı başlat ve balina simgesi
   "Docker Desktop is running" yazana kadar bekle.

## Başlatıcıyı çalıştır

Docker Desktop çalışmaya başlar başlamaz, Adaptive Learner
başlatıcısını yeniden çalıştır. Başlatıcı önce Docker'ı denetler,
ardından uygulamayı indirir ve başlatır, en sonunda da bir "Tarayıcıda
aç" düğmesi sunar. Bilgisayarında hiçbir şey derlenmez - başlatıcı hazır
derlenmiş, doğrulanmış bir imaj indirir.

Başlatıcıyı çalıştırdığında Docker henüz çalışmıyorsa, başlatıcıdan
çıkmadan Docker'ı açabilmen için bir "Docker'ı başlat" düğmesi
bulunan bir uyarı gösterir.

Çalışan uygulamaya varsayılan olarak yalnızca bu bilgisayardan
erişilebilir (`127.0.0.1`). Oturum açma yoktur, bu yüzden
başlatıcı uygulamayı başka cihazlara açmaz - bunun ne zaman ve nasıl
yapılacağını [Masaüstü başlatıcısını çalıştırma](launcher.md) anlatır.

## Docker'ı kurmak güvenli mi?

Evet. Docker Desktop, iyi bilinen bir şirket olan Docker, Inc.
tarafından üretilir ve dünya çapında milyonlarca geliştirici
tarafından kullanılır. Kişisel bir bilgisayarda konteynerleştirilmiş
uygulamaları çalıştırmanın standart yoludur.

Adaptive Learner, Docker'ı yalnızca kendi konteynerini senin
bilgisayarında çalıştırmak için kullanır. Öğrenme verilerin yerel
kalır; Docker'ı kurmakla verilerine ilişkin hiçbir şey Docker, Inc.
şirketine gönderilmez. Docker Desktop'ı, tıpkı başka herhangi bir
uygulama gibi, dilediğin zaman işletim sisteminden kaldırabilirsin.

## Sorun giderme

- **Başlatıcı, Docker'ın çalışmadığını bildiriyor.** Docker
  Desktop'ı başlat, "running" durumunu bekle ve ardından
  "Tekrar kontrol et"ye tıkla.
- **Port zaten kullanımda.** Başlatıcı "8501 bağlantı noktası dolu."
  der ve uygulamayı başlatmaz. Başka bir port gir (1024 ya da üstü),
  **Bağlantı noktasını uygula** düğmesine tıkla ve yeniden dene.
- **Başka bir şey ters gitti.** Başlatıcıyı `--debug` bayrağıyla yeniden
  başlat (Windows'ta `adaptive-learner-launcher.exe --debug`). Ana
  dizinindeki `.adaptive-learner` klasörüne `launcher-debug.log`
  dosyasını yazar; bu dosyayı bildirimine ekle:

  ```bash
  ./adaptive-learner-launcher --debug
  ```
