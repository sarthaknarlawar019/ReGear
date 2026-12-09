import "dotenv/config";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { Writable } from "node:stream";
import { v2 as cloudinary } from "cloudinary";
import pg from "pg";

const schema = `regear_test_${randomBytes(8).toString("hex")}`;
const database = new pg.Client({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL });
const cwd = process.cwd();
const uploads = await mkdtemp(path.join(tmpdir(), "regear-test-"));
const assets = new Map();
let uploadsUntilFailure = Infinity;
let createdSchema = false;
let prisma;
let server;

try {
  await database.connect();
  await database.query(`CREATE SCHEMA "${schema}"`);
  createdSchema = true;
  await database.query(`SET search_path TO "${schema}"`);
  const migrations = path.join(cwd, "prisma", "migrations");
  for (const entry of (await readdir(migrations, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.isDirectory()) await database.query(await readFile(path.join(migrations, entry.name, "migration.sql"), "utf8"));
  }

  const url = new URL(process.env.DIRECT_URL || process.env.DATABASE_URL);
  url.searchParams.set("schema", schema);
  process.env.DATABASE_URL = url.toString();
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  process.env.FRONTEND_ORIGIN = "http://localhost:5173";
  process.env.CLOUDINARY_CLOUD_NAME = "regear-test";
  process.env.CLOUDINARY_API_KEY = "test-key";
  process.env.CLOUDINARY_API_SECRET = "test-secret";
  cloudinary.uploader.upload_stream = ({ public_id }, callback) => new Writable({
    write(bytes, _encoding, done) {
      assets.set(public_id, Buffer.from(bytes));
      if (--uploadsUntilFailure === 0) callback(new Error("Simulated lost Cloudinary response"));
      else callback(null, { public_id, secure_url: `https://res.cloudinary.com/regear-test/image/upload/${public_id}.png` });
      done();
    },
  });
  cloudinary.uploader.destroy = async (publicId, options) => {
    assert.equal(options.invalidate, true);
    return { result: assets.delete(publicId) ? "ok" : "not found" };
  };
  process.chdir(uploads);
  prisma = (await import("../dist/config/database.js")).default;
  const { default: app } = await import("../dist/app.js");
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = `http://127.0.0.1:${server.address().port}`;

  async function request(endpoint, { status = 200, method = "GET", body, cookie, headers = {} } = {}) {
    if (cookie) headers.Cookie = cookie;
    if (body && !(body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(body);
    }
    const response = await fetch(`${origin}/api${endpoint}`, { method, body, headers });
    const output = response.status === 204 ? undefined : await response.json();
    assert.equal(response.status, status, `${method} ${endpoint}: ${JSON.stringify(output)}`);
    return { data: output?.data, output, cookie: response.headers.get("set-cookie")?.split(";")[0], response };
  }

  const password = "Temporary-__account123!";
  const newPassword = "Temporary-__password456!";
  const account = { name: "Test Buyer", email: "buyer@example.test", password };
  await request("/auth/me", { status: 401 });
  await request("/auth/signup", { method: "POST", body: { ...account, role: "ADMIN" }, status: 400 });
  await request("/auth/signup", { method: "POST", body: account, status: 403, headers: { Origin: "https://untrusted.example" } });
  const signup = await request("/auth/signup", { method: "POST", body: account, status: 201 });
  assert.equal(signup.data.role, "BUYER");
  assert.equal(signup.data.password, undefined);
  assert.match(signup.response.headers.get("set-cookie"), /HttpOnly.*SameSite=Lax/i);
  const stored = await prisma.user.findUniqueOrThrow({ where: { id: signup.data.id } });
  assert.match(stored.password, /^\$2[aby]\$/);
  await request("/auth/signup", { method: "POST", body: { ...account, email: account.email.toUpperCase() }, status: 409 });
  await request("/auth/login", { method: "POST", body: { ...account, password: "wrong password" }, status: 401 });
  await request("/auth/me", { cookie: `${signup.cookie}tampered`, status: 401 });
  assert.equal((await request("/auth/me", { cookie: signup.cookie })).data.id, signup.data.id);
  const otherSession = await request("/auth/login", { method: "POST", body: account });
  const profile = { name: "Updated Buyer", email: "updated@example.test" };
  await request("/auth/me", { method: "PUT", body: profile, cookie: signup.cookie, status: 400 });
  assert.equal((await request("/auth/me", { method: "PUT", body: { ...profile, currentPassword: password }, cookie: signup.cookie })).data.email, profile.email);
  await request("/auth/password", { method: "PUT", body: { currentPassword: password, password: newPassword }, cookie: signup.cookie, status: 204 });
  await request("/auth/me", { cookie: signup.cookie, status: 401 });
  await request("/auth/me", { cookie: otherSession.cookie, status: 401 });
  const buyer = await request("/auth/login", { method: "POST", body: { email: profile.email, password: newPassword } });
  const logoutSession = await request("/auth/login", { method: "POST", body: { email: profile.email, password: newPassword } });
  await request("/auth/logout", { method: "POST", cookie: logoutSession.cookie, status: 204 });
  await request("/auth/me", { cookie: logoutSession.cookie, status: 401 });
  console.log("Authentication workflows passed.");

  const seller = await request("/auth/signup", { method: "POST", body: { name: "Seller", email: "seller@example.test", password, role: "SELLER" }, status: 201 });
  const otherSeller = await request("/auth/signup", { method: "POST", body: { name: "Other Seller", email: "seller2@example.test", password, role: "SELLER" }, status: 201 });
  const admin = await request("/auth/signup", { method: "POST", body: { name: "Test Admin", email: "admin@example.test", password }, status: 201 });
  await prisma.user.update({ where: { id: admin.data.id }, data: { role: "ADMIN" } });
  const category = await prisma.category.create({ data: { name: "Electronics", slug: "electronics" } });
  const listing = { title: "Camera", description: "Used camera lens", price: "250.75", categoryId: category.id, condition: "GOOD" };
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1ioAAAAASUVORK5CYII=", "base64");
  function formWithImages(fields, count, contents = png) {
    const form = new FormData();
    for (const [name, value] of Object.entries(fields)) form.append(name, String(value));
    for (let index = 0; index < count; index++) form.append("images", new Blob([contents], { type: "image/png" }), `${index}.png`);
    return form;
  }

  await request("/products", { method: "POST", body: listing, status: 401 });
  await request("/products", { method: "POST", body: listing, cookie: buyer.cookie, status: 403 });
  await request("/products", { method: "POST", body: formWithImages(listing, 6), cookie: seller.cookie, status: 400 });
  await request("/products", { method: "POST", body: formWithImages(listing, 1, "invalid image"), cookie: seller.cookie, status: 400 });
  await request("/products", { method: "POST", body: formWithImages({ ...listing, price: "-4" }, 1), cookie: seller.cookie, status: 400 });
  assert.equal(assets.size, 0);
  uploadsUntilFailure = 2;
  await request("/products", { method: "POST", body: formWithImages(listing, 3), cookie: seller.cookie, status: 502 });
  uploadsUntilFailure = Infinity;
  assert.equal(assets.size, 0);
  assert.equal(await prisma.product.count(), 0);
  const created = await request("/products", { method: "POST", body: formWithImages({ ...listing, sellerId: otherSeller.data.id }, 5), cookie: seller.cookie, status: 201 });
  const product = created.data;
  assert.equal(product.seller.id, seller.data.id);
  assert.equal(product.images.length, 5);
  const rows = await prisma.productImage.findMany({ where: { productId: product.id } });
  assert.equal(rows.length, 5);
  assert.equal(new Set(rows.map(({ publicId }) => publicId)).size, 5);
  const endpoint = `/products/${product.id}`;
  const details = await request(endpoint);
  for (const image of details.data.images) {
    assert.match(image.imageUrl, /^https:\/\/res\.cloudinary\.com\//);
    assert.deepEqual(assets.get(image.publicId), png);
  }
  await request(`${endpoint}/manage`, { cookie: otherSeller.cookie, status: 404 });
  await request(`${endpoint}/manage`, { cookie: admin.cookie });
  await request(endpoint, { method: "PUT", body: { title: "Unauthorized change" }, cookie: otherSeller.cookie, status: 404 });
  await request(endpoint, { method: "PUT", body: formWithImages({}, 1), cookie: seller.cookie, status: 400 });
  const removed = product.images[0];
  const edited = await request(endpoint, { method: "PUT", body: formWithImages({ title: "Camera kit", removeImageIds: JSON.stringify([removed.id]) }, 1), cookie: seller.cookie });
  assert.equal(edited.data.title, "Camera kit");
  assert.equal(edited.data.images.length, 5);
  assert.equal(edited.data.images.some((image) => image.id === removed.id), false);
  assert.equal(assets.has(removed.publicId), false);
  assert.equal(assets.size, 5);
  assert.equal((await request("/products/mine", { cookie: seller.cookie })).data.length, 1);
  assert.equal((await request("/products/mine", { cookie: otherSeller.cookie })).data.length, 0);

  const cheaper = await request("/products", { method: "POST", body: formWithImages({ ...listing, title: "Film camera", price: "100" }, 1), cookie: seller.cookie, status: 201 });
  const legacyUrl = `/uploads/products/${randomUUID()}.png`;
  await mkdir(path.join(uploads, "uploads", "products"), { recursive: true });
  await writeFile(path.join(uploads, legacyUrl.slice(1)), png);
  const legacy = await prisma.productImage.create({ data: { productId: cheaper.data.id, imageUrl: legacyUrl } });
  assert.equal(legacy.publicId, null);
  const legacyFile = await fetch(`${origin}${legacyUrl}`);
  assert.equal(legacyFile.status, 200);
  assert.deepEqual(Buffer.from(await legacyFile.arrayBuffer()), png);
  const search = "/products?search=camera&category=electronics&condition=GOOD&minPrice=90&maxPrice=300&sort=low-high&limit=1";
  const firstPage = await request(search);
  assert.equal(firstPage.output.total, 2);
  assert.equal(firstPage.output.totalPages, 2);
  assert.equal(firstPage.data[0].id, cheaper.data.id);
  assert.equal((await request(`${search}&page=2`)).data[0].id, product.id);
  assert.equal((await request("/products?minPrice=200&condition=GOOD")).data.length, 1);
  await request("/products?minPrice=300&maxPrice=200", { status: 400 });
  await request(endpoint, { method: "DELETE", cookie: otherSeller.cookie, status: 404 });
  await request(`/products/${cheaper.data.id}`, { method: "DELETE", cookie: seller.cookie, status: 204 });
  await request(`/products/${cheaper.data.id}`, { status: 404 });
  assert.equal(assets.has(cheaper.data.images[0].publicId), false);
  assert.equal((await fetch(`${origin}${legacyUrl}`)).status, 404);
  console.log("Listing, image upload, ownership, filters, and pagination workflows passed.");

  await request("/orders", { method: "POST", body: { productId: product.id }, status: 401 });
  await request("/orders", { method: "POST", body: { productId: product.id }, cookie: seller.cookie, status: 400 });
  await request("/orders", { method: "POST", body: { productId: product.id, quantity: 2 }, cookie: buyer.cookie, status: 400 });

  const buy = (cookie) => fetch(`${origin}/api/orders`, {
    method: "POST",
    headers: { Cookie: cookie, "Content-Type": "application/json" },
    body: JSON.stringify({ productId: product.id, buyerId: seller.data.id }),
  });
  const race = await Promise.all([buy(buyer.cookie), buy(otherSeller.cookie)]);
  assert.deepEqual(race.map((response) => response.status).sort(), [201, 409]);
  const winner = race[0].status === 201 ? buyer : otherSeller;
  const loser = winner === buyer ? otherSeller : buyer;
  const { data: order } = await race.find((response) => response.status === 201).json();
  assert.equal(order.buyerId, winner.data.id);
  assert.equal(order.totalAmount, "250.75");
  assert.equal(order.status, "PENDING");
  assert.equal(order.items.length, 1);
  assert.equal((await request(endpoint)).data.status, "SOLD");
  assert.equal((await request("/products")).output.total, 0);
  assert.equal((await request("/orders", { cookie: winner.cookie })).data[0].id, order.id);
  assert.equal((await request("/orders?scope=sales", { cookie: seller.cookie })).data[0].id, order.id);
  assert.equal((await request("/orders?scope=all", { cookie: admin.cookie })).data[0].id, order.id);
  const orderEndpoint = `/orders/${order.id}`;
  await request(orderEndpoint, { cookie: loser.cookie, status: 404 });
  await request(orderEndpoint, { cookie: seller.cookie });
  await request(`/orders/buyer/${winner.data.id}`, { cookie: loser.cookie, status: 403 });
  await request(`${orderEndpoint}/cancel`, { method: "PUT", cookie: loser.cookie, status: 404 });
  await request(`${orderEndpoint}/cancel`, { method: "PUT", cookie: winner.cookie });
  assert.equal((await request(orderEndpoint, { cookie: winner.cookie })).data.status, "CANCELLED");
  assert.equal((await request(endpoint)).data.status, "AVAILABLE");
  await request(`${orderEndpoint}/cancel`, { method: "PUT", cookie: winner.cookie, status: 409 });

  const repurchased = await request("/orders", { method: "POST", body: { productId: product.id }, cookie: buyer.cookie, status: 201 });
  const fulfillmentEndpoint = `/orders/${repurchased.data.id}/status`;
  await request(fulfillmentEndpoint, { method: "PUT", body: { status: "CONFIRMED" }, cookie: buyer.cookie, status: 403 });
  await request(fulfillmentEndpoint, { method: "PUT", body: { status: "CONFIRMED" }, cookie: otherSeller.cookie, status: 404 });
  await request(fulfillmentEndpoint, { method: "PUT", body: { status: "DELIVERED" }, cookie: seller.cookie, status: 409 });
  await request(fulfillmentEndpoint, { method: "PUT", body: { status: "CONFIRMED" }, cookie: seller.cookie });
  await request(`/orders/${repurchased.data.id}/cancel`, { method: "PUT", cookie: buyer.cookie, status: 409 });
  await request(fulfillmentEndpoint, { method: "PUT", body: { status: "SHIPPED" }, cookie: seller.cookie });
  await request(fulfillmentEndpoint, { method: "PUT", body: { status: "DELIVERED" }, cookie: admin.cookie });
  assert.equal((await request(`/orders/${repurchased.data.id}`, { cookie: buyer.cookie })).data.status, "DELIVERED");
  await request(endpoint, { method: "DELETE", cookie: seller.cookie, status: 409 });

  const historical = await request("/products", { method: "POST", body: formWithImages(listing, 1), cookie: seller.cookie, status: 201 });
  const historicalOrder = await request("/orders", { method: "POST", body: { productId: historical.data.id }, cookie: buyer.cookie, status: 201 });
  await request(`/orders/${historicalOrder.data.id}/cancel`, { method: "PUT", cookie: buyer.cookie });
  await request(`/products/${historical.data.id}`, { method: "DELETE", cookie: seller.cookie, status: 204 });
  assert.equal((await request(`/orders/${historicalOrder.data.id}`, { cookie: buyer.cookie })).data.items[0].product.status, "INACTIVE");
  assert.equal(assets.has(historical.data.images[0].publicId), false);
  assert.equal(await prisma.productImage.count({ where: { productId: historical.data.id } }), 0);
  console.log("Orders, concurrent purchase protection, cancellation, fulfillment, and saved history workflows passed.");
} finally {
  try {
    if (server) await new Promise((resolve) => server.close(resolve));
    await prisma?.$disconnect();
    if (createdSchema) await database.query(`DROP SCHEMA "${schema}" CASCADE`);
  } finally {
    await database.end();
    process.chdir(cwd);
    await rm(uploads, { recursive: true, force: true });
  }
}
