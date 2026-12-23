// Checkout State (NGN / Jos, Plateau State)
function loadSavedCheckoutPreferences() {
  try {
    const raw = localStorage.getItem('vellora-settings');
    if (!raw) return {};
    const settings = JSON.parse(raw);
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
      throw new Error('Saved account settings are invalid.');
    }
    return settings;
  } catch (error) {
    console.error('Could not load saved checkout preferences:', error.message);
    return {};
  }
}

const savedCheckoutPreferences = loadSavedCheckoutPreferences();
const savedDistricts = ['Rayfield', 'Anglo-Jos', 'Bukuru', 'Terminus', 'Angwan Rukuba', 'Tudun Wada', 'Lamingo'];
const savedTip = Number(savedCheckoutPreferences.defaultTip);
const savedName = [savedCheckoutPreferences.firstName, savedCheckoutPreferences.lastName]
  .filter((name) => typeof name === 'string' && name.trim())
  .join(' ');

const state = {
  subtotal: 12800,
  deliveryFee: 0,
  serviceAndTax: 1350,
  tip: [300, 500, 1000].includes(savedTip) ? savedTip : 500,
  discount: 0,
  promoCode: '',
  paymentMethod: 'paystack',
  deliverySpeed: 'standard',
  area: savedDistricts.includes(savedCheckoutPreferences.district) ? savedCheckoutPreferences.district : 'Rayfield',
  recipient: savedName || 'Gamde-Ponzing Valour',
  street: typeof savedCheckoutPreferences.street === 'string' && savedCheckoutPreferences.street.trim()
    ? savedCheckoutPreferences.street.trim()
    : 'Plot 14 Rayfield Golf Club Road',
  dropoffAddress: '',
  dropoffCoordinates: null,
  dropoffConfirmed: false,
  restaurantLocations: new Map(),
  deliveryQuotes: [],
  quoteStatus: 'pending',
  checkoutItems: [],
  phone: typeof savedCheckoutPreferences.phone === 'string' && savedCheckoutPreferences.phone.trim()
    ? savedCheckoutPreferences.phone.trim()
    : '+234 913 867 4816',
  note: typeof savedCheckoutPreferences.deliveryNotes === 'string'
    ? savedCheckoutPreferences.deliveryNotes
    : 'Call on arrival at the main compound gate; pack hot items separately',
  trackingTimer: null
};
let deliveryMap = null;
let deliveryGeocoder = null;
let dropoffMarker = null;
let pickupMarkers = [];
let suggestedDropoff = null;
let quoteRequestId = 0;
let dropoffSelectionId = 0;
let addressSuggestionId = 0;

const PROMO_CODES = {
  'JOSFIRST': { amount: 1500, label: '₦1,500 off first Jos order' },
  'CRAVE10': { amount: 1280, label: '₦1,280 off your food subtotal' }
};

function formatNGN(amount) {
  return '₦' + Math.max(0, Math.round(amount)).toLocaleString('en-NG');
}

function computeTotal() {
  return Math.max(0, state.subtotal + state.deliveryFee + state.serviceAndTax + state.tip - state.discount);
}

function loadCartForCheckout() {
  const saved = sessionStorage.getItem('vellora-checkout');
  if (!saved) return;

  try {
    const checkout = JSON.parse(saved);
    if (!Array.isArray(checkout.items) || checkout.items.length === 0) return;
    const items = checkout.items.filter((item) =>
      item &&
      typeof item.name === 'string' &&
      typeof item.restaurantName === 'string' &&
      typeof item.restaurantId === 'string' &&
      (typeof item.restaurantAddress === 'string' || typeof item.restaurantName === 'string') &&
      Number.isFinite(item.price) &&
      item.price >= 0 &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0 &&
      Number.isFinite(item.deliveryFee) &&
      item.deliveryFee >= 0
    );
    if (items.length !== checkout.items.length) return;

    state.checkoutItems = items;
    state.subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    state.deliveryFee = 0;

    const list = document.getElementById('checkoutItems');
    list.replaceChildren();
    for (const item of items) {
      const row = document.createElement('li');
      row.className = 'flex items-start justify-between gap-3 py-2.5';

      const details = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'font-medium';
      name.textContent = item.name;
      const restaurant = document.createElement('div');
      restaurant.className = 'text-xs text-zinc-400';
      restaurant.textContent = `${item.restaurantName} · Qty ${item.quantity}`;
      details.append(name, restaurant);

      const price = document.createElement('span');
      price.className = 'font-semibold';
      price.textContent = formatNGN(item.price * item.quantity);
      row.append(details, price);
      list.append(row);
    }

    const restaurantNames = [...new Set(items.map((item) => item.restaurantName))];
    if (typeof checkout.location === 'string' && checkout.location.trim()) {
      state.street = checkout.location.trim();
      document.getElementById('inputStreet').value = state.street;
      document.getElementById('displayStreetLine').textContent = getDeliveryAddress();
    }
    document.getElementById('checkoutItemsHeading').textContent =
      `Order Summary (${items.reduce((sum, item) => sum + item.quantity, 0)} items)`;
    document.getElementById('checkoutRestaurants').textContent = `${restaurantNames.join(' · ')} · Jos`;
  } catch (error) {
    console.error('Could not load saved checkout cart:', error);
  }
}

function renderSummary() {
  const total = computeTotal();
  document.getElementById('summarySubtotal').textContent = formatNGN(state.subtotal);
  document.getElementById('summaryZone').textContent = state.area;
  document.getElementById('summaryDelivery').textContent = formatNGN(state.deliveryFee);
  document.getElementById('summaryServiceTax').textContent = formatNGN(state.serviceAndTax);
  document.getElementById('summaryTip').textContent = formatNGN(state.tip);
  document.getElementById('summaryTotal').textContent = formatNGN(total);
  document.getElementById('placeOrderLabel').textContent = `Place Order (${formatNGN(total)})`;
  document.getElementById('transferExactAmount').textContent = formatNGN(total);

  const discountRow = document.getElementById('discountRow');
  if (state.discount > 0) {
    discountRow.classList.remove('hidden');
    discountRow.classList.add('flex');
    document.getElementById('summaryPromoCode').textContent = state.promoCode;
    document.getElementById('summaryDiscount').textContent = '-' + formatNGN(state.discount);
  } else {
    discountRow.classList.add('hidden');
    discountRow.classList.remove('flex');
  }

  updateUssdString(total);
  updatePlaceOrderEnabled();
}

function updatePlaceOrderEnabled() {
  const button = document.getElementById('placeOrderBtn');
  if (!button) return;
  button.disabled = state.quoteStatus !== 'ready' || !state.dropoffConfirmed;
}

async function getSignedInEmail() {
  const response = await fetch('/api/auth/session', { credentials: 'same-origin' });
  let payload = {};
  try {
    payload = await response.json();
  } catch (error) {
    if (response.ok) throw new Error('The sign-in service returned an unreadable response.');
  }
  if (!response.ok || !payload.user || typeof payload.user.email !== 'string') {
    throw new Error(payload.message || 'Sign in again before placing your order.');
  }
  return payload.user.email;
}

async function renderPaymentReceiptEmail() {
  const note = document.getElementById('paymentReceiptNote');
  try {
    const email = await getSignedInEmail();
    note.textContent = `Paystack receipt will be sent to ${email}`;
    note.classList.remove('hidden');
  } catch (error) {
    console.error('Could not load the authenticated receipt email:', error.message);
    note.classList.add('hidden');
  }
}

function getDeliveryAddress() {
  const parts = state.street.split(',').map((part) => part.trim()).filter(Boolean);
  const areaInput = document.getElementById('inputArea');
  const area = areaInput ? areaInput.value.trim() : state.area.trim();
  const normalizedParts = parts.map((part) => part.toLowerCase());
  if (area && !normalizedParts.includes(area.toLowerCase())) parts.push(area);
  if (!normalizedParts.includes('jos')) parts.push('Jos');
  if (!normalizedParts.includes('plateau state')) parts.push('Plateau State');
  if (!normalizedParts.includes('nigeria')) parts.push('Nigeria');
  return parts.join(', ');
}

function isJosCoordinate(location) {
  return location &&
    location.lat >= 9.3 &&
    location.lat <= 10.3 &&
    location.lng >= 8.4 &&
    location.lng <= 9.4;
}

const JOS_AREA_FALLBACK_LOCATIONS = {
  'Rayfield': { lat: 9.7628681, lng: 8.8404548 },
  'Anglo-Jos': { lat: 9.9035, lng: 8.8583 },
  'Bukuru': { lat: 9.7892, lng: 8.8711 },
  'Terminus': { lat: 9.9191, lng: 8.8771 },
  'Angwan Rukuba': { lat: 9.9700, lng: 8.8900 },
  'Tudun Wada': { lat: 9.8900, lng: 8.8600 },
  'Lamingo': { lat: 9.9530, lng: 8.9300 }
};

function getFallbackLocation(address) {
  const text = String(address || '').toLowerCase();
  const matchedArea = Object.keys(JOS_AREA_FALLBACK_LOCATIONS)
    .find((area) => text.includes(area.toLowerCase()));
  const area = matchedArea || state.area;
  return { ...JOS_AREA_FALLBACK_LOCATIONS[area] || JOS_AREA_FALLBACK_LOCATIONS.Rayfield };
}

function setDeliveryMapStatus(message) {
  document.getElementById('deliveryMapStatus').textContent = message;
}

async function loadGoogleMapsApi() {
  if (!window.VelloraGoogleMaps) throw new Error('Google Maps loader is unavailable.');
  await window.VelloraGoogleMaps.load();
}

function geocodeAddress(address) {
  return new Promise((resolve, reject) => {
    deliveryGeocoder.geocode({ address }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        resolve(results[0]);
      } else {
        reject(new Error(`Google Maps could not locate this address (${status}).`));
      }
    });
  });
}

function geocodeLocation(location) {
  return new Promise((resolve, reject) => {
    deliveryGeocoder.geocode({ location }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        resolve(results[0]);
      } else {
        reject(new Error(`Google Maps could not resolve the selected pin (${status}).`));
      }
    });
  });
}

function getUniqueRestaurants() {
  const restaurants = new Map();
  for (const item of state.checkoutItems) {
    if (!restaurants.has(item.restaurantId)) {
      restaurants.set(item.restaurantId, {
        restaurantId: item.restaurantId,
        restaurantName: item.restaurantName,
        restaurantAddress: item.restaurantAddress || `${item.restaurantName}, Jos, Plateau State, Nigeria`
      });
    }
  }
  return [...restaurants.values()];
}

async function geocodeRestaurantPickups() {
  const restaurants = getUniqueRestaurants();
  if (!restaurants.length) throw new Error('Your cart is empty.');

  for (const restaurant of restaurants) {
    let location;
    try {
      const result = await geocodeAddress(`${restaurant.restaurantAddress}, Jos, Plateau State, Nigeria`);
      location = {
        lat: result.geometry.location.lat(),
        lng: result.geometry.location.lng()
      };
    } catch (error) {
      location = getFallbackLocation(`${restaurant.restaurantAddress} ${restaurant.restaurantName}`);
      console.warn(`Using an approximate pickup location for ${restaurant.restaurantName}:`, error.message);
    }
    if (!isJosCoordinate(location)) {
      throw new Error(`Google Maps located ${restaurant.restaurantName} outside the Jos delivery area.`);
    }

    state.restaurantLocations.set(restaurant.restaurantId, {
      ...restaurant,
      ...location
    });
    pickupMarkers.push(new google.maps.Marker({
      map: deliveryMap,
      position: location,
      title: `Pickup: ${restaurant.restaurantName}`,
      label: 'P'
    }));
  }
}

function clearDeliveryQuote() {
  quoteRequestId += 1;
  state.deliveryFee = 0;
  state.deliveryQuotes = [];
  state.quoteStatus = 'pending';
  document.getElementById('deliveryQuoteStatus').textContent =
    'Confirm your map pin to calculate 2Go delivery.';
  renderSummary();
}

async function suggestDropoffFromAddress() {
  const suggestionId = ++addressSuggestionId;
  dropoffSelectionId += 1;
  clearDeliveryQuote();
  state.dropoffConfirmed = false;
  state.dropoffCoordinates = null;
  state.dropoffAddress = '';
  suggestedDropoff = null;
  document.getElementById('confirmSuggestedPinBtn').disabled = true;

  if (!deliveryGeocoder) return;
  setDeliveryMapStatus('Finding the address on Google Maps. Confirm the marker or move it to the correct entrance.');
  try {
    let result;
    let location;
    let address;
    let usingFallback = false;
    try {
      result = await geocodeAddress(getDeliveryAddress());
      location = {
        lat: result.geometry.location.lat(),
        lng: result.geometry.location.lng()
      };
      address = result.formatted_address;
    } catch (geocodeError) {
      location = getFallbackLocation(getDeliveryAddress());
      address = getDeliveryAddress();
      usingFallback = true;
      console.warn('Using an approximate drop-off pin because Google Geocoding is unavailable:', geocodeError.message);
    }
    if (suggestionId !== addressSuggestionId) return;
    if (!isJosCoordinate(location)) {
      throw new Error('The address is outside the Jos delivery area.');
    }
    suggestedDropoff = { ...location, address };
    if (!dropoffMarker) {
      dropoffMarker = new google.maps.Marker({
        map: deliveryMap,
        draggable: true,
        title: 'Delivery drop-off'
      });
      dropoffMarker.addListener('dragend', (event) => {
        selectDropoffLocation({ lat: event.latLng.lat(), lng: event.latLng.lng() });
      });
    }
    dropoffMarker.setPosition(location);
    deliveryMap.panTo(location);
    document.getElementById('confirmSuggestedPinBtn').disabled = false;
    setDeliveryMapStatus(usingFallback
      ? `Approximate pin for ${address}. Drag the marker or click the exact entrance, then confirm it.`
      : `Suggested pin: ${address}. Confirm it or select the exact spot on the map.`);
  } catch (error) {
    if (suggestionId !== addressSuggestionId) return;
    setDeliveryMapStatus(`${error.message} Select a valid drop-off point on the map.`);
  }
}

async function selectDropoffLocation(location, suggestedAddress) {
  if (!isJosCoordinate(location)) {
    setDeliveryMapStatus('Choose a delivery location inside the Jos service area.');
    return;
  }

  const selectionId = ++dropoffSelectionId;
  clearDeliveryQuote();
  state.dropoffCoordinates = { lat: location.lat, lng: location.lng };
  state.dropoffConfirmed = true;
  state.dropoffAddress = suggestedAddress || getDeliveryAddress();
  if (dropoffMarker) dropoffMarker.setPosition(location);
  document.getElementById('confirmSuggestedPinBtn').disabled = true;
  setDeliveryMapStatus('Pin selected. Confirming the address and getting 2Go quotes...');

  try {
    const result = await geocodeLocation(location);
    if (selectionId !== dropoffSelectionId) return;
    state.dropoffAddress = result.formatted_address;
    document.getElementById('displayStreetLine').textContent = state.dropoffAddress;
    setDeliveryMapStatus(`Delivery pin confirmed: ${state.dropoffAddress}`);
  } catch (error) {
    if (selectionId !== dropoffSelectionId) return;
    setDeliveryMapStatus(`${error.message} The selected coordinates will still be used.`);
  }

  if (selectionId !== dropoffSelectionId) return;
  await calculateDeliveryQuotes();
}

async function calculateDeliveryQuotes() {
  if (!state.dropoffConfirmed || !state.dropoffCoordinates) return;
  const requestId = ++quoteRequestId;
  const restaurants = getUniqueRestaurants();
  state.quoteStatus = 'loading';
  state.deliveryFee = 0;
  state.deliveryQuotes = [];
  document.getElementById('deliveryQuoteStatus').textContent =
    `Getting ${restaurants.length} 2Go bike quote${restaurants.length === 1 ? '' : 's'}...`;
  renderSummary();

  try {
    const quotes = [];
    for (const restaurant of restaurants) {
      const pickup = state.restaurantLocations.get(restaurant.restaurantId);
      if (!pickup) throw new Error(`Pickup location is unavailable for ${restaurant.restaurantName}.`);

      const response = await fetch('/api/logistics/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickup_lat: pickup.lat,
          pickup_lng: pickup.lng,
          dropoff_lat: state.dropoffCoordinates.lat,
          dropoff_lng: state.dropoffCoordinates.lng,
          vehicle_type: 'bike',
          parcel_type: 'perishable'
        })
      });
      const payload = await response.json();
      if (!response.ok || !Number.isFinite(payload.total_fare)) {
        throw new Error(payload.message || `2Go could not quote ${restaurant.restaurantName}.`);
      }
      quotes.push({
        restaurantId: restaurant.restaurantId,
        restaurantName: restaurant.restaurantName,
        totalFare: payload.total_fare,
        distanceKm: payload.distance_km,
        durationMinutes: payload.duration_minutes
      });
    }

    if (requestId !== quoteRequestId) return;
    state.deliveryQuotes = quotes;
    state.deliveryFee = quotes.reduce((total, quote) => total + quote.totalFare, 0);
    state.quoteStatus = 'ready';
    document.getElementById('deliveryQuoteStatus').textContent =
      `2Go delivery quote: ${formatNGN(state.deliveryFee)} for ${quotes.length} restaurant pickup${quotes.length === 1 ? '' : 's'}.`;
  } catch (error) {
    if (requestId !== quoteRequestId) return;
    state.deliveryFee = 0;
    state.deliveryQuotes = [];
    state.quoteStatus = 'error';
    document.getElementById('deliveryQuoteStatus').textContent = error.message;
  }
  renderSummary();
}

async function initializeDeliveryMap() {
  try {
    await loadGoogleMapsApi();
    deliveryMap = new google.maps.Map(document.getElementById('deliveryMap'), {
      center: { lat: 9.8965, lng: 8.8583 },
      zoom: 12,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true
    });
    deliveryGeocoder = new google.maps.Geocoder();
    deliveryMap.addListener('click', (event) => {
      selectDropoffLocation({
        lat: event.latLng.lat(),
        lng: event.latLng.lng()
      });
    });
    document.getElementById('confirmSuggestedPinBtn').addEventListener('click', () => {
      if (suggestedDropoff) {
        selectDropoffLocation(suggestedDropoff, suggestedDropoff.address);
      }
    });
    await geocodeRestaurantPickups();
    await suggestDropoffFromAddress();
  } catch (error) {
    state.quoteStatus = 'error';
    setDeliveryMapStatus(error.message);
    document.getElementById('deliveryQuoteStatus').textContent =
      'Configure Google Maps and 2Go keys on the server to calculate delivery.';
    renderSummary();
  }
}

// Theme Toggle (Pure-black #000000 default + Light Mode toggle)
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.classList.toggle('dark');
  const sunIcon = document.getElementById('sunIcon');
  const moonIcon = document.getElementById('moonIcon');
  const themeLabel = document.getElementById('themeLabel');
  const header = document.getElementById('topHeader');

  if (isDark) {
    sunIcon.classList.add('hidden');
    moonIcon.classList.remove('hidden');
    themeLabel.textContent = 'Light Mode';
    header.classList.remove('border-gray-200', 'bg-white/90');
    header.classList.add('border-[#1E1E24]', 'bg-[#000000]/90');
  } else {
    sunIcon.classList.remove('hidden');
    moonIcon.classList.add('hidden');
    themeLabel.textContent = 'Dark Mode';
    header.classList.remove('border-[#1E1E24]', 'bg-[#000000]/90');
    header.classList.add('border-gray-200', 'bg-white/90');
  }
}

// Step Indicator Sync
function setActiveStep(stepNum) {
  const s1 = document.getElementById('step1Indicator');
  const s2 = document.getElementById('step2Indicator');
  const s3 = document.getElementById('step3Indicator');

  [s1, s2, s3].forEach((el, idx) => {
    const n = idx + 1;
    el.classList.remove('border-[#FF5A1F]', 'bg-[#FF5A1F]/12', 'border-emerald-500/30', 'bg-emerald-500/10', 'opacity-80');
    if (n < stepNum) {
      el.classList.add('border-emerald-500/30', 'bg-emerald-500/10');
    } else if (n === stepNum) {
      el.classList.add('border-[#FF5A1F]', 'bg-[#FF5A1F]/12');
    } else {
      el.classList.add('opacity-80');
    }
  });
}

// Accordion Toggle
function toggleAccordion(sectionKey) {
  const body = document.getElementById(sectionKey + 'Body');
  const chevron = document.getElementById(sectionKey + 'Chevron');
  const isCollapsed = body.classList.toggle('collapsed');
  chevron.style.transform = isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)';
}

// Delivery Address Editor (Jos, Plateau State)
function toggleAddressEditor(forceOpen) {
  const form = document.getElementById('addrEditForm');
  const summary = document.getElementById('addrSummaryView');
  const label = document.getElementById('editAddrLabel');
  const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : form.classList.contains('hidden');

  if (shouldOpen) {
    form.classList.remove('hidden');
    summary.classList.add('hidden');
    label.textContent = 'Close';
    setActiveStep(1);
  } else {
    form.classList.add('hidden');
    summary.classList.remove('hidden');
    label.textContent = 'Edit';
  }
}

function syncDeliveryZoneFromArea() {
  state.area = document.getElementById('inputArea').value;
  state.street = document.getElementById('inputStreet').value.trim() || state.street;
  if (deliveryGeocoder) {
    suggestDropoffFromAddress();
  } else {
    clearDeliveryQuote();
  }
}

function saveAddress(event) {
  event.preventDefault();
  state.recipient = document.getElementById('inputName').value.trim() || state.recipient;
  state.phone = document.getElementById('inputPhone').value.trim() || state.phone;
  state.area = document.getElementById('inputArea').value;
  state.street = document.getElementById('inputStreet').value.trim() || state.street;
  state.note = document.getElementById('inputNote').value.trim() || state.note;

  document.getElementById('displayRecipient').textContent = state.recipient;
  document.getElementById('displayStreetLine').textContent = getDeliveryAddress();
  document.getElementById('displayPhone').textContent = state.phone;
  document.getElementById('displayNote').textContent = state.note;

  syncDeliveryZoneFromArea();
  toggleAddressEditor(false);
  setActiveStep(2);
}

// Payment Method Selection
function selectPaymentMethod(method) {
  state.paymentMethod = method;
  setActiveStep(2);

  document.querySelectorAll('.pay-tab').forEach(tab => {
    const isTarget = tab.id === 'tab-' + method;
    tab.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    tab.classList.toggle('border-2', isTarget);
    tab.classList.toggle('border-[#FF5A1F]', isTarget);
    tab.classList.toggle('bg-[#FF5A1F]/12', isTarget);
    tab.classList.toggle('text-[#FF5A1F]', isTarget);
    tab.classList.toggle('surface-subtle', !isTarget);
    tab.classList.toggle('border', !isTarget);
  });

  document.querySelectorAll('.pay-panel').forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== 'panel-' + method);
  });
}

function updateUssdString(totalAmount) {
  const prefix = document.getElementById('ussdBankSelect').value;
  const amt = Math.round(typeof totalAmount === 'number' ? totalAmount : computeTotal());
  document.getElementById('ussdCodePreview').textContent = `${prefix}${amt}#`;
}

// Card Input Formatting
document.getElementById('cardNumber').addEventListener('input', function (e) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
  e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
});

document.getElementById('cardExpiry').addEventListener('input', function (e) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
  e.target.value = digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits;
});

// Delivery Option Selection
function selectDeliveryOption(speed) {
  if (speed !== 'standard') return;
  state.deliverySpeed = speed;
  const stdEl = document.getElementById('opt-standard');
  const expEl = document.getElementById('opt-express');

  if (speed === 'express') {
    expEl.classList.remove('surface-subtle', 'border-[#2A2A32]');
    expEl.classList.add('border-[#FF5A1F]', 'bg-[#FF5A1F]/10');
    stdEl.classList.remove('border-[#FF5A1F]', 'bg-[#FF5A1F]/10');
    stdEl.classList.add('surface-subtle', 'border-[#2A2A32]');
  } else {
    stdEl.classList.remove('surface-subtle', 'border-[#2A2A32]');
    stdEl.classList.add('border-[#FF5A1F]', 'bg-[#FF5A1F]/10');
    expEl.classList.remove('border-[#FF5A1F]', 'bg-[#FF5A1F]/10');
    expEl.classList.add('surface-subtle', 'border-[#2A2A32]');
  }

}

// Promo Code Handler
function applyPromoCode() {
  const input = document.getElementById('promoInput');
  const feedback = document.getElementById('promoFeedback');
  const code = input.value.trim().toUpperCase();

  feedback.classList.remove('hidden', 'text-emerald-400', 'text-rose-400');

  if (!code) {
    state.discount = 0;
    state.promoCode = '';
    feedback.textContent = 'Enter a promo code such as JOSFIRST to apply a discount.';
    feedback.classList.add('text-rose-400');
    renderSummary();
    return;
  }

  if (PROMO_CODES[code]) {
    state.discount = PROMO_CODES[code].amount;
    state.promoCode = code;
    feedback.textContent = `Applied ${code}: ${PROMO_CODES[code].label}.`;
    feedback.classList.add('text-emerald-400');
  } else {
    state.discount = 0;
    state.promoCode = '';
    feedback.textContent = `"${code}" is not valid. Try JOSFIRST for ₦1,500 off.`;
    feedback.classList.add('text-rose-400');
  }

  renderSummary();
}

// Rider Tip Selection
function selectTip(value) {
  const customWrapper = document.getElementById('customTipWrapper');
  document.querySelectorAll('.tip-btn').forEach(btn => {
    const isSelected = String(btn.dataset.tip) === String(value);
    btn.classList.remove('border-2', 'border-[#FF5A1F]', 'bg-[#FF5A1F]/15', 'text-[#FF5A1F]', 'font-bold');
    btn.classList.add('surface-subtle', 'border', 'border-[#2B2B34]');
    if (isSelected) {
      btn.classList.remove('surface-subtle', 'border', 'border-[#2B2B34]');
      btn.classList.add('border-2', 'border-[#FF5A1F]', 'bg-[#FF5A1F]/15', 'text-[#FF5A1F]', 'font-bold');
    }
  });

  if (value === 'custom') {
    customWrapper.classList.remove('hidden');
    document.getElementById('customTipInput').focus();
    handleCustomTipInput();
  } else {
    customWrapper.classList.add('hidden');
    state.tip = Number(value);
    renderSummary();
  }
}

function handleCustomTipInput() {
  const val = parseInt(document.getElementById('customTipInput').value, 10);
  state.tip = Number.isNaN(val) || val < 0 ? 0 : val;
  renderSummary();
}

// Place Order & Open Confirmation + Tracking Modal
async function placeOrder() {
  const button = document.getElementById('placeOrderBtn');
  const originalLabel = document.getElementById('placeOrderLabel').textContent;
  if (state.quoteStatus !== 'ready' || !state.dropoffConfirmed || !state.dropoffCoordinates) {
    alert('Confirm your delivery pin and wait for the 2Go delivery quote before placing the order.');
    return;
  }
  button.disabled = true;
  document.getElementById('placeOrderLabel').textContent = 'Preparing Paystack payment...';

  try {
    if (window.VelloraAuth && window.VelloraAuth.ready) {
      await window.VelloraAuth.ready;
    }

    const email = await getSignedInEmail();

    const checkoutItems = state.checkoutItems.map((item) => {
      const pickup = state.restaurantLocations.get(item.restaurantId);
      if (!pickup) throw new Error(`Pickup location is unavailable for ${item.restaurantName}.`);
      return {
        ...item,
        restaurantAddress: pickup.restaurantAddress,
        pickupLat: pickup.lat,
        pickupLng: pickup.lng
      };
    });
    sessionStorage.setItem('vellora-pending-payment', JSON.stringify({
      amount: Math.round(computeTotal() * 100)
    }));
    const channelsByMethod = {
      paystack: ['card', 'bank', 'bank_transfer', 'ussd'],
      card: ['card'],
      transfer: ['bank', 'bank_transfer'],
      ussd: ['ussd']
    };

    const response = await fetch('/api/payments/initialize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.trim(),
        amount: computeTotal(),
        currency: 'NGN',
        channels: channelsByMethod[state.paymentMethod] || ['card', 'bank', 'bank_transfer', 'ussd'],
        metadata: {
          recipient: state.recipient,
          phone: state.phone,
          address: state.dropoffAddress || getDeliveryAddress(),
          dropoffLat: state.dropoffCoordinates.lat,
          dropoffLng: state.dropoffCoordinates.lng,
          deliverySpeed: state.deliverySpeed,
          paymentOption: state.paymentMethod,
          note: state.note,
          expectedAmount: Math.round(computeTotal() * 100),
          deliveryFeeKobo: Math.round(state.deliveryFee * 100),
          deliveryQuotes: state.deliveryQuotes,
          items: checkoutItems
        }
      })
    });

    const payload = await response.json();
    if (!response.ok || !payload.authorization_url) {
      throw new Error(payload.message || 'Could not initialize Paystack payment.');
    }

    window.location.assign(payload.authorization_url);
  } catch (error) {
    sessionStorage.removeItem('vellora-pending-payment');
    alert(error.message);
    button.disabled = false;
    document.getElementById('placeOrderLabel').textContent = originalLabel;
  }
}

function resetTrackingSteps() {
  document.getElementById('trackingStatusBadge').textContent = 'Payment Verified';
  const s2 = document.getElementById('track-step-2');
  const s3 = document.getElementById('track-step-3');
  s2.classList.add('opacity-65');
  s2.classList.remove('border-emerald-500/30', 'bg-emerald-500/10');
  s3.classList.add('opacity-65');
  s3.classList.remove('border-emerald-500/30', 'bg-emerald-500/10');
  document.getElementById('track-dot-2').innerHTML = '2';
  document.getElementById('track-dot-2').className = 'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-zinc-500 text-[11px] font-semibold';
  document.getElementById('track-dot-3').innerHTML = '3';
  document.getElementById('track-dot-3').className = 'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-zinc-500 text-[11px] font-semibold';
}

function activateTrackingStep(stepNum, badgeText) {
  const stepEl = document.getElementById('track-step-' + stepNum);
  const dotEl = document.getElementById('track-dot-' + stepNum);
  if (!stepEl || !dotEl) return;
  stepEl.classList.remove('opacity-65', 'surface-subtle', 'border-[#26262F]');
  stepEl.classList.add('border-emerald-500/30', 'bg-emerald-500/10');
  dotEl.innerHTML = '&#10003;';
  dotEl.className = 'flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[11px] font-bold text-black';
  document.getElementById('trackingStatusBadge').textContent = badgeText;
}

function closeOrderModal() {
  clearTimeout(state.trackingTimer);
  const modal = document.getElementById('orderModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  setActiveStep(2);
}

function handleBackClick(e) {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initializeSavedDeliveryDetails() {
  document.getElementById('inputName').value = state.recipient;
  document.getElementById('inputPhone').value = state.phone;
  document.getElementById('inputArea').value = state.area;
  document.getElementById('inputStreet').value = state.street;
  document.getElementById('inputNote').value = state.note;
  document.getElementById('displayRecipient').textContent = state.recipient;
  document.getElementById('displayPhone').textContent = state.phone;
  document.getElementById('displayNote').textContent = state.note;
  document.getElementById('displayStreetLine').textContent = getDeliveryAddress();
}

// Initial Render
initializeSavedDeliveryDetails();
loadCartForCheckout();
selectTip(String(state.tip));
renderSummary();
renderPaymentReceiptEmail();
initializeDeliveryMap();
