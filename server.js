const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const RestaurantMenuStore = require("./restaurant-menu-store");

const ROOT_DIR = __dirname;

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    process.env[match[1]] = match[2].replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
  }
}

loadEnv(path.join(ROOT_DIR, ".env"));

const PORT = Number(process.env.PORT || 3000);
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const TWO_GO_PUBLIC_KEY = process.env.TWO_GO_PUBLIC_KEY;
const TWO_GO_SECRET_KEY = process.env.TWO_GO_SECRET_KEY;
const GOOGLE_MAPS_BROWSER_API_KEY = process.env.GOOGLE_MAPS_BROWSER_API_KEY;
const APPWRITE_ENDPOINT = (process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1").replace(/\/+$/, "");
const APPWRITE_PROJECT_ID = process.env.APPWRITE_PROJECT_ID || "6b25097100071396958b";
const APP_SESSION_SECRET = process.env.APP_SESSION_SECRET ||
  (process.env.NODE_ENV === "production" ? "" : crypto.randomBytes(32).toString("hex"));
const APP_SESSION_COOKIE = "vellora_session";
const APP_SESSION_TTL_SECONDS = 8 * 60 * 60;
const TWO_GO_API_BASE = "https://2go.ng/api/v1";
const LOGISTICS_BOOKINGS_PATH = path.join(ROOT_DIR, "data", "2go-bookings.json");
const logisticsBookingsInFlight = new Map();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  let data = "";
  for await (const chunk of request) {
    data += chunk;
  }
  return JSON.parse(data || "{}");
}

function base64UrlEncode(value) {
  return Buffer.from(value, "utf8").toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(base64, "base64").toString("utf8");
}

function signAppSession(user) {
  if (!APP_SESSION_SECRET || APP_SESSION_SECRET.length < 32) return null;
  const payload = base64UrlEncode(JSON.stringify({
    userId: user.userId,
    email: user.email,
    name: user.name,
    expiresAt: Math.floor(Date.now() / 1000) + APP_SESSION_TTL_SECONDS
  }));
  const signature = crypto.createHmac("sha256", APP_SESSION_SECRET).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

function readAppSession(request) {
  if (!APP_SESSION_SECRET || APP_SESSION_SECRET.length < 32) return null;
  const cookies = (request.headers.cookie || "").split(";");
  const cookie = cookies.map((part) => part.trim())
    .find((part) => part.startsWith(`${APP_SESSION_COOKIE}=`));
  if (!cookie) return null;

  const token = cookie.slice(APP_SESSION_COOKIE.length + 1);
  const tokenParts = token.split(".");
  if (tokenParts.length !== 2) return null;
  const [payload, signature] = tokenParts;
  if (!payload || !signature || !/^[a-f0-9]{64}$/i.test(signature)) return null;
  const expected = crypto.createHmac("sha256", APP_SESSION_SECRET).update(payload).digest();
  const received = Buffer.from(signature, "hex");
  if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) return null;

  try {
    const session = JSON.parse(base64UrlDecode(payload));
    if (
      typeof session.userId !== "string" ||
      typeof session.email !== "string" ||
      !Number.isInteger(session.expiresAt) ||
      session.expiresAt <= Math.floor(Date.now() / 1000)
    ) return null;
    return session;
  } catch {
    return null;
  }
}

function setAppSessionCookie(response, request, token, maxAge) {
  const secure = process.env.NODE_ENV === "production" || Boolean(request.socket.encrypted);
  response.setHeader("Set-Cookie",
    `${APP_SESSION_COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`);
}

async function getAppwriteAccountFromJwt(jwt) {
  const response = await fetch(`${APPWRITE_ENDPOINT}/account`, {
    headers: {
      "X-Appwrite-Project": APPWRITE_PROJECT_ID,
      "X-Appwrite-JWT": jwt,
      Accept: "application/json"
    }
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error(`Appwrite account verification failed (${response.status}).`);
  const account = await response.json();
  if (
    !account ||
    typeof account.$id !== "string" ||
    typeof account.email !== "string" ||
    !account.email.includes("@")
  ) return null;
  return {
    userId: account.$id,
    email: account.email,
    name: typeof account.name === "string" ? account.name : ""
  };
}

async function createAppSession(request, response) {
  if (!APP_SESSION_SECRET || APP_SESSION_SECRET.length < 32) {
    sendJson(response, 503, { message: "Server authentication is not configured. Set APP_SESSION_SECRET." });
    return;
  }

  try {
    let body;
    try {
      body = await readJson(request);
    } catch (error) {
      if (error instanceof SyntaxError) {
        sendJson(response, 400, { message: "The authentication request must contain valid JSON." });
        return;
      }
      throw error;
    }
    const jwt = body && typeof body === "object" && typeof body.jwt === "string"
      ? body.jwt.trim()
      : "";
    if (!jwt || jwt.length > 8192) {
      sendJson(response, 400, { message: "A valid Appwrite session token is required." });
      return;
    }
    const account = await getAppwriteAccountFromJwt(jwt);
    if (!account) {
      sendJson(response, 401, { message: "Your sign-in session could not be verified. Sign in again." });
      return;
    }

    const token = signAppSession(account);
    if (!token) {
      sendJson(response, 503, { message: "Server authentication is not configured." });
      return;
    }
    setAppSessionCookie(response, request, token, APP_SESSION_TTL_SECONDS);
    sendJson(response, 200, { user: account });
  } catch (error) {
    console.error("Could not establish an authenticated session:", error.message);
    sendJson(response, 502, { message: "Could not verify the Appwrite sign-in session." });
  }
}

function getCurrentAppSession(request, response) {
  const session = readAppSession(request);
  if (!session) {
    sendJson(response, 401, { message: "Sign in is required." });
    return;
  }
  sendJson(response, 200, {
    user: { userId: session.userId, email: session.email, name: session.name }
  });
}

function clearAppSession(request, response) {
  setAppSessionCookie(response, request, "", 0);
  sendJson(response, 200, { signedOut: true });
}

function sendRestaurantMenuError(response, error) {
  const status = Number.isInteger(error.status) ? error.status : error instanceof SyntaxError ? 400 : 500;
  if (status >= 500) console.error("Restaurant menu request failed:", error.message);
  sendJson(response, status, {
    message: status >= 500 ? "Could not complete the restaurant menu request." : error.message
  });
}

function redirectToSignIn(response, requestPath, search) {
  const returnTo = `${requestPath}${search || ""}`;
  response.writeHead(302, {
    Location: `/sign-in.html?next=${encodeURIComponent(returnTo)}`,
    "Cache-Control": "no-store"
  });
  response.end();
}

function validCoordinatePair(latitude, longitude) {
  return Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;
}

function isJosCoordinatePair(latitude, longitude) {
  return validCoordinatePair(latitude, longitude) &&
    latitude >= 9.3 &&
    latitude <= 10.3 &&
    longitude >= 8.4 &&
    longitude <= 9.4;
}

function readLogisticsBookings() {
  if (!fs.existsSync(LOGISTICS_BOOKINGS_PATH)) return {};
  const bookings = JSON.parse(fs.readFileSync(LOGISTICS_BOOKINGS_PATH, "utf8"));
  if (!bookings || typeof bookings !== "object" || Array.isArray(bookings)) {
    throw new Error("Saved 2Go booking data is invalid.");
  }
  return bookings;
}

function writeLogisticsBookings(bookings) {
  fs.mkdirSync(path.dirname(LOGISTICS_BOOKINGS_PATH), { recursive: true });
  fs.writeFileSync(LOGISTICS_BOOKINGS_PATH, JSON.stringify(bookings, null, 2), "utf8");
}

function cleanProviderMessage(message, fallback) {
  return typeof message === "string" && message.trim()
    ? message.trim().slice(0, 240)
    : fallback;
}

async function quoteDelivery(request, response) {
  if (!TWO_GO_PUBLIC_KEY) {
    sendJson(response, 503, { message: "2Go quoting is not configured on the server." });
    return;
  }

  try {
    const body = await readJson(request);
    const pickupLat = Number(body.pickup_lat);
    const pickupLng = Number(body.pickup_lng);
    const dropoffLat = Number(body.dropoff_lat);
    const dropoffLng = Number(body.dropoff_lng);
    const vehicleType = body.vehicle_type;
    const parcelType = body.parcel_type;

    if (
      !isJosCoordinatePair(pickupLat, pickupLng) ||
      !isJosCoordinatePair(dropoffLat, dropoffLng) ||
      vehicleType !== "bike" ||
      parcelType !== "perishable"
    ) {
      sendJson(response, 400, { message: "Valid pickup/drop-off coordinates and delivery options are required." });
      return;
    }

    const quoteResponse = await fetch(`${TWO_GO_API_BASE}/dev/estimate-price`, {
      method: "POST",
      headers: {
        "X-2Go-Api-Key": TWO_GO_PUBLIC_KEY,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        pickup_lat: pickupLat,
        pickup_lng: pickupLng,
        dropoff_lat: dropoffLat,
        dropoff_lng: dropoffLng,
        vehicle_type: vehicleType,
        parcel_type: parcelType
      })
    });
    const payload = await quoteResponse.json();
    const data = payload && payload.data;
    const totalFare = Number(data && data.total_fare);
    const distanceKm = Number(data && data.distance_km);
    const durationMinutes = Number(data && data.duration_minutes);

    if (
      !quoteResponse.ok ||
      payload.status !== "success" ||
      !Number.isFinite(totalFare) ||
      totalFare < 0 ||
      !Number.isFinite(distanceKm) ||
      !Number.isFinite(durationMinutes)
    ) {
      sendJson(response, quoteResponse.status >= 400 ? quoteResponse.status : 502, {
        message: cleanProviderMessage(payload && payload.message, "2Go could not calculate a delivery quote.")
      });
      return;
    }

    sendJson(response, 200, {
      total_fare: totalFare,
      distance_km: distanceKm,
      duration_minutes: durationMinutes
    });
  } catch (error) {
    console.error("2Go quote failed:", error.message);
    sendJson(response, 502, { message: "Could not connect to 2Go for a delivery quote." });
  }
}

function prepareLogisticsOrder(metadata) {
  if (!metadata || !Array.isArray(metadata.items) || metadata.items.length === 0) {
    throw new Error("Paid order items are missing; no 2Go delivery was created.");
  }

  const dropoffLat = Number(metadata.dropoffLat);
  const dropoffLng = Number(metadata.dropoffLng);
  const dropoffAddress = typeof metadata.address === "string" ? metadata.address.trim() : "";
  const recipientName = typeof metadata.recipient === "string" ? metadata.recipient.trim() : "";
  const recipientPhone = typeof metadata.phone === "string" ? metadata.phone.trim() : "";
  const validPhone = /^\+?[0-9][0-9\s()-]{6,20}$/.test(recipientPhone);
  if (
    !dropoffAddress ||
    !recipientName ||
    !validPhone ||
    !isJosCoordinatePair(dropoffLat, dropoffLng)
  ) {
    throw new Error("A confirmed Jos delivery address, map location, recipient, and phone are required for 2Go booking.");
  }

  const groupedItems = new Map();
  for (const item of metadata.items) {
    const restaurantId = typeof item.restaurantId === "string" ? item.restaurantId.trim() : "";
    const restaurantName = typeof item.restaurantName === "string" ? item.restaurantName.trim() : "";
    const pickupAddress = typeof item.restaurantAddress === "string" ? item.restaurantAddress.trim() : "";
    const pickupLat = Number(item.pickupLat);
    const pickupLng = Number(item.pickupLng);
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const quantity = Number(item.quantity || item.qty);

    if (
      !restaurantId ||
      !restaurantName ||
      !pickupAddress ||
      !name ||
      !Number.isFinite(Number(item.price)) ||
      Number(item.price) < 0 ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      !isJosCoordinatePair(pickupLat, pickupLng)
    ) {
      throw new Error("Restaurant pickup or item details are incomplete; no 2Go delivery was created.");
    }

    let group = groupedItems.get(restaurantId);
    if (!group) {
      group = {
        restaurantId,
        restaurantName,
        pickupAddress,
        pickupLat,
        pickupLng,
        items: []
      };
      groupedItems.set(restaurantId, group);
    } else if (
      group.pickupAddress !== pickupAddress ||
      Math.abs(group.pickupLat - pickupLat) > 0.000001 ||
      Math.abs(group.pickupLng - pickupLng) > 0.000001
    ) {
      throw new Error("A restaurant has inconsistent pickup locations in the order.");
    }

    group.items.push({ name, quantity });
  }

  return {
    groups: [...groupedItems.values()],
    dropoffAddress,
    dropoffLat,
    dropoffLng,
    recipientName,
    recipientPhone,
    specialInstructions: typeof metadata.note === "string" ? metadata.note.trim() : ""
  };
}

function publicBookingRecord(record) {
  return {
    status: record.status,
    bookings: record.bookings.map((booking) => ({
      restaurantId: booking.restaurantId,
      restaurantName: booking.restaurantName,
      status: booking.status,
      trackingNumber: booking.trackingNumber || "",
      message: booking.message || ""
    }))
  };
}

async function createLogisticsBookingsOnce(reference, metadata) {
  if (!TWO_GO_SECRET_KEY) {
    throw new Error("2Go booking is not configured on the server.");
  }

  const store = readLogisticsBookings();
  if (store[reference]) {
    const existing = store[reference];
    if (existing.status === "creating") {
      return {
        status: "manual_review",
        bookings: existing.bookings,
        message: "A 2Go booking may already have been submitted. Check the 2Go dashboard before retrying."
      };
    }
    return publicBookingRecord(existing);
  }

  const order = prepareLogisticsOrder(metadata);
  const record = {
    status: "creating",
    bookings: order.groups.map((group) => ({
      restaurantId: group.restaurantId,
      restaurantName: group.restaurantName,
      status: "pending",
      trackingNumber: "",
      message: ""
    }))
  };
  store[reference] = record;
  writeLogisticsBookings(store);

  for (let index = 0; index < order.groups.length; index += 1) {
    const group = order.groups[index];
    const booking = record.bookings[index];
    booking.status = "creating";
    writeLogisticsBookings(store);

    try {
      const response = await fetch(`${TWO_GO_API_BASE}/dev/orders`, {
        method: "POST",
        headers: {
          "X-2Go-Api-Key": TWO_GO_SECRET_KEY,
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          pickup_address: group.pickupAddress,
          pickup_lat: group.pickupLat,
          pickup_lng: group.pickupLng,
          dropoff_address: order.dropoffAddress,
          dropoff_lat: order.dropoffLat,
          dropoff_lng: order.dropoffLng,
          parcel_type: "perishable",
          vehicle_type: "bike",
          recipient_name: order.recipientName,
          recipient_phone: order.recipientPhone,
          payment_method: "wallet",
          special_instructions: [
            `Vellora payment ${reference}`,
            group.items.map((item) => `${item.quantity}x ${item.name}`).join(", "),
            order.specialInstructions
          ].filter(Boolean).join(" | ")
        })
      });
      const payload = await response.json();
      const trackingNumber = payload && payload.data && payload.data.order &&
        payload.data.order.tracking_number;

      if (!response.ok || payload.status !== "success" || typeof trackingNumber !== "string" || !trackingNumber) {
        booking.status = "failed";
        booking.message = cleanProviderMessage(payload && payload.message, "2Go did not confirm this delivery.");
      } else {
        booking.status = "created";
        booking.trackingNumber = trackingNumber;
      }
    } catch (error) {
      booking.status = "manual_review";
      booking.message = "2Go did not return a confirmed result. Check the 2Go dashboard before retrying.";
      console.error("2Go delivery booking failed:", error.message);
    }
    writeLogisticsBookings(store);
  }

  const createdCount = record.bookings.filter((booking) => booking.status === "created").length;
  record.status = createdCount === record.bookings.length
    ? "created"
    : createdCount > 0
      ? "partial"
      : "failed";
  writeLogisticsBookings(store);
  return publicBookingRecord(record);
}

async function createLogisticsBookings(reference, metadata) {
  if (logisticsBookingsInFlight.has(reference)) {
    return logisticsBookingsInFlight.get(reference);
  }
  const pending = createLogisticsBookingsOnce(reference, metadata);
  logisticsBookingsInFlight.set(reference, pending);
  try {
    return await pending;
  } finally {
    logisticsBookingsInFlight.delete(reference);
  }
}

async function trackLogisticsOrder(request, response) {
  const trackingNumber = new URL(request.url, "http://localhost").searchParams.get("tracking_number");
  if (!trackingNumber || !/^[A-Za-z0-9_-]{1,80}$/.test(trackingNumber)) {
    sendJson(response, 400, { message: "A valid 2Go tracking number is required." });
    return;
  }

  try {
    const trackResponse = await fetch(
      `${TWO_GO_API_BASE}/orders/track/${encodeURIComponent(trackingNumber)}`,
      { headers: { Accept: "application/json" } }
    );
    const payload = await trackResponse.json();
    const data = payload && payload.data;
    if (!trackResponse.ok || payload.status !== "success" || !data) {
      sendJson(response, trackResponse.status >= 400 ? trackResponse.status : 502, {
        message: cleanProviderMessage(payload && payload.message, "2Go could not find this delivery.")
      });
      return;
    }

    const safeLocation = (location) => location && ({
      address: typeof location.address === "string" ? location.address : "",
      lat: Number(location.lat),
      lng: Number(location.lng)
    });
    const rider = data.rider && {
      name: typeof data.rider.name === "string" ? data.rider.name : "",
      vehicle_type: typeof data.rider.vehicle_type === "string" ? data.rider.vehicle_type : "",
      lat: Number(data.rider.lat),
      lng: Number(data.rider.lng),
      last_updated: typeof data.rider.last_updated === "string" ? data.rider.last_updated : ""
    };

    sendJson(response, 200, {
      status: "success",
      data: {
        tracking_number: typeof data.tracking_number === "string" ? data.tracking_number : trackingNumber,
        status: typeof data.status === "string" ? data.status : "unknown",
        pickup: safeLocation(data.pickup),
        dropoff: safeLocation(data.dropoff),
        fare_amount: Number(data.fare_amount),
        payment_status: typeof data.payment_status === "string" ? data.payment_status : "",
        rider
      }
    });
  } catch (error) {
    console.error("2Go tracking lookup failed:", error.message);
    sendJson(response, 502, { message: "Could not connect to 2Go for tracking updates." });
  }
}

async function initializePayment(request, response) {
  if (!PAYSTACK_SECRET_KEY) {
    sendJson(response, 500, { message: "Paystack is not configured on the server." });
    return;
  }

  try {
    const body = await readJson(request);
    const session = readAppSession(request);
    if (!session) {
      sendJson(response, 401, { message: "Sign in is required." });
      return;
    }
    const email = session.email;
    const amount = Number(body.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      sendJson(response, 400, { message: "A valid payment amount is required." });
      return;
    }
    const metadata = body.metadata && typeof body.metadata === "object" ? body.metadata : {};
    const amountKobo = Math.round(amount * 100);
    const deliveryQuotes = Array.isArray(metadata.deliveryQuotes) ? metadata.deliveryQuotes : [];
    const quotedDeliveryFeeKobo = Math.round(deliveryQuotes.reduce((total, quote) =>
      total + Number(quote && quote.totalFare), 0) * 100);
    if (
      !Number.isInteger(Number(metadata.expectedAmount)) ||
      Number(metadata.expectedAmount) !== amountKobo ||
      !Number.isInteger(Number(metadata.deliveryFeeKobo)) ||
      Number(metadata.deliveryFeeKobo) < 0 ||
      deliveryQuotes.length === 0 ||
      !Number.isFinite(quotedDeliveryFeeKobo) ||
      quotedDeliveryFeeKobo !== Number(metadata.deliveryFeeKobo)
    ) {
      sendJson(response, 400, { message: "The payment total and quoted delivery fee do not match." });
      return;
    }
    let preparedOrder;
    try {
      preparedOrder = prepareLogisticsOrder(metadata);
    } catch (error) {
      sendJson(response, 400, { message: error.message });
      return;
    }
    const quotedRestaurantIds = deliveryQuotes.map((quote) =>
      quote && typeof quote.restaurantId === "string" ? quote.restaurantId : ""
    );
    const orderRestaurantIds = preparedOrder.groups.map((group) => group.restaurantId);
    if (
      quotedRestaurantIds.length !== orderRestaurantIds.length ||
      new Set(quotedRestaurantIds).size !== quotedRestaurantIds.length ||
      orderRestaurantIds.some((restaurantId) => !quotedRestaurantIds.includes(restaurantId))
    ) {
      sendJson(response, 400, { message: "Every restaurant needs its own 2Go delivery quote." });
      return;
    }

    const protocol = request.headers["x-forwarded-proto"] || "http";
    const host = request.headers["x-forwarded-host"] || request.headers.host;
    const callbackUrl = `${protocol}://${host}/track-order.html`;
    const allowedChannels = new Set(["card", "bank", "bank_transfer", "ussd"]);
    const channels = Array.isArray(body.channels)
      ? body.channels.filter((channel) => allowedChannels.has(channel))
      : undefined;

    const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        amount: amountKobo,
        currency: "NGN",
        callback_url: callbackUrl,
        ...(channels && channels.length ? { channels } : {}),
        metadata
      })
    });

    const payload = await paystackResponse.json();
    if (!paystackResponse.ok || !payload.status) {
      sendJson(response, paystackResponse.status, {
        message: payload.message || "Paystack could not initialize the payment."
      });
      return;
    }

    sendJson(response, 200, { authorization_url: payload.data.authorization_url });
  } catch (error) {
    console.error("Paystack initialization failed:", error.message);
    sendJson(response, 502, { message: "Could not connect to Paystack." });
  }
}

async function verifyPayment(request, response) {
  if (!PAYSTACK_SECRET_KEY) {
    sendJson(response, 500, { message: "Paystack is not configured on the server." });
    return;
  }

  try {
    const requestUrl = new URL(request.url, "http://localhost");
    const reference = requestUrl.searchParams.get("reference");
    if (!reference) {
      sendJson(response, 400, { message: "A payment reference is required." });
      return;
    }

    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` }
      }
    );
    const payload = await paystackResponse.json();

    if (!paystackResponse.ok || !payload.status) {
      sendJson(response, paystackResponse.status, {
        message: payload.message || "Could not verify the Paystack payment."
      });
      return;
    }

    const transaction = payload.data;
    let logistics = { status: "not_started", bookings: [] };
    if (transaction.status === "success") {
      const expectedAmount = Number(transaction.metadata && transaction.metadata.expectedAmount);
      if (!Number.isInteger(expectedAmount) || expectedAmount !== Number(transaction.amount)) {
        logistics = {
          status: "failed",
          bookings: [],
          message: "Payment amount did not match the checkout total. Contact Vellora support before dispatch."
        };
      } else {
        try {
          logistics = await createLogisticsBookings(transaction.reference, transaction.metadata || {});
        } catch (error) {
          logistics = { status: "failed", bookings: [], message: error.message };
          console.error("2Go delivery setup failed:", error.message);
        }
      }
    }

    sendJson(response, 200, {
      verified: transaction.status === "success",
      status: transaction.status,
      reference: transaction.reference,
      amount: transaction.amount,
      currency: transaction.currency,
      paid_at: transaction.paid_at,
      metadata: {
        items: Array.isArray(transaction.metadata && transaction.metadata.items)
          ? transaction.metadata.items
          : [],
        address: typeof (transaction.metadata && transaction.metadata.address) === "string"
          ? transaction.metadata.address
          : "",
        recipient: typeof (transaction.metadata && transaction.metadata.recipient) === "string"
          ? transaction.metadata.recipient
          : "",
        phone: typeof (transaction.metadata && transaction.metadata.phone) === "string"
          ? transaction.metadata.phone
          : "",
        note: typeof (transaction.metadata && transaction.metadata.note) === "string"
          ? transaction.metadata.note
          : "",
        dropoffLat: Number(transaction.metadata && transaction.metadata.dropoffLat),
        dropoffLng: Number(transaction.metadata && transaction.metadata.dropoffLng)
      },
      logistics
    });
  } catch (error) {
    console.error("Paystack verification failed:", error.message);
    sendJson(response, 502, { message: "Could not connect to Paystack." });
  }
}

function serveStatic(request, response) {
  const requestUrl = new URL(request.url, "http://localhost");
  const requestPath = requestUrl.pathname;
  const portalPrefix = "/bistrosync-admin-dashboard-v2";

  if (requestPath === portalPrefix || requestPath === `${portalPrefix}/`) {
    response.writeHead(302, {
      Location: `${portalPrefix}/dashboard.html${requestUrl.search}`,
      "Cache-Control": "no-store"
    });
    response.end();
    return;
  }

  if (requestPath === "/control-panel" || requestPath.startsWith("/control-panel/")) {
    const destination = `${portalPrefix}${requestPath.slice("/control-panel".length)}${requestUrl.search}`;
    response.writeHead(302, { Location: destination, "Cache-Control": "no-store" });
    response.end();
    return;
  }

  if (requestPath === "/") {
    if (request.method !== "GET") {
      response.writeHead(405, { Allow: "GET" });
      response.end();
      return;
    }
    const destination = readAppSession(request) ? "/index.html" : "/sign-in.html";
    response.writeHead(302, { Location: destination, "Cache-Control": "no-store" });
    response.end();
    return;
  }

  const publicPages = new Set(["/sign-in.html", "/auth-callback.html"]);
  if (
    requestPath.toLowerCase().endsWith(".html") &&
    !publicPages.has(requestPath.toLowerCase()) &&
    !readAppSession(request)
  ) {
    if (request.method === "GET") redirectToSignIn(response, requestPath, requestUrl.search);
    else {
      response.writeHead(401);
      response.end("Sign in is required.");
    }
    return;
  }

  const relativePath = requestPath === "/" ? "index.html" : decodeURIComponent(requestPath.slice(1));
  const pathSegments = relativePath.split(/[\\/]+/);
  if (pathSegments.some((segment) => segment.startsWith(".") || segment === "data" || segment === "node_modules")) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  const filePath = path.resolve(ROOT_DIR, relativePath);

  if (filePath !== ROOT_DIR && !filePath.startsWith(ROOT_DIR + path.sep)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream"
    });
    fs.createReadStream(filePath).pipe(response);
  });
}

const server = http.createServer(async (request, response) => {
  const requestPath = new URL(request.url, "http://localhost").pathname;
  if (request.method === "GET" && requestPath === "/api/auth/session") {
    getCurrentAppSession(request, response);
    return;
  }
  if (request.method === "POST" && requestPath === "/api/auth/session") {
    createAppSession(request, response);
    return;
  }
  if (request.method === "POST" && requestPath === "/api/auth/logout") {
    clearAppSession(request, response);
    return;
  }

  if (request.method === "GET" && requestPath === "/api/restaurant-menus") {
    try {
      sendJson(response, 200, { menus: RestaurantMenuStore.getPublicMenuOverrides() });
    } catch (error) {
      sendRestaurantMenuError(response, error);
    }
    return;
  }
  if (requestPath.startsWith("/api/merchant/")) {
    const session = readAppSession(request);
    if (!session) {
      sendJson(response, 401, { message: "Sign in is required." });
      return;
    }
    try {
      if (request.method === "GET" && requestPath === "/api/merchant/restaurants") {
        sendJson(response, 200, { restaurants: RestaurantMenuStore.getManagedRestaurants(session.userId) });
      } else if (request.method === "POST" && requestPath === "/api/merchant/claim") {
        const body = await readJson(request);
        const restaurantId = RestaurantMenuStore.claimInvite(session.userId, body.code);
        sendJson(response, 200, { restaurantId });
      } else if (request.method === "PUT" && requestPath === "/api/merchant/menu") {
        const body = await readJson(request);
        const saved = RestaurantMenuStore.saveMenu(session.userId, body.restaurantId, body.menu, body.change);
        sendJson(response, 200, { restaurantId: body.restaurantId, menu: saved.menu, activity: saved.activity });
      } else {
        sendJson(response, 405, { message: "This restaurant menu operation is not supported." });
      }
    } catch (error) {
      sendRestaurantMenuError(response, error);
    }
    return;
  }

  const protectedApiPaths = new Set([
    "/api/logistics/quote",
    "/api/logistics/track",
    "/api/payments/initialize",
    "/api/payments/verify"
  ]);
  if (protectedApiPaths.has(requestPath) && !readAppSession(request)) {
    sendJson(response, 401, { message: "Sign in is required." });
    return;
  }

  if (request.method === "GET" && requestPath === "/api/config/maps") {
    if (!GOOGLE_MAPS_BROWSER_API_KEY) {
      sendJson(response, 503, { message: "Google Maps is not configured on the server." });
      return;
    }
    sendJson(response, 200, { apiKey: GOOGLE_MAPS_BROWSER_API_KEY });
    return;
  }
  if (request.method === "POST" && requestPath === "/api/logistics/quote") {
    quoteDelivery(request, response);
    return;
  }
  if (request.method === "GET" && requestPath === "/api/logistics/track") {
    trackLogisticsOrder(request, response);
    return;
  }
  if (request.method === "POST" && requestPath === "/api/payments/initialize") {
    initializePayment(request, response);
    return;
  }
  if (request.method === "GET" && requestPath === "/api/payments/verify") {
    verifyPayment(request, response);
    return;
  }
  serveStatic(request, response);
});

server.listen(PORT, () => {
  console.log(`Crave Fetch is running at http://localhost:${PORT}`);
});
