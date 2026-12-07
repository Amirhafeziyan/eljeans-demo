export function renderInquiryModal() {
  return `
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
}

export function bindModalEvents() {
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
}