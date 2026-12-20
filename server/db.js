import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbFile = process.env.ELJEANS_DB_FILE
  ? path.resolve(process.env.ELJEANS_DB_FILE)
  : path.join(__dirname, "eljeans-db.json");

const defaultImg =
  "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80";

function createInitialData() {
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD;
  if (
    typeof adminPassword !== "string" ||
    adminPassword.trim().length < 12 ||
    Buffer.byteLength(adminPassword, "utf8") > 72
  ) {
    throw new Error(
      "برای ساخت دیتابیس جدید، متغیر ADMIN_INITIAL_PASSWORD را با حداقل ۱۲ نویسه و حداکثر ۷۲ بایت تنظیم کنید."
    );
  }

  const adminHash = bcrypt.hashSync(adminPassword, 10);
  return {
    lastIds: { users: 1, products: 8, orders: 0, inquiries: 0 },
    users: [
      {
        id: 1,
        full_name: "مدیر تولیدی ائل جین",
        shop_name: "دفتر مرکزی ELJEANS",
        phone: "09120000000",
        password_hash: adminHash,
        role: "admin",
        created_at: new Date().toISOString(),
      },
    ],
    products: [
      { id: 1, code: "11045", title: "شلوار جین بگ نیم‌کش زنانه", category: "شلوار بگ", pack_info: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)", price_per_pack: 4850000, stock_packs: 25, is_bestseller: 0, image_url: defaultImg },
      { id: 2, code: "14036", title: "شلوار جین مام استایل ذغالی", category: "مام استایل", pack_info: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)", price_per_pack: 4600000, stock_packs: 20, is_bestseller: 0, image_url: defaultImg },
      { id: 3, code: "14045", title: "شلوار جین بگ یخی سنگ‌شور", category: "شلوار بگ", pack_info: "جین ۱۰ تایی (سایز ۳۸ تا ۴۸)", price_per_pack: 5100000, stock_packs: 18, is_bestseller: 0, image_url: defaultImg },
      { id: 4, code: "14075", title: "شلوار جین مام فیت آبی روشن", category: "مام فیت", pack_info: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)", price_per_pack: 4450000, stock_packs: 30, is_bestseller: 0, image_url: defaultImg },
      { id: 5, code: "41054", title: "شلوار جین بگ کلاسیک سرمه‌ای", category: "شلوار بگ", pack_info: "جین ۱۰ تایی (پرفروش)", price_per_pack: 4950000, stock_packs: 22, is_bestseller: 1, image_url: defaultImg },
      { id: 6, code: "14046", title: "شلوار جین نیم‌بگ مشکی زغالی", category: "شلوار نیم‌بگ", pack_info: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)", price_per_pack: 4700000, stock_packs: 19, is_bestseller: 1, image_url: defaultImg },
      { id: 7, code: "14029", title: "شلوار جین واید لگ کمرکش", category: "راسته کلاسیک", pack_info: "جین ۱۰ تایی (سایز ۳۸ تا ۴۸)", price_per_pack: 5200000, stock_packs: 15, is_bestseller: 1, image_url: defaultImg },
      { id: 8, code: "14039", title: "شلوار جین مام استایل کاغذی", category: "مام استایل", pack_info: "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)", price_per_pack: 4550000, stock_packs: 24, is_bestseller: 1, image_url: defaultImg },
    ],
    orders: [],
    inquiries: [],
  };
}

const copy = (v) => structuredClone(v);
const now = () => new Date().toISOString();
const fail = (message) => { throw new Error(message); };

function text(v, label, max = 160, required = true) {
  if (v == null && !required) return "";
  if (typeof v !== "string") fail(`${label} نامعتبر است.`);
  const s = v.trim();
  if ((required && !s) || s.length > max) fail(`${label} نامعتبر است.`);
  return s;
}

function digits(v) {
  return String(v).replace(/[۰-۹٠-٩]/g, c => String(
    c.charCodeAt(0) - (c >= "۰" ? 1776 : 1632)
  ));
}

function integer(v, label, min = 1) {
  if (typeof v !== "number" && typeof v !== "string")
    fail(`${label} نامعتبر است.`);
  const s = digits(v).trim();
  const n = Number(s);
  if (!/^\d+$/.test(s) || !Number.isSafeInteger(n) || n < min)
    fail(`${label} نامعتبر است.`);
  return n;
}

function mobile(v) {
  const s = digits(text(v, "شماره موبایل", 32))
    .replace(/[\s()-]/g, "").replace(/^(?:\+98|0098)/, "0");
  if (!/^09\d{9}$/.test(s)) fail("شماره موبایل معتبر نیست.");
  return s;
}

function codeOf(v) {
  if (typeof v !== "string" && typeof v !== "number")
    fail("کد محصول نامعتبر است.");
  return text(digits(v), "کد محصول", 48);
}

function flag(v) {
  if ([true, 1, "1", "true"].includes(v)) return 1;
  if ([false, 0, "0", "false"].includes(v)) return 0;
  fail("مقدار پرفروش نامعتبر است.");
}

// مسیر محلی آپلود یا URL از نوع HTTP(S)؛ نه مسیر //host یا طرح‌های دیگر.
function resource(v, label) {
  const s = text(v, label, 2048, false);
  if (!s) return "";
  if (/[\s\\\u0000-\u001f]/.test(s)) fail(`${label} نامعتبر است.`);
  if (/^\/(?!\/)/.test(s)) return s;
  try {
    const u = new URL(s);
    if (["https:", "http:"].includes(u.protocol) && !u.username && !u.password)
      return u.href;
  } catch {}
  fail(`${label} باید یک مسیر محلی یا نشانی وب معتبر باشد.`);
}

function receiptResource(v) {
  const value = text(v, "رسید", 256, false);
  if (!value) return "";
  if (/^\/api\/admin\/order-receipts\/receipt-[0-9a-f-]+\.(?:jpg|jpeg|png|webp)$/i.test(value))
    return value;
  fail("رسید باید به‌صورت فایل تصویری بارگذاری شود.");
}

function saveStore(data) {
  const tmp = `${dbFile}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), {
      encoding: "utf8", mode: 0o600,
    });
    fs.renameSync(tmp, dbFile);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

function loadStore() {
  const tables = ["users", "products", "orders", "inquiries"];
  if (!fs.existsSync(dbFile)) {
    const data = createInitialData();
    saveStore(data);
    return data;
  }
  const data = JSON.parse(fs.readFileSync(dbFile, "utf8"));
  if (!data?.lastIds) fail("ساختار دیتابیس معتبر نیست.");
  let migratedOrderStatuses = false;
  for (const order of Array.isArray(data.orders) ? data.orders : []) {
    if (!order || typeof order !== "object") continue;
    if (order.status === "pending_payment" &&
        order.payment_status === "unpaid" &&
        !order.payment_ref && !order.receipt_url) {
      order.status = "pending_admin_approval";
      migratedOrderStatuses = true;
    }
  }
  for (const table of tables) {
    if (!Array.isArray(data[table])) fail(`جدول ${table} معتبر نیست.`);
    const ids = new Set();
    let max = 0;
    for (const row of data[table]) {
      const id = integer(row?.id, `شناسه در ${table}`);
      if (ids.has(id)) fail(`شناسه تکراری در ${table}: ${id}`);
      ids.add(id);
      max = Math.max(max, id);
    }
    data.lastIds[table] = Math.max(max, integer(
      data.lastIds[table] ?? 0, `شمارنده ${table}`, 0
    ));
  }
  if (migratedOrderStatuses) saveStore(data);
  return data;
}

let store = loadStore();

function write(work) {
  const draft = copy(store);
  const result = work(draft);
  saveStore(draft);
  store = draft;
  return copy(result);
}

function next(s, table) {
  return s.lastIds[table] = integer(s.lastIds[table] + 1, "شناسه بعدی");
}

const byId = (rows, id) => rows.find(r => Number(r.id) === id) ?? null;
const desc = rows => copy([...rows].sort((a, b) => b.id - a.id));
const productKeys = [
  "code", "title", "category", "pack_info", "price_per_pack",
  "stock_packs", "is_bestseller", "image_url",
];

function productFields(s, item, exceptId = null) {
  const code = codeOf(item.code);
  if (s.products.some(p => Number(p.id) !== exceptId && codeOf(p.code) === code))
    fail("کد محصول تکراری است.");
  return {
    code,
    title: text(item.title, "عنوان محصول"),
    category: text(item.category, "دسته‌بندی"),
    pack_info: text(item.pack_info, "مشخصات بسته", 500),
    price_per_pack: integer(item.price_per_pack, "قیمت بسته"),
    stock_packs: integer(item.stock_packs ?? 20, "موجودی", 0),
    is_bestseller: flag(item.is_bestseller ?? 0),
    image_url: resource(item.image_url, "تصویر محصول") || defaultImg,
  };
}

function method(v) {
  if (!["card_receipt", "online_gateway"].includes(v))
    fail("روش پرداخت نامعتبر است.");
  return v;
}

// وضعیت‌های ارسال باید با پنل مدیریت پروژه هماهنگ باشند.
const transitions = {
  pending_admin_approval: ["pending_payment", "cancelled"],
  pending_payment: ["pending_approval", "cancelled"],
  pending_approval: ["pending_payment", "approved", "cancelled"],
  approved: ["shipped"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const db = {
  users: {
    findByPhone(phone) {
      const key = mobile(phone);
      const row = store.users.find(u => mobile(u.phone) === key);
      // برای مقایسه رمز در مسیر ورود؛ این شیء را در پاسخ HTTP نفرستید.
      return row ? copy(row) : null;
    },
    findPublicById(id) {
      const row = byId(store.users, integer(id, "شناسه مشتری"));
      if (!row) return null;
      const { password_hash: omitted, ...publicUser } = row;
      return copy(publicUser);
    },
    create({ full_name, shop_name, phone, password_hash }) {
      return write(s => {
        const key = mobile(phone);
        if (s.users.some(u => mobile(u.phone) === key))
          fail("شماره موبایل قبلاً ثبت شده است.");
        // هش باید در سرور ساخته شود، نه اینکه از بدنه درخواست پذیرفته شود.
        if (typeof password_hash !== "string" ||
            !/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(password_hash))
          fail("هش رمز معتبر نیست.");
        const row = {
          id: next(s, "users"), full_name: text(full_name, "نام"),
          shop_name: text(shop_name, "نام فروشگاه", 160, false),
          phone: key, password_hash, role: "customer", created_at: now(),
        };
        s.users.push(row);
        const { password_hash: omitted, ...publicUser } = row;
        return publicUser;
      });
    },
  },

  products: {
    list({ search = "", category = "" } = {}) {
      const q = digits(search).trim().toLowerCase();
      return desc(store.products.filter(p =>
        (!category || p.category === category) &&
        (!q || digits(p.title).toLowerCase().includes(q) ||
          codeOf(p.code).toLowerCase().includes(q))
      ));
    },
    listAll: () => desc(store.products),
    findById(id) {
      const n = Number(id);
      return Number.isSafeInteger(n) && n > 0
        ? copy(byId(store.products, n)) : null;
    },
    findByCode(code) {
      const key = codeOf(code);
      return copy(store.products.find(p => codeOf(p.code) === key) ?? null);
    },
    create(item) {
      return write(s => {
        const row = { id: next(s, "products"), ...productFields(s, item) };
        s.products.push(row);
        return row;
      });
    },
    update(id, fields) {
      return write(s => {
        const n = integer(id, "شناسه محصول");
        const row = byId(s.products, n);
        if (!row) return null;
        if (!fields || typeof fields !== "object" || Array.isArray(fields) ||
            Object.keys(fields).some(k => !productKeys.includes(k)))
          fail("فیلد ویرایش محصول مجاز نیست.");
        Object.assign(row, productFields(s, { ...row, ...fields }, n));
        return row;
      });
    },
    remove(id) {
      return write(s => {
        const n = integer(id, "شناسه محصول");
        const i = s.products.findIndex(p => Number(p.id) === n);
        if (i < 0) return false;
        if (s.orders.some(o =>
          ["pending_admin_approval", "pending_payment", "pending_approval", "approved"].includes(o.status) &&
          o.items.some(item => Number(item.id) === n)
        )) fail("این محصول در سفارش فعال است و فعلاً قابل حذف نیست.");
        s.products.splice(i, 1);
        return true;
      });
    },
  },

  orders: {
    createOrder(input) {
      return write(s => {
        const uid = integer(input.user_id, "شناسه مشتری");
        if (!byId(s.users, uid)) fail("مشتری پیدا نشد.");
        if (!Array.isArray(input.items) || !input.items.length ||
            input.items.length > 500) fail("سبد خرید نامعتبر است.");

        const quantities = new Map();
        for (const item of input.items) {
          const id = integer(item?.productId ?? item?.product_id ?? item?.id,
            "شناسه محصول");
          const qty = integer(item?.qty, "تعداد بسته");
          quantities.set(id, integer((quantities.get(id) ?? 0) + qty, "جمع تعداد"));
        }

        let total = 0;
        const items = [];
        for (const [id, qty] of quantities) {
          const p = byId(s.products, id);
          if (!p) fail(`محصول با شناسه ${id} در سبد خرید دیگر موجود نیست. لطفاً سبد را بروزرسانی کنید.`);
          const stock = integer(p.stock_packs, "موجودی ثبت‌شده", 0);
          const price = integer(p.price_per_pack, "قیمت ثبت‌شده");
          if (qty > stock) fail(`موجودی کد ${p.code} کافی نیست (موجود: ${stock} جین).`);
          const lineTotal = integer(qty * price, "مبلغ ردیف");
          total = integer(total + lineTotal, "جمع سفارش");
          items.push({ id, code: p.code, title: p.title, qty,
            price_per_pack: price, lineTotal });
          p.stock_packs = stock - qty; // فقط روی نسخه موقت
        }

        const row = {
          id: next(s, "orders"), user_id: uid,
          customer_name: text(input.customer_name, "نام مشتری"),
          phone: mobile(input.phone),
          shop_name: text(input.shop_name, "نام فروشگاه", 160, false),
          city: text(input.city, "شهر", 120, false),
          address: text(input.address, "آدرس", 1200, false),
          shipping_method: text(input.shipping_method ?? "باربری / تیپاکس", "روش ارسال"),
          payment_method: "card_receipt", payment_ref: "", receipt_url: "",
          payment_status: "unpaid", status: "pending_admin_approval",
          items, total_amount: total, created_at: now(),
        };
        s.orders.push(row);
        return row;
      });
    },

    submitPayment({ orderId, userId, payment_method, payment_ref, receipt_url }) {
      return write(s => {
        const o = byId(s.orders, integer(orderId, "شناسه سفارش"));
        if (!o || Number(o.user_id) !== integer(userId, "شناسه مشتری"))
          fail("سفارش در دسترس نیست.");
        if (o.status !== "pending_payment" ||
            !["unpaid", "failed"].includes(o.payment_status))
          fail("پرداخت این سفارش قابل تغییر نیست.");
        const ref = text(payment_ref, "شماره پیگیری", 160, false);
        const receipt = receiptResource(receipt_url);
        if (!ref && !receipt) fail("رسید یا شماره پیگیری لازم است.");
        o.payment_method = method(payment_method ?? o.payment_method);
        o.payment_ref = ref;
        o.receipt_url = receipt;
        o.payment_status = "awaiting_verification";
        o.status = "pending_approval";
        return o;
      });
    },

    listByUser(userId) {
      const uid = integer(userId, "شناسه مشتری");
      return desc(store.orders.filter(o => Number(o.user_id) === uid));
    },
    listAll: () => desc(store.orders),

    // فقط از مسیر مدیریت یا پس از تأیید واقعی درگاه فراخوانی شود.
    updateStatus(id, { status, payment_status }) {
      return write(s => {
        const o = byId(s.orders, integer(id, "شناسه سفارش"));
        if (!o) return null;
        const allowedPay = {
          unpaid: ["awaiting_verification", "failed"],
          awaiting_verification: ["unpaid", "paid", "failed"],
          failed: ["awaiting_verification"],
          paid: [],
        };
        let pay = payment_status ?? o.payment_status;
        if (status === "cancelled" && pay === "awaiting_verification")
          pay = "failed";
        if (!Object.hasOwn(allowedPay, o.payment_status) ||
            (pay !== o.payment_status && !allowedPay[o.payment_status].includes(pay)))
          fail("تغییر وضعیت پرداخت مجاز نیست.");

        const nextStatus = status ?? (
          pay === "paid" && o.status === "pending_approval" ? "approved" :
          ["unpaid", "failed"].includes(pay) &&
            o.status === "pending_approval" ? "pending_payment" :
          o.status
        );
        if (!Object.hasOwn(transitions, o.status) ||
            (nextStatus !== o.status && !transitions[o.status].includes(nextStatus)))
          fail("تغییر وضعیت سفارش مجاز نیست.");
        if ((nextStatus === "pending_admin_approval" && pay !== "unpaid") ||
            (nextStatus === "pending_payment" && !["unpaid", "failed"].includes(pay)) ||
            (nextStatus === "pending_approval" &&
              !["awaiting_verification", "paid"].includes(pay)) ||
            (nextStatus === "cancelled" &&
              (!["pending_admin_approval", "pending_payment", "pending_approval"].includes(o.status) ||
                !["unpaid", "failed"].includes(pay))) ||
            (["approved", "shipped", "delivered"].includes(nextStatus) && pay !== "paid"))
          fail("وضعیت سفارش با پرداخت سازگار نیست.");

        if (nextStatus === "cancelled" && o.status !== "cancelled") {
          for (const item of o.items) {
            const product = byId(s.products, integer(item.id, "شناسه محصول"));
            if (!product) fail("محصول سفارش برای بازگرداندن موجودی پیدا نشد.");
            product.stock_packs = integer(
              integer(product.stock_packs, "موجودی ثبت‌شده", 0) +
                integer(item.qty, "تعداد بسته"),
              "موجودی جدید",
              0
            );
          }
        }
        o.payment_status = pay;
        o.status = nextStatus;
        return o;
      });
    },
  },

  inquiries: {
    create({ product_title, customer_name, phone, pack_count }) {
      return write(s => {
        const row = {
          id: next(s, "inquiries"), product_title: text(product_title, "عنوان محصول"),
          customer_name: text(customer_name, "نام مشتری"), phone: mobile(phone),
          pack_count: text(pack_count, "تعداد بسته", 120), status: "new", created_at: now(),
        };
        s.inquiries.push(row);
        return row;
      });
    },
    listAll: () => desc(store.inquiries),
  },
};

export default db;

