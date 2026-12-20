import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import bcrypt from "bcryptjs";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "eljeans-db-test-"));
process.env.ELJEANS_DB_FILE = path.join(tempDir, "db.json");
process.env.ADMIN_INITIAL_PASSWORD = "TestAdminPassword123";

const { default: db } = await import("./db.js");
const customer = db.users.create({
  full_name: "Test customer",
  shop_name: "Test shop",
  phone: "09123456789",
  password_hash: bcrypt.hashSync("customer-pass", 10),
});

function createOrder(productId, qty) {
  return db.orders.createOrder({
    user_id: customer.id,
    customer_name: customer.full_name,
    phone: customer.phone,
    city: "Tehran",
    address: "Test address",
    payment_method: "card_receipt",
    items: [{ productId, qty }],
  });
}

after(() => {
  fs.rmSync(tempDir, { recursive: true, force: true });
});

test("scopes order history to the owning customer", () => {
  const otherCustomer = db.users.create({
    full_name: "Another customer",
    shop_name: "Another shop",
    phone: "09111111111",
    password_hash: bcrypt.hashSync("another-pass", 10),
  });
  const order = createOrder(5, 1);
  assert.equal(db.orders.listByUser(customer.id)[0].id, order.id);
  assert.deepEqual(db.orders.listByUser(otherCustomer.id), []);
});

test("stores the selected inquiry quantity range as text", () => {
  const inquiry = db.inquiries.create({
    product_title: "Test product",
    customer_name: customer.full_name,
    phone: customer.phone,
    pack_count: "۲ تا ۵ جین",
  });
  assert.equal(inquiry.pack_count, "۲ تا ۵ جین");
});

test("reserves stock only when a valid order is saved", () => {
  const before = db.products.findById(1).stock_packs;
  const order = createOrder(1, 2);

  assert.equal(order.total_amount, order.items[0].price_per_pack * 2);
  assert.equal(db.products.findById(1).stock_packs, before - 2);
  assert.throws(() => createOrder(1, before), /موجودی/);
  assert.equal(db.products.findById(1).stock_packs, before - 2);
});

test("reports stale cart products and leaves inventory unchanged", () => {
  const stock = db.products.findById(1).stock_packs;
  assert.throws(() => createOrder(9999, 1), /سبد را بروزرسانی کنید/);
  assert.equal(db.products.findById(1).stock_packs, stock);
});

test("cancelling an unpaid order restores stock exactly once", () => {
  const order = createOrder(2, 3);
  const reservedStock = db.products.findById(2).stock_packs;

  const cancelled = db.orders.updateStatus(order.id, { status: "cancelled" });
  assert.equal(cancelled.status, "cancelled");
  assert.equal(db.products.findById(2).stock_packs, reservedStock + 3);
  assert.throws(
    () => db.orders.updateStatus(order.id, { status: "cancelled" }),
    /وضعیت سفارش/
  );
  assert.equal(db.products.findById(2).stock_packs, reservedStock + 3);
});

test("requires admin order approval, then payment verification, before fulfillment", () => {
  const order = createOrder(3, 1);

  assert.throws(
    () => db.orders.updateStatus(order.id, { status: "approved" }),
    /وضعیت سفارش/
  );
  assert.throws(
    () => db.orders.submitPayment({
      orderId: order.id,
      userId: customer.id,
      payment_ref: "trace-123",
    }),
    /قابل تغییر نیست/
  );
  db.orders.updateStatus(order.id, { status: "pending_payment" });
  db.orders.submitPayment({
    orderId: order.id,
    userId: customer.id,
    payment_ref: "trace-123",
  });
  assert.equal(db.orders.listByUser(customer.id)[0].status, "pending_approval");
  db.orders.updateStatus(order.id, { payment_status: "paid" });
  assert.equal(db.orders.listByUser(customer.id)[0].status, "approved");
  db.orders.updateStatus(order.id, { status: "shipped" });
  db.orders.updateStatus(order.id, { status: "delivered" });
  assert.equal(db.orders.listByUser(customer.id)[0].status, "delivered");
});

test("prevents deleting products reserved by an active order", () => {
  const order = createOrder(4, 1);
  assert.throws(() => db.products.remove(4), /سفارش فعال/);
  db.orders.updateStatus(order.id, { status: "cancelled" });
  assert.equal(db.products.remove(4), true);
});
