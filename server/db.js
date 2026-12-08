import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbFile = path.join(__dirname, "eljeans-db.json");

const defaultImg =
  "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80";

function createInitialData() {
  const adminHash = bcrypt.hashSync("admin123", 10);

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

function loadStore() {
  if (!fs.existsSync(dbFile)) {
    const initial = createInitialData();
    fs.writeFileSync(dbFile, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  return JSON.parse(fs.readFileSync(dbFile, "utf8"));
}

function saveStore(store) {
  fs.writeFileSync(dbFile, JSON.stringify(store, null, 2), "utf8");
}

const store = loadStore();

const db = {
  users: {
    findByPhone(phone) {
      return store.users.find((u) => u.phone === phone) || null;
    },
    create({ full_name, shop_name, phone, password_hash, role = "customer" }) {
      store.lastIds.users += 1;
      const row = {
        id: store.lastIds.users,
        full_name,
        shop_name,
        phone,
        password_hash,
        role,
        created_at: new Date().toISOString(),
      };
      store.users.push(row);
      saveStore(store);
      return row;
    },
  },

  products: {
    list({ search = "", category = "" } = {}) {
      const q = search.trim().toLowerCase();
      return store.products
        .filter((p) => {
          const matchCat = !category || p.category === category;
          const matchSearch =
            !q ||
            p.title.toLowerCase().includes(q) ||
            String(p.code).toLowerCase().includes(q);
          return matchCat && matchSearch;
        })
        .sort((a, b) => b.id - a.id);
    },
    listAll() {
      return [...store.products].sort((a, b) => b.id - a.id);
    },
    findById(id) {
      return store.products.find((p) => Number(p.id) === Number(id)) || null;
    },
    findByCode(code) {
      return store.products.find((p) => String(p.code) === String(code)) || null;
    },
    create(item) {
      store.lastIds.products += 1;
      const row = {
        id: store.lastIds.products,
        code: String(item.code),
        title: item.title,
        category: item.category,
        pack_info: item.pack_info,
        price_per_pack: Number(item.price_per_pack),
        stock_packs: Number(item.stock_packs ?? 20),
        is_bestseller: item.is_bestseller ? 1 : 0,
        image_url: item.image_url || defaultImg,
      };
      store.products.push(row);
      saveStore(store);
      return row;
    },
    update(id, fields) {
      const idx = store.products.findIndex((p) => Number(p.id) === Number(id));
      if (idx === -1) return null;
      store.products[idx] = { ...store.products[idx], ...fields };
      saveStore(store);
      return store.products[idx];
    },
    remove(id) {
      store.products = store.products.filter((p) => Number(p.id) !== Number(id));
      saveStore(store);
    },
  },

  orders: {
   createOrder({
      user_id,
      customer_name,
      phone,
      shop_name = "",
      city = "",
      address = "",
      shipping_method = "باربری / تیپاکس",
      payment_method = "card_receipt",
      payment_ref = "",
      receipt_url = "",
      items,
    }) {
      let totalAmount = 0;
      const detailedItems = [];

      for (const item of items) {
        const qty = Number(item.qty);
        if (!Number.isFinite(qty) || qty <= 0) continue;

        const targetId = item.productId ?? item.id;
        const prod = db.products.findById(targetId);
        if (!prod) {
          throw new Error(`محصول با شناسه ${targetId} یافت نشد.`);
        }
        if (prod.stock_packs < qty) {
          throw new Error(`موجودی کد ${prod.code} کافی نیست (موجود: ${prod.stock_packs} جین).`);
        }

        const lineTotal = Number(prod.price_per_pack) * qty;
        totalAmount += lineTotal;
        detailedItems.push({
          id: prod.id,
          code: prod.code,
          title: prod.title,
          qty,
          price_per_pack: Number(prod.price_per_pack),
          lineTotal,
        });
      }

      if (detailedItems.length === 0) {
        throw new Error("آیتم معتبری در سبد نیست.");
      }

      for (const d of detailedItems) {
        const prod = db.products.findById(d.id);
        prod.stock_packs -= d.qty;
      }

      const hasReceiptOrRef = Boolean((payment_ref || "").trim() || (receipt_url || "").trim());
      const payment_status =
        payment_method === "online_gateway"
          ? "paid"
          : hasReceiptOrRef
          ? "awaiting_verification"
          : "unpaid";

      const status =
        payment_method === "online_gateway" || hasReceiptOrRef
          ? "pending_approval"
          : "pending_payment";

      store.lastIds.orders += 1;
      const order = {
        id: store.lastIds.orders,
        user_id,
        customer_name,
        shop_name,
        phone,
        city,
        address,
        shipping_method,
        payment_method,
        payment_status,
        payment_ref: (payment_ref || "").trim(),
        receipt_url: receipt_url || "",
        items: detailedItems,
        total_amount: totalAmount,
        status,
        created_at: new Date().toISOString(),
      };
      store.orders.push(order);
      saveStore(store);
      return order;
    },

      if (detailedItems.length === 0) {
        throw new Error("آیتم معتبری در سبد نیست.");
      }

      for (const d of detailedItems) {
        const prod = db.products.findById(d.id);
        prod.stock_packs -= d.qty;
      }

      const hasReceiptOrRef = Boolean((payment_ref || "").trim() || (receipt_url || "").trim());
      const payment_status =
        payment_method === "online_gateway"
          ? "paid"
          : hasReceiptOrRef
          ? "awaiting_verification"
          : "unpaid";

      const status =
        payment_method === "online_gateway" || hasReceiptOrRef
          ? "pending_approval"
          : "pending_payment";

      store.lastIds.orders += 1;
      const order = {
        id: store.lastIds.orders,
        user_id,
        customer_name,
        shop_name,
        phone,
        city,
        address,
        shipping_method,
        payment_method,
        payment_status,
        payment_ref: (payment_ref || "").trim(),
        receipt_url: receipt_url || "",
        items: detailedItems,
        total_amount: totalAmount,
        status,
        created_at: new Date().toISOString(),
      };
      store.orders.push(order);
      saveStore(store);
      return order;
    },

    submitPayment({ orderId, userId, payment_method, payment_ref, receipt_url }) {
      const order = store.orders.find((o) => Number(o.id) === Number(orderId));
      if (!order) throw new Error("سفارش پیدا نشد.");
      if (Number(order.user_id) !== Number(userId)) {
        throw new Error("شما اجازه دسترسی به این سفارش را ندارید.");
      }

      if (payment_method) order.payment_method = payment_method;
      if (payment_ref !== undefined) order.payment_ref = String(payment_ref).trim();
      if (receipt_url) order.receipt_url = receipt_url;

      order.payment_status =
        order.payment_method === "online_gateway" ? "paid" : "awaiting_verification";
      if (order.status === "pending_payment") {
        order.status = "pending_approval";
      }

      saveStore(store);
      return order;
    },

    listByUser(userId) {
      return store.orders
        .filter((o) => Number(o.user_id) === Number(userId))
        .sort((a, b) => b.id - a.id);
    },

    listAll() {
      return [...store.orders].sort((a, b) => b.id - a.id);
    },

    updateStatus(id, { status, payment_status }) {
      const order = store.orders.find((o) => Number(o.id) === Number(id));
      if (!order) return null;
      if (status) order.status = status;
      if (payment_status) {
        order.payment_status = payment_status;
        if (payment_status === "paid" && order.status === "pending_payment") {
          order.status = "pending_approval";
        }
      }
      saveStore(store);
      return order;
    },
  },

  inquiries: {
    create({ product_title, customer_name, phone, pack_count }) {
      store.lastIds.inquiries += 1;
      const row = {
        id: store.lastIds.inquiries,
        product_title,
        customer_name,
        phone,
        pack_count,
        status: "new",
        created_at: new Date().toISOString(),
      };
      store.inquiries.push(row);
      saveStore(store);
      return row;
    },
    listAll() {
      return [...store.inquiries].sort((a, b) => b.id - a.id);
    },
  },
};

export default db;