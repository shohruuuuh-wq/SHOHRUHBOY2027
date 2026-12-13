# shohruhboy2027 — AI Video Studio

Ushbu versiyada **Seedance 2.5** fal.ai API orqali haqiqiy video generatsiya qiladi:

- Text-to-video: promptdan video.
- Reference-to-video: MP4/MOV video referens yuklab video yaratish.
- Natija shu sayt oynasida ko‘rsatiladi va yuklab olish havolasi beriladi.
- API kaliti faqat serverdagi `.env` faylda saqlanadi.

Qolgan AI kataloglari hozircha interfeys/katalog sifatida turadi; ular uchun alohida API integratsiyasi hali qo‘shilmagan.

## Ishga tushirish (Windows)

1. Node.js 20 yoki undan yangi versiyasini o‘rnating: https://nodejs.org/
2. Ushbu papkani kompyuterga ko‘chiring.
3. Papka ichida terminal oching va ishga tushiring:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

4. ` .env ` faylini Notepad bilan oching va `FAL_KEY=` qatoriga fal.ai API kalitingizni kiriting.
5. Terminalda ishga tushiring:

   ```powershell
   npm start
   ```

6. Brauzerda `http://localhost:3000` manzilini oching.

## fal.ai API kalitini olish

1. https://fal.ai/dashboard/keys sahifasiga o‘zingizning akkauntingiz bilan kiring.
2. `Create Key` ni bosing va API ruxsatini tanlang.
3. Yangi kalitni nusxalab, faqat serverdagi `.env` faylga joylashtiring.
4. API kaliti hisobingizga tegishli. Video yaratish xarajati fal.ai hisobingizdan yechiladi; bu loyiha bepul generatsiyani kafolatlamaydi.

## Muhim xavfsizlik

- Oldin chatga yuborilgan kalitni bekor qiling va yangisini yarating.
- `.env` faylni hech kimga yubormang va GitHub'ga yuklamang.
- Saytni internetga chiqarishdan oldin `.env` ichida `SITE_USER` va `SITE_PASSWORD` qiymatlarini kuchli login/parolga almashtiring.
- `FAL_KEY` brauzer JavaScript'iga qo‘shilmagan.
- Server har 15 daqiqada IP bo‘yicha generatsiya so‘rovlarini cheklaydi (default 5 ta).

## Hosting

Bu versiya oddiy statik hostingda ishlamaydi; Node.js server kerak. VPS, Railway, Render yoki boshqa Node.js hostingda ishga tushiring. Hosting panelidagi Environment Variables bo‘limiga `.env` dagi qiymatlarni kiriting. `node_modules` papkasini yuklash shart emas — hosting `npm install` bajarishi kerak.

## Hozirgi API qamrovi

| Rejim | Endpoint |
|---|---|
| Prompt → Video | `bytedance/seedance-2.5/us/text-to-video` |
| Video referens → Video | `bytedance/seedance-2.5/us/reference-to-video` |

Video referens uchun MP4/MOV, maksimal 100 MB. Davomiylik 4–30 soniya, format va sifat model imkoniyatlari bilan cheklangan.
