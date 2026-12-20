import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";
import db from "./db.js";
import { JWT_SECRET, optionalAuth, requireAuth, requireAdmin } from "./middleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

function sendDatabaseError(res, error, fallback) {
  if (error?.code) {
    console.error(error);
    return res.status(500).json({ error: fallback });
  }
  return res.status(400).json({ error: error?.message || fallback });
}

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
const receiptsDir = path.join(__dirname, "private-receipts");
if (!fs.existsSync(receiptsDir)) {
  fs.mkdirSync(receiptsDir, { recursive: true, mode: 0o700 });
}

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const allowedExts = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const rawExt = path.extname(file.originalname || "").toLowerCase();
    const ext = allowedExts.has(rawExt) ? rawExt : ".jpg";
    cb(null, `jeans-${randomUUID()}${ext}`);
  },
});

function validateImageFile(req, file, cb) {
  const ext = path.extname(file.originalname || "").toLowerCase();
  if (!allowedMimeTypes.has(file.mimetype) || !allowedExts.has(ext)) {
    return cb(new Error("فقط فایل‌های تصویری JPG، PNG یا WEBP مجاز هستند."));
  }
  cb(null, true);
}

function hasValidImageSignature(file) {
  const buffer = Buffer.alloc(12);
  const descriptor = fs.openSync(file.path, "r");
  let bytesRead;
  try {
    bytesRead = fs.readSync(descriptor, buffer, 0, buffer.length, 0);
  } finally {
    fs.closeSync(descriptor);
  }
  const ext = path.extname(file.originalname || "").toLowerCase();
  if ((ext === ".jpg" || ext === ".jpeg") &&
      bytesRead >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)
    return true;
  if (ext === ".png" &&
      bytesRead >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])))
    return true;
  return ext === ".webp" && bytesRead >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";
}

function validateStoredImage(file, res, message) {
  let valid;
  try {
    valid = hasValidImageSignature(file);
  } catch (error) {
    fs.rmSync(file.path, { force: true });
    console.error(error);
    res.status(500).json({ error: "بررسی فایل بارگذاری‌شده ناموفق بود." });
    return false;
  }
  if (!valid) {
    fs.rmSync(file.path, { force: true });
    res.status(400).json({ error: message });
    return false;
  }
  return true;
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: validateImageFile,
});
const receiptUpload = multer({
  storage: multer.diskStorage({
    destination: receiptsDir,
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || "").toLowerCase();
      cb(null, `receipt-${randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: validateImageFile,
});

const loginAttempts = new Map();
let loginLimiterTicks = 0;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 10;

function pruneExpired(entries, now, windowMs) {
  for (const [key, entry] of entries) {
    if (now - entry.firstAt >= windowMs) entries.delete(key);
  }
  while (entries.size > 10000) entries.delete(entries.keys().next().value);
}

function rateLimitLogin(req, res, next) {
  const phone = String(req.body?.phone || "")
    .replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) - (c >= "۰" ? 1776 : 1632)))
    .replace(/[\s()-]/g, "")
    .replace(/^(?:\+98|0098)/, "0")
    .slice(0, 40);
  const key = `${req.ip || "unknown"}:${phone}`;
  const now = Date.now();
  if (++loginLimiterTicks % 100 === 0)
    pruneExpired(loginAttempts, now, LOGIN_WINDOW_MS);

  let entry = loginAttempts.get(key);
  if (entry && now - entry.firstAt >= LOGIN_WINDOW_MS) {
    loginAttempts.delete(key);
    entry = null;
  }
  if (entry?.count >= LOGIN_MAX_FAILURES) {
    return res.status(429).json({ error: "تعداد تلاش‌های ناموفق زیاد است. لطفاً کمی بعد دوباره تلاش کنید." });
  }
  req.loginRateLimitKey = key;
  next();
}

function recordLoginFailure(req) {
  const key = req.loginRateLimitKey;
  if (!key) return;
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.firstAt >= LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { count: 1, firstAt: now });
  } else {
    entry.count += 1;
  }
  while (loginAttempts.size > 10000)
    loginAttempts.delete(loginAttempts.keys().next().value);
}

function createRateLimiter({ maxRequests, windowMs, message }) {
  const requests = new Map();
  let ticks = 0;
  return (req, res, next) => {
    const now = Date.now();
    if (++ticks % 100 === 0) pruneExpired(requests, now, windowMs);
    const key = req.ip || req.socket.remoteAddress || "unknown";
    let entry = requests.get(key);
    if (entry && now - entry.firstAt >= windowMs) {
      requests.delete(key);
      entry = null;
    }
    if (entry?.count >= maxRequests) {
      return res.status(429).json({ error: message });
    }
    if (entry) {
      entry.count += 1;
    } else {
      requests.set(key, { count: 1, firstAt: now });
    }
    while (requests.size > 10000) requests.delete(requests.keys().next().value);
    next();
  };
}

const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const rateLimitRegister = createRateLimiter({
  maxRequests: 10,
  windowMs: 60 * 60 * 1000,
  message: "تعداد ثبت‌نام از این اتصال زیاد است. کمی بعد دوباره تلاش کنید.",
});
const rateLimitInquiry = createRateLimiter({
  maxRequests: 20,
  windowMs: 60 * 60 * 1000,
  message: "تعداد درخواست‌های استعلام زیاد است. کمی بعد دوباره تلاش کنید.",
});
const rateLimitOrder = createRateLimiter({
  maxRequests: 20,
  windowMs: 60 * 1000,
  message: "تعداد سفارش‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
});
const rateLimitPayment = createRateLimiter({
  maxRequests: 20,
  windowMs: 60 * 1000,
  message: "تعداد درخواست‌های پرداخت زیاد است. کمی بعد دوباره تلاش کنید.",
});
const rateLimitUpload = createRateLimiter({
  maxRequests: 20,
  windowMs: 10 * 60 * 1000,
  message: "تعداد آپلودها زیاد است. کمی بعد دوباره تلاش کنید.",
});

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : false,
  })
);
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(uploadsDir));

app.post("/api/auth/register", rateLimitRegister, (req, res) => {
  const { full_name, shop_name, phone, password } = req.body || {};
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";
  const cleanName = typeof full_name === "string" ? full_name.trim() : "";
  const cleanShop = shop_name == null ? "" : shop_name;

  if (!cleanName || !cleanPhone || typeof password !== "string" ||
      typeof cleanShop !== "string") {
    return res.status(400).json({ error: "نام، شماره موبایل و رمز عبور الزامی است." });
  }
  if (password.length < 6 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ error: "رمز عبور باید حداقل ۶ کاراکتر باشد." });
  }

  let created;
  try {
    if (db.users.findByPhone(cleanPhone)) {
      return res.status(409).json({ error: "این شماره موبایل قبلاً ثبت شده است. لطفاً وارد شوید." });
    }
    const hash = bcrypt.hashSync(password, 10);
    created = db.users.create({
      full_name: cleanName,
      shop_name: cleanShop.trim(),
      phone: cleanPhone,
      password_hash: hash,
    });
  } catch (error) {
    if (error.message === "شماره موبایل قبلاً ثبت شده است.") {
      return res.status(409).json({ error: "این شماره موبایل قبلاً ثبت شده است. لطفاً وارد شوید." });
    }
    return sendDatabaseError(res, error, "ثبت‌نام ناموفق بود.");
  }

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

app.post("/api/auth/login", rateLimitLogin, (req, res) => {
  const { phone, password } = req.body || {};
  const cleanPhone = String(phone || "").trim();
  let userRow;
  try {
    userRow = db.users.findByPhone(cleanPhone);
  } catch {
    recordLoginFailure(req);
    return res.status(401).json({ error: "شماره موبایل یا رمز عبور اشتباه است." });
  }

  if (!userRow || typeof password !== "string" ||
      Buffer.byteLength(password, "utf8") > 72 ||
      !bcrypt.compareSync(password, userRow.password_hash)) {
    recordLoginFailure(req);
    return res.status(401).json({ error: "شماره موبایل یا رمز عبور اشتباه است." });
  }
  loginAttempts.delete(req.loginRateLimitKey);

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
  if (typeof search !== "string" || typeof category !== "string" ||
      search.length > 120 || category.length > 120) {
    return res.status(400).json({ error: "فیلتر محصولات نامعتبر است." });
  }
  const rows = db.products.list({ search, category });
  const isLoggedIn = Boolean(req.user);

  const products = rows.map((p) => ({
    ...p,
    price_per_pack: isLoggedIn ? p.price_per_pack : null,
  }));

  res.json({ products, isLoggedIn });
});

app.post("/api/inquiries", rateLimitInquiry, (req, res) => {
  const { product_title, customer_name, phone, pack_count } = req.body || {};
  const cleanName = typeof customer_name === "string" ? customer_name.trim() : "";
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";
  const inquiryTitle = product_title ?? "استعلام عمومی";
  const quantityRange = pack_count ?? "۱ جین";

  if (!cleanName || !cleanPhone) {
    return res.status(400).json({ error: "نام و شماره تماس الزامی است." });
  }
  if (typeof inquiryTitle !== "string" || typeof quantityRange !== "string") {
    return res.status(400).json({ error: "اطلاعات استعلام نامعتبر است." });
  }

  try {
    db.inquiries.create({
      product_title: inquiryTitle.trim() || "استعلام عمومی",
      customer_name: cleanName,
      phone: cleanPhone,
      pack_count: quantityRange.trim(),
    });
  } catch (error) {
    return sendDatabaseError(res, error, "ثبت استعلام ناموفق بود.");
  }

  res.status(201).json({ message: "استعلام با موفقیت ثبت شد." });
});

app.get("/api/my-orders", requireAuth, (req, res) => {
  res.json({ orders: db.orders.listByUser(req.user.id) });
});

app.post("/api/admin/upload", requireAdmin, rateLimitUpload, (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "خطا در آپلود تصویر." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "فایل عکسی انتخاب نشده است." });
    }
    if (!validateStoredImage(req.file, res, "محتوای فایل با فرمت تصویر سازگار نیست."))
      return;
    res.json({ imageUrl: `/uploads/${req.file.filename}` });
  });
});

app.post("/api/admin/products", requireAdmin, (req, res) => {
  const { code, title, category, pack_info, price_per_pack, stock_packs, is_bestseller, image_url } = req.body || {};
  const cleanCode = typeof code === "string" || typeof code === "number"
    ? String(code).trim() : "";
  const cleanTitle = typeof title === "string" ? title.trim() : "";
  const numPrice = Number(price_per_pack);
  const numStock = stock_packs === undefined ? 20 : Number(stock_packs);
  const cleanCategory = category == null || category === "" ? "شلوار بگ" : category;
  const cleanPackInfo = pack_info == null || pack_info === ""
    ? "جین ۱۰ تایی (سایز ۳۶ تا ۴۶)" : pack_info;
  const cleanImage = image_url == null ? "" : image_url;

  if (!cleanCode || !cleanTitle || typeof cleanCategory !== "string" ||
      typeof cleanPackInfo !== "string" || typeof cleanImage !== "string" ||
      !Number.isFinite(numPrice) || numPrice <= 0) {
    return res.status(400).json({ error: "کد، عنوان و قیمت جین معتبر الزامی است." });
  }
  if (!Number.isFinite(numStock) || numStock < 0) {
    return res.status(400).json({ error: "موجودی جین نمی‌تواند منفی باشد." });
  }
  try {
    if (db.products.findByCode(cleanCode)) {
      return res.status(409).json({ error: "کد محصول تکراری است." });
    }
  } catch (error) {
    return sendDatabaseError(res, error, "بررسی کد محصول ناموفق بود.");
  }

  let created;
  try {
    created = db.products.create({
      code: cleanCode,
      title: cleanTitle,
      category: cleanCategory.trim(),
      pack_info: cleanPackInfo.trim(),
      price_per_pack: numPrice,
      stock_packs: numStock,
      is_bestseller: is_bestseller ?? 0,
      image_url: cleanImage.trim(),
    });
  } catch (error) {
    return sendDatabaseError(res, error, "ذخیره محصول ناموفق بود.");
  }

  res.status(201).json({ id: created.id, message: "محصول جدید اضافه شد." });
});

app.put("/api/admin/products/:id", requireAdmin, (req, res) => {
  const existing = db.products.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "محصول پیدا نشد." });
  }

  const { title, price_per_pack, stock_packs, image_url, category, is_bestseller } = req.body || {};
  const nextPrice = price_per_pack !== undefined ? Number(price_per_pack) : existing.price_per_pack;
  const nextStock = stock_packs !== undefined ? Number(stock_packs) : existing.stock_packs;

  if (!Number.isFinite(nextPrice) || nextPrice <= 0 || !Number.isFinite(nextStock) || nextStock < 0) {
    return res.status(400).json({ error: "مقادیر قیمت یا موجودی نامعتبر است." });
  }
  if ((title !== undefined && typeof title !== "string") ||
      (category !== undefined && typeof category !== "string") ||
      (image_url !== undefined && typeof image_url !== "string")) {
    return res.status(400).json({ error: "فیلدهای متنی محصول نامعتبر هستند." });
  }

  try {
    db.products.update(req.params.id, {
      title: title !== undefined ? title.trim() || existing.title : existing.title,
      category: category !== undefined ? category.trim() || existing.category : existing.category,
      price_per_pack: nextPrice,
      stock_packs: nextStock,
      image_url: image_url !== undefined ? image_url.trim() || existing.image_url : existing.image_url,
      is_bestseller: is_bestseller !== undefined ? is_bestseller : existing.is_bestseller,
    });
  } catch (error) {
    return sendDatabaseError(res, error, "ذخیره تغییرات محصول ناموفق بود.");
  }

  res.json({ message: "تغییرات محصول ذخیره شد." });
});

app.delete("/api/admin/products/:id", requireAdmin, (req, res) => {
  let deleted;
  try {
    deleted = db.products.remove(req.params.id);
  } catch (error) {
    return sendDatabaseError(res, error, "حذف محصول ناموفق بود.");
  }
  if (!deleted) {
    return res.status(404).json({ error: "محصول پیدا نشد." });
  }
  res.json({ message: "محصول حذف شد." });
});

app.get("/api/admin/dashboard", requireAdmin, (req, res) => {
  res.json({
    orders: db.orders.listAll(),
    inquiries: db.inquiries.listAll(),
    products: db.products.listAll(),
  });
});

app.get("/api/admin/order-receipts/:filename", requireAdmin, (req, res) => {
  const { filename } = req.params;
  if (!/^receipt-[0-9a-f-]+\.(?:jpg|jpeg|png|webp)$/.test(filename)) {
    return res.status(404).json({ error: "رسید پیدا نشد." });
  }
  const receiptUrl = `/api/admin/order-receipts/${filename}`;
  if (!db.orders.listAll().some(order => order.receipt_url === receiptUrl)) {
    return res.status(404).json({ error: "رسید پیدا نشد." });
  }
  res.sendFile(path.join(receiptsDir, filename), error => {
    if (error && !res.headersSent) {
      res.status(404).json({ error: "فایل رسید پیدا نشد." });
    }
  });
});

app.post("/api/orders", requireAuth, rateLimitOrder, (req, res) => {
  const {
    items,
    city = "",
    address = "",
    shipping_method = "باربری / تیپاکس",
  } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "سبد خرید خالی است." });
  }
  if (typeof city !== "string" || !city.trim() ||
      typeof address !== "string" || !address.trim()) {
    return res.status(400).json({ error: "لطفاً شهر و آدرس تحویل سفارش را وارد کنید." });
  }
  if (typeof shipping_method !== "string") {
    return res.status(400).json({ error: "روش ارسال نامعتبر است." });
  }

  try {
    const order = db.orders.createOrder({
      user_id: req.user.id,
      customer_name: req.user.full_name,
      shop_name: req.user.shop_name || "",
      phone: req.user.phone,
      city: city.trim(),
      address: address.trim(),
      shipping_method: shipping_method.trim(),
      items,
    });

    return res.status(201).json({
      order,
      orderId: order.id,
      totalAmount: order.total_amount,
      message: "سفارش ثبت شد و برای تایید مدیر ارسال شد.",
    });
  } catch (err) {
    return sendDatabaseError(res, err, "خطا در ثبت سفارش.");
  }
});

app.patch("/api/admin/orders/:id/status", requireAdmin, (req, res) => {
  const patch = req.body || {};
  if (!patch || typeof patch !== "object" || Array.isArray(patch) ||
      Object.keys(patch).some(key => !["status", "payment_status"].includes(key))) {
    return res.status(400).json({ error: "درخواست تغییر وضعیت نامعتبر است." });
  }
  try {
    const order = db.orders.updateStatus(req.params.id, patch);
    if (!order) return res.status(404).json({ error: "سفارش پیدا نشد." });
    return res.json({ order, message: "وضعیت سفارش به‌روزرسانی شد." });
  } catch (err) {
    return sendDatabaseError(res, err, "تغییر وضعیت سفارش ناموفق بود.");
  }
});

app.post("/api/orders/:id/pay", requireAuth, rateLimitPayment, (req, res) => {
  receiptUpload.single("receipt")(req, res, uploadError => {
    if (uploadError) {
      return res.status(400).json({
        error: uploadError.message || "بارگذاری رسید ناموفق بود.",
      });
    }
    if (req.file && !validateStoredImage(
      req.file, res, "محتوای فایل رسید با فرمت تصویر سازگار نیست."
    )) return;

    const { payment_method, payment_ref, receipt_url } = req.body || {};
    try {
      const order = db.orders.submitPayment({
        orderId: req.params.id,
        userId: req.user.id,
        payment_method,
        payment_ref,
        receipt_url: req.file
          ? `/api/admin/order-receipts/${req.file.filename}`
          : receipt_url,
      });
      return res.json({ order, message: "اطلاعات پرداخت برای بررسی مدیر ارسال شد." });
    } catch (err) {
      if (req.file) fs.rmSync(req.file.path, { force: true });
      return sendDatabaseError(res, err, "خطا در ثبت اطلاعات پرداخت.");
    }
  });
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "مسیر API پیدا نشد." });
});

app.use(express.static(path.join(__dirname, "../dist")));
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "../dist/index.html"));
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  if (req.path.startsWith("/api")) {
    const message = status === 413
      ? "حجم درخواست بیش از حد مجاز است."
      : status === 400
        ? "بدنه درخواست نامعتبر است."
        : "خطای داخلی سرور.";
    return res.status(status).json({ error: message });
  }
  return res.status(status).send(status >= 500 ? "خطای داخلی سرور." : "درخواست نامعتبر است.");
});

app.listen(PORT, () => {
  console.log(`ELJEANS Backend running on http://localhost:${PORT}`);
});