const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");

const PASSWORD_HASH_BYTES = 64;
let writeQueue = Promise.resolve();

function getStorePath() {
  return process.env.USER_STORE_PATH || path.join(__dirname, "..", "data", "users.json");
}

async function readUsers() {
  try {
    const raw = await fs.readFile(getStorePath(), "utf8");
    const users = JSON.parse(raw);
    if (!Array.isArray(users)) {
      throw new Error("User store must contain a JSON array");
    }
    return users;
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw new Error(`Unable to read user store: ${error.message}`);
  }
}

async function writeUsers(users) {
  const storePath = getStorePath();
  const directory = path.dirname(storePath);
  const temporaryPath = `${storePath}.${process.pid}.${crypto.randomBytes(8).toString("hex")}.tmp`;

  await fs.mkdir(directory, { recursive: true });
  try {
    await fs.writeFile(temporaryPath, `${JSON.stringify(users, null, 2)}\n`, { flag: "wx" });
    await fs.rename(temporaryPath, storePath);
  } catch (error) {
    try {
      await fs.unlink(temporaryPath);
    } catch (cleanupError) {
      if (cleanupError.code !== "ENOENT") {
        throw new Error(`Unable to clean up temporary user store: ${cleanupError.message}`);
      }
    }
    throw new Error(`Unable to save user store: ${error.message}`);
  }
}

async function hashPassword(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, PASSWORD_HASH_BYTES, (error, derivedKey) => {
      if (error) return reject(error);
      resolve(derivedKey.toString("hex"));
    });
  });
}

async function registerUser(email, password) {
  const operation = writeQueue.then(async () => {
    const users = await readUsers();
    if (users.some((user) => user.email === email)) return null;

    const salt = crypto.randomBytes(16).toString("hex");
    const passwordHash = await hashPassword(password, salt);
    const user = {
      email,
      name: email.split("@")[0] || "User",
      membership: "active",
      salt,
      passwordHash,
    };

    users.push(user);
    await writeUsers(users);
    return { email: user.email, name: user.name, membership: user.membership };
  });
  writeQueue = operation.then(() => undefined, () => undefined);
  return operation;
}

async function findUser(email) {
  const users = await readUsers();
  return users.find((user) => user.email === email) || null;
}

async function verifyUserPassword(user, password) {
  if (
    !user ||
    typeof user.salt !== "string" ||
    typeof user.passwordHash !== "string" ||
    !/^[a-f0-9]+$/i.test(user.passwordHash)
  ) {
    return false;
  }

  const expectedHash = Buffer.from(user.passwordHash, "hex");
  if (expectedHash.length !== PASSWORD_HASH_BYTES) return false;

  const actualHash = Buffer.from(await hashPassword(password, user.salt), "hex");
  return crypto.timingSafeEqual(actualHash, expectedHash);
}

module.exports = { findUser, registerUser, verifyUserPassword };
