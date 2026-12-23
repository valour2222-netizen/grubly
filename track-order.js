const orderState = {
  hasPlacedOrder: false,
  order: {
    id: "",
    restaurantName: "",
    deliveryAddress: "",
    dropoffCoordinates: null,
    totalPaid: 0,
    items: [],
    shipments: [],
    logisticsStatus: "not_started",
    logisticsMessage: ""
  }
};

const refs = {
  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  lockedGateBanner: document.getElementById("lockedGateBanner"),
  trackerMainView: document.getElementById("trackerMainView"),
  orderHeading: document.getElementById("orderHeading"),
  etaPrimaryText: document.getElementById("etaPrimaryText"),
  etaSecondaryText: document.getElementById("etaSecondaryText"),
  orderStepper: document.getElementById("orderStepper"),
  riderPhoto: document.getElementById("riderPhoto"),
  riderName: document.getElementById("riderName"),
  riderMode: document.getElementById("riderMode"),
  riderRating: document.getElementById("riderRating"),
  riderTrips: document.getElementById("riderTrips"),
  riderNote: document.getElementById("riderNote"),
  shipmentStatusList: document.getElementById("shipmentStatusList"),
  summaryTitle: document.getElementById("summaryTitle"),
  summaryItems: document.getElementById("summaryItems"),
  deliveryAddressText: document.getElementById("deliveryAddressText"),
  totalPaidText: document.getElementById("totalPaidText"),
  locationStatus: document.getElementById("locationStatus"),
  mapFooterText: document.getElementById("mapFooterText"),
  mapViewport: document.getElementById("mapViewport"),
  zoomInBtn: document.getElementById("zoomInBtn"),
  zoomOutBtn: document.getElementById("zoomOutBtn"),
  centerBtn: document.getElementById("centerBtn"),
  helpSupportBtn: document.getElementById("helpSupportBtn"),
  notifBellBtn: document.getElementById("notifBellBtn"),
  orderSearchInput: document.getElementById("orderSearchInput"),
  toast: document.getElementById("toast")
};

const josMapCenter = { lat: 9.8965, lng: 8.8583 };
let orderMap = null;
let mapLoadPromise = null;
let dropoffMarker = null;
const pickupMarkers = new Map();
const riderMarkers = new Map();
let trackingTimer = null;
let trackingRefreshInProgress = false;

function formatNaira(amount) {
  return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

function notify(message) {
  refs.toast.textContent = message;
  refs.toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => refs.toast.classList.remove("show"), 2800);
}

function hasCoordinates(location) {
  return location &&
    Number.isFinite(location.lat) &&
    Number.isFinite(location.lng) &&
    location.lat >= -90 &&
    location.lat <= 90 &&
    location.lng >= -180 &&
    location.lng <= 180;
}

function normalizedStatus(shipment) {
  return String(
    shipment.tracking && shipment.tracking.status
      ? shipment.tracking.status
      : shipment.status || "pending"
  ).toLowerCase();
}

function isDelivered(shipment) {
  return ["delivered", "completed", "complete"].includes(normalizedStatus(shipment));
}

function syncGateVisibility() {
  refs.trackerMainView.hidden = !orderState.hasPlacedOrder;
  refs.lockedGateBanner.hidden = orderState.hasPlacedOrder;
  if (!orderState.hasPlacedOrder) return;
  renderTrackerView();
  initializeMap();
  refreshTrackingUpdates();
}

async function initializeMap() {
  if (orderMap) {
    updateMapMarkers();
    return;
  }
  if (mapLoadPromise) return mapLoadPromise;

  mapLoadPromise = (async () => {
    try {
      if (!window.VelloraGoogleMaps) throw new Error("Google Maps loader is unavailable.");
      await window.VelloraGoogleMaps.load();
      orderMap = new google.maps.Map(refs.mapViewport, {
        center: orderState.order.dropoffCoordinates || josMapCenter,
        zoom: 14,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true
      });
      dropoffMarker = new google.maps.Marker({
        map: orderMap,
        title: "Delivery drop-off",
        label: "D"
      });
      updateMapMarkers();
      centerMapOnDelivery();
    } catch (error) {
      refs.locationStatus.textContent = error.message;
      refs.mapFooterText.textContent = "Configure Google Maps on the server to display delivery locations.";
      mapLoadPromise = null;
    }
  })();
  return mapLoadPromise;
}

function updateMapMarkers() {
  if (!orderMap) return;
  const order = orderState.order;
  if (hasCoordinates(order.dropoffCoordinates)) {
    dropoffMarker.setPosition(order.dropoffCoordinates);
  }

  const currentPickupIds = new Set();
  const currentRiderIds = new Set();
  let liveRiderCount = 0;

  for (const shipment of order.shipments) {
    const pickup = shipment.pickup;
    if (hasCoordinates(pickup)) {
      currentPickupIds.add(shipment.restaurantId);
      let marker = pickupMarkers.get(shipment.restaurantId);
      if (!marker) {
        marker = new google.maps.Marker({
          map: orderMap,
          position: pickup,
          title: `Pickup: ${shipment.restaurantName}`,
          label: "P"
        });
        pickupMarkers.set(shipment.restaurantId, marker);
      } else {
        marker.setPosition(pickup);
      }
    }

    const rider = shipment.tracking && shipment.tracking.rider;
    if (hasCoordinates(rider)) {
      currentRiderIds.add(shipment.trackingNumber);
      liveRiderCount += 1;
      let marker = riderMarkers.get(shipment.trackingNumber);
      if (!marker) {
        marker = new google.maps.Marker({
          map: orderMap,
          position: rider,
          title: `2Go courier for ${shipment.restaurantName}`,
          label: "R"
        });
        riderMarkers.set(shipment.trackingNumber, marker);
      } else {
        marker.setPosition(rider);
      }
    }
  }

  for (const [restaurantId, marker] of pickupMarkers) {
    if (!currentPickupIds.has(restaurantId)) {
      marker.setMap(null);
      pickupMarkers.delete(restaurantId);
    }
  }
  for (const [trackingNumber, marker] of riderMarkers) {
    if (!currentRiderIds.has(trackingNumber)) {
      marker.setMap(null);
      riderMarkers.delete(trackingNumber);
    }
  }

  refs.locationStatus.textContent = liveRiderCount
    ? `${liveRiderCount} live 2Go courier location${liveRiderCount === 1 ? "" : "s"} available.`
    : "Waiting for 2Go to provide courier coordinates.";
  refs.mapFooterText.textContent = "Map markers update from 2Go tracking responses.";
}

function centerMapOnDelivery() {
  if (!orderMap) return;
  const points = [];
  if (hasCoordinates(orderState.order.dropoffCoordinates)) points.push(orderState.order.dropoffCoordinates);
  for (const shipment of orderState.order.shipments) {
    if (hasCoordinates(shipment.pickup)) points.push(shipment.pickup);
    const rider = shipment.tracking && shipment.tracking.rider;
    if (hasCoordinates(rider)) points.push(rider);
  }
  if (!points.length) {
    orderMap.setCenter(josMapCenter);
    orderMap.setZoom(12);
    return;
  }
  if (points.length === 1) {
    orderMap.setCenter(points[0]);
    orderMap.setZoom(15);
    return;
  }
  const bounds = new google.maps.LatLngBounds();
  points.forEach((point) => bounds.extend(point));
  orderMap.fitBounds(bounds, 48);
}

function renderShipmentList() {
  refs.shipmentStatusList.replaceChildren();
  const order = orderState.order;
  if (!order.shipments.length) {
    const message = document.createElement("p");
    message.className = "shipment-status-message";
    message.textContent = order.logisticsMessage || "2Go delivery booking is not available for this order yet.";
    refs.shipmentStatusList.append(message);
    return;
  }

  for (const shipment of order.shipments) {
    const card = document.createElement("div");
    card.className = "shipment-status-item";
    const heading = document.createElement("strong");
    heading.textContent = shipment.restaurantName || "Restaurant delivery";
    const status = document.createElement("span");
    status.textContent = normalizedStatus(shipment).replace(/_/g, " ");
    const tracking = document.createElement("span");
    tracking.textContent = shipment.trackingNumber
      ? `Tracking: ${shipment.trackingNumber}`
      : shipment.message || "Tracking number not available";
    card.append(heading, status, tracking);
    if (shipment.trackingError) {
      const error = document.createElement("span");
      error.textContent = shipment.trackingError;
      card.append(error);
    }
    refs.shipmentStatusList.append(card);
  }
}

function renderTrackerView() {
  const order = orderState.order;
  refs.orderHeading.textContent = `Track Order ${order.id} from ${order.restaurantName}`;

  const deliveredCount = order.shipments.filter(isDelivered).length;
  const allBooked = order.shipments.length > 0 &&
    order.shipments.every((shipment) => shipment.trackingNumber);
  const anyMoving = order.shipments.some((shipment) =>
    ["picked_up", "in_transit", "out_for_delivery", "delivered", "completed"].includes(normalizedStatus(shipment))
  );
  const allDelivered = order.shipments.length > 0 && deliveredCount === order.shipments.length;
  const stageIndex = allDelivered ? 3 : anyMoving ? 2 : allBooked ? 1 : 0;
  const stepLabels = [
    "Payment verified",
    "2Go delivery booked",
    "Courier in transit",
    "Delivered"
  ];
  refs.orderStepper.innerHTML = stepLabels.map((label, index) => {
    const done = index < stageIndex || (index === stageIndex && stageIndex === 3);
    const current = index === stageIndex && stageIndex < 3;
    const className = done ? "step done" : current ? "step current" : "step";
    const meta = index === 0
      ? "Payment confirmed"
      : index === 1
        ? allBooked ? "Tracking numbers received" : "Waiting for 2Go"
        : index === 2
          ? anyMoving ? "Live status from 2Go" : "Waiting for courier update"
          : allDelivered ? "Delivery complete" : "Estimated";
    return `<div class="${className}"><div class="step-dot">${done ? "✓" : ""}</div><div class="step-title">${label}</div><div class="step-meta">${meta}</div></div>`;
  }).join("");

  if (allDelivered) {
    refs.etaPrimaryText.textContent = "All deliveries completed";
    refs.etaSecondaryText.textContent = `${deliveredCount} of ${order.shipments.length} deliveries delivered`;
  } else if (order.shipments.length) {
    refs.etaPrimaryText.textContent = `${deliveredCount} of ${order.shipments.length} deliveries completed`;
    refs.etaSecondaryText.textContent = order.logisticsMessage || "Live delivery status provided by 2Go";
  } else {
    refs.etaPrimaryText.textContent = "Delivery booking needs attention";
    refs.etaSecondaryText.textContent = order.logisticsMessage || "Contact Vellora support for help.";
  }

  const activeShipment = order.shipments.find((shipment) => shipment.tracking && shipment.tracking.rider);
  const rider = activeShipment && activeShipment.tracking.rider;
  refs.riderName.textContent = rider && rider.name ? rider.name : "Waiting for 2Go assignment";
  refs.riderMode.textContent = rider && rider.vehicle_type ? rider.vehicle_type : "2Go Bike";
  refs.riderRating.textContent = rider ? "Live" : "—";
  refs.riderTrips.textContent = activeShipment ? normalizedStatus(activeShipment).replace(/_/g, " ") : "No courier update";
  refs.riderNote.textContent = rider
    ? `Courier assigned to ${activeShipment.restaurantName}`
    : "Courier details appear when 2Go assigns a rider.";
  refs.riderPhoto.textContent = rider && rider.name
    ? rider.name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase()
    : "2G";

  renderShipmentList();
  const itemCount = order.items.reduce((total, item) => total + item.qty, 0);
  refs.summaryTitle.textContent = `${order.restaurantName} • ${itemCount} Items`;
  refs.summaryItems.replaceChildren();
  for (const item of order.items) {
    const row = document.createElement("div");
    row.className = "summary-row";
    const description = document.createElement("span");
    description.textContent = `${item.qty}x ${item.name}`;
    const price = document.createElement("span");
    price.textContent = formatNaira(item.price * item.qty);
    row.append(description, price);
    refs.summaryItems.append(row);
  }
  refs.deliveryAddressText.textContent = `Delivery to: ${order.deliveryAddress}`;
  refs.totalPaidText.textContent = `Total Paid: ${formatNaira(order.totalPaid)}`;
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  refs.themeIcon.textContent = isDark ? "☀" : "☾";
  refs.themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  refs.themeToggle.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
  localStorage.setItem("vellora-theme", theme);
}

refs.themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current === "dark" ? "light" : "dark");
});

function restoreVerifiedOrder(order) {
  if (!order || !Array.isArray(order.items) || order.items.length === 0) return false;
  const items = order.items.map((item) => ({
    qty: Number(item.quantity || item.qty),
    name: item.name,
    price: Number(item.price),
    restaurantId: item.restaurantId,
    restaurantName: item.restaurantName,
    restaurantAddress: item.restaurantAddress,
    pickupLat: Number(item.pickupLat),
    pickupLng: Number(item.pickupLng)
  }));
  if (items.some((item) =>
    typeof item.name !== "string" ||
    !Number.isFinite(item.price) ||
    item.price < 0 ||
    !Number.isInteger(item.qty) ||
    item.qty < 1
  )) return false;

  const pickupByRestaurant = new Map();
  for (const item of items) {
    if (
      typeof item.restaurantId === "string" &&
      typeof item.restaurantName === "string" &&
      hasCoordinates({ lat: item.pickupLat, lng: item.pickupLng })
    ) {
      pickupByRestaurant.set(item.restaurantId, {
        address: item.restaurantAddress || "",
        lat: item.pickupLat,
        lng: item.pickupLng
      });
    }
  }

  const bookings = order.logistics && Array.isArray(order.logistics.bookings)
    ? order.logistics.bookings
    : [];
  const shipments = bookings.map((booking) => ({
    restaurantId: booking.restaurantId,
    restaurantName: booking.restaurantName,
    status: booking.status,
    trackingNumber: booking.trackingNumber || "",
    message: booking.message || (order.logistics && order.logistics.message) || "",
    pickup: pickupByRestaurant.get(booking.restaurantId) || null,
    tracking: null,
    trackingError: ""
  }));

  orderState.order = {
    id: order.id,
    restaurantName: order.restaurantName || "Vellora Jos",
    deliveryAddress: order.deliveryAddress || "Jos",
    dropoffCoordinates: hasCoordinates({
      lat: Number(order.dropoffLat),
      lng: Number(order.dropoffLng)
    }) ? { lat: Number(order.dropoffLat), lng: Number(order.dropoffLng) } : null,
    totalPaid: Number(order.totalPaid) || 0,
    items,
    shipments,
    logisticsStatus: order.logistics && order.logistics.status
      ? order.logistics.status
      : "not_started",
    logisticsMessage: order.logistics && order.logistics.message
      ? order.logistics.message
      : ""
  };
  orderState.hasPlacedOrder = true;
  syncGateVisibility();
  return true;
}

async function refreshTrackingUpdates() {
  if (trackingRefreshInProgress || !orderState.hasPlacedOrder) return;
  const shipments = orderState.order.shipments.filter((shipment) => shipment.trackingNumber);
  if (!shipments.length) return;
  trackingRefreshInProgress = true;

  try {
    await Promise.all(shipments.map(async (shipment) => {
      if (isDelivered(shipment)) return;
      const response = await fetch(
        `/api/logistics/track?tracking_number=${encodeURIComponent(shipment.trackingNumber)}`
      );
      const payload = await response.json();
      if (!response.ok || payload.status !== "success" || !payload.data) {
        shipment.trackingError = payload.message || "2Go tracking is temporarily unavailable.";
        return;
      }
      shipment.tracking = payload.data;
      shipment.trackingError = "";
    }));
    renderTrackerView();
    updateMapMarkers();
  } catch (error) {
    console.error("Could not refresh 2Go tracking:", error.message);
    refs.locationStatus.textContent = "Could not refresh 2Go tracking. The page will retry.";
  } finally {
    trackingRefreshInProgress = false;
    clearTimeout(trackingTimer);
    if (orderState.order.shipments.some((shipment) =>
      shipment.trackingNumber && !isDelivered(shipment)
    )) {
      trackingTimer = setTimeout(refreshTrackingUpdates, 30000);
    }
  }
}

async function verifyPaystackCallback() {
  const params = new URLSearchParams(window.location.search);
  const reference = params.get("reference") || params.get("trxref");
  if (!reference) {
    try {
      const savedOrder = localStorage.getItem("vellora-last-paid-order");
      if (savedOrder && restoreVerifiedOrder(JSON.parse(savedOrder))) return;
    } catch (error) {
      console.error("Could not restore the last verified order:", error.message);
    }
    syncGateVisibility();
    return;
  }

  notify("Verifying your Paystack payment...");
  try {
    const response = await fetch(`/api/payments/verify?reference=${encodeURIComponent(reference)}`);
    const payload = await response.json();
    const pending = JSON.parse(sessionStorage.getItem("vellora-pending-payment") || "null");
    const amountMatches = !pending || payload.amount === pending.amount;

    if (!response.ok || !payload.verified || payload.currency !== "NGN" || !amountMatches) {
      orderState.hasPlacedOrder = false;
      syncGateVisibility();
      notify(payload.message || "Payment could not be confirmed. Please contact support if you were charged.");
      return;
    }

    const checkout = JSON.parse(sessionStorage.getItem("vellora-checkout") || "null");
    const metadataItems = Array.isArray(payload.metadata && payload.metadata.items)
      ? payload.metadata.items
      : [];
    const checkoutItems = Array.isArray(checkout && checkout.items) ? checkout.items : [];
    const items = (metadataItems.length ? metadataItems : checkoutItems).map((item) => ({
      quantity: item.quantity || item.qty,
      name: item.name,
      price: item.price,
      restaurantId: item.restaurantId,
      restaurantName: item.restaurantName,
      restaurantAddress: item.restaurantAddress,
      pickupLat: item.pickupLat,
      pickupLng: item.pickupLng
    }));
    const restaurantNames = [...new Set(items.map((item) => item.restaurantName).filter(Boolean))];
    const verifiedOrder = {
      id: `#${payload.reference}`,
      restaurantName: restaurantNames.length ? restaurantNames.join(" & ") : "Vellora Jos",
      deliveryAddress: payload.metadata.address || (checkout && checkout.location) || "Jos",
      dropoffLat: payload.metadata.dropoffLat,
      dropoffLng: payload.metadata.dropoffLng,
      totalPaid: payload.amount / 100,
      items,
      logistics: payload.logistics
    };

    if (!restoreVerifiedOrder(verifiedOrder)) {
      orderState.hasPlacedOrder = false;
      syncGateVisibility();
      notify("Payment was verified, but order details could not be loaded. Contact support with your payment reference.");
      return;
    }

    try {
      localStorage.setItem("vellora-last-paid-order", JSON.stringify(verifiedOrder));
    } catch (error) {
      console.error("Could not save the verified order on this device:", error.message);
    }
    sessionStorage.removeItem("vellora-pending-payment");
    notify(payload.logistics && payload.logistics.status === "created"
      ? `Payment verified. 2Go tracking is ready for ${payload.reference}.`
      : `Payment verified. Delivery status: ${payload.logistics && payload.logistics.status || "pending"}.`);
    window.history.replaceState({}, document.title, window.location.pathname);
  } catch (error) {
    orderState.hasPlacedOrder = false;
    syncGateVisibility();
    console.error("Paystack verification failed:", error.message);
    notify("Could not verify your payment. Refresh this page or contact support.");
  }
}

refs.zoomInBtn.addEventListener("click", () => {
  if (orderMap) orderMap.setZoom(orderMap.getZoom() + 1);
});

refs.zoomOutBtn.addEventListener("click", () => {
  if (orderMap) orderMap.setZoom(orderMap.getZoom() - 1);
});

refs.centerBtn.addEventListener("click", centerMapOnDelivery);

refs.helpSupportBtn.addEventListener("click", () => {
  notify("Contact Vellora support with your Paystack payment reference.");
});

refs.notifBellBtn.addEventListener("click", () => {
  const active = orderState.order.shipments.find((shipment) => shipment.tracking);
  notify(active
    ? `${active.restaurantName}: ${normalizedStatus(active).replace(/_/g, " ")}`
    : "No 2Go tracking update is available yet.");
});

refs.orderSearchInput.addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  if (!query) return;
  const order = orderState.order;
  const match = order.id.toLowerCase().includes(query) ||
    order.restaurantName.toLowerCase().includes(query) ||
    order.shipments.some((shipment) =>
      shipment.restaurantName.toLowerCase().includes(query) ||
      shipment.trackingNumber.toLowerCase().includes(query)
    );
  if (match) notify(`Order ${order.id} • ${order.restaurantName}`);
});

verifyPaystackCallback();
