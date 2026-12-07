import "./styles.css";

const SHARED_JEANS_IMAGE =
  "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80";

const FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
      <rect width="400" height="500" fill="#e2e8f0"/>
      <path d="M135 90 L265 90 L285 430 L215 430 L200 220 L185 430 L115 430 Z" fill="#1e3a8a"/>
      <text x="200" y="470" font-family="sans-serif" font-size="16" fill="#0f172a" text-anchor="middle" font-weight="bold">ELJEANS DENIM</text>
    </svg>
  `);

const categories = [
  "شلوار بگ",
  "شلوار نیم‌بگ",
  "مام استایل",
  "مام فیت",
  "بوت کات",
  "شلوار کارگو",
  "راسته کلاسیک",
  "شلوارک جین",
];

const newestProducts = [
  { code: "11045", title: "شلوار جین بگ نیم‌کش زنانه", pack: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)" },
  { code: "14036", title: "شلوار جین مام استایل ذغالی", pack: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)" },
  { code: "14045", title: "شلوار جین بگ یخی سنگ‌شور", pack: "جین ۱۰ تایی (سایز ۳۸ تا ۴۸)" },
  { code: "14075", title: "شلوار جین مام فیت آبی روشن", pack: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)" },
];

const bestSellerProducts = [
  { code: "41054", title: "شلوار جین بگ کلاسیک سرمه‌ای", pack: "جین ۱۰ تایی (پرفروش)" },
  { code: "14046", title: "شلوار جین نیم‌بگ مشکی زغالی", pack: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)" },
  { code: "14029", title: "شلوار جین واید لگ کمرکش", pack: "جین ۱۰ تایی (سایز ۳۸ تا ۴۸)" },
  { code: "14039", title: "شلوار جین مام استایل کاغذی", pack: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)" },
];

const wholesaleFeatures = [
  { num: "۱", title: "ارسال سریع به سراسر کشور", desc: "ارسال سفارش‌های عمده از طریق باربری، تیپاکس و پست در کوتاه‌ترین زمان." },
  { num: "۲", title: "تولید مستقیم و قیمت رقابتی", desc: "حذف واسطه‌ها و تضمین بالاترین حاشیه سود برای بوتیک‌ها و بنکداران." },
  { num: "۳", title: "ضمانت دوخت و ثبات رنگ", desc: "استفاده از بهترین پارچه‌های جین با کنترل کیفیت دقیق در خط تولید." },
  { num: "۴", title: "پشتیبانی و استعلام آسان", desc: "دریافت فوری لیست قیمت جین‌های ۱۰ تایی و مشاوره انتخاب مدل." },
];

function renderCard(item) {
  return `
    <div class="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col justify-between group">
      <div>
        <div class="relative aspect-[3/4] bg-slate-100 overflow-hidden">
          <img src="${SHARED_JEANS_IMAGE}" onerror="this.src='${FALLBACK_SVG}'" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
          <span class="absolute top-2.5 right-2.5 bg-brand-navy/90 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-md">
            کد ${item.code}
          </span>
        </div>
        <div class="p-3.5 space-y-1">
          <h3 class="font-bold text-slate-900 text-sm line-clamp-1">${item.title}</h3>
          <p class="text-[11px] text-slate-500">${item.pack}</p>
        </div>
      </div>
      <div class="px-3.5 pb-3.5 pt-2 border-t border-slate-100">
        <button data-open-modal="${item.title} - کد ${item.code}" class="w-full bg-brand-navy hover:bg-blue-600 text-white text-xs font-bold py-2.5 rounded-lg transition">
          مشاهده جزئیات و استعلام قیمت
        </button>
      </div>
    </div>
  `;
}

function renderSection(id, title, subtitle, list) {
  return `
    <section id="${id}" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-between mb-5">
        <div>
          <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">${title}</h2>
          <p class="text-xs text-slate-500 mt-0.5">${subtitle}</p>
        </div>
        <a href="#${id}" class="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700">مشاهده همه ←</a>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        ${list.map(renderCard).join("")}
      </div>
    </section>
  `;
}

document.getElementById("app").innerHTML = `
  <div class="bg-slate-900 text-slate-300 text-[11px] py-1.5 px-4 border-b border-slate-800">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      <span class="truncate">فروش مستقیم و عمده شلوار جین زنانه از تولیدی با ضمانت دوخت و پارچه</span>
      <div class="flex items-center gap-3 shrink-0">
        <a href="tel:02155555555" class="hover:text-white transition">مشاوره: ۰۲۱-۵۵۵۵۵۵۵۵</a>
        <span class="text-slate-600">|</span>
        <a href="#wholesale-guide" class="hover:text-white transition">شرایط خرید عمده</a>
      </div>
    </div>
  </div>

  <header class="sticky top-0 z-50 bg-brand-navy text-white shadow-md">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 gap-4">
        <div class="flex items-center gap-3 shrink-0">
          <button id="mobile-menu-btn" class="lg:hidden p-1.5 rounded-lg text-slate-200 hover:bg-slate-800" aria-label="منو">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <a href="#" class="flex items-center gap-2.5">
            <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-black text-sm tracking-wider">EL</div>
            <div class="flex flex-col justify-center">
              <span class="text-base font-extrabold tracking-wide leading-tight">ELJEANS</span>
              <span class="text-[10px] text-slate-300 leading-none">تولید و پخش جین زنانه</span>
            </div>
          </a>
        </div>

        <nav class="hidden lg:flex items-center gap-6 text-[13px] font-medium whitespace-nowrap">
          <a href="#" class="text-white font-semibold py-1 border-b-2 border-blue-500">صفحه اصلی</a>
          <a href="#categories" class="text-slate-200 hover:text-white py-1 transition">دسته‌بندی محصولات</a>
          <a href="#newest" class="text-slate-200 hover:text-white py-1 transition">جدیدترین‌ها</a>
          <a href="#bestsellers" class="text-slate-200 hover:text-white py-1 transition">پرفروش‌ترین‌ها</a>
          <a href="#wholesale-guide" class="text-slate-200 hover:text-white py-1 transition">راهنمای خرید عمده</a>
          <a href="#footer" class="text-slate-200 hover:text-white py-1 transition">تماس با ما</a>
        </nav>

        <div class="flex items-center gap-2.5 shrink-0">
          <div class="hidden md:flex items-center bg-slate-800/90 border border-slate-700 rounded-lg px-2.5 h-9 w-52 focus-within:border-blue-400 transition">
            <svg class="w-3.5 h-3.5 text-slate-400 ml-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input type="text" placeholder="جست‌وجوی کد یا مدل..." class="bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none w-full" />
          </div>
          <button data-open-modal="ثبت‌نام / ورود همکاران عمده" class="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 h-9 rounded-lg transition whitespace-nowrap flex items-center">
            ورود / ثبت‌نام همکار
          </button>
        </div>
      </div>
    </div>

    <div id="mobile-menu" class="hidden lg:hidden bg-slate-900 border-t border-slate-800 px-4 py-3 space-y-2 text-xs">
      <input type="text" placeholder="جست‌وجوی کد محصول..." class="w-full bg-slate-800 text-white rounded-lg px-3 py-2 border border-slate-700" />
      <a href="#" class="block py-1.5 text-white font-semibold">صفحه اصلی</a>
      <a href="#categories" class="block py-1.5 text-slate-300">دسته‌بندی محصولات</a>
      <a href="#newest" class="block py-1.5 text-slate-300">جدیدترین محصولات</a>
      <a href="#bestsellers" class="block py-1.5 text-slate-300">پرفروش‌ترین محصولات</a>
      <a href="#wholesale-guide" class="block py-1.5 text-slate-300">شرایط خرید عمده</a>
    </div>
  </header>

  <main>
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div class="relative rounded-2xl overflow-hidden bg-gradient-to-l from-brand-navy via-brand-blue to-slate-800 text-white shadow-lg">
        <div class="grid grid-cols-1 lg:grid-cols-12 items-center min-h-[340px]">
          <div class="lg:col-span-7 p-7 sm:p-10 space-y-4 z-10">
            <span class="inline-block bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-medium px-3 py-1 rounded-full">
              کالکشن جدید تولیدی ائل جین
            </span>
            <h1 class="text-2xl sm:text-3xl lg:text-4xl font-black leading-snug">
              تأمین مستقیم شلوار جین زنانه برای فروشگاه‌داران
            </h1>
            <p class="text-slate-200 text-xs sm:text-sm max-w-xl leading-relaxed">
              خرید عمده بدون واسطه از تولیدی ELJEANS؛ تنوع کامل مدل‌های بگ، نیم‌بگ، مام‌استایل و مام‌فیت با ضمانت کیفیت پارچه و ارسال سریع به سراسر کشور.
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <a href="#newest" class="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl shadow transition">
                مشاهده محصولات عمده
              </a>
              <a href="tel:02155555555" class="bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-xs sm:text-sm px-5 py-3 rounded-xl transition">
                دریافت لیست قیمت
              </a>
            </div>
          </div>
          <div class="lg:col-span-5 h-64 lg:h-[340px] relative">
            <img src="${SHARED_JEANS_IMAGE}" onerror="this.src='${FALLBACK_SVG}'" alt="شلوار جین زنانه ائل جین" class="w-full h-full object-cover object-center" />
            <div class="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-brand-blue via-transparent to-transparent"></div>
          </div>
        </div>
      </div>
    </section>

    <section id="categories" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">دسته‌بندی شلوارهای جین</h2>
        <span class="text-xs text-slate-500">انتخاب سریع بر اساس مدل</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
        ${categories
          .map(
            (cat) => `
          <a href="#newest" class="group bg-white rounded-xl p-3 text-center border border-slate-200/80 hover:border-blue-500 hover:shadow transition">
            <div class="w-16 h-16 mx-auto rounded-full overflow-hidden bg-slate-100 mb-2.5 ring-2 ring-transparent group-hover:ring-blue-500 transition">
              <img src="${SHARED_JEANS_IMAGE}" onerror="this.src='${FALLBACK_SVG}'" alt="${cat}" class="w-full h-full object-cover" />
            </div>
            <span class="block text-xs font-bold text-slate-800 group-hover:text-blue-600">${cat}</span>
          </a>
        `
          )
          .join("")}
      </div>
    </section>

    ${renderSection("newest", "جدیدترین محصولات تولیدی", "به‌روزترین مدل‌های جین زنانه آماده ارسال عمده", newestProducts)}
    ${renderSection("bestsellers", "پرفروش‌ترین‌های ماه", "محبوب‌ترین کدها میان همکاران و فروشگاه‌داران", bestSellerProducts)}

    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="bg-slate-200/70 rounded-2xl p-6 sm:p-8 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="space-y-3 max-w-xl text-center md:text-right">
          <span class="inline-block bg-brand-navy text-white text-[11px] font-bold px-3 py-1 rounded-full">شبکه اجتماعی برند</span>
          <h2 class="text-xl sm:text-2xl font-black text-slate-900">ائل جین را در اینستاگرام دنبال کنید</h2>
          <p class="text-slate-600 text-xs sm:text-sm leading-relaxed">
            مشاهده تن‌خور واقعی محصولات، ویدیوهای معرفی پارچه و دوخت، و اطلاع سریع از شارژ مجدد مدل‌های پرفروش عمده در پیج رسمی ELJEANS.
          </p>
          <a href="https://instagram.com" target="_blank" class="inline-flex items-center gap-2 bg-brand-navy hover:bg-slate-800 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl transition">
            مشاهده صفحه اینستاگرام (@eljeans)
          </a>
        </div>
        <div class="w-full md:w-64 bg-white p-3 rounded-xl shadow border border-slate-200 text-center shrink-0">
          <div class="aspect-square rounded-lg overflow-hidden mb-2">
            <img src="${SHARED_JEANS_IMAGE}" onerror="this.src='${FALLBACK_SVG}'" alt="اینستاگرام ائل جین" class="w-full h-full object-cover" />
          </div>
          <p class="text-xs font-bold text-slate-800">همراهی بیش از ۵۰ هزار همکار فروش</p>
        </div>
      </div>
    </section>

    <section id="wholesale-guide" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${wholesaleFeatures
          .map(
            (f) => `
          <div class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
            <div class="w-9 h-9 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-black text-sm mb-3">${f.num}</div>
            <h3 class="font-bold text-slate-900 text-sm mb-1">${f.title}</h3>
            <p class="text-xs text-slate-600 leading-relaxed">${f.desc}</p>
          </div>
        `
          )
          .join("")}
      </div>
    </section>
  </main>

  <footer id="footer" class="bg-brand-navy text-slate-300 mt-10 pt-10 pb-6">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800">
      <div class="space-y-2.5">
        <h3 class="text-white text-lg font-black">ELJEANS | ائل جین</h3>
        <p class="text-xs leading-relaxed text-slate-400">
          تولیدکننده و پخش‌کننده تخصصی انواع شلوار جین زنانه به‌صورت عمده. تأمین محصولات به‌روز و باکیفیت برای همکاران عزیز در سراسر ایران.
        </p>
      </div>
      <div class="space-y-1.5 text-xs">
        <h4 class="text-white font-bold text-sm mb-2.5">راه‌های ارتباطی و ثبت سفارش</h4>
        <p>تلفن واحد فروش عمده: ۰۲۱-۵۵۵۵۵۵۵۵</p>
        <p>واتساپ و تلگرام استعلام قیمت: ۰۹۱۲۰۰۰۰۰۰۰</p>
        <p>آدرس دفتر پخش: تهران، بازار بزرگ، سرای پادشاهی</p>
      </div>
      <div class="space-y-2.5">
        <h4 class="text-white font-bold text-sm">نمادها و مجوزها</h4>
        <div class="inline-block bg-white text-slate-900 rounded-lg px-4 py-2.5 text-xs font-bold">
          نماد اعتماد الکترونیکی (eNAMAD)
        </div>
      </div>
    </div>
    <div class="text-center text-xs text-slate-500 pt-5">
      تمامی حقوق این وب‌سایت متعلق به تولیدی پوشاک ELJEANS می‌باشد.
    </div>
  </footer>

  <div id="inquiry-modal" class="fixed inset-0 bg-slate-900/70 backdrop-blur-sm hidden items-center justify-center z-50 p-4">
    <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
      <div class="flex justify-between items-center border-b pb-2.5">
        <h3 class="font-extrabold text-slate-900 text-sm">استعلام قیمت عمده محصول</h3>
        <button id="close-modal-btn" class="text-slate-400 hover:text-slate-700 text-xl font-bold">&times;</button>
      </div>
      <p id="modal-product-title" class="text-xs font-bold text-blue-700 bg-blue-50 p-2.5 rounded-lg"></p>
      <div class="space-y-3 text-xs">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">نام و نام خانوادگی / نام فروشگاه</label>
          <input type="text" placeholder="مثال: بوتیک رز - سارا محمدی" class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">شماره تماس (واتساپ)</label>
          <input type="tel" placeholder="۰۹۱۲XXXXXXX" class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">تعداد جین درخواستی</label>
          <select class="w-full border border-slate-300 rounded-lg px-3 py-2">
            <option>۱ جین (۱۰ عددی)</option>
            <option>۲ تا ۵ جین</option>
            <option>بیش از ۵ جین (بنکداری)</option>
          </select>
        </div>
      </div>
      <div class="flex gap-2.5 pt-1">
        <button id="submit-inquiry-btn" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg text-xs transition">
          ارسال درخواست استعلام
        </button>
        <a href="tel:02155555555" class="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-4 py-2.5 rounded-lg text-xs transition">
          تماس مستقیم
        </a>
      </div>
    </div>
  </div>
`;

document.getElementById("mobile-menu-btn")?.addEventListener("click", () => {
  document.getElementById("mobile-menu")?.classList.toggle("hidden");
});

const modal = document.getElementById("inquiry-modal");
const titleEl = document.getElementById("modal-product-title");

document.querySelectorAll("[data-open-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (titleEl) titleEl.textContent = btn.getAttribute("data-open-modal");
    modal?.classList.remove("hidden");
    modal?.classList.add("flex");
  });
});

const closeModal = () => {
  modal?.classList.add("hidden");
  modal?.classList.remove("flex");
};

document.getElementById("close-modal-btn")?.addEventListener("click", closeModal);
document.getElementById("submit-inquiry-btn")?.addEventListener("click", () => {
  alert("درخواست استعلام قیمت شما ثبت شد. کارشناسان فروش ELJEANS به زودی لیست قیمت را ارسال می‌کنند.");
  closeModal();
});