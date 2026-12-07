import { wholesaleFeatures, SHARED_JEANS_IMAGE, FALLBACK_SVG } from "../data/products.js";

export function renderInstagramSection() {
  return `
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
  `;
}

export function renderWholesaleGuide() {
  const cards = wholesaleFeatures
    .map(
      (f) => `
      <div class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
        <div class="w-9 h-9 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-black text-sm mb-3">${f.num}</div>
        <h3 class="font-bold text-slate-900 text-sm mb-1">${f.title}</h3>
        <p class="text-xs text-slate-600 leading-relaxed">${f.desc}</p>
      </div>
    `
    )
    .join("");

  return `
    <section id="wholesale-guide" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">${cards}</div>
    </section>
  `;
}

export function renderFooter() {
  return `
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
  `;
}