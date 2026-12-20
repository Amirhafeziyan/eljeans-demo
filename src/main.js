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
  sortKey: "featured",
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
    ? `<div class="product-card__price">${formatToman(item.price_per_pack)} <span class="font-normal text-slate-500">/ هر جین</span></div>`
    : `<div class="product-card__price text-[11px] font-medium text-slate-500">
         برای مشاهده قیمت عمده وارد حساب همکار شوید
       </div>`;

  const actionArea = item.price_per_pack
    ? `<button onclick="window.addToCart(${item.id})" class="product-card__action w-full transition">
         افزودن به سبد سفارش
       </button>`
    : `<button onclick="window.openInquiryModal('${item.title} - کد ${item.code}')" class="product-card__action w-full transition">
         استعلام قیمت همکاری
       </button>`;

  return `
    <article class="product-card group flex flex-col">
      <div class="product-card__media aspect-[3/4]">
        <img src="${item.image_url || SHARED_JEANS_IMAGE}" onerror="this.src='${FALLBACK_SVG}'" alt="${escapeHtml(item.title)}" loading="lazy" class="h-full w-full object-cover" />
        <span class="product-tag">${item.is_bestseller ? "پرفروش" : `کد ${escapeHtml(item.code)}`}</span>
        <span class="absolute bottom-2 right-2 bg-white/95 px-2 py-1 text-[10px] font-bold text-slate-700">${item.stock_packs > 0 ? `${item.stock_packs} جین موجود` : "ناموجود"}</span>
      </div>
      <div class="product-card__info flex flex-1 flex-col">
        <h3 class="product-card__title">${escapeHtml(item.title)}</h3>
        <p class="product-card__meta">${escapeHtml(item.pack_info)} · کد ${escapeHtml(item.code)}</p>
        ${priceBadge}
        ${actionArea}
      </div>
    </article>
  `;
}

function renderProductSection({ id, title, subtitle, products }) {
  return `
    <section id="${id}" class="product-section mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div class="section-intro flex items-end justify-between gap-4">
        <div>
          <span class="section-eyebrow">${id === "bestsellers" ? "THE MOST WANTED" : id === "results" ? "DENIM COLLECTION" : "FRESH FROM THE WORKSHOP"}</span>
          <h2 class="section-heading">${title}</h2>
          <p class="section-subtitle">${subtitle}</p>
        </div>
        <div class="flex shrink-0 items-center gap-3">
          <span class="hidden text-xs text-stone-500 sm:inline">${products.length} مدل</span>
          <label class="sr-only" for="product-sort-${id}">مرتب‌سازی محصولات</label>
          <select id="product-sort-${id}" class="product-sort">
            <option value="featured" ${state.sortKey === "featured" ? "selected" : ""}>مرتب‌سازی: پیش‌فرض</option>
            <option value="stock" ${state.sortKey === "stock" ? "selected" : ""}>موجودی بیشتر</option>
            <option value="name" ${state.sortKey === "name" ? "selected" : ""}>نام مدل</option>
          </select>
        </div>
      </div>
      <div class="product-grid grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4">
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
  const isFiltering = Boolean(state.searchQuery || state.selectedCategory);
  const visibleProducts = [...state.products];
  if (state.sortKey === "stock") {
    visibleProducts.sort((a, b) => b.stock_packs - a.stock_packs);
  } else if (state.sortKey === "name") {
    visibleProducts.sort((a, b) => a.title.localeCompare(b.title, "fa"));
  }
  const newestProducts = visibleProducts.filter((p) => !p.is_bestseller);
  const bestSellerProducts = visibleProducts.filter((p) => p.is_bestseller);
  const cartCount = state.cart.reduce((s, i) => s + i.qty, 0);

  document.getElementById("app").innerHTML = `
    <div class="announcement-bar px-4 py-1.5 text-center text-[11px]">
      <div class="mx-auto flex max-w-7xl items-center justify-center">
        <span class="truncate">فروش مستقیم از تولیدی ائل جین · خرید عمده ویژه‌ی همکاران</span>
        <div class="flex items-center gap-3 shrink-0">
          <a href="tel:02155555555" class="hidden hover:text-white transition sm:inline">مشاوره: ۰۲۱-۵۵۵۵۵۵۵۵</a>
        </div>
      </div>
    </div>

    <header class="site-header">
      <div class="header-shell mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div class="header-main">
          <div class="header-brand-group">
            <button id="mobile-menu-btn" class="lg:hidden p-1.5 text-slate-700" aria-label="منو">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>

            <a href="#" onclick="window.resetFilter()" class="header-brand" aria-label="صفحه اصلی ائل جین">
              <img src="/logo-header.png" alt="ELJEANS | ائل جین" class="header-logo" />
            </a>
          </div>

          <div class="header-search">
            <svg class="h-4 w-4 shrink-0 text-stone-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="7"></circle>
              <path stroke-linecap="round" d="m16 16 4 4"></path>
            </svg>
            <input id="header-search" value="${escapeHtml(state.searchQuery)}" type="text" placeholder="جست‌وجوی مدل یا کد" aria-label="جست‌وجوی محصولات" class="w-full bg-transparent text-xs text-stone-900 placeholder-stone-500 focus:outline-none" />
          </div>

          <div class="header-actions">
            ${
              state.user
                ? `<button onclick="window.openAccountModal()" aria-label="حساب کاربری" title="حساب کاربری" class="header-action">
                     <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                       <circle cx="12" cy="8" r="3.5"></circle>
                       <path stroke-linecap="round" d="M5 20c.7-3.5 3.2-5.3 7-5.3s6.3 1.8 7 5.3"></path>
                     </svg>
                     <span class="header-action__label">حساب</span>
                   </button>
                   <button onclick="window.openCartModal()" aria-label="سبد خرید، ${cartCount} محصول" class="header-action header-action--primary header-action--cart">
                     <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                       <path stroke-linecap="round" stroke-linejoin="round" d="M5 8h14l1 12H4L5 8Z"/>
                       <path stroke-linecap="round" d="M9 9V6a3 3 0 0 1 6 0v3"/>
                     </svg>
                     <span class="header-action__label">سبد خرید</span>
                     <span class="header-cart-count">${cartCount}</span>
                   </button>
                   <button onclick="window.logout()" aria-label="خروج از حساب" title="خروج از حساب" class="header-action header-action--logout">
                     <span class="header-action__label">خروج</span>
                   </button>`
                : `<button onclick="window.openAuthModal()" aria-label="ورود یا ثبت‌نام" title="ورود یا ثبت‌نام" class="header-action header-action--primary header-action--login">
                     <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                       <circle cx="12" cy="8" r="3.5"></circle>
                       <path stroke-linecap="round" d="M5 20c.7-3.5 3.2-5.3 7-5.3s6.3 1.8 7 5.3"></path>
                     </svg>
                     <span class="header-action__label">ورود همکاران</span>
                   </button>`
            }
          </div>
        </div>

        <nav class="site-nav hidden lg:flex items-center gap-7 whitespace-nowrap">
            <a href="#categories" class="py-1 transition">مدل‌ها</a>
            <a href="#newest" class="py-1 transition">جدیدترین‌ها</a>
            <a href="#bestsellers" class="py-1 transition">پرفروش‌ها</a>
            ${
              state.user
                ? `<button onclick="window.openMyOrdersModal()" class="transition">سفارش‌های من</button>`
                : `<a href="#wholesale-guide" class="py-1 transition">خرید عمده</a>`
            }
            ${
              state.user?.role === "admin"
                ? `<button onclick="window.openAdminModal()" class="transition">مدیریت</button>`
                : ""
            }
          </nav>
      </div>

      <div id="mobile-menu" class="hidden lg:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2 text-xs">
        <input id="mobile-search" value="${escapeHtml(state.searchQuery)}" type="text" placeholder="جست‌وجوی مدل یا کد محصول" class="w-full border-b border-stone-300 bg-transparent px-2 py-2 text-stone-900" />
        <a href="#categories" class="block py-1.5 text-stone-800">مدل‌ها</a>
        <a href="#newest" class="block py-1.5 text-stone-800">جدیدترین‌ها</a>
        <a href="#bestsellers" class="block py-1.5 text-stone-800">پرفروش‌ها</a>
        ${
          state.user
            ? `<button onclick="window.openAccountModal()" class="block py-1.5 text-stone-800">حساب کاربری من</button>
               <button onclick="window.openMyOrdersModal()" class="block py-1.5 text-stone-800">سفارش‌های من</button>`
            : ""
        }
        ${
          state.user?.role === "admin"
            ? `<button onclick="window.openAdminModal()" class="block py-1.5 text-stone-800">پنل مدیریت فروشگاه</button>`
            : ""
        }
      </div>
    </header>

    <main>
      <section class="hero-banner">
        <img class="hero-banner__image" src="${SHARED_JEANS_IMAGE}" onerror="this.src='${FALLBACK_SVG}'" alt="کالکشن جین زنانه ائل جین" fetchpriority="high" />
        <div class="hero-copy">
          <span class="hero-kicker">DENIM, MADE TO MOVE · ELJEANS</span>
          <h1>استایلِ جین<br />از خودِ تولیدی.</h1>
          <p>مدل‌های منتخب جین زنانه را مستقیم از تولیدی ببینید؛ برای خرید عمده و قیمت همکاری، وارد حساب فروشگاه‌تان شوید.</p>
          <a href="#newest" class="hero-cta">دیدن کالکشن جدید <span aria-hidden="true">←</span></a>
          <span class="hero-footnote">فروش ویژه همکاران · ارسال سفارش به سراسر کشور</span>
        </div>
      </section>

      <section id="categories" class="category-section">
        <div class="mx-auto flex max-w-[1440px] items-center gap-5 px-4 sm:px-6 lg:px-10">
          <span class="hidden shrink-0 text-xs font-bold text-stone-500 sm:block">انتخاب مدل</span>
          <div class="category-rail">
            <button onclick="window.selectCategory('')" class="category-card ${state.selectedCategory ? "" : "category-card--selected"}">همه‌ی مدل‌ها</button>
            ${circleCategories.map((cat) => `
              <button onclick="window.selectCategory('${escapeHtml(cat)}')" class="category-card ${state.selectedCategory === cat ? "category-card--selected" : ""}">${escapeHtml(cat)}</button>
            `).join("")}
          </div>
        </div>
      </section>

      ${state.productsError ? `<div role="status" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><p class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">${escapeHtml(state.productsError)} <button onclick="window.loadProducts()" class="mr-2 font-bold underline">تلاش دوباره</button></p></div>` : ""}

      ${
        isFiltering
          ? renderProductSection({
              id: "results",
              title: state.selectedCategory || `نتایج جست‌وجو برای «${escapeHtml(state.searchQuery)}»`,
              subtitle: "مدل‌های موجود در کالکشن ائل جین",
              products: visibleProducts,
            })
          : `${renderProductSection({
              id: "newest",
              title: "تازه از تولیدی",
              subtitle: "مدل‌های جدید جین زنانه برای سفارش عمده",
              products: newestProducts,
            })}
            ${renderProductSection({
              id: "bestsellers",
              title: "انتخاب همکاران",
              subtitle: "مدل‌های پرفروش بین فروشگاه‌داران",
              products: bestSellerProducts,
            })}`
      }

      <section class="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
        <div class="social-banner flex flex-col items-center justify-between gap-6 p-6 sm:flex-row sm:p-8">
          <div class="space-y-3 max-w-xl text-center md:text-right">
            <span class="section-eyebrow">FROM OUR WORKSHOP</span>
            <h2 class="text-xl font-bold text-stone-900 sm:text-2xl">تولید مستقیم، انتخاب مطمئن</h2>
            <p class="text-sm leading-relaxed text-stone-600">
              مدل‌ها و موجودی را آنلاین ببینید، سفارش را ثبت کنید و وضعیت تأیید را در حساب کاربری دنبال کنید.
            </p>
            <a href="#wholesale-guide" class="inline-flex items-center gap-2 border-b border-stone-800 pb-1 text-sm font-bold text-stone-900">
              راهنمای خرید همکاران <span aria-hidden="true">←</span>
            </a>
          </div>
          <div class="w-full shrink-0 sm:w-56">
            <div class="aspect-[4/3] overflow-hidden">
              <img src="${SHARED_JEANS_IMAGE}" onerror="this.src='${FALLBACK_SVG}'" alt="پارچه‌ی جین ائل جین" loading="lazy" class="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section id="wholesale-guide" class="wholesale-strip">
        <div class="mx-auto grid max-w-[1440px] grid-cols-2 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-10">
          ${wholesaleFeatures
            .map(
              (f) => `
            <div class="trust-card">
              <span class="text-xs text-stone-500">${f.num} / ELJEANS</span>
              <h3 class="mt-2 text-sm font-bold">${f.title}</h3>
              <p class="mt-1 text-xs leading-relaxed text-stone-600">${f.desc}</p>
            </div>
          `
            )
            .join("")}
        </div>
      </section>
    </main>

    <footer id="footer" class="site-footer mt-10 pt-10 pb-6">
      <div class="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 border-b border-white/10 px-4 pb-8 sm:px-6 md:grid-cols-3 lg:px-10">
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
      <div class="pt-5 text-center text-xs text-stone-500">
        تمامی حقوق این وب‌سایت متعلق به تولیدی پوشاک ELJEANS می‌باشد.
      </div>
    </footer>

    <div id="dynamic-modal" role="presentation" class="fixed inset-0 bg-slate-900/70 backdrop-blur-sm hidden items-center justify-center z-50 p-4">
      <div id="dynamic-modal-content" role="dialog" aria-modal="true" tabindex="-1" aria-label="پنجره اطلاعات" class="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-2xl max-h-[90vh] overflow-y-auto"></div>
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

  document.querySelectorAll(".product-sort").forEach((select) => {
    select.addEventListener("change", (e) => {
      state.sortKey = e.target.value;
      renderApp();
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

function showModal(html, variant = "") {
  const modal = document.getElementById("dynamic-modal");
  const content = document.getElementById("dynamic-modal-content");
  content.classList.remove("modal--auth", "modal--account", "modal--orders", "modal--admin");
  if (variant) content.classList.add(`modal--${variant}`);
  const modalLabels = {
    auth: "ورود و ثبت‌نام همکاران",
    account: "حساب کاربری",
    orders: "سابقه سفارش‌ها",
    admin: "پنل مدیریت فروشگاه",
  };
  content.setAttribute("aria-label", modalLabels[variant] || "پنجره اطلاعات");
  content.innerHTML = html;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  content.focus();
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
    <div class="auth-panel">
      <aside class="auth-panel__aside">
        <img src="/logo-white.png" alt="ELJEANS" class="auth-panel__logo" />
        <span class="auth-panel__eyebrow">ELJEANS · WHOLESALE</span>
        <h2>همراه مطمئن فروشگاه شما</h2>
        <p>مدل‌ها و موجودی را ببینید، سفارش عمده ثبت کنید و وضعیت آن را از حساب خود پیگیری کنید.</p>
        <div class="auth-panel__note">
          <span aria-hidden="true">01</span>
          <span>دسترسی سریع به سفارش‌ها و وضعیت پرداخت</span>
        </div>
      </aside>
      <section class="auth-panel__body">
        <div class="auth-panel__heading">
          <div>
            <span class="auth-panel__eyebrow">حساب همکاران</span>
            <h2 id="auth-title">ورود به حساب</h2>
            <p id="auth-description">برای ادامه، شماره موبایل و رمز عبورتان را وارد کنید.</p>
          </div>
          <button onclick="window.closeModal()" class="modal-close" aria-label="بستن">&times;</button>
        </div>
        <div class="auth-tabs" role="tablist" aria-label="ورود یا ثبت‌نام">
          <button id="tab-login" type="button" role="tab" aria-selected="true" class="auth-tabs__button is-active">ورود</button>
          <button id="tab-register" type="button" role="tab" aria-selected="false" class="auth-tabs__button">ثبت‌نام فروشگاه</button>
        </div>
        <form id="auth-form" class="auth-form">
          <div id="register-fields" class="hidden auth-form__register-fields">
            <label class="auth-field">
              <span>نام و نام خانوادگی</span>
              <input name="full_name" autocomplete="name" placeholder="مثلاً سارا محمدی" />
            </label>
            <label class="auth-field">
              <span>نام فروشگاه</span>
              <input name="shop_name" autocomplete="organization" placeholder="نام بوتیک یا فروشگاه" />
            </label>
          </div>
          <label class="auth-field">
            <span>شماره موبایل</span>
            <input name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="09123456789" dir="ltr" />
          </label>
          <label class="auth-field">
            <span>رمز عبور</span>
            <input name="password" type="password" autocomplete="current-password" minlength="6" required placeholder="رمز عبورتان را وارد کنید" />
          </label>
          <button id="auth-submit" type="submit" class="auth-submit">ورود به حساب</button>
          <p class="auth-form__footnote">با ورود، سفارش‌ها و اطلاعات حساب فروشگاه در دسترس شماست.</p>
        </form>
      </section>
    </div>
  `, "auth");

  let mode = "login";
  const setMode = (nextMode) => {
    mode = nextMode;
    const registering = mode === "register";
    const registerFields = document.getElementById("register-fields");
    registerFields.classList.toggle("hidden", !registering);
    registerFields.querySelectorAll("input").forEach((input) => {
      input.required = registering;
    });
    document.getElementById("tab-login").classList.toggle("is-active", !registering);
    document.getElementById("tab-register").classList.toggle("is-active", registering);
    document.getElementById("tab-login").setAttribute("aria-selected", String(!registering));
    document.getElementById("tab-register").setAttribute("aria-selected", String(registering));
    document.getElementById("auth-title").textContent = registering ? "ساخت حساب فروشگاه" : "ورود به حساب";
    document.getElementById("auth-description").textContent = registering
      ? "اطلاعات فروشگاه را وارد کنید تا حساب همکاران ساخته شود."
      : "برای ادامه، شماره موبایل و رمز عبورتان را وارد کنید.";
    document.getElementById("auth-submit").textContent = registering ? "ساخت حساب کاربری" : "ورود به حساب";
    document.querySelector('#auth-form [name="password"]').autocomplete = registering
      ? "new-password"
      : "current-password";
  };
  document.getElementById("tab-login").onclick = () => setMode("login");
  document.getElementById("tab-register").onclick = () => setMode("register");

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
    <div class="orders-panel">
      <header class="account-section-heading">
        <div>
          <span class="account-section-heading__eyebrow">سفارش‌های شما</span>
          <h2>سابقه سفارش‌ها</h2>
        </div>
        <button onclick="window.closeModal()" class="modal-close" aria-label="بستن">&times;</button>
      </header>
      <div class="space-y-2.5 max-h-[70vh] overflow-y-auto">
        ${
          data.orders
            .map((o) => {
              const st = statusLabels[o.status] || statusLabels.pending_approval;
              const pay = paymentLabels[o.payment_status] || paymentLabels.unpaid;
              return `
                <div class="order-card p-3 border rounded-xl bg-slate-50 space-y-2">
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
  `, "orders");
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
      <div class="account-panel">
        <header class="account-panel__header">
          <div class="account-panel__identity">
            <div class="account-panel__avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="8" r="3.5"></circle>
                <path stroke-linecap="round" d="M5 20c.7-3.5 3.2-5.3 7-5.3s6.3 1.8 7 5.3"></path>
              </svg>
            </div>
            <div>
              <span class="account-panel__eyebrow">حساب همکاران ELJEANS</span>
              <h2>سلام، ${escapeHtml(user.full_name || "همکار عزیز")}</h2>
              <p>${escapeHtml(user.shop_name || "مدیریت حساب و سفارش‌های شما")}</p>
            </div>
          </div>
          <button onclick="window.closeModal()" class="modal-close" aria-label="بستن">&times;</button>
        </header>
        <div class="account-summary">
          <div class="account-summary__item">
            <span>سفارش‌های ثبت‌شده</span>
            <strong>${orders.length}</strong>
          </div>
          <div class="account-summary__item">
            <span>نوع حساب</span>
            <strong>${user.role === "admin" ? "مدیر" : "همکار فروش"}</strong>
          </div>
          <div class="account-summary__item">
            <span>شماره موبایل</span>
            <strong dir="ltr">${escapeHtml(user.phone)}</strong>
          </div>
        </div>
        <section class="account-section">
          <div class="account-section-heading">
            <div>
              <span class="account-section-heading__eyebrow">اطلاعات پروفایل</span>
              <h3>مشخصات حساب</h3>
            </div>
          </div>
          <div class="account-info-grid">
            <div class="account-info">
              <span>نام و نام خانوادگی</span>
              <strong>${escapeHtml(user.full_name || "ثبت نشده")}</strong>
            </div>
            <div class="account-info">
              <span>نام فروشگاه</span>
              <strong>${escapeHtml(user.shop_name || "ثبت نشده")}</strong>
            </div>
          </div>
        </section>
        <section class="account-section">
          <div class="account-section-heading">
            <div>
              <span class="account-section-heading__eyebrow">آخرین فعالیت‌ها</span>
              <h3>سفارش‌های اخیر</h3>
            </div>
            <span class="account-section-heading__count">${orders.length} سفارش</span>
          </div>
          <div class="account-orders">
            ${
              recentOrders.map((order) => {
                const status = statusLabels[order.status] || statusLabels.pending_admin_approval;
                const payment = paymentLabels[order.payment_status] || paymentLabels.unpaid;
                return `
                  <article class="account-order">
                    <div class="account-order__top">
                      <strong>سفارش #${order.id}</strong>
                      <span class="rounded-full px-2 py-0.5 font-bold ${status.color}">${status.text}</span>
                    </div>
                    <p>${order.items.map((item) =>
                      `${escapeHtml(item.title)} (${escapeHtml(item.qty)} جین)`
                    ).join("، ")}</p>
                    <div class="account-order__bottom">
                      <strong>${formatToman(order.total_amount)}</strong>
                      <span>${payment.text}</span>
                    </div>
                  </article>
                `;
              }).join("") || `<p class="account-orders__empty">هنوز سفارشی ثبت نکرده‌اید.</p>`
            }
          </div>
          <button onclick="window.openMyOrdersModal()" class="account-orders__all">
            مشاهده همه سفارش‌ها و وضعیت پرداخت
          </button>
        </section>
      </div>
    `, "account");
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
    <div class="admin-panel">
      <header class="admin-panel__header">
        <div>
          <span class="admin-panel__eyebrow">ELJEANS · CONTROL CENTER</span>
          <h2>مدیریت فروشگاه</h2>
          <p>سفارش‌ها، محصولات و موجودی را از یکجا مدیریت کنید.</p>
        </div>
        <button onclick="window.closeModal()" class="modal-close" aria-label="بستن">&times;</button>
      </header>

      <div class="admin-panel__stats">
        <article class="admin-stat admin-stat--orders">
          <span>در انتظار تایید سفارش</span>
          <strong>${pendingOrderCount}</strong>
          <small>سفارش جدید</small>
        </article>
        <article class="admin-stat admin-stat--payments">
          <span>در انتظار تایید پرداخت</span>
          <strong>${pendingPaymentCount}</strong>
          <small>رسید ارسالی</small>
        </article>
        <article class="admin-stat admin-stat--preparing">
          <span>در حال آماده‌سازی</span>
          <strong>${preparingCount}</strong>
          <small>سفارش تاییدشده</small>
        </article>
      </div>

      <div class="admin-panel__workspace">
        <section class="admin-panel__column">
      <form id="add-prod-form" class="admin-form">
        <div class="admin-panel__section-heading">
          <div>
            <span class="admin-panel__eyebrow">کاتالوگ محصول</span>
            <h3>افزودن مدل جدید</h3>
          </div>
        </div>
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
        <button type="submit" class="admin-form__submit">ذخیره محصول جدید</button>
      </form>

      <section class="admin-panel__section">
        <div class="admin-panel__section-heading">
          <div>
            <span class="admin-panel__eyebrow">موجودی و قیمت</span>
            <h3>محصولات فروشگاه</h3>
          </div>
          <span class="admin-panel__count">${data.products.length} مدل</span>
        </div>
        <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
          ${data.products
            .map(
              (p) => `
            <div class="admin-product-row p-2.5 border rounded-xl bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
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
            .join("") || `<p class="admin-panel__empty">هنوز محصولی ثبت نشده است.</p>`}
        </div>
      </section>
        </section>

      <section class="admin-panel__section admin-panel__orders">
        <div class="admin-panel__section-heading">
          <div>
            <span class="admin-panel__eyebrow">مدیریت فروش</span>
            <h3>سفارش‌ها</h3>
          </div>
          <span class="admin-panel__count">${data.orders.length} سفارش</span>
        </div>
        <div class="admin-panel__order-list space-y-2 max-h-56 overflow-y-auto">
          ${
            data.orders
              .map((o) => {
                const pay = paymentLabels[o.payment_status] || paymentLabels.unpaid;
                const status = statusLabels[o.status] || statusLabels.pending_admin_approval;
                return `
                  <article class="admin-order-card p-3 border rounded-xl bg-white space-y-2">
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
                  </article>
                `;
              })
              .join("") || `<p class="text-slate-400">سفارشی ثبت نشده است.</p>`
          }
        </div>
      </section>
      </div>
    </div>
  `, "admin");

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