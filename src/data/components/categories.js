import { categories, SHARED_JEANS_IMAGE, FALLBACK_SVG } from "../data/products.js";

export function renderCategories() {
  const items = categories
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
    .join("");

  return `
    <section id="categories" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">دسته‌بندی شلوارهای جین</h2>
        <span class="text-xs text-slate-500">انتخاب سریع بر اساس مدل</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">${items}</div>
    </section>
  `;
}