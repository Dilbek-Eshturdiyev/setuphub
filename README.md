# SetupHub — Yangi PC ni 1 daqiqada sozlang

**Yangi kompyuteringiz uchun barcha kerakli ilovalarni bitta terminal buyrug'i bilan o'rnating.** SetupHub — bu Windows, macOS va Linux uchun 1-Click o'rnatuvchi veb-platforma. Kerakli ilovalarni belgilang, tayyor buyruqni nusxalab terminalga qo'ying — hammasi avtomatik o'rnatiladi.

🌐 **Sayt:** [https://setuphub-cli.netlify.app](https://setuphub-cli.netlify.app)

![SetupHub hero](screenshots/hero.png)

## Demo — qanday ishlaydi

![SetupHub demo](screenshots/demo.gif)

## Xususiyatlar

- ⚡️ **1-Click o'rnatuvchi** — tanlagan ilovalaringiz uchun bitta tayyor buyruq
- 💻 **3 ta OS** — Windows (`winget`), macOS (`brew`), Linux (`pacman`, `apt`, `dnf`, `flatpak`)
- 🐧 **4 ta Linux distro varianti** — Arch / CachyOS, Ubuntu / Debian, Fedora, Flatpak
- 📦 **39+ ta ilova** — AI vositalar, brauzerlar, dasturlash, o'yinlar, media va foydali dasturlar
- 🚀 **Tez tanlash to'plamlari** — «Yangi PC Asosiy», «AI & Dasturchi», «Geymer Pro»
- 🔍 **Tezkor qidiruv** — nom, tavsif yoki buyruq bo'yicha (`/` tugmasi bilan)
- 📄 **Skript yuklab olish** — tayyor `.sh` yoki `.ps1` fayl
- 🌐 **3 ta til** — O'zbekcha • Русский • English
- 🎨 **Animatsiyali dizayn** — splash ekrani, aurora fon, scroll-reveal va yaltiroq gradientlar

## Qanday ishlaydi

1. **OS ni tanlang** — yuqoridagi paneldan Windows, macOS yoki Linux (va distro) ni bosing.
2. **Ilovalarni belgilang** — 39+ ilova, AI vositalar va tayyor to'plamlardan keraklilarini tanlang.
3. **Terminalga tashlang** — pastda tayyor buyruq paydo bo'ladi. Uni nusxalang yoki `.sh` / `.ps1` skriptni yuklab oling.

## Skrinshotlar

| Ilovalar tanlash | Ingliz tili |
| --- | --- |
| ![Ilovalar](screenshots/apps.png) | ![English](screenshots/english.png) |

| Qanday ishlaydi |
| --- |
| ![Qanday ishlaydi](screenshots/how-it-works.png) |

## Qo'llab-quvvatlanadigan tizimlar

| OS | Paket menejeri |
| --- | --- |
| Windows | `winget` |
| macOS | `brew` (formula va cask) |
| Linux (Arch / CachyOS) | `pacman`, `paru` (AUR) |
| Linux (Ubuntu / Debian) | `apt` |
| Linux (Fedora) | `dnf` |
| Linux (Flatpak) | `flatpak` |

## Ilova kategoriyalari

`AI & LLM` · `Brauzerlar` · `Dasturlash` · `O'yin & FPS` · `Media & Dizayn` · `Foydali & Aloqa`

## Texnologiyalar

| Texnologiya | Vazifasi |
| --- | --- |
| HTML5 | Sahifa tuzilishi |
| CSS3 | Dizayn, aurora fon, animatsiyalar |
| JavaScript (ES Modules) | Ilovalar bazasi, buyruq generatori, tillar |
| Google Fonts | Inter, JetBrains Mono |

Loyiha sof statik sayt — build yoki framework talab qilmaydi.

## Loyihani lokalda ishga tushirish

```bash
# 1. Reponi klon qiling
git clone https://github.com/Dilbek-Eshturdiyev/setuphub.git
cd setuphub

# 2. Oddiy HTTP server orqali oching
python3 -m http.server 8080
```

Brauzerda `http://localhost:8080` manzilini oching.

## Fayl tuzilishi

```
setuphub/
├── index.html          # Asosiy sahifa
├── styles.css          # Dizayn va animatsiyalar
├── app.js              # Mantiq: OS, buyruq generatori, tillar
├── data/
│   └── apps.js         # Ilovalar, kategoriyalar va to'plamlar bazasi
├── screenshots/        # Skrinshotlar va demo GIF
├── .github/workflows/  # Avtomatlashtirish (vaqtinchalik)
└── README.md
```

## Deploy

Sayt Netlify'da joylashgan: [setuphub-cli.netlify.app](https://setuphub-cli.netlify.app)

Qayta deploy qilish uchun Netlify'ga shu reponi ulang. Build buyrug'i shart emas, publish papkasi — loyiha ildizi.

## Muallif

**Dilbek Eshturdiyev**

- GitHub: [Dilbek-Eshturdiyev](https://github.com/Dilbek-Eshturdiyev)
- Loyiha: [github.com/Dilbek-Eshturdiyev/setuphub](https://github.com/Dilbek-Eshturdiyev/setuphub)
- Sayt: [setuphub-cli.netlify.app](https://setuphub-cli.netlify.app)
