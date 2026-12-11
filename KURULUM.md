# Insider One Interview Copilot: Kurulum

Bu uygulama bilgisayarınızda çalışır ve tarayıcıda açılır. İnternet bağlantısı gerekir.

## 1. Node.js'i kurun (bir kez)

1. https://nodejs.org adresine gidin.
2. **LTS** yazan sürümü indirip kurun. Kurulum adımlarında her şeyi varsayılan bırakın.

Zaten kuruluysa bu adımı atlayın. Sürüm 22 veya üstü olmalı.

## 2. Klasörü açın

- **Windows:** ZIP dosyasına **sağ tıklayın → Tümünü ayıkla... → Ayıkla**. ZIP'e çift tıklayıp içinden çalıştırmayın; dosyalar geçici bir klasörde kalır ve uygulama kurulamaz.
- **Mac:** ZIP dosyasına çift tıklayın.

İçinden `insider-interview-copilot` klasörü çıkar. Klasörü Masaüstü gibi kolay bir yere taşıyın.

## 3. Uygulamayı başlatın

**Mac:**
1. Klasördeki `start-mac.command` dosyasına **sağ tıklayın → Aç**.
2. "Geliştiricisi doğrulanamadı" uyarısı çıkarsa yine **Aç**'a basın. Bu uyarı yalnızca ilk açılışta çıkar.

**Windows:**
1. Ayıkladığınız klasördeki `start-windows.bat` dosyasına çift tıklayın. Dosya uzantıları gizliyse adı `start-windows` olarak görünür.
2. "Windows bilgisayarınızı korudu" uyarısı çıkarsa önce **Ek bilgi**'ye, sonra **Yine de çalıştır**'a basın.

Bir terminal penceresi açılır:
- **Gemini API key** sorulursa: anahtarınız varsa yapıştırıp Enter'a basın. Yoksa sadece Enter'a basın (aşağıdaki tabloya bakın).
- İlk açılışta paketler 1–3 dakikada kurulur.
- Ardından tarayıcıda **http://localhost:3000** kendiliğinden açılır.

**Demo boyunca terminal penceresini kapatmayın.** Uygulamayı durdurmak için pencereyi kapatmanız yeterli.

## Anahtar olmadan ne çalışır?

| Özellik | Anahtarsız | Anahtarlı |
|---|---|---|
| 7 örnek adayın hazır brifleri (web araştırmalı) | Çalışır | Çalışır |
| LinkedIn + Copilot görünümü, açık pozisyonlar, notlar, geçmiş | Çalışır | Çalışır |
| Canlı mülakat (Meet simülasyonu, takip soruları, scorecard) | Hazır şablonla | Yapay zekâ ile |
| Pitch Insider | Hazır şablonla | Yapay zekâ ile |
| "Regenerate live" ile brifi yeniden üretmek | Hazır şablonla | Yapay zekâ ile (1–2 dk) |
| Yeni aday eklemek (CV / LinkedIn metni) | Çalışmaz | Çalışır |

Sağ üstteki şerit hangi modda olduğunuzu gösterir: **Live AI** ya da **Offline demo mode**.

Anahtarı sonradan eklemek için klasördeki `.env.local` dosyasını silin ve uygulamayı yeniden başlatın; anahtar tekrar sorulur. Mac'te bu dosyayı görmek için klasördeyken `Cmd + Shift + .` tuşlarına basın.

## Sorun çıkarsa

- **"Port 3000 is in use" / "EADDRINUSE":** Uygulama zaten açık olabilir. Açık terminal pencerelerini kapatıp yeniden başlatın.
- **"node: command not found" veya "'node' is not recognized":** Node.js kurulu değil ya da kurulumdan sonra bilgisayar yeniden başlatılmadı. 1. adımı yapın ve bilgisayarı yeniden başlatın.
- **Başka bir hata:** Terminaldeki hata mesajını kopyalayıp claude.ai'ye yapıştırın ve "Bu Node.js uygulamasını başlatırken bu hatayı alıyorum" diye sorun.
