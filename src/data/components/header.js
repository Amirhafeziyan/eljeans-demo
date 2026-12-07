export function renderHeader() {
  return `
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
              <input id="header-search" type="text" placeholder="جست‌وجوی کد یا مدل..." class="bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none w-full" />
            </div>

            <button data-open-modal="ثبت‌نام / ورود همکاران عمده" class="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 h-9 rounded-lg transition whitespace-nowrap flex items-center">
              ورود / ثبت‌نام همکار
            </button>
          </div>
        </div>
      </div>

      <div id="mobile-menu" class="hidden lg:hidden bg-slate-900 border-t border-slate-800 px-4 py-3 space-y-2 text-xs">
        <input id="mobile-search" type="text" placeholder="جست‌وجوی کد محصول..." class="w-full bg-slate-800 text-white rounded-lg px-3 py-2 border border-slate-700" />
        <a href="#" class="block py-1.5 text-white font-semibold">صفحه اصلی</a>
        <a href="#categories" class="block py-1.5 text-slate-300">دسته‌بندی محصولات</a>
        <a href="#newest" class="block py-1.5 text-slate-300">جدیدترین محصولات</a>
        <a href="#bestsellers" class="block py-1.5 text-slate-300">پرفروش‌ترین محصولات</a>
        <a href="#wholesale-guide" class="block py-1.5 text-slate-300">شرایط خرید عمده</a>
      </div>
    </header>
  `;
}

export function bindHeaderEvents() {
  document.getElementById("mobile-menu-btn")?.addEventListener("click", () => {
    document.getElementById("mobile-menu")?.classList.toggle("hidden");
  });
}