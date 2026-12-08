import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import db from "./db.js";
import { JWT_SECRET, optionalAuth, requireAuth, requireAdmin } from "./middleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `jeans-${Date.now()}-${Math.round(Math.random() * 1e5)}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

app.post("/api/auth/register", (req, res) => {
  const { full_name, shop_name, phone, password } = req.body;
  const cleanPhone = (phone || "").trim();

  if (!full_name || !cleanPhone || !password) {
    return res.status(400).json({ error: "نام، شماره موبایل و رمز عبور الزامی است." });
  }
  if (!/^09\d{9}$/.test(cleanPhone)) {
    return res.status(400).json({ error: "فرمت شماره موبایل صحیح نیست (مثال: 09123456789)." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "رمز عبور باید حداقل ۶ کاراکتر باشد." });
  }
  if (db.users.findByPhone(cleanPhone)) {
    return res.status(409).json({ error: "این شماره موبایل قبلاً ثبت شده است. لطفاً وارد شوید." });
  }

  const hash = bcrypt.hashSync(password, 10);
  const created = db.users.create({
    full_name: full_name.trim(),
    shop_name: shop_name?.trim() || "",
    phone: cleanPhone,
    password_hash: hash,
  });

  const user = {
    id: created.id,
    full_name: created.full_name,
    shop_name: created.shop_name,
    phone: created.phone,
    role: created.role,
  };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: "30d" });
  res.status(201).json({ token, user });
});

app.post("/api/auth/login", (req, res) => {
  const { phone, password } = req.body;
  const userRow = db.users.findByPhone(phone?.trim());

  if (!userRow || !bcrypt.compareSync(password || "", userRow.password_hash)) {
    return res.status(401).json({ error: "شماره موبایل یا رمز عبور اشتباه است." });
  }

  const user = {
    id: userRow.id,
    full_name: userRow.full_name,
    shop_name: userRow.shop_name,
    phone: userRow.phone,
    role: userRow.role,
  };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: "30d" });
  res.json({ token, user });
});

app.get("/api/products", optionalAuth, (req, res) => {
  const { search = "", category = "" } = req.query;
  const rows = db.products.list({ search, category });
  const isLoggedIn = Boolean(req.user);

  const products = rows.map((p) => ({
    ...p,
    price_per_pack: isLoggedIn ? p.price_per_pack : null,
  }));

  res.json({ products, isLoggedIn });
});

app.post("/api/inquiries", (req, res) => {
  const { product_title, customer_name, phone, pack_count } = req.body;
  if (!customer_name || !phone) {
    return res.status(400).json({ error: "نام و شماره تماس الزامی است." });
  }

  db.inquiries.create({
    product_title: product_title || "استعلام عمومی",
    customer_name: customer_name.trim(),
    phone: phone.trim(),
    pack_count: pack_count || "۱ جین",
  });

  res.status(201).json({ message: "استعلام با موفقیت ثبت شد." });
});

app.post("/api/orders", requireAuth, (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "سبد خرید خالی است." });
  }

  try {
    const order = db.orders.createOrder({
      user_id: req.user.id,
      customer_name: req.user.full_name,
      phone: req.user.phone,
      items,
    });
    res.status(201).json({
      orderId: order.id,
      totalAmount: order.total_amount,
      message: "سفارش عمده شما با موفقیت ثبت شد.",
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/my-orders", requireAuth, (req, res) => {
  res.json({ orders: db.orders.listByUser(req.user.id) });
});

app.post("/api/admin/upload", requireAdmin, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "فایل عکسی انتخاب نشده است." });
  }
  res.json({ imageUrl: `/uploads/${req.file.filename}` });
});

app.post("/api/admin/products", requireAdmin, (req, res) => {
  const { code, title, category, pack_info, price_per_pack, stock_packs, is_bestseller, image_url } = req.body;
  if (!code || !title || !price_per_pack) {
    return res.status(400).json({ error: "کد، عنوان و قیمت جین الزامی است." });
  }
  if (db.products.findByCode(code.trim())) {
    return res.status(400).json({ error: "کد محصول تکراری است." });
  }

  const created = db.products.create({
    code: code.trim(),
    title: title.trim(),
    category: category || "شلوار بگ",
    pack_info: pack_info || "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)",
    price_per_pack: Number(price_per_pack),
    stock_packs: Number(stock_packs || 20),
    is_bestseller: is_bestseller ? 1 : 0,
    image_url: image_url?.trim() || "",
  });

  res.status(201).json({ id: created.id, message: "محصول جدید اضافه شد." });
});

app.put("/api/admin/products/:id", requireAdmin, (req, res) => {
  const existing = db.products.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "محصول پیدا نشد." });
  }

  const { title, price_per_pack, stock_packs, image_url, category, is_bestseller } = req.body;
  db.products.update(req.params.id, {
    title: title?.trim() || existing.title,
    category: category || existing.category,
    price_per_pack: price_per_pack !== undefined ? Number(price_per_pack) : existing.price_per_pack,
    stock_packs: stock_packs !== undefined ? Number(stock_packs) : existing.stock_packs,
    image_url: image_url?.trim() || existing.image_url,
    is_bestseller: is_bestseller !== undefined ? (is_bestseller ? 1 : 0) : existing.is_bestseller,
  });

  res.json({ message: "تغییرات محصول ذخیره شد." });
});

app.delete("/api/admin/products/:id", requireAdmin, (req, res) => {
  db.products.remove(req.params.id);
  res.json({ message: "محصول حذف شد." });
});

app.get("/api/admin/dashboard", requireAdmin, (req, res) => {
  res.json({
    orders: db.orders.listAll(),
    inquiries: db.inquiries.listAll(),
    products: db.products.listAll(),
  });
});

app.post("/api/orders", requireAuth, (req, res) => {
  const {
    items,
    city = "",
    address = "",
    shipping_method = "باربری / تیپاکس",
    payment_method = "card_receipt",
    payment_ref = "",
    receipt_url = "",
  } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "سبد خرید خالی است." });
  }
  if (!city.trim() || !address.trim()) {
    return res.status(400).json({ error: "لطفاً شهر و آدرس تحویل سفارش را وارد کنید." });
  }

  try {
    const order = db.orders.createOrder({
      user_id: req.user.id,
      customer_name: req.user.full_name,
      shop_name: req.user.shop_name || "",
      phone: req.user.phone,
      city: city.trim(),
      address: address.trim(),
      shipping_method,
      payment_method,
      payment_ref,
      receipt_url,
      items,
    });

    return res.status(201).json({
      order,
      orderId: order.id,
      totalAmount: order.total_amount,
      message: "سفارش عمده شما با موفقیت ثبت شد.",
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post("/api/orders/:id/pay", requireAuth, (req, res) => {
  const { payment_method, payment_ref, receipt_url } = req.body;
  try {
    const order = db.orders.submitPayment({
      orderId: req.params.id,
      userId: req.user.id,
      payment_method,
      payment_ref,
      receipt_url,
    });
    return res.json({ order, message: "اطلاعات پرداخت برای بررسی مدیر ارسال شد." });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.use(express.static(path.join(__dirname, "../dist")));
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "../dist/index.html"));
});

app.listen(PORT, () => {
  console.log(`ELJEANS Backend running on http://localhost:${PORT}`);
});