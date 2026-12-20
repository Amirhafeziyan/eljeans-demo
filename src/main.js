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
const circleCategories = [
  "شلوار بگ",
  "شلوار نیم‌بگ",
  "مام استایل",
  "مام فیت",
  "بوت کات",
  "شلوار کارگو",
  "راسته کلاسیک",
  "شلوارک جین",
];

const wholesaleFeatures = [
  { num: "۱", title: "ارسال سریع به سراسر کشور", desc: "ارسال سفارش‌های عمده از طریق باربری، تیپاکس و پست در کوتاه‌ترین زمان." },
  { num: "۲", title: "تولید مستقیم و قیمت رقابتی", desc: "حذف واسطه‌ها و تضمین بالاترین حاشیه سود برای بوتیک‌ها و بنکداران." },
  { num: "۳", title: "ضمانت دوخت و ثبات رنگ", desc: "استفاده از بهترین پارچه‌های جین با کنترل کیفیت دقیق در خط تولید." },
  { num: "۴", title: "پشتیبانی و استعلام آسان", desc: "دریافت فوری لیست قیمت جین‌های ۱۰ تایی و مشاوره انتخاب مدل." },
];

const statusLabels = {
  pending_admin_approval: { text: "در انتظار تایید سفارش توسط مدیر", color: "bg-violet-100 text-violet-800" },
  pending_payment: { text: "تایید مدیر شد؛ در انتظار پرداخت", color: "bg-amber-100 text-amber-800" },
  pending_approval: { text: "پرداخت ارسال شد؛ در انتظار تایید مدیر", color: "bg-sky-100 text-sky-800" },
  approved: { text: "تایید شده / در حال آماده‌سازی", color: "bg-blue-100 text-blue-800" },
  shipped: { text: "ارسال شد", color: "bg-emerald-100 text-emerald-800" },
  delivered: { text: "تحویل مشتری شد", color: "bg-emerald-100 text-emerald-800" },
  cancelled: { text: "لغو شده", color: "bg-rose-100 text-rose-800" },
};

const paymentLabels = {
  unpaid: { text: "پرداخت نشده", color: "bg-rose-100 text-rose-800" },
  awaiting_verification: { text: "در انتظار تایید مالی فیش", color: "bg-amber-100 text-amber-800" },
  paid: { text: "پرداخت تایید شده", color: "bg-emerald-100 text-emerald-800" },
  failed: { text: "رد شده / ناموفق", color: "bg-slate-200 text-slate-800" },
};

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("eljeans_cart") || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.flatMap((item) => {
      const productId = Number(item?.productId ?? item?.product_id ?? item?.id);
      const qty = Number(item?.qty);
      return Number.isSafeInteger(productId) && productId > 0 &&
        Number.isSafeInteger(qty) && qty > 0
        ? [{ productId, qty }]
        : [];
    });
  } catch {
    return [];
  }
}

let state = {
  token: localStorage.getItem("eljeans_token") || "",
  user: JSON.parse(localStorage.getItem("eljeans_user") || "null"),
  products: [],
  productsError: "",
  cart: readCart(),
  selectedCategory: "",
  searchQuery: "",
};
const adminReceiptObjectUrls = new Set();
let productsRequestId = 0;
let searchTimeout;

function saveAuth(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem("eljeans_token", token);
  localStorage.setItem("eljeans_user", JSON.stringify(user));
}

function logout() {
  state.token = "";
  state.user = null;
  localStorage.removeItem("eljeans_token");
  localStorage.removeItem("eljeans_user");
  loadProducts();
}

function saveCart() {
  localStorage.setItem("eljeans_cart", JSON.stringify(state.cart));
}

function formatToman(num) {
  return Number(num || 0).toLocaleString("fa-IR") + " تومان";
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

async function apiFetch(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    await res.text();
    throw new Error(
      res.status === 404
        ? "مسیر API پیدا نشد؛ سرور را راه‌اندازی مجدد کنید."
        : "سرور پاسخ معتبر نداد؛ اتصال سرور را بررسی کنید."
    );
  }
  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error("پاسخ سرور قابل پردازش نیست؛ دوباره تلاش کنید.");
  }
  if (!res.ok) throw new Error(data.error || "خطا در ارتباط با سرور");
  return data;
}

async function apiFetchBlob(url) {
  const headers = {};
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "خطا در دریافت فایل");
  }
  const objectUrl = URL.createObjectURL(await res.blob());
  adminReceiptObjectUrls.add(objectUrl);
  return objectUrl;
}

function uploadFile(url, file, fieldName) {
  const formData = new FormData();
  formData.append(fieldName, file);
  return apiFetch(url, { method: "POST", body: formData });
}

async function loadProducts() {
  clearTimeout(searchTimeout);
  const requestId = ++productsRequestId;
  try {
    const params = new URLSearchParams();
    if (state.searchQuery) params.set("search", state.searchQuery);
    if (state.selectedCategory) params.set("category", state.selectedCategory);
    const data = await apiFetch(`/api/products?${params.toString()}`);
    if (requestId !== productsRequestId) return;
    state.products = data.products || [];
    state.productsError = "";
  } catch (error) {
    if (requestId !== productsRequestId) return;
    state.productsError = error.message || "دریافت محصولات ناموفق بود.";
  }
  if (requestId !== productsRequestId) return;
  renderApp(document.activeElement?.id);
}

function addToCart(productId) {
  if (!state.user) {
    window.openAuthModal();
    return;
  }
  const existing = state.cart.find((c) => Number(c.productId) === Number(productId));
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ productId, qty: 1 });
  }
  saveCart();
  renderApp();
}

window.updateCartQty = (productId, delta) => {
  const idx = state.cart.findIndex((c) => Number(c.productId) === Number(productId));
  if (idx === -1) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }
  saveCart();
  renderApp();
  window.openCartModal();
};

function renderCard(item) {
  const priceBadge = item.price_per_pack
    ? `<div class="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg flex justify-between">
         <span>قیمت جین:</span>
         <span>${formatToman(item.price_per_pack)}</span>
       </div>`
    : `<div class="text-[11px] text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-lg">
         برای مشاهده قیمت عمده وارد حساب همکار شوید
       </div>`;

  const actionArea = item.price_per_pack
    ? `<button onclick="window.addToCart(${item.id})" class="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 rounded-lg transition">
         + افزودن جین به سبد سفارش
       </button>`
    : `<button onclick="window.openInquiryModal('${item.title} - کد ${item.code}')" class="w-full bg-brand-navy hover:bg-blue-600 text-white text-xs font-bold py-2.5 rounded-lg transition">
         مشاهده جزئیات و استعلام قیمت
       </button>`;

  return `
    <div class="product-card bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col justify-between group">
      <div>
        <div class="product-card__media relative aspect-[3/4] bg-slate-100 overflow-hidden">
          <img src="${item.image_url || SHARED_JEANS_IMAGE}" onerror="this.src='${FALLBACK_SVG}'" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
          <span class="absolute top-2.5 right-2.5 bg-brand-navy/90 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-md">
            کد ${item.code}
          </span>
          <span class="absolute bottom-2.5 left-2.5 bg-white/90 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded">
            موجودی: ${item.stock_packs} جین
          </span>
        </div>
        <div class="p-3.5 space-y-1.5">
          <h3 class="font-bold text-slate-900 text-sm line-clamp-1">${item.title}</h3>
          <p class="text-[11px] text-slate-500">${item.pack_info}</p>
          ${priceBadge}
        </div>
      </div>
      <div class="px-3.5 pb-3.5 pt-2 border-t border-slate-100">
        ${actionArea}
      </div>
    </div>
  `;
}

function renderProductSection({ id, title, subtitle, products }) {
  return `
    <section id="${id}" class="product-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-between mb-5">
        <div>
          <h2 class="section-heading text-lg sm:text-xl font-extrabold text-slate-900">${title}</h2>
          <p class="text-xs text-slate-500 mt-0.5">${subtitle}</p>
        </div>
        <a href="#${id}" class="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700">مشاهده همه ←</a>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        ${
          products.length
            ? products.map(renderCard).join("")
            : `<p class="text-xs text-slate-500 col-span-full">محصولی با این فیلتر یافت نشد.</p>`
        }
      </div>
    </section>
  `;
}

function renderApp(focusedId = null) {
  const newestProducts = state.products.filter((p) => !p.is_bestseller);
  const bestSellerProducts = state.products.filter((p) => p.is_bestseller);
  const cartCount = state.cart.reduce((s, i) => s + i.qty, 0);

  document.getElementById("app").innerHTML = `
    <div class="announcement-bar bg-slate-900 text-slate-300 text-[11px] py-1.5 px-4 border-b border-slate-800">
      <div class="max-w-7xl mx-auto flex items-center justify-between">
        <span class="truncate">فروش مستقیم و عمده شلوار جین زنانه از تولیدی با ضمانت دوخت و پارچه</span>
        <div class="flex items-center gap-3 shrink-0">
          <a href="tel:02155555555" class="hover:text-white transition">مشاوره: ۰۲۱-۵۵۵۵۵۵۵۵</a>
          <span class="text-slate-600">|</span>
          <a href="#wholesale-guide" class="hover:text-white transition">شرایط خرید عمده</a>
        </div>
      </div>
    </div>

    <header class="site-header sticky top-0 z-50 bg-brand-navy text-white shadow-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 gap-4">
          <div class="flex items-center gap-3 shrink-0">
            <button id="mobile-menu-btn" class="lg:hidden p-1.5 rounded-lg text-slate-200 hover:bg-slate-800" aria-label="منو">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>

<a href="#" onclick="window.resetFilter()" class="flex items-center group shrink-0 py-1">
  <img
    src="/logo-white.png"
    alt="ELJEANS"
    class="h-11 sm:h-12 w-auto max-w-[190px] object-contain transition group-hover:opacity-90"
    onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-flex';"
  />
  <span class="hidden items-center justify-center px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-black">ELJEANS</span>
</a>
          </div>

          <nav class="hidden lg:flex items-center gap-5 text-[13px] font-medium whitespace-nowrap">
            <a href="#" onclick="window.resetFilter()" class="text-white font-semibold py-1 border-b-2 border-blue-500">صفحه اصلی</a>
            <a href="#categories" class="text-slate-200 hover:text-white py-1 transition">دسته‌بندی محصولات</a>
            <a href="#newest" class="text-slate-200 hover:text-white py-1 transition">جدیدترین‌ها</a>
            <a href="#bestsellers" class="text-slate-200 hover:text-white py-1 transition">پرفروش‌ترین‌ها</a>
            ${
              state.user
                ? `<button onclick="window.openMyOrdersModal()" class="text-emerald-300 hover:text-emerald-200 font-semibold">سفارش‌های من</button>`
                : `<a href="#wholesale-guide" class="text-slate-200 hover:text-white py-1 transition">راهنمای خرید عمده</a>`
            }
            ${
              state.user?.role === "admin"
                ? `<button onclick="window.openAdminModal()" class="bg-amber-500/20 border border-amber-400/40 text-amber-300 hover:bg-amber-500/30 px-2.5 py-1 rounded-lg font-bold">پنل مدیریت</button>`
                : ""
            }
          </nav>

          <div class="flex items-center gap-2 shrink-0">
            <div class="hidden md:flex items-center bg-slate-800/90 border border-slate-700 rounded-lg px-2.5 h-9 w-44 focus-within:border-blue-400 transition">
              <input id="header-search" value="${state.searchQuery}" type="text" placeholder="جست‌وجوی کد یا مدل..." class="bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none w-full" />
            </div>

            ${
              state.user
                ? `<button onclick="window.openAccountModal()" aria-label="حساب کاربری" title="حساب کاربری" class="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-emerald-300 flex items-center justify-center">
                     <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                       <circle cx="12" cy="8" r="3.5"></circle>
                       <path stroke-linecap="round" d="M5 20c.7-3.5 3.2-5.3 7-5.3s6.3 1.8 7 5.3"></path>
                     </svg>
                   </button>
                   <button onclick="window.openCartModal()" class="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-3 h-9 rounded-lg flex items-center gap-1.5">
                     <span>سبد</span>
                     <span class="bg-blue-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full">${cartCount}</span>
                   </button>
                   <button onclick="window.logout()" class="bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-3 h-9 rounded-lg">
                     خروج
                   </button>`
                : `<button onclick="window.openAuthModal()" aria-label="ورود یا ثبت‌نام" title="ورود یا ثبت‌نام" class="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 h-9 rounded-lg transition whitespace-nowrap flex items-center gap-2">
                     <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                       <circle cx="12" cy="8" r="3.5"></circle>
                       <path stroke-linecap="round" d="M5 20c.7-3.5 3.2-5.3 7-5.3s6.3 1.8 7 5.3"></path>
                     </svg>
                     <span>ورود / ثبت‌نام همکار</span>
                   </button>`
            }
          </div>
        </div>
      </div>

      <div id="mobile-menu" class="hidden lg:hidden bg-slate-900 border-t border-slate-800 px-4 py-3 space-y-2 text-xs">
        <input id="mobile-search" value="${state.searchQuery}" type="text" placeholder="جست‌وجوی کد محصول..." class="w-full bg-slate-800 text-white rounded-lg px-3 py-2 border border-slate-700" />
        <a href="#" class="block py-1.5 text-white font-semibold">صفحه اصلی</a>
        <a href="#categories" class="block py-1.5 text-slate-300">دسته‌بندی محصولات</a>
        <a href="#newest" class="block py-1.5 text-slate-300">جدیدترین محصولات</a>
        <a href="#bestsellers" class="block py-1.5 text-slate-300">پرفروش‌ترین محصولات</a>
        ${
          state.user
            ? `<button onclick="window.openAccountModal()" class="block py-1.5 text-emerald-300 font-bold">حساب کاربری من</button>
               <button onclick="window.openMyOrdersModal()" class="block py-1.5 text-emerald-300 font-bold">سفارش‌های من</button>`
            : ""
        }
        ${
          state.user?.role === "admin"
            ? `<button onclick="window.openAdminModal()" class="block py-1.5 text-amber-300 font-bold">پنل مدیریت فروشگاه</button>`
            : ""
        }
      </div>
    </header>
   

    <main>
    
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div class="hero-banner relative rounded-2xl overflow-hidden bg-gradient-to-l from-brand-navy via-brand-blue to-slate-800 text-white shadow-lg">
          <div class="hero-banner__grid grid grid-cols-1 lg:grid-cols-12 items-center min-h-[340px]">
            <div class="hero-copy lg:col-span-7 p-7 sm:p-10 space-y-4 z-10">
              <span class="hero-kicker inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-medium px-3 py-1 rounded-full">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-300"></span>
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
              <div class="hero-metrics" aria-label="مزیت‌های خرید از ائل جین">
                <div class="hero-metric"><strong>۱۰+</strong><span>مدل متنوع عمده</span></div>
                <div class="hero-metric"><strong>مستقیم</strong><span>از خط تولید</span></div>
                <div class="hero-metric"><strong>سراسری</strong><span>ارسال به تمام ایران</span></div>
              </div>
            </div>
            <div class="hero-image lg:col-span-5 h-64 lg:h-[340px] relative">
              <img src="${SHARED_JEANS_IMAGE}" onerror="this.src='${FALLBACK_SVG}'" alt="شلوار جین زنانه ائل جین" class="w-full h-full object-cover object-center" />
              <div class="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-brand-blue via-transparent to-transparent"></div>
            </div>
          </div>
        </div>
      </section>
          
      <section id="categories" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div class="flex items-center justify-between mb-5">
          <h2 class="section-heading text-lg sm:text-xl font-extrabold text-slate-900">دسته‌بندی شلوارهای جین</h2>
          <div>
            ${
              state.selectedCategory
                ? `<button onclick="window.selectCategory('')" class="text-xs font-bold text-rose-600 hover:underline">حذف فیلتر (${state.selectedCategory})</button>`
                : `<span class="text-xs text-slate-500">انتخاب سریع بر اساس مدل</span>`
            }
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
          ${circleCategories
            .map(
              (cat) => `
            <a href="#newest" onclick="window.selectCategory('${cat}')" class="category-card group bg-white rounded-xl p-3 text-center border transition ${
                state.selectedCategory === cat
                  ? "border-blue-600 ring-2 ring-blue-500/30 shadow"
                  : "border-slate-200/80 hover:border-blue-500 hover:shadow"
              }">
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

      ${state.productsError ? `<div role="status" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><p class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">${escapeHtml(state.productsError)} <button onclick="window.loadProducts()" class="mr-2 font-bold underline">تلاش دوباره</button></p></div>` : ""}

      ${renderProductSection({
        id: "newest",
        title: "جدیدترین محصولات تولیدی",
        subtitle: "به‌روزترین مدل‌های جین زنانه آماده ارسال عمده",
        products: newestProducts,
      })}

      ${renderProductSection({
        id: "bestsellers",
        title: "پرفروش‌ترین‌های ماه",
        subtitle: "محبوب‌ترین کدها میان همکاران و فروشگاه‌داران",
        products: bestSellerProducts,
      })}

      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="social-banner bg-slate-200/70 rounded-2xl p-6 sm:p-8 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6">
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
            <div class="trust-card bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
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

    <footer id="footer" class="site-footer bg-brand-navy text-slate-300 mt-10 pt-10 pb-6">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800">
      <div class="space-y-3">
  <div class="flex items-center gap-2.5">
    <img
      src="/logo-white.png"
      alt="ELJEANS"
      class="h-9 w-auto object-contain"
      onerror="this.style.display='none'"
    />
    <h3 class="text-white text-lg font-black">ELJEANS | ائل جین</h3>
  </div>
  <p class="text-xs leading-relaxed text-slate-400">
    تولیدکننده و پخش‌کننده تخصصی انواع شلوار جین زنانه به‌صورت عمده. تأمین محصولات به‌روز و باکیفیت برای همکاران عزیز در سراسر ایران.
  </p>
</div>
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

    <div id="dynamic-modal" class="fixed inset-0 bg-slate-900/70 backdrop-blur-sm hidden items-center justify-center z-50 p-4">
      <div id="dynamic-modal-content" class="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-2xl max-h-[90vh] overflow-y-auto"></div>
    </div>
  `;

  document.getElementById("mobile-menu-btn")?.addEventListener("click", () => {
    document.getElementById("mobile-menu")?.classList.toggle("hidden");
  });

  ["header-search", "mobile-search"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      clearTimeout(searchTimeout);
      productsRequestId += 1;
      searchTimeout = setTimeout(loadProducts, 250);
    });
  });

  if (focusedId) {
    const el = document.getElementById(focusedId);
    if (el) {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    }
  }
}

function showModal(html) {
  const modal = document.getElementById("dynamic-modal");
  document.getElementById("dynamic-modal-content").innerHTML = html;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

window.closeModal = () => {
  const modal = document.getElementById("dynamic-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  for (const objectUrl of adminReceiptObjectUrls) URL.revokeObjectURL(objectUrl);
  adminReceiptObjectUrls.clear();
};

window.selectCategory = (cat) => {
  state.selectedCategory = cat;
  loadProducts();
};

window.resetFilter = () => {
  state.selectedCategory = "";
  state.searchQuery = "";
  loadProducts();
};

window.addToCart = addToCart;
window.logout = logout;
window.loadProducts = loadProducts;

window.openAuthModal = () => {
  showModal(`
    <div class="space-y-4 text-xs max-w-md mx-auto">
      <div class="flex justify-between items-center border-b pb-2">
        <h3 class="font-extrabold text-sm text-slate-900">ورود یا ثبت‌نام همکاران فروش عمده</h3>
        <button onclick="window.closeModal()" class="text-xl font-bold text-slate-400">&times;</button>
      </div>
      <div class="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg">
        <button id="tab-login" type="button" class="py-1.5 rounded-md font-bold bg-white shadow text-slate-900">ورود همکار</button>
        <button id="tab-register" type="button" class="py-1.5 rounded-md font-bold text-slate-600">ثبت‌نام فروشگاه جدید</button>
      </div>
      <form id="auth-form" class="space-y-3">
        <div id="register-fields" class="hidden space-y-3">
          <input name="full_name" placeholder="نام و نام خانوادگی" class="w-full border rounded-lg px-3 py-2" />
          <input name="shop_name" placeholder="نام فروشگاه / بوتیک" class="w-full border rounded-lg px-3 py-2" />
        </div>
        <input name="phone" required placeholder="شماره موبایل (مثال: 09123456789)" class="w-full border rounded-lg px-3 py-2" />
        <input name="password" type="password" required placeholder="رمز عبور (حداقل ۶ کاراکتر)" class="w-full border rounded-lg px-3 py-2" />
        <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg">ورود به حساب</button>
      </form>
    </div>
  `);

  let mode = "login";
  document.getElementById("tab-login").onclick = () => {
    mode = "login";
    document.getElementById("register-fields").classList.add("hidden");
  };
  document.getElementById("tab-register").onclick = () => {
    mode = "register";
    document.getElementById("register-fields").classList.remove("hidden");
  };

  const authForm = document.getElementById("auth-form");
  if (authForm) {
    authForm.onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
        const data = await apiFetch(endpoint, { method: "POST", body: JSON.stringify(payload) });
        saveAuth(data.token, data.user);
        window.closeModal();
        loadProducts();
      } catch (err) {
        alert(err.message);
      }
    };
  }
};

window.openCartModal = async () => {
  if (!state.user) {
    window.openAuthModal();
    return;
  }

  let catalog;
  try {
    catalog = (await apiFetch("/api/products")).products || [];
  } catch (err) {
    alert(err.message);
    return;
  }
  const productsById = new Map(catalog.map((product) => [Number(product.id), product]));
  const oldCartLength = state.cart.length;
  state.cart = state.cart.filter((item) => productsById.has(Number(item.productId)));
  if (state.cart.length !== oldCartLength) {
    saveCart();
    alert("محصولی از سبد حذف شده یا دیگر موجود نیست؛ سبد خرید به‌روزرسانی شد.");
  }

  const rows = state.cart
    .map((c) => {
      const p = productsById.get(Number(c.productId));
      return `
        <div class="flex items-center justify-between border-b py-2.5 text-xs gap-2">
          <div>
            <p class="font-bold text-slate-900">${p.title} (کد ${p.code})</p>
            <p class="text-slate-500">فی هر جین: ${formatToman(p.price_per_pack)}</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="window.updateCartQty(${p.id}, -1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-rose-100 font-bold text-sm">-</button>
            <span class="font-bold w-10 text-center">${c.qty} جین</span>
            <button onclick="window.updateCartQty(${p.id}, 1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-emerald-100 font-bold text-sm">+</button>
          </div>
          <span class="font-extrabold text-blue-700">${formatToman(c.qty * p.price_per_pack)}</span>
        </div>
      `;
    })
    .join("");

  const total = state.cart.reduce((sum, c) => {
    const p = productsById.get(Number(c.productId));
    return sum + p.price_per_pack * c.qty;
  }, 0);

  showModal(`
    <div class="space-y-4 text-xs">
      <div class="flex justify-between items-center border-b pb-2">
        <h3 class="font-extrabold text-sm">سبد و تکمیل سفارش عمده (${state.user.full_name})</h3>
        <button onclick="window.closeModal()" class="text-xl font-bold text-slate-400">&times;</button>
      </div>
      ${rows || `<p class="text-xs text-slate-500 py-6 text-center">سبد سفارش شما خالی است.</p>`}
      ${
        total > 0
          ? `
          <div class="flex justify-between font-black text-sm pt-1">
            <span>جمع کل فاکتور عمده:</span>
            <span class="text-emerald-700">${formatToman(total)}</span>
          </div>

          <form id="checkout-form" class="space-y-2.5 bg-slate-50 p-3.5 rounded-xl border">
            <p class="font-extrabold text-slate-800">اطلاعات ارسال سفارش:</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input name="city" required placeholder="شهر (مثلاً تهران، تبریز، مشهد)" class="border rounded-lg px-3 py-2 bg-white" />
              <select name="shipping_method" class="border rounded-lg px-3 py-2 bg-white">
                <option value="باربری / تیپاکس">ارسال با باربری / تیپاکس</option>
                <option value="پیک / تحویل حضوری">پیک / تحویل حضوری</option>
              </select>
            </div>
            <input name="address" required placeholder="آدرس کامل فروشگاه یا انبار" class="w-full border rounded-lg px-3 py-2 bg-white" />
            <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg text-xs">
              ثبت سفارش برای تایید مدیر
            </button>
          </form>
          `
          : ""
      }
    </div>
  `);

  document.getElementById("checkout-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);

    try {
      const res = await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          items: state.cart,
          city: fd.get("city"),
          address: fd.get("address"),
          shipping_method: fd.get("shipping_method"),
        }),
      });
      state.cart = [];
      saveCart();
      alert(`${res.message} (شماره سفارش: #${res.orderId})`);
      await loadProducts();
      await window.openMyOrdersModal();
    } catch (err) {
      alert(err.message);
      if (err.message.includes("سبد را بروزرسانی کنید")) {
        await window.openCartModal();
      }
    }
  });
};

window.openMyOrdersModal = async () => {
  const data = await apiFetch("/api/my-orders");
  showModal(`
    <div class="space-y-3 text-xs">
      <div class="flex justify-between items-center border-b pb-2">
        <h3 class="font-extrabold text-sm">سابقه سفارش‌ها و وضعیت مالی من</h3>
        <button onclick="window.closeModal()" class="text-xl font-bold text-slate-400">&times;</button>
      </div>
      <div class="space-y-2.5 max-h-[70vh] overflow-y-auto">
        ${
          data.orders
            .map((o) => {
              const st = statusLabels[o.status] || statusLabels.pending_approval;
              const pay = paymentLabels[o.payment_status] || paymentLabels.unpaid;
              return `
                <div class="p-3 border rounded-xl bg-slate-50 space-y-2">
                  <div class="flex flex-wrap justify-between items-center gap-1.5">
                    <span class="font-extrabold">سفارش #${o.id}</span>
                    <div class="flex items-center gap-1.5">
                      <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${pay.color}">${pay.text}</span>
                      <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${st.color}">${st.text}</span>
                    </div>
                  </div>
                  <p class="text-slate-600">${o.items.map((i) => `${i.title} (${i.qty} جین)`).join("، ")}</p>
                  <p class="text-[11px] text-slate-500">ارسال به: ${o.city || "-"} — ${o.address || "-"} (${o.shipping_method || "-"})</p>
                  <p class="font-bold text-emerald-700">مبلغ کل: ${formatToman(o.total_amount)}</p>
                  ${
                    o.status === "pending_admin_approval"
                      ? `<p class="rounded-lg bg-violet-50 p-2 text-violet-800">سفارش شما ثبت شده و پس از تایید مدیر، امکان پرداخت فعال می‌شود.</p>`
                      : o.status === "pending_payment"
                      ? `
                      <div class="pt-2 border-t space-y-2">
                        <p class="rounded-lg bg-amber-50 p-2 text-amber-900">سفارش تایید شد. مبلغ را به حساب تولیدی واریز و اطلاعات پرداخت را ارسال کنید.</p>
                        <p class="font-bold text-amber-900">حساب تولیدی ELJEANS: ۶۰۳۷-۹۹۷۹-۰۰۰۰-۰۰۰۰</p>
                        <input id="pay-ref-${o.id}" placeholder="شماره پیگیری واریز" class="w-full border rounded-lg px-2.5 py-1.5 bg-white text-[11px]" />
                        <label class="block text-[11px]">تصویر رسید (اختیاری)
                          <input id="pay-file-${o.id}" type="file" accept="image/jpeg,image/png,image/webp" class="block mt-1" />
                        </label>
                        <button onclick="window.submitOrderPayment(${o.id})" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]">
                          ارسال پرداخت برای تایید مدیر
                        </button>
                      </div>
                      `
                      : ""
                  }
                </div>
              `;
            })
            .join("") || `<p class="text-center text-slate-500 py-6">هنوز سفارشی ثبت نکرده‌اید.</p>`
        }
      </div>
    </div>
  `);
};

window.openAccountModal = async () => {
  if (!state.user) {
    window.openAuthModal();
    return;
  }
  try {
    const user = state.user;
    const { orders } = await apiFetch("/api/my-orders");
    const recentOrders = orders.slice(0, 3);

    showModal(`
      <div class="space-y-4 text-xs">
        <div class="flex justify-between items-center border-b pb-2">
          <h3 class="font-extrabold text-sm">حساب کاربری من</h3>
          <button onclick="window.closeModal()" class="text-xl font-bold text-slate-400">&times;</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div class="rounded-xl border bg-slate-50 p-3">
            <p class="text-slate-500">نام و نام خانوادگی</p>
            <p class="mt-1 font-bold">${escapeHtml(user.full_name)}</p>
          </div>
          <div class="rounded-xl border bg-slate-50 p-3">
            <p class="text-slate-500">نام فروشگاه</p>
            <p class="mt-1 font-bold">${escapeHtml(user.shop_name || "ثبت نشده")}</p>
          </div>
          <div class="rounded-xl border bg-slate-50 p-3">
            <p class="text-slate-500">شماره موبایل</p>
            <p class="mt-1 font-bold" dir="ltr">${escapeHtml(user.phone)}</p>
          </div>
          <div class="rounded-xl border bg-slate-50 p-3">
            <p class="text-slate-500">نوع حساب</p>
            <p class="mt-1 font-bold">${user.role === "admin" ? "مدیر" : "مشتری"}</p>
          </div>
        </div>
        <div class="flex items-center justify-between border-b pb-2">
          <h4 class="font-extrabold">سفارش‌های اخیر</h4>
          <span class="text-slate-500">مجموع ${orders.length} سفارش</span>
        </div>
        <div class="space-y-2">
          ${
            recentOrders.map((order) => {
              const status = statusLabels[order.status] || statusLabels.pending_admin_approval;
              const payment = paymentLabels[order.payment_status] || paymentLabels.unpaid;
              return `
                <div class="rounded-xl border bg-white p-3 space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <strong>سفارش #${order.id}</strong>
                    <span class="rounded-full px-2 py-0.5 font-bold ${status.color}">${status.text}</span>
                  </div>
                  <p class="text-slate-600">${order.items.map((item) =>
                    `${escapeHtml(item.title)} (${escapeHtml(item.qty)} جین)`
                  ).join("، ")}</p>
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-emerald-700">${formatToman(order.total_amount)}</span>
                    <span class="text-slate-600">${payment.text}</span>
                  </div>
                </div>
              `;
            }).join("") || `<p class="rounded-xl bg-slate-50 p-4 text-center text-slate-500">هنوز سفارشی ثبت نکرده‌اید.</p>`
          }
        </div>
        <button onclick="window.openMyOrdersModal()" class="w-full rounded-lg bg-blue-600 py-2.5 font-bold text-white hover:bg-blue-700">
          مشاهده همه سفارش‌ها و وضعیت پرداخت
        </button>
      </div>
    `);
  } catch (err) {
    alert(err.message);
  }
};

window.submitOrderPayment = async (orderId) => {
  const payment_ref = document.getElementById(`pay-ref-${orderId}`)?.value || "";
  const receipt = document.getElementById(`pay-file-${orderId}`)?.files?.[0];
  const paymentData = new FormData();
  paymentData.append("payment_ref", payment_ref);
  if (receipt) paymentData.append("receipt", receipt);
  try {
    await apiFetch(`/api/orders/${orderId}/pay`, {
      method: "POST",
      body: paymentData,
    });
    alert("اطلاعات پرداخت برای بررسی مدیر ارسال شد.");
    await window.openMyOrdersModal();
  } catch (err) {
    alert(err.message);
  }
};

window.openInquiryModal = (title) => {
  showModal(`
    <div class="space-y-3 text-xs max-w-md mx-auto">
      <div class="flex justify-between items-center border-b pb-2">
        <h3 class="font-extrabold text-sm">استعلام قیمت عمده محصول</h3>
        <button onclick="window.closeModal()" class="text-xl font-bold text-slate-400">&times;</button>
      </div>
      <p class="font-bold text-blue-700 bg-blue-50 p-2 rounded-lg">${title}</p>
      <form id="inq-form" class="space-y-2.5">
        <input name="customer_name" required placeholder="نام و نام خانوادگی / نام فروشگاه" class="w-full border rounded-lg px-3 py-2" />
        <input name="phone" required placeholder="شماره تماس (واتساپ)" class="w-full border rounded-lg px-3 py-2" />
        <select name="pack_count" class="w-full border rounded-lg px-3 py-2">
          <option>۱ جین (۱۰ عددی)</option>
          <option>۲ تا ۵ جین</option>
          <option>بیش از ۵ جین (بنکداری)</option>
        </select>
        <button type="submit" class="w-full bg-blue-600 text-white font-bold py-2.5 rounded-lg">ارسال درخواست استعلام</button>
      </form>
    </div>
  `);

  const inqForm = document.getElementById("inq-form");
  if (inqForm) {
    inqForm.onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      payload.product_title = title;
      await apiFetch("/api/inquiries", { method: "POST", body: JSON.stringify(payload) });
      alert("درخواست استعلام قیمت ثبت شد.");
      window.closeModal();
    };
  }
};

window.openAdminModal = async () => {
  const data = await apiFetch("/api/admin/dashboard");
  const pendingOrderCount = data.orders.filter(o => o.status === "pending_admin_approval").length;
  const pendingPaymentCount = data.orders.filter(o => o.status === "pending_approval").length;
  const preparingCount = data.orders.filter(o => o.status === "approved").length;
  showModal(`
    <div class="space-y-5 text-xs">
      <div class="flex justify-between items-center border-b pb-2">
        <h3 class="font-extrabold text-sm text-brand-navy">پنل مدیریت کامل تولیدی ELJEANS</h3>
        <button onclick="window.closeModal()" class="text-xl font-bold text-slate-400">&times;</button>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <div class="rounded-xl border border-violet-200 bg-violet-50 p-3 text-center">
          <strong class="block text-lg text-violet-800">${pendingOrderCount}</strong>
          <span>منتظر تایید سفارش</span>
        </div>
        <div class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center">
          <strong class="block text-lg text-amber-800">${pendingPaymentCount}</strong>
          <span>منتظر تایید پرداخت</span>
        </div>
        <div class="rounded-xl border border-blue-200 bg-blue-50 p-3 text-center">
          <strong class="block text-lg text-blue-800">${preparingCount}</strong>
          <span>در حال آماده‌سازی</span>
        </div>
      </div>

      <form id="add-prod-form" class="space-y-2.5 bg-slate-50 p-3.5 rounded-xl border">
        <p class="font-extrabold text-slate-800">+ افزودن مدل شلوار جدید:</p>
        <div class="grid grid-cols-2 gap-2">
          <input name="code" required placeholder="کد کالا (مثلا 15020)" class="border rounded-lg px-2.5 py-1.5 bg-white" />
          <input name="price_per_pack" type="number" required placeholder="قیمت جین (تومان)" class="border rounded-lg px-2.5 py-1.5 bg-white" />
        </div>
        <input name="title" required placeholder="عنوان شلوار (مثلا شلوار جین بگ ذغالی)" class="w-full border rounded-lg px-2.5 py-1.5 bg-white" />
        <div class="grid grid-cols-2 gap-2">
          <select name="category" class="border rounded-lg px-2.5 py-1.5 bg-white">
            ${circleCategories.map((c) => `<option>${c}</option>`).join("")}
          </select>
          <input name="stock_packs" type="number" value="20" placeholder="موجودی (جین)" class="border rounded-lg px-2.5 py-1.5 bg-white" />
        </div>
        <div class="flex items-center justify-between gap-2 bg-white border rounded-lg px-2.5 py-1.5">
          <label class="text-slate-600 font-semibold">انتخاب عکس محصول:</label>
          <input type="file" name="imageFile" accept="image/*" class="text-[11px]" />
        </div>
        <button type="submit" class="w-full bg-brand-navy hover:bg-blue-700 text-white font-bold py-2 rounded-lg">ذخیره محصول جدید</button>
      </form>

      <div>
        <p class="font-extrabold text-slate-800 mb-2">ویرایش قیمت، موجودی و عکس محصولات (${data.products.length} مدل):</p>
        <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
          ${data.products
            .map(
              (p) => `
            <div class="p-2.5 border rounded-xl bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <img src="${p.image_url}" onerror="this.src='${FALLBACK_SVG}'" class="w-11 h-14 object-cover rounded-lg border" />
                <div>
                  <p class="font-bold text-slate-900">${p.title} <span class="text-blue-600">(کد ${p.code})</span></p>
                  <div class="flex items-center gap-2 mt-1">
                    <input id="price-${p.id}" type="number" value="${p.price_per_pack}" class="w-28 border rounded px-2 py-1 text-[11px]" title="قیمت جین" />
                    <input id="stock-${p.id}" type="number" value="${p.stock_packs}" class="w-16 border rounded px-2 py-1 text-[11px]" title="موجودی" />
                  </div>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <label class="cursor-pointer bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg font-bold text-[11px]">
                  تغییر عکس
                  <input type="file" accept="image/*" class="hidden" onchange="window.changeProductPhoto(${p.id}, this.files[0])" />
                </label>
                <button onclick="window.saveProductEdit(${p.id})" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg font-bold text-[11px]">
                  ثبت قیمت
                </button>
                <button onclick="window.deleteProduct(${p.id})" class="bg-rose-100 hover:bg-rose-200 text-rose-700 px-2 py-1.5 rounded-lg font-bold text-[11px]">
                  حذف
                </button>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>

      <div>
        <p class="font-extrabold text-slate-800 mb-2">مدیریت سفارش‌ها (${data.orders.length}):</p>
        <div class="space-y-2 max-h-56 overflow-y-auto">
          ${
            data.orders
              .map((o) => {
                const pay = paymentLabels[o.payment_status] || paymentLabels.unpaid;
                const status = statusLabels[o.status] || statusLabels.pending_admin_approval;
                return `
                  <div class="p-3 border rounded-xl bg-white space-y-2">
                    <div class="flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <p class="font-bold">#${o.id} - ${o.customer_name} (${o.phone})</p>
                        <p class="text-[11px] text-slate-500">${o.city || "-"} — ${o.address || "-"}</p>
                        <p class="text-[11px] text-slate-500">روش ارسال: ${o.shipping_method || "-"}</p>
                        <p class="text-emerald-700 font-bold">${formatToman(o.total_amount)} ${
                          o.payment_ref ? `| کد پیگیری: ${o.payment_ref}` : ""
                        }</p>
                      </div>
                      <div class="flex flex-col items-end gap-1">
                        <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${status.color}">${status.text}</span>
                        <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${pay.color}">${pay.text}</span>
                      </div>
                    </div>
                    <p class="text-[11px] text-slate-600">${o.items.map((item) => `${item.title} (${item.qty} جین)`).join("، ")}</p>
                    ${
                      o.receipt_url
                          ? `<img ${o.receipt_url.startsWith("/api/admin/order-receipts/")
                            ? `data-private-receipt="${o.receipt_url}"`
                            : `src="${o.receipt_url}"`} alt="فیش واریزی" class="w-24 h-24 object-cover rounded-lg border" />`
                        : ""
                    }
                    <div class="flex flex-wrap items-center gap-2 pt-1">
                      ${
                        o.status === "pending_admin_approval"
                          ? `<button onclick="window.updateOrderStatus(${o.id}, { status: 'pending_payment' })" class="rounded-lg bg-violet-600 px-3 py-1.5 font-bold text-white">تایید سفارش و ارسال برای پرداخت</button>
                             <button onclick="window.updateOrderStatus(${o.id}, { status: 'cancelled' })" class="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700">رد و لغو سفارش</button>`
                          : ""
                      }
                      ${
                        o.status === "pending_approval" && o.payment_status === "awaiting_verification"
                          ? `<button onclick="window.updateOrderStatus(${o.id}, { payment_status: 'paid' })" class="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white">تایید پرداخت و شروع آماده‌سازی</button>
                             <button onclick="window.updateOrderStatus(${o.id}, { payment_status: 'failed' })" class="rounded-lg bg-amber-100 px-3 py-1.5 font-bold text-amber-800">رد پرداخت و درخواست اصلاح</button>
                             <button onclick="window.updateOrderStatus(${o.id}, { status: 'cancelled' })" class="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700">لغو سفارش</button>`
                          : ""
                      }
                      ${
                        o.status === "pending_payment"
                          ? `<button onclick="window.updateOrderStatus(${o.id}, { status: 'cancelled' })" class="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700">لغو سفارش</button>`
                          : ""
                      }
                      ${
                        o.status === "approved"
                          ? `<button onclick="window.updateOrderStatus(${o.id}, { status: 'shipped' })" class="rounded-lg bg-blue-600 px-3 py-1.5 font-bold text-white">ثبت ارسال سفارش</button>`
                          : ""
                      }
                      ${
                        o.status === "shipped"
                          ? `<button onclick="window.updateOrderStatus(${o.id}, { status: 'delivered' })" class="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white">ثبت تحویل به مشتری</button>`
                          : ""
                      }
                    </div>
                  </div>
                `;
              })
              .join("") || `<p class="text-slate-400">سفارشی ثبت نشده است.</p>`
          }
        </div>
      </div>
    </div>
  `);

  document.querySelectorAll("[data-private-receipt]").forEach(async (image) => {
    try {
      image.src = await apiFetchBlob(image.dataset.privateReceipt);
    } catch {
      image.alt = "دریافت رسید ناموفق بود";
    }
  });

  const addForm = document.getElementById("add-prod-form");
  if (addForm) {
    addForm.onsubmit = async (e) => {
      e.preventDefault();
      const form = e.target;
      const fd = new FormData(form);
      const file = form.imageFile?.files?.[0];

      try {
        const uploaded = file
          ? await uploadFile("/api/admin/upload", file, "image")
          : null;
        await apiFetch("/api/admin/products", {
          method: "POST",
          body: JSON.stringify({
            code: fd.get("code"),
            title: fd.get("title"),
            category: fd.get("category"),
            price_per_pack: fd.get("price_per_pack"),
            stock_packs: fd.get("stock_packs"),
            image_url: uploaded?.imageUrl || "",
          }),
        });

        alert("محصول جدید با عکس ذخیره شد.");
        await window.openAdminModal();
        await loadProducts();
      } catch (err) {
        alert(err.message);
      }
    };
  }
};

window.changeProductPhoto = async (id, file) => {
  if (!file) return;
  try {
    const { imageUrl } = await uploadFile("/api/admin/upload", file, "image");
    await apiFetch(`/api/admin/products/${id}`, {
      method: "PUT",
      body: JSON.stringify({ image_url: imageUrl }),
    });
    alert("عکس محصول با موفقیت تغییر کرد.");
    await window.openAdminModal();
    await loadProducts();
  } catch (err) {
    alert(err.message || "خطا در تغییر عکس");
  }
};

window.saveProductEdit = async (id) => {
  const price = document.getElementById(`price-${id}`)?.value;
  const stock = document.getElementById(`stock-${id}`)?.value;
  try {
    await apiFetch(`/api/admin/products/${id}`, {
      method: "PUT",
      body: JSON.stringify({ price_per_pack: price, stock_packs: stock }),
    });
    alert("قیمت و موجودی به‌روز شد.");
    await window.openAdminModal();
    await loadProducts();
  } catch (err) {
    alert(err.message);
  }
};

window.deleteProduct = async (id) => {
  if (!confirm("این محصول حذف شود؟")) return;
  try {
    await apiFetch(`/api/admin/products/${id}`, { method: "DELETE" });
    await window.openAdminModal();
    await loadProducts();
  } catch (err) {
    alert(err.message);
  }
};

window.updateOrderStatus = async (orderId, patch) => {
  try {
    await apiFetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    alert("وضعیت سفارش به‌روزرسانی شد.");
    await window.openAdminModal();
  } catch (err) {
    alert(err.message);
    await window.openAdminModal();
  }
};

loadProducts();