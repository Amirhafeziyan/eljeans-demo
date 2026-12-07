import { SHARED_JEANS_IMAGE, FALLBACK_SVG } from "../data/products.js";

export function renderProductCard(item) {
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

export function renderProductSection({ id, title, subtitle, products }) {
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
        ${products.map(renderProductCard).join("")}
      </div>
    </section>
  `;
}