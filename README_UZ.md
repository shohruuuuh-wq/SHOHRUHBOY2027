shohruhboy2027 — AI Video Studio
Ushbu versiyada Seedance 2.5 fal.ai API orqali haqiqiy video generatsiya qiladi:

Text-to-video: promptdan video.
Reference-to-video: MP4/MOV video referens yuklab video yaratish.
Natija shu sayt oynasida ko‘rsatiladi va yuklab olish havolasi beriladi.
API kaliti faqat serverdagi .env faylda saqlanadi.
Qolgan AI kataloglari hozircha interfeys/katalog sifatida turadi; ular uchun alohida API integratsiyasi hali qo‘shilmagan.

Ishga tushirish (Windows)
Node.js 20 yoki undan yangi versiyasini o‘rnating: https://nodejs.org/

Ushbu papkani kompyuterga ko‘chiring.

Papka ichida terminal oching va ishga tushiring:

npm install
Copy-Item .env.example .env
.env faylini Notepad bilan oching va FAL_KEY= qatoriga fal.ai API kalitingizni kiriting.

Terminalda ishga tushiring:

npm start
Brauzerda http://localhost:3000 manzilini oching.

fal.ai API kalitini olish
https://fal.ai/dashboard/keys sahifasiga o‘zingizning akkauntingiz bilan kiring.
Create Key ni bosing va API ruxsatini tanlang.
Yangi kalitni nusxalab, faqat serverdagi .env faylga joylashtiring.
API kaliti hisobingizga tegishli. Video yaratish xarajati fal.ai hisobingizdan yechiladi; bu loyiha bepul generatsiyani kafolatlamaydi.
Muhim xavfsizlik
Oldin chatga yuborilgan kalitni bekor qiling va yangisini yarating.
.env faylni hech kimga yubormang va GitHub'ga yuklamang.
Saytni internetga chiqarishdan oldin .env ichida SITE_USER va SITE_PASSWORD qiymatlarini kuchli login/parolga almashtiring.
FAL_KEY brauzer JavaScript'iga qo‘shilmagan.
Server har 15 daqiqada IP bo‘yicha generatsiya so‘rovlarini cheklaydi (default 5 ta).
Hosting
Bu versiya oddiy statik hostingda ishlamaydi; Node.js server kerak. VPS, Railway, Render yoki boshqa Node.js hostingda ishga tushiring. Hosting panelidagi Environment Variables bo‘limiga .env dagi qiymatlarni kiriting. node_modules papkasini yuklash shart emas — hosting npm install bajarishi kerak.

Hozirgi API qamrovi
Rejim	Endpoint
Prompt → Video	bytedance/seedance-2.5/us/text-to-video
Video referens → Video	bytedance/seedance-2.5/us/reference-to-video
Video referens uchun MP4/MOV, maksimal 100 MB. Davomiylik 4–30 soniya, format va sifat model imkoniyatlari bilan cheklangan.

Balans va video narxlari
Yuqori paneldagi fal.ai balans tugmasi /api/balance orqali joriy kreditni ko‘rsatadi va bosilganda fal.ai Credits sahifasini ochadi.
Balans API uchun Render Environment'dagi FAL_BILLING_KEY (alohida balans o‘qish kaliti) billing:usage:read ruxsatiga ega bo‘lishi kerak. fal.ai API Keys sahifasida BILLING yoki READONLY ruxsatli kalit yarating va Render Environment'ga FAL_BILLING_KEY nomi bilan qo‘shing. Mavjud FAL_KEY generatsiya uchun o‘zgarishsiz qoladi.
Seedance 2.5 taxminiy narxlari: 480p $0.2205/s, 720p $0.4730/s, 1080p $1.164/s, 4K $1.840/s. Sayt ularni taxminiy 1 USD = 12,138.8 UZS kursida ko‘rsatadi. Kurs va tariflar o‘zgarishi mumkin.
Video referensli generatsiyada yuklangan referens videosi uzunligi ham xarajatga ta'sir qilishi mumkin; ekrandagi qiymat taxminiy chiqish video narxidir.
Saytdagi balans va narx ko‘rsatkichlari
Yuqori paneldagi fal.ai balans tugmasi joriy kreditni /api/balance orqali oladi va bosilganda fal.ai Credits sahifasini ochadi.
Balans API uchun FAL_KEY billing:usage:read ruxsatiga ega bo‘lishi kerak. fal.ai API Keys sahifasida BILLING yoki READONLY presetli kalit yarating.
Seedance 2.5 taxminiy 16:9 narxlari: 480p $0.2205/s, 720p $0.4730/s, 1080p $1.164/s, 4K $1.840/s. Narxlar sahifada taxminiy 1 USD = 12,138.8 UZS kursida ko‘rsatiladi.
Video referensli rejimda referens videosining davomiyligi ham hisobga olinadi; hisoblagich taxminiy jami narxni ko‘rsatadi.
Sayt ommaviy bo‘lsa, balans API orqali hisob balansi tashrif buyuruvchilarga ko‘rinishi mumkin. Shaxsiy foydalanish uchun Render'da SITE_USER va SITE_PASSWORD bilan Basic Auth yoqing.
API kalitini hech qachon GitHub'ga yuklamang. Agar kalit skrinshotda yoki ommaviy joyda ko‘ringan bo‘lsa, fal.ai'da uni bekor qilib yangisini yarating.
