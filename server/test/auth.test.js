const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

process.env.LOGIN_USERS = "legacy@example.com:correct-horse,unlisted@example.com:correct-horse";
process.env.MEMBER_EMAILS = "legacy@example.com";

const { app } = require("../index");
let server;
let baseUrl;
let storeDirectory;

before(async () => {
  storeDirectory = await fs.mkdtemp(path.join(os.tmpdir(), "codelens-auth-test-"));
  process.env.USER_STORE_PATH = path.join(storeDirectory, "users.json");
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await fs.rm(storeDirectory, { recursive: true, force: true });
});

async function postAuth(endpoint, email, password) {
  return fetch(`${baseUrl}/api/auth/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

test("registration validates email and password", async () => {
  const missing = await postAuth("register", "", "");
  assert.equal(missing.status, 400);

  const malformed = await postAuth("register", "not-an-email", "long-enough-password");
  assert.equal(malformed.status, 400);

  const shortPassword = await postAuth("register", "short@example.com", "tiny");
  assert.equal(shortPassword.status, 400);
});

test("any valid email can register and then log in without the legacy allowlist", async () => {
  const registration = await postAuth("register", "New.User@example.com", "correct-horse");
  assert.equal(registration.status, 201);
  const { token, user } = await registration.json();
  assert.ok(token);
  assert.equal(user.email, "new.user@example.com");

  const storeContents = await fs.readFile(process.env.USER_STORE_PATH, "utf8");
  assert.equal(storeContents.includes("correct-horse"), false);
  assert.match(storeContents, /passwordHash/);

  const login = await postAuth("login", "NEW.USER@example.com", "correct-horse");
  assert.equal(login.status, 200);

  const wrongPassword = await postAuth("login", "new.user@example.com", "incorrect");
  assert.equal(wrongPassword.status, 401);
});

test("duplicate registration is rejected regardless of email casing", async () => {
  const response = await postAuth("register", "duplicate@example.com", "correct-horse");
  assert.equal(response.status, 201);

  const duplicate = await postAuth("register", "DUPLICATE@example.com", "another-password");
  assert.equal(duplicate.status, 409);
});

test("registered account sessions can be validated and revoked", async () => {
  const registration = await postAuth("register", "session@example.com", "correct-horse");
  assert.equal(registration.status, 201);
  const { token } = await registration.json();

  const session = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(session.status, 200);

  const logout = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(logout.status, 200);

  const revoked = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(revoked.status, 401);
});

test("legacy configured accounts continue to work", async () => {
  const response = await postAuth("login", "LEGACY@example.com", "correct-horse");
  assert.equal(response.status, 200);
  const { token, user } = await response.json();
  assert.equal(user.email, "legacy@example.com");
});
