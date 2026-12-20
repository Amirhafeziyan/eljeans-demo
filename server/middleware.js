import fs from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import db from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readPersistedSecret(filePath) {
  const secret = fs.readFileSync(filePath, "utf8").trim();
  if (Buffer.byteLength(secret, "utf8") < 32)
    throw new Error("کلید JWT ذخیره‌شده نامعتبر است؛ فایل server/.jwt-secret را بررسی کنید.");
  return secret;
}

function loadJwtSecret() {
  const configuredSecret = process.env.JWT_SECRET?.trim();
  if (configuredSecret) {
    if (Buffer.byteLength(configuredSecret, "utf8") < 32)
      throw new Error("JWT_SECRET باید حداقل ۳۲ بایت باشد.");
    return configuredSecret;
  }
  if (process.env.NODE_ENV === "production")
    throw new Error("در محیط production باید JWT_SECRET با حداقل ۳۲ بایت تنظیم شود.");

  const secretPath = path.join(__dirname, ".jwt-secret");
  try {
    return readPersistedSecret(secretPath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  const generatedSecret = randomBytes(48).toString("hex");
  try {
    fs.writeFileSync(secretPath, generatedSecret, { encoding: "utf8", flag: "wx", mode: 0o600 });
    return generatedSecret;
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    return readPersistedSecret(secretPath);
  }
}

export const JWT_SECRET = loadJwtSecret();

function userFromToken(token) {
  const claims = jwt.verify(token, JWT_SECRET);
  if (!Number.isSafeInteger(Number(claims.id))) return null;
  return db.users.findPublicById(claims.id);
}

export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      req.user = userFromToken(authHeader.slice(7));
    } catch {
      req.user = null;
    }
  }
  next();
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "لطفاً ابتدا وارد حساب همکار شوید." });
  }
  try {
    req.user = userFromToken(authHeader.slice(7));
    if (!req.user) {
      return res.status(401).json({ error: "حساب کاربری فعال نیست؛ دوباره وارد شوید." });
    }
    next();
  } catch {
    return res.status(401).json({ error: "توکن نامعتبر یا منقضی شده است." });
  }
}

export function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "دسترسی فقط برای مدیر فروشگاه مجاز است." });
    }
    next();
  });
}
