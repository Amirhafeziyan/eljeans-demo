import { SHARED_JEANS_IMAGE, FALLBACK_SVG } from "../data/products.js";

export function renderHero() {
  return `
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
  `;
}