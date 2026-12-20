import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "eljeans-auth-test-"));
process.env.ELJEANS_DB_FILE = path.join(tempDir, "db.json");
process.env.ADMIN_INITIAL_PASSWORD = "TestAdminPassword123";
process.env.JWT_SECRET = "test-jwt-secret-that-is-long-enough-123456";

const [{ default: db }, middleware] = await Promise.all([
  import("./db.js"),
  import("./middleware.js"),
]);

const customer = db.users.create({
  full_name: "Test customer",
  shop_name: "Test shop",
  phone: "09123456789",
  password_hash: bcrypt.hashSync("customer-pass", 10),
});

after(() => {
  fs.rmSync(tempDir, { recursive: true, force: true });
});

function requestWithToken(claims) {
  return {
    headers: {
      authorization: `Bearer ${jwt.sign(claims, middleware.JWT_SECRET)}`,
    },
  };
}

function responseMock() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("admin access uses the current database role, not the token role", () => {
  const req = requestWithToken({ id: customer.id, role: "admin" });
  const res = responseMock();
  let nextCalled = false;

  middleware.requireAdmin(req, res, () => { nextCalled = true; });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
});

test("authentication rejects deleted accounts and omits password hashes", () => {
  const req = requestWithToken({ id: 1, role: "customer" });
  const res = responseMock();
  let nextCalled = false;

  middleware.requireAuth(req, res, () => { nextCalled = true; });

  assert.equal(nextCalled, true);
  assert.equal(req.user.role, "admin");
  assert.equal(Object.hasOwn(req.user, "password_hash"), false);

  const missingReq = requestWithToken({ id: 9999, role: "admin" });
  const missingRes = responseMock();
  middleware.requireAuth(missingReq, missingRes, () => {});
  assert.equal(missingRes.statusCode, 401);
});
