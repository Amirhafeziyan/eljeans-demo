(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))n(r);new MutationObserver(r=>{for(const a of r)if(a.type==="childList")for(const l of a.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&n(l)}).observe(document,{childList:!0,subtree:!0});function s(r){const a={};return r.integrity&&(a.integrity=r.integrity),r.referrerPolicy&&(a.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?a.credentials="include":r.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(r){if(r.ep)return;r.ep=!0;const a=s(r);fetch(r.href,a)}})();const E="https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80",v="data:image/svg+xml;utf8,"+encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
      <rect width="400" height="500" fill="#e2e8f0"/>
      <path d="M135 90 L265 90 L285 430 L215 430 L200 220 L185 430 L115 430 Z" fill="#1e3a8a"/>
      <text x="200" y="470" font-family="sans-serif" font-size="16" fill="#0f172a" text-anchor="middle" font-weight="bold">ELJEANS DENIM</text>
    </svg>
  `),O=["شلوار بگ","شلوار نیم‌بگ","مام استایل","مام فیت","بوت کات","شلوار کارگو","راسته کلاسیک","شلوارک جین"],A=[{num:"۱",title:"ارسال سریع به سراسر کشور",desc:"ارسال سفارش‌های عمده از طریق باربری، تیپاکس و پست در کوتاه‌ترین زمان."},{num:"۲",title:"تولید مستقیم و قیمت رقابتی",desc:"حذف واسطه‌ها و تضمین بالاترین حاشیه سود برای بوتیک‌ها و بنکداران."},{num:"۳",title:"ضمانت دوخت و ثبات رنگ",desc:"استفاده از بهترین پارچه‌های جین با کنترل کیفیت دقیق در خط تولید."},{num:"۴",title:"پشتیبانی و استعلام آسان",desc:"دریافت فوری لیست قیمت جین‌های ۱۰ تایی و مشاوره انتخاب مدل."}],x={pending_admin_approval:{text:"در انتظار تایید سفارش توسط مدیر",color:"bg-violet-100 text-violet-800"},pending_payment:{text:"تایید مدیر شد؛ در انتظار پرداخت",color:"bg-amber-100 text-amber-800"},pending_approval:{text:"پرداخت ارسال شد؛ در انتظار تایید مدیر",color:"bg-sky-100 text-sky-800"},approved:{text:"تایید شده / در حال آماده‌سازی",color:"bg-blue-100 text-blue-800"},shipped:{text:"ارسال شد",color:"bg-emerald-100 text-emerald-800"},delivered:{text:"تحویل مشتری شد",color:"bg-emerald-100 text-emerald-800"},cancelled:{text:"لغو شده",color:"bg-rose-100 text-rose-800"}},w={unpaid:{text:"پرداخت نشده",color:"bg-rose-100 text-rose-800"},awaiting_verification:{text:"در انتظار تایید مالی فیش",color:"bg-amber-100 text-amber-800"},paid:{text:"پرداخت تایید شده",color:"bg-emerald-100 text-emerald-800"},failed:{text:"رد شده / ناموفق",color:"bg-slate-200 text-slate-800"}};function I(){try{const e=JSON.parse(localStorage.getItem("eljeans_cart")||"[]");return Array.isArray(e)?e.flatMap(t=>{const s=Number((t==null?void 0:t.productId)??(t==null?void 0:t.product_id)??(t==null?void 0:t.id)),n=Number(t==null?void 0:t.qty);return Number.isSafeInteger(s)&&s>0&&Number.isSafeInteger(n)&&n>0?[{productId:s,qty:n}]:[]}):[]}catch{return[]}}let o={token:localStorage.getItem("eljeans_token")||"",user:JSON.parse(localStorage.getItem("eljeans_user")||"null"),products:[],productsError:"",cart:I(),selectedCategory:"",searchQuery:"",sortKey:"featured"};const S=new Set;let y=0,M;function j(e,t){o.token=e,o.user=t,localStorage.setItem("eljeans_token",e),localStorage.setItem("eljeans_user",JSON.stringify(t))}function C(){o.token="",o.user=null,localStorage.removeItem("eljeans_token"),localStorage.removeItem("eljeans_user"),g()}function _(){localStorage.setItem("eljeans_cart",JSON.stringify(o.cart))}function h(e){return Number(e||0).toLocaleString("fa-IR")+" تومان"}function d(e){return String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}async function m(e,t={}){const n={...t.body instanceof FormData?{}:{"Content-Type":"application/json"},...t.headers||{}};o.token&&(n.Authorization=`Bearer ${o.token}`);const r=await fetch(e,{...t,headers:n});if(!(r.headers.get("content-type")||"").includes("application/json"))throw await r.text(),new Error(r.status===404?"مسیر API پیدا نشد؛ سرور را راه‌اندازی مجدد کنید.":"سرور پاسخ معتبر نداد؛ اتصال سرور را بررسی کنید.");let l;try{l=await r.json()}catch{throw new Error("پاسخ سرور قابل پردازش نیست؛ دوباره تلاش کنید.")}if(!r.ok)throw new Error(l.error||"خطا در ارتباط با سرور");return l}async function N(e){const t={};o.token&&(t.Authorization=`Bearer ${o.token}`);const s=await fetch(e,{headers:t});if(!s.ok){const r=await s.json();throw new Error(r.error||"خطا در دریافت فایل")}const n=URL.createObjectURL(await s.blob());return S.add(n),n}function L(e,t,s){const n=new FormData;return n.append(s,t),m(e,{method:"POST",body:n})}async function g(){var t;clearTimeout(M);const e=++y;try{const s=new URLSearchParams;o.searchQuery&&s.set("search",o.searchQuery),o.selectedCategory&&s.set("category",o.selectedCategory);const n=await m(`/api/products?${s.toString()}`);if(e!==y)return;o.products=n.products||[],o.productsError=""}catch(s){if(e!==y)return;o.productsError=s.message||"دریافت محصولات ناموفق بود."}e===y&&$((t=document.activeElement)==null?void 0:t.id)}function B(e){if(!o.user){window.openAuthModal();return}const t=o.cart.find(s=>Number(s.productId)===Number(e));t?t.qty+=1:o.cart.push({productId:e,qty:1}),_(),$()}window.updateCartQty=(e,t)=>{const s=o.cart.findIndex(n=>Number(n.productId)===Number(e));s!==-1&&(o.cart[s].qty+=t,o.cart[s].qty<=0&&o.cart.splice(s,1),_(),$(),window.openCartModal())};function q(e){const t=e.price_per_pack?`<div class="product-card__price">${h(e.price_per_pack)} <span class="font-normal text-slate-500">/ هر جین</span></div>`:`<div class="product-card__price text-[11px] font-medium text-slate-500">
         برای مشاهده قیمت عمده وارد حساب همکار شوید
       </div>`,s=e.price_per_pack?`<button onclick="window.addToCart(${e.id})" class="product-card__action w-full transition">
         افزودن به سبد سفارش
       </button>`:`<button onclick="window.openInquiryModal('${e.title} - کد ${e.code}')" class="product-card__action w-full transition">
         استعلام قیمت همکاری
       </button>`;return`
    <article class="product-card group flex flex-col">
      <div class="product-card__media aspect-[3/4]">
        <img src="${e.image_url||E}" onerror="this.src='${v}'" alt="${d(e.title)}" loading="lazy" class="h-full w-full object-cover" />
        <span class="product-tag">${e.is_bestseller?"پرفروش":`کد ${d(e.code)}`}</span>
        <span class="absolute bottom-2 right-2 bg-white/95 px-2 py-1 text-[10px] font-bold text-slate-700">${e.stock_packs>0?`${e.stock_packs} جین موجود`:"ناموجود"}</span>
      </div>
      <div class="product-card__info flex flex-1 flex-col">
        <h3 class="product-card__title">${d(e.title)}</h3>
        <p class="product-card__meta">${d(e.pack_info)} · کد ${d(e.code)}</p>
        ${t}
        ${s}
      </div>
    </article>
  `}function k({id:e,title:t,subtitle:s,products:n}){return`
    <section id="${e}" class="product-section mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div class="section-intro flex items-end justify-between gap-4">
        <div>
          <span class="section-eyebrow">${e==="bestsellers"?"THE MOST WANTED":e==="results"?"DENIM COLLECTION":"FRESH FROM THE WORKSHOP"}</span>
          <h2 class="section-heading">${t}</h2>
          <p class="section-subtitle">${s}</p>
        </div>
        <div class="flex shrink-0 items-center gap-3">
          <span class="hidden text-xs text-stone-500 sm:inline">${n.length} مدل</span>
          <label class="sr-only" for="product-sort-${e}">مرتب‌سازی محصولات</label>
          <select id="product-sort-${e}" class="product-sort">
            <option value="featured" ${o.sortKey==="featured"?"selected":""}>مرتب‌سازی: پیش‌فرض</option>
            <option value="stock" ${o.sortKey==="stock"?"selected":""}>موجودی بیشتر</option>
            <option value="name" ${o.sortKey==="name"?"selected":""}>نام مدل</option>
          </select>
        </div>
      </div>
      <div class="product-grid grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4">
        ${n.length?n.map(q).join(""):'<p class="text-xs text-slate-500 col-span-full">محصولی با این فیلتر یافت نشد.</p>'}
      </div>
    </section>
  `}function $(e=null){var l,c,p;const t=!!(o.searchQuery||o.selectedCategory),s=[...o.products];o.sortKey==="stock"?s.sort((i,u)=>u.stock_packs-i.stock_packs):o.sortKey==="name"&&s.sort((i,u)=>i.title.localeCompare(u.title,"fa"));const n=s.filter(i=>!i.is_bestseller),r=s.filter(i=>i.is_bestseller),a=o.cart.reduce((i,u)=>i+u.qty,0);if(document.getElementById("app").innerHTML=`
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
            <input id="header-search" value="${d(o.searchQuery)}" type="text" placeholder="جست‌وجوی مدل یا کد" aria-label="جست‌وجوی محصولات" class="w-full bg-transparent text-xs text-stone-900 placeholder-stone-500 focus:outline-none" />
          </div>

          <div class="header-actions">
            ${o.user?`<button onclick="window.openAccountModal()" aria-label="حساب کاربری" title="حساب کاربری" class="header-action">
                     <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                       <circle cx="12" cy="8" r="3.5"></circle>
                       <path stroke-linecap="round" d="M5 20c.7-3.5 3.2-5.3 7-5.3s6.3 1.8 7 5.3"></path>
                     </svg>
                     <span class="header-action__label">حساب</span>
                   </button>
                   <button onclick="window.openCartModal()" aria-label="سبد خرید، ${a} محصول" class="header-action header-action--primary header-action--cart">
                     <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                       <path stroke-linecap="round" stroke-linejoin="round" d="M5 8h14l1 12H4L5 8Z"/>
                       <path stroke-linecap="round" d="M9 9V6a3 3 0 0 1 6 0v3"/>
                     </svg>
                     <span class="header-action__label">سبد خرید</span>
                     <span class="header-cart-count">${a}</span>
                   </button>
                   <button onclick="window.logout()" aria-label="خروج از حساب" title="خروج از حساب" class="header-action header-action--logout">
                     <span class="header-action__label">خروج</span>
                   </button>`:`<button onclick="window.openAuthModal()" aria-label="ورود یا ثبت‌نام" title="ورود یا ثبت‌نام" class="header-action header-action--primary header-action--login">
                     <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                       <circle cx="12" cy="8" r="3.5"></circle>
                       <path stroke-linecap="round" d="M5 20c.7-3.5 3.2-5.3 7-5.3s6.3 1.8 7 5.3"></path>
                     </svg>
                     <span class="header-action__label">ورود همکاران</span>
                   </button>`}
          </div>
        </div>

        <nav class="site-nav hidden lg:flex items-center gap-7 whitespace-nowrap">
            <a href="#categories" class="py-1 transition">مدل‌ها</a>
            <a href="#newest" class="py-1 transition">جدیدترین‌ها</a>
            <a href="#bestsellers" class="py-1 transition">پرفروش‌ها</a>
            ${o.user?'<button onclick="window.openMyOrdersModal()" class="transition">سفارش‌های من</button>':'<a href="#wholesale-guide" class="py-1 transition">خرید عمده</a>'}
            ${((l=o.user)==null?void 0:l.role)==="admin"?'<button onclick="window.openAdminModal()" class="transition">مدیریت</button>':""}
          </nav>
      </div>

      <div id="mobile-menu" class="hidden lg:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2 text-xs">
        <input id="mobile-search" value="${d(o.searchQuery)}" type="text" placeholder="جست‌وجوی مدل یا کد محصول" class="w-full border-b border-stone-300 bg-transparent px-2 py-2 text-stone-900" />
        <a href="#categories" class="block py-1.5 text-stone-800">مدل‌ها</a>
        <a href="#newest" class="block py-1.5 text-stone-800">جدیدترین‌ها</a>
        <a href="#bestsellers" class="block py-1.5 text-stone-800">پرفروش‌ها</a>
        ${o.user?`<button onclick="window.openAccountModal()" class="block py-1.5 text-stone-800">حساب کاربری من</button>
               <button onclick="window.openMyOrdersModal()" class="block py-1.5 text-stone-800">سفارش‌های من</button>`:""}
        ${((c=o.user)==null?void 0:c.role)==="admin"?'<button onclick="window.openAdminModal()" class="block py-1.5 text-stone-800">پنل مدیریت فروشگاه</button>':""}
      </div>
    </header>

    <main>
      <section class="hero-banner">
        <img class="hero-banner__image" src="${E}" onerror="this.src='${v}'" alt="کالکشن جین زنانه ائل جین" fetchpriority="high" />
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
            <button onclick="window.selectCategory('')" class="category-card ${o.selectedCategory?"":"category-card--selected"}">همه‌ی مدل‌ها</button>
            ${O.map(i=>`
              <button onclick="window.selectCategory('${d(i)}')" class="category-card ${o.selectedCategory===i?"category-card--selected":""}">${d(i)}</button>
            `).join("")}
          </div>
        </div>
      </section>

      ${o.productsError?`<div role="status" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><p class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">${d(o.productsError)} <button onclick="window.loadProducts()" class="mr-2 font-bold underline">تلاش دوباره</button></p></div>`:""}

      ${t?k({id:"results",title:o.selectedCategory||`نتایج جست‌وجو برای «${d(o.searchQuery)}»`,subtitle:"مدل‌های موجود در کالکشن ائل جین",products:s}):`${k({id:"newest",title:"تازه از تولیدی",subtitle:"مدل‌های جدید جین زنانه برای سفارش عمده",products:n})}
            ${k({id:"bestsellers",title:"انتخاب همکاران",subtitle:"مدل‌های پرفروش بین فروشگاه‌داران",products:r})}`}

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
              <img src="${E}" onerror="this.src='${v}'" alt="پارچه‌ی جین ائل جین" loading="lazy" class="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section id="wholesale-guide" class="wholesale-strip">
        <div class="mx-auto grid max-w-[1440px] grid-cols-2 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-10">
          ${A.map(i=>`
            <div class="trust-card">
              <span class="text-xs text-stone-500">${i.num} / ELJEANS</span>
              <h3 class="mt-2 text-sm font-bold">${i.title}</h3>
              <p class="mt-1 text-xs leading-relaxed text-stone-600">${i.desc}</p>
            </div>
          `).join("")}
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
  `,(p=document.getElementById("mobile-menu-btn"))==null||p.addEventListener("click",()=>{var i;(i=document.getElementById("mobile-menu"))==null||i.classList.toggle("hidden")}),["header-search","mobile-search"].forEach(i=>{var u;(u=document.getElementById(i))==null||u.addEventListener("input",b=>{o.searchQuery=b.target.value,clearTimeout(M),y+=1,M=setTimeout(g,250)})}),document.querySelectorAll(".product-sort").forEach(i=>{i.addEventListener("change",u=>{o.sortKey=u.target.value,$()})}),e){const i=document.getElementById(e);if(i){i.focus();const u=i.value.length;i.setSelectionRange(u,u)}}}function f(e,t=""){const s=document.getElementById("dynamic-modal"),n=document.getElementById("dynamic-modal-content");n.classList.remove("modal--auth","modal--account","modal--orders","modal--admin"),t&&n.classList.add(`modal--${t}`);const r={auth:"ورود و ثبت‌نام همکاران",account:"حساب کاربری",orders:"سابقه سفارش‌ها",admin:"پنل مدیریت فروشگاه"};n.setAttribute("aria-label",r[t]||"پنجره اطلاعات"),n.innerHTML=e,s.classList.remove("hidden"),s.classList.add("flex"),n.focus()}window.closeModal=()=>{const e=document.getElementById("dynamic-modal");e.classList.add("hidden"),e.classList.remove("flex");for(const t of S)URL.revokeObjectURL(t);S.clear()};window.selectCategory=e=>{o.selectedCategory=e,g()};window.resetFilter=()=>{o.selectedCategory="",o.searchQuery="",g()};window.addToCart=B;window.logout=C;window.loadProducts=g;window.openAuthModal=()=>{f(`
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
  `,"auth");let e="login";const t=n=>{e=n;const r=e==="register",a=document.getElementById("register-fields");a.classList.toggle("hidden",!r),a.querySelectorAll("input").forEach(l=>{l.required=r}),document.getElementById("tab-login").classList.toggle("is-active",!r),document.getElementById("tab-register").classList.toggle("is-active",r),document.getElementById("tab-login").setAttribute("aria-selected",String(!r)),document.getElementById("tab-register").setAttribute("aria-selected",String(r)),document.getElementById("auth-title").textContent=r?"ساخت حساب فروشگاه":"ورود به حساب",document.getElementById("auth-description").textContent=r?"اطلاعات فروشگاه را وارد کنید تا حساب همکاران ساخته شود.":"برای ادامه، شماره موبایل و رمز عبورتان را وارد کنید.",document.getElementById("auth-submit").textContent=r?"ساخت حساب کاربری":"ورود به حساب",document.querySelector('#auth-form [name="password"]').autocomplete=r?"new-password":"current-password"};document.getElementById("tab-login").onclick=()=>t("login"),document.getElementById("tab-register").onclick=()=>t("register");const s=document.getElementById("auth-form");s&&(s.onsubmit=async n=>{n.preventDefault();const r=Object.fromEntries(new FormData(n.target).entries());try{const l=await m(e==="login"?"/api/auth/login":"/api/auth/register",{method:"POST",body:JSON.stringify(r)});j(l.token,l.user),window.closeModal(),g()}catch(a){alert(a.message)}})};window.openCartModal=async()=>{var a;if(!o.user){window.openAuthModal();return}let e;try{e=(await m("/api/products")).products||[]}catch(l){alert(l.message);return}const t=new Map(e.map(l=>[Number(l.id),l])),s=o.cart.length;o.cart=o.cart.filter(l=>t.has(Number(l.productId))),o.cart.length!==s&&(_(),alert("محصولی از سبد حذف شده یا دیگر موجود نیست؛ سبد خرید به‌روزرسانی شد."));const n=o.cart.map(l=>{const c=t.get(Number(l.productId));return`
        <div class="flex items-center justify-between border-b py-2.5 text-xs gap-2">
          <div>
            <p class="font-bold text-slate-900">${c.title} (کد ${c.code})</p>
            <p class="text-slate-500">فی هر جین: ${h(c.price_per_pack)}</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="window.updateCartQty(${c.id}, -1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-rose-100 font-bold text-sm">-</button>
            <span class="font-bold w-10 text-center">${l.qty} جین</span>
            <button onclick="window.updateCartQty(${c.id}, 1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-emerald-100 font-bold text-sm">+</button>
          </div>
          <span class="font-extrabold text-blue-700">${h(l.qty*c.price_per_pack)}</span>
        </div>
      `}).join(""),r=o.cart.reduce((l,c)=>{const p=t.get(Number(c.productId));return l+p.price_per_pack*c.qty},0);f(`
    <div class="space-y-4 text-xs">
      <div class="flex justify-between items-center border-b pb-2">
        <h3 class="font-extrabold text-sm">سبد و تکمیل سفارش عمده (${o.user.full_name})</h3>
        <button onclick="window.closeModal()" class="text-xl font-bold text-slate-400">&times;</button>
      </div>
      ${n||'<p class="text-xs text-slate-500 py-6 text-center">سبد سفارش شما خالی است.</p>'}
      ${r>0?`
          <div class="flex justify-between font-black text-sm pt-1">
            <span>جمع کل فاکتور عمده:</span>
            <span class="text-emerald-700">${h(r)}</span>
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
          `:""}
    </div>
  `),(a=document.getElementById("checkout-form"))==null||a.addEventListener("submit",async l=>{l.preventDefault();const c=new FormData(l.target);try{const p=await m("/api/orders",{method:"POST",body:JSON.stringify({items:o.cart,city:c.get("city"),address:c.get("address"),shipping_method:c.get("shipping_method")})});o.cart=[],_(),alert(`${p.message} (شماره سفارش: #${p.orderId})`),await g(),await window.openMyOrdersModal()}catch(p){alert(p.message),p.message.includes("سبد را بروزرسانی کنید")&&await window.openCartModal()}})};window.openMyOrdersModal=async()=>{const e=await m("/api/my-orders");f(`
    <div class="orders-panel">
      <header class="account-section-heading">
        <div>
          <span class="account-section-heading__eyebrow">سفارش‌های شما</span>
          <h2>سابقه سفارش‌ها</h2>
        </div>
        <button onclick="window.closeModal()" class="modal-close" aria-label="بستن">&times;</button>
      </header>
      <div class="space-y-2.5 max-h-[70vh] overflow-y-auto">
        ${e.orders.map(t=>{const s=x[t.status]||x.pending_approval,n=w[t.payment_status]||w.unpaid;return`
                <div class="order-card p-3 border rounded-xl bg-slate-50 space-y-2">
                  <div class="flex flex-wrap justify-between items-center gap-1.5">
                    <span class="font-extrabold">سفارش #${t.id}</span>
                    <div class="flex items-center gap-1.5">
                      <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${n.color}">${n.text}</span>
                      <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${s.color}">${s.text}</span>
                    </div>
                  </div>
                  <p class="text-slate-600">${t.items.map(r=>`${r.title} (${r.qty} جین)`).join("، ")}</p>
                  <p class="text-[11px] text-slate-500">ارسال به: ${t.city||"-"} — ${t.address||"-"} (${t.shipping_method||"-"})</p>
                  <p class="font-bold text-emerald-700">مبلغ کل: ${h(t.total_amount)}</p>
                  ${t.status==="pending_admin_approval"?'<p class="rounded-lg bg-violet-50 p-2 text-violet-800">سفارش شما ثبت شده و پس از تایید مدیر، امکان پرداخت فعال می‌شود.</p>':t.status==="pending_payment"?`
                      <div class="pt-2 border-t space-y-2">
                        <p class="rounded-lg bg-amber-50 p-2 text-amber-900">سفارش تایید شد. مبلغ را به حساب تولیدی واریز و اطلاعات پرداخت را ارسال کنید.</p>
                        <p class="font-bold text-amber-900">حساب تولیدی ELJEANS: ۶۰۳۷-۹۹۷۹-۰۰۰۰-۰۰۰۰</p>
                        <input id="pay-ref-${t.id}" placeholder="شماره پیگیری واریز" class="w-full border rounded-lg px-2.5 py-1.5 bg-white text-[11px]" />
                        <label class="block text-[11px]">تصویر رسید (اختیاری)
                          <input id="pay-file-${t.id}" type="file" accept="image/jpeg,image/png,image/webp" class="block mt-1" />
                        </label>
                        <button onclick="window.submitOrderPayment(${t.id})" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-bold text-[11px]">
                          ارسال پرداخت برای تایید مدیر
                        </button>
                      </div>
                      `:""}
                </div>
              `}).join("")||'<p class="text-center text-slate-500 py-6">هنوز سفارشی ثبت نکرده‌اید.</p>'}
      </div>
    </div>
  `,"orders")};window.openAccountModal=async()=>{if(!o.user){window.openAuthModal();return}try{const e=o.user,{orders:t}=await m("/api/my-orders"),s=t.slice(0,3);f(`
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
              <h2>سلام، ${d(e.full_name||"همکار عزیز")}</h2>
              <p>${d(e.shop_name||"مدیریت حساب و سفارش‌های شما")}</p>
            </div>
          </div>
          <button onclick="window.closeModal()" class="modal-close" aria-label="بستن">&times;</button>
        </header>
        <div class="account-summary">
          <div class="account-summary__item">
            <span>سفارش‌های ثبت‌شده</span>
            <strong>${t.length}</strong>
          </div>
          <div class="account-summary__item">
            <span>نوع حساب</span>
            <strong>${e.role==="admin"?"مدیر":"همکار فروش"}</strong>
          </div>
          <div class="account-summary__item">
            <span>شماره موبایل</span>
            <strong dir="ltr">${d(e.phone)}</strong>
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
              <strong>${d(e.full_name||"ثبت نشده")}</strong>
            </div>
            <div class="account-info">
              <span>نام فروشگاه</span>
              <strong>${d(e.shop_name||"ثبت نشده")}</strong>
            </div>
          </div>
        </section>
        <section class="account-section">
          <div class="account-section-heading">
            <div>
              <span class="account-section-heading__eyebrow">آخرین فعالیت‌ها</span>
              <h3>سفارش‌های اخیر</h3>
            </div>
            <span class="account-section-heading__count">${t.length} سفارش</span>
          </div>
          <div class="account-orders">
            ${s.map(n=>{const r=x[n.status]||x.pending_admin_approval,a=w[n.payment_status]||w.unpaid;return`
                  <article class="account-order">
                    <div class="account-order__top">
                      <strong>سفارش #${n.id}</strong>
                      <span class="rounded-full px-2 py-0.5 font-bold ${r.color}">${r.text}</span>
                    </div>
                    <p>${n.items.map(l=>`${d(l.title)} (${d(l.qty)} جین)`).join("، ")}</p>
                    <div class="account-order__bottom">
                      <strong>${h(n.total_amount)}</strong>
                      <span>${a.text}</span>
                    </div>
                  </article>
                `}).join("")||'<p class="account-orders__empty">هنوز سفارشی ثبت نکرده‌اید.</p>'}
          </div>
          <button onclick="window.openMyOrdersModal()" class="account-orders__all">
            مشاهده همه سفارش‌ها و وضعیت پرداخت
          </button>
        </section>
      </div>
    `,"account")}catch(e){alert(e.message)}};window.submitOrderPayment=async e=>{var r,a,l;const t=((r=document.getElementById(`pay-ref-${e}`))==null?void 0:r.value)||"",s=(l=(a=document.getElementById(`pay-file-${e}`))==null?void 0:a.files)==null?void 0:l[0],n=new FormData;n.append("payment_ref",t),s&&n.append("receipt",s);try{await m(`/api/orders/${e}/pay`,{method:"POST",body:n}),alert("اطلاعات پرداخت برای بررسی مدیر ارسال شد."),await window.openMyOrdersModal()}catch(c){alert(c.message)}};window.openInquiryModal=e=>{f(`
    <div class="space-y-3 text-xs max-w-md mx-auto">
      <div class="flex justify-between items-center border-b pb-2">
        <h3 class="font-extrabold text-sm">استعلام قیمت عمده محصول</h3>
        <button onclick="window.closeModal()" class="text-xl font-bold text-slate-400">&times;</button>
      </div>
      <p class="font-bold text-blue-700 bg-blue-50 p-2 rounded-lg">${e}</p>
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
  `);const t=document.getElementById("inq-form");t&&(t.onsubmit=async s=>{s.preventDefault();const n=Object.fromEntries(new FormData(s.target).entries());n.product_title=e,await m("/api/inquiries",{method:"POST",body:JSON.stringify(n)}),alert("درخواست استعلام قیمت ثبت شد."),window.closeModal()})};window.openAdminModal=async()=>{const e=await m("/api/admin/dashboard"),t=e.orders.filter(a=>a.status==="pending_admin_approval").length,s=e.orders.filter(a=>a.status==="pending_approval").length,n=e.orders.filter(a=>a.status==="approved").length;f(`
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
          <strong>${t}</strong>
          <small>سفارش جدید</small>
        </article>
        <article class="admin-stat admin-stat--payments">
          <span>در انتظار تایید پرداخت</span>
          <strong>${s}</strong>
          <small>رسید ارسالی</small>
        </article>
        <article class="admin-stat admin-stat--preparing">
          <span>در حال آماده‌سازی</span>
          <strong>${n}</strong>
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
            ${O.map(a=>`<option>${a}</option>`).join("")}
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
          <span class="admin-panel__count">${e.products.length} مدل</span>
        </div>
        <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
          ${e.products.map(a=>`
            <div class="admin-product-row p-2.5 border rounded-xl bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <img src="${a.image_url}" onerror="this.src='${v}'" class="w-11 h-14 object-cover rounded-lg border" />
                <div>
                  <p class="font-bold text-slate-900">${a.title} <span class="text-blue-600">(کد ${a.code})</span></p>
                  <div class="flex items-center gap-2 mt-1">
                    <input id="price-${a.id}" type="number" value="${a.price_per_pack}" class="w-28 border rounded px-2 py-1 text-[11px]" title="قیمت جین" />
                    <input id="stock-${a.id}" type="number" value="${a.stock_packs}" class="w-16 border rounded px-2 py-1 text-[11px]" title="موجودی" />
                  </div>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <label class="cursor-pointer bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg font-bold text-[11px]">
                  تغییر عکس
                  <input type="file" accept="image/*" class="hidden" onchange="window.changeProductPhoto(${a.id}, this.files[0])" />
                </label>
                <button onclick="window.saveProductEdit(${a.id})" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg font-bold text-[11px]">
                  ثبت قیمت
                </button>
                <button onclick="window.deleteProduct(${a.id})" class="bg-rose-100 hover:bg-rose-200 text-rose-700 px-2 py-1.5 rounded-lg font-bold text-[11px]">
                  حذف
                </button>
              </div>
            </div>
          `).join("")||'<p class="admin-panel__empty">هنوز محصولی ثبت نشده است.</p>'}
        </div>
      </section>
        </section>

      <section class="admin-panel__section admin-panel__orders">
        <div class="admin-panel__section-heading">
          <div>
            <span class="admin-panel__eyebrow">مدیریت فروش</span>
            <h3>سفارش‌ها</h3>
          </div>
          <span class="admin-panel__count">${e.orders.length} سفارش</span>
        </div>
        <div class="admin-panel__order-list space-y-2 max-h-56 overflow-y-auto">
          ${e.orders.map(a=>{const l=w[a.payment_status]||w.unpaid,c=x[a.status]||x.pending_admin_approval;return`
                  <article class="admin-order-card p-3 border rounded-xl bg-white space-y-2">
                    <div class="flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <p class="font-bold">#${a.id} - ${a.customer_name} (${a.phone})</p>
                        <p class="text-[11px] text-slate-500">${a.city||"-"} — ${a.address||"-"}</p>
                        <p class="text-[11px] text-slate-500">روش ارسال: ${a.shipping_method||"-"}</p>
                        <p class="text-emerald-700 font-bold">${h(a.total_amount)} ${a.payment_ref?`| کد پیگیری: ${a.payment_ref}`:""}</p>
                      </div>
                      <div class="flex flex-col items-end gap-1">
                        <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${c.color}">${c.text}</span>
                        <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${l.color}">${l.text}</span>
                      </div>
                    </div>
                    <p class="text-[11px] text-slate-600">${a.items.map(p=>`${p.title} (${p.qty} جین)`).join("، ")}</p>
                    ${a.receipt_url?`<img ${a.receipt_url.startsWith("/api/admin/order-receipts/")?`data-private-receipt="${a.receipt_url}"`:`src="${a.receipt_url}"`} alt="فیش واریزی" class="w-24 h-24 object-cover rounded-lg border" />`:""}
                    <div class="flex flex-wrap items-center gap-2 pt-1">
                      ${a.status==="pending_admin_approval"?`<button onclick="window.updateOrderStatus(${a.id}, { status: 'pending_payment' })" class="rounded-lg bg-violet-600 px-3 py-1.5 font-bold text-white">تایید سفارش و ارسال برای پرداخت</button>
                             <button onclick="window.updateOrderStatus(${a.id}, { status: 'cancelled' })" class="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700">رد و لغو سفارش</button>`:""}
                      ${a.status==="pending_approval"&&a.payment_status==="awaiting_verification"?`<button onclick="window.updateOrderStatus(${a.id}, { payment_status: 'paid' })" class="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white">تایید پرداخت و شروع آماده‌سازی</button>
                             <button onclick="window.updateOrderStatus(${a.id}, { payment_status: 'failed' })" class="rounded-lg bg-amber-100 px-3 py-1.5 font-bold text-amber-800">رد پرداخت و درخواست اصلاح</button>
                             <button onclick="window.updateOrderStatus(${a.id}, { status: 'cancelled' })" class="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700">لغو سفارش</button>`:""}
                      ${a.status==="pending_payment"?`<button onclick="window.updateOrderStatus(${a.id}, { status: 'cancelled' })" class="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700">لغو سفارش</button>`:""}
                      ${a.status==="approved"?`<button onclick="window.updateOrderStatus(${a.id}, { status: 'shipped' })" class="rounded-lg bg-blue-600 px-3 py-1.5 font-bold text-white">ثبت ارسال سفارش</button>`:""}
                      ${a.status==="shipped"?`<button onclick="window.updateOrderStatus(${a.id}, { status: 'delivered' })" class="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white">ثبت تحویل به مشتری</button>`:""}
                    </div>
                  </article>
                `}).join("")||'<p class="text-slate-400">سفارشی ثبت نشده است.</p>'}
        </div>
      </section>
      </div>
    </div>
  `,"admin"),document.querySelectorAll("[data-private-receipt]").forEach(async a=>{try{a.src=await N(a.dataset.privateReceipt)}catch{a.alt="دریافت رسید ناموفق بود"}});const r=document.getElementById("add-prod-form");r&&(r.onsubmit=async a=>{var i,u;a.preventDefault();const l=a.target,c=new FormData(l),p=(u=(i=l.imageFile)==null?void 0:i.files)==null?void 0:u[0];try{const b=p?await L("/api/admin/upload",p,"image"):null;await m("/api/admin/products",{method:"POST",body:JSON.stringify({code:c.get("code"),title:c.get("title"),category:c.get("category"),price_per_pack:c.get("price_per_pack"),stock_packs:c.get("stock_packs"),image_url:(b==null?void 0:b.imageUrl)||""})}),alert("محصول جدید با عکس ذخیره شد."),await window.openAdminModal(),await g()}catch(b){alert(b.message)}})};window.changeProductPhoto=async(e,t)=>{if(t)try{const{imageUrl:s}=await L("/api/admin/upload",t,"image");await m(`/api/admin/products/${e}`,{method:"PUT",body:JSON.stringify({image_url:s})}),alert("عکس محصول با موفقیت تغییر کرد."),await window.openAdminModal(),await g()}catch(s){alert(s.message||"خطا در تغییر عکس")}};window.saveProductEdit=async e=>{var n,r;const t=(n=document.getElementById(`price-${e}`))==null?void 0:n.value,s=(r=document.getElementById(`stock-${e}`))==null?void 0:r.value;try{await m(`/api/admin/products/${e}`,{method:"PUT",body:JSON.stringify({price_per_pack:t,stock_packs:s})}),alert("قیمت و موجودی به‌روز شد."),await window.openAdminModal(),await g()}catch(a){alert(a.message)}};window.deleteProduct=async e=>{if(confirm("این محصول حذف شود؟"))try{await m(`/api/admin/products/${e}`,{method:"DELETE"}),await window.openAdminModal(),await g()}catch(t){alert(t.message)}};window.updateOrderStatus=async(e,t)=>{try{await m(`/api/admin/orders/${e}/status`,{method:"PATCH",body:JSON.stringify(t)}),alert("وضعیت سفارش به‌روزرسانی شد."),await window.openAdminModal()}catch(s){alert(s.message),await window.openAdminModal()}};g();
