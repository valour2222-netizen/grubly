const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "data");
const MENUS_PATH = path.join(DATA_DIR, "menu-overrides.json");
const ACCESS_PATH = path.join(DATA_DIR, "menu-access.json");
const RESTAURANT_IDS = new Set([
  "kilimanjaro",
  "chicken-republic",
  "dominos-pizza",
  "cold-stone-creamery",
  "southern-fried-chicken",
  "simmer-restaurant",
  "kwilas-cuisine",
  "barcardi-restaurant",
  "karisa-ristorante",
  "jws-cuisines",
  "baba-put",
  "treasure-lounge",
  "retin-kitchen",
  "shawarma-and-grills",
  "mchez-eatery"
]);

function readObject(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Saved menu data in ${path.basename(filePath)} is invalid.`);
  }
  return parsed;
}

function writeObject(filePath, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporaryPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(value, null, 2), "utf8");
  fs.renameSync(temporaryPath, filePath);
}

function validateMenu(menu) {
  if (!Array.isArray(menu) || menu.length > 50) {
    throw new Error("Menu must contain no more than 50 sections.");
  }
  let totalItems = 0;
  const ids = new Set();
  const normalizedMenu = menu.map((section) => {
    const sectionName = typeof section.section === "string" ? section.section.trim() : "";
    if (!sectionName || sectionName.length > 80 || !Array.isArray(section.items)) {
      throw new Error("Every menu section needs a name and an item list.");
    }
    totalItems += section.items.length;
    if (totalItems > 500) throw new Error("A restaurant menu cannot exceed 500 items.");
    const items = section.items.map((item) => {
      const id = typeof item.id === "string" ? item.id.trim() : "";
      const name = typeof item.name === "string" ? item.name.trim() : "";
      const description = typeof item.description === "string" ? item.description.trim() : "";
      const price = item.price === null ? null : Number(item.price);
      if (!id || id.length > 100 || ids.has(id)) throw new Error("Menu item IDs must be unique.");
      if (!name || name.length > 120) throw new Error("Every menu item needs a name of 120 characters or fewer.");
      if (description.length > 600) throw new Error("Menu descriptions cannot exceed 600 characters.");
      if (price !== null && (!Number.isSafeInteger(price) || price < 0)) throw new Error("Menu prices must be whole, non-negative amounts in Naira.");
      if (typeof item.available !== "boolean") throw new Error("Every menu item must have an availability setting.");
      const priceLabel = typeof item.priceLabel === "string" ? item.priceLabel.trim().slice(0, 60) : "";
      if (price === null && item.available) throw new Error("Add a price before making a menu item available to order.");
      ids.add(id);
      return price === null
        ? { id, name, description, price, priceLabel, available: false }
        : { id, name, description, price, available: item.available };
    });
    return { section: sectionName, items };
  });
  return normalizedMenu;
}

function getPublicMenuOverrides() {
  const savedMenus = readObject(MENUS_PATH);
  const menus = {};
  Object.keys(savedMenus).forEach((restaurantId) => {
    if (RESTAURANT_IDS.has(restaurantId) && Array.isArray(savedMenus[restaurantId].menu)) {
      menus[restaurantId] = savedMenus[restaurantId].menu;
    }
  });
  return menus;
}

function getManagedRestaurants(userId) {
  const access = readObject(ACCESS_PATH);
  const owners = access.owners || {};
  const menus = readObject(MENUS_PATH);
  return Object.keys(owners)
    .filter((restaurantId) => owners[restaurantId] === userId && RESTAURANT_IDS.has(restaurantId))
    .map((restaurantId) => ({
      restaurantId,
      menu: menus[restaurantId] && Array.isArray(menus[restaurantId].menu) ? menus[restaurantId].menu : null,
      activity: menus[restaurantId] && Array.isArray(menus[restaurantId].activity) ? menus[restaurantId].activity : []
    }));
}

function claimInvite(userId, code) {
  if (typeof userId !== "string" || !userId || typeof code !== "string" || !/^[a-f0-9]{64}$/i.test(code)) {
    const error = new Error("Enter a valid restaurant invitation code.");
    error.status = 400;
    throw error;
  }
  const access = readObject(ACCESS_PATH);
  const invites = access.invites || {};
  const owners = access.owners || {};
  const codeHash = crypto.createHash("sha256").update(code.toLowerCase()).digest("hex");
  const restaurantId = invites[codeHash];
  if (!restaurantId || !RESTAURANT_IDS.has(restaurantId)) {
    const error = new Error("This invitation code is invalid or has already been used.");
    error.status = 404;
    throw error;
  }
  if (owners[restaurantId]) {
    const error = new Error("This restaurant already has an assigned owner.");
    error.status = 409;
    throw error;
  }
  owners[restaurantId] = userId;
  delete invites[codeHash];
  access.owners = owners;
  access.invites = invites;
  writeObject(ACCESS_PATH, access);
  return restaurantId;
}

function saveMenu(userId, restaurantId, menu, change) {
  const owners = readObject(ACCESS_PATH).owners || {};
  if (typeof restaurantId !== "string" || owners[restaurantId] !== userId) {
    const error = new Error("You do not have permission to manage this restaurant.");
    error.status = 403;
    throw error;
  }
  const normalizedMenu = validateMenu(menu);
  const menus = readObject(MENUS_PATH);
  const previous = menus[restaurantId] || { activity: [] };
  const changeName = change && typeof change.name === "string" ? change.name.trim().slice(0, 100) : "Menu updated";
  const changeDetail = change && typeof change.detail === "string" ? change.detail.trim().slice(0, 240) : "";
  const activity = Array.isArray(previous.activity) ? previous.activity : [];
  activity.unshift({
    id: crypto.randomBytes(12).toString("hex"),
    action: changeName || "Menu updated",
    detail: changeDetail || `${normalizedMenu.reduce((count, section) => count + section.items.length, 0)} menu items saved.`,
    at: new Date().toISOString()
  });
  menus[restaurantId] = { menu: normalizedMenu, activity: activity.slice(0, 30) };
  writeObject(MENUS_PATH, menus);
  return menus[restaurantId];
}

function createInvite(restaurantId) {
  if (!RESTAURANT_IDS.has(restaurantId)) {
    throw new Error(`Unknown restaurant ID "${restaurantId}".`);
  }
  const code = crypto.randomBytes(32).toString("hex");
  const access = readObject(ACCESS_PATH);
  const invites = access.invites || {};
  invites[crypto.createHash("sha256").update(code).digest("hex")] = restaurantId;
  access.invites = invites;
  writeObject(ACCESS_PATH, access);
  return code;
}

module.exports = {
  createInvite,
  claimInvite,
  getPublicMenuOverrides,
  getManagedRestaurants,
  saveMenu,
  validateMenu
};
