const SETTINGS_STORAGE_KEY = 'vellora-settings';
const TIP_OPTIONS = [300, 500, 1000];
const OUTER_JOS_ZONES = ['Bukuru', 'Lamingo', 'Angwan Rukuba'];
const AVATAR_GRADIENTS = [
  'from-[#FF5A1F] to-[#B8320A]',
  'from-emerald-500 to-teal-700',
  'from-amber-500 to-orange-700',
  'from-indigo-500 to-violet-700'
];
const DEFAULT_SETTINGS = {
  firstName: 'Gamde-Ponzing',
  lastName: 'Valour',
  email: 'Ponman2000@gmail.com',
  phone: '+234 913 867 4816',
  language: 'English',
  district: 'Rayfield',
  street: 'Plot 14 Rayfield Golf Club Road',
  deliveryNotes: 'Call at the main compound gate; pack hot items separately',
  allowMultiKitchen: true,
  defaultTip: 500,
  outerZoneWarnings: true,
  orderNotifications: true,
  promoNotifications: true,
  avatarAccent: 0
};

let toastTimeout = null;
let selectedTip = DEFAULT_SETTINGS.defaultTip;
let avatarAccentIdx = DEFAULT_SETTINGS.avatarAccent;
let savedSettings = null;

function showToast(message) {
  const toast = document.getElementById('toastNotification');
  document.getElementById('toastMessage').textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.add('hidden'), 3200);
}

function normalizeSettings(value) {
  const settings = { ...DEFAULT_SETTINGS };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return settings;

  ['firstName', 'lastName', 'email', 'phone', 'street', 'deliveryNotes'].forEach((key) => {
    if (typeof value[key] === 'string') settings[key] = value[key];
  });
  if (['English', 'English (Nigeria)', 'Hausa'].includes(value.language)) {
    settings.language = value.language;
  }
  if (['Rayfield', 'Anglo-Jos', 'Bukuru', 'Terminus', 'Angwan Rukuba', 'Tudun Wada', 'Lamingo'].includes(value.district)) {
    settings.district = value.district;
  }
  ['allowMultiKitchen', 'outerZoneWarnings', 'orderNotifications', 'promoNotifications'].forEach((key) => {
    if (typeof value[key] === 'boolean') settings[key] = value[key];
  });
  if (TIP_OPTIONS.includes(Number(value.defaultTip))) settings.defaultTip = Number(value.defaultTip);
  if (Number.isInteger(value.avatarAccent)) {
    settings.avatarAccent = ((value.avatarAccent % AVATAR_GRADIENTS.length) + AVATAR_GRADIENTS.length) % AVATAR_GRADIENTS.length;
  }
  return settings;
}

function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    const settings = raw ? normalizeSettings(JSON.parse(raw)) : { ...DEFAULT_SETTINGS };
    const signedInEmail = localStorage.getItem('vellora-user-email');
    if (signedInEmail && signedInEmail.includes('@')) settings.email = signedInEmail;
    return settings;
  } catch (error) {
    console.error('Could not load saved settings:', error.message);
    showToast('Saved settings could not be loaded. Defaults are shown.');
    return { ...DEFAULT_SETTINGS };
  }
}

function updateProfileDisplay(settings) {
  const fullName = `${settings.firstName} ${settings.lastName}`.trim();
  const initials = `${settings.firstName.trim()[0] || ''}${settings.lastName.trim()[0] || ''}`.toUpperCase() || 'V';
  document.getElementById('profileDisplayName').textContent = fullName;
  document.getElementById('profileDisplayEmail').textContent = settings.email;
  document.getElementById('profileDisplayPhone').textContent = settings.phone;
  document.getElementById('avatarBadge').textContent = initials;
  document.getElementById('headerAvatarBadge').textContent = initials;
  document.getElementById('headerProfileName').textContent =
    `${settings.firstName} ${settings.lastName.trim()[0] || ''}.`.trim();
}

function updateSavedAddressDisplay(settings) {
  document.getElementById('savedAddressLabel').textContent = `Primary · ${settings.district}`;
  document.getElementById('savedAddressText').textContent =
    `${settings.street}, ${settings.district}, Jos, Plateau State`;
}

function applyAvatarAccent(index) {
  const badge = document.getElementById('avatarBadge');
  AVATAR_GRADIENTS.forEach((gradient) => {
    badge.classList.remove(...gradient.split(' '));
  });
  badge.classList.add(...AVATAR_GRADIENTS[index].split(' '));
}

function applySettings(settings) {
  document.getElementById('firstName').value = settings.firstName;
  document.getElementById('lastName').value = settings.lastName;
  document.getElementById('emailInput').value = settings.email;
  document.getElementById('phoneInput').value = settings.phone;
  document.getElementById('langSelect').value = settings.language;
  document.getElementById('districtSelect').value = settings.district;
  document.getElementById('streetInput').value = settings.street;
  document.getElementById('deliveryNotes').value = settings.deliveryNotes;
  document.getElementById('toggleConsolidation').checked = settings.allowMultiKitchen;
  document.getElementById('toggleZoneWarnings').checked = settings.outerZoneWarnings;
  document.getElementById('notificationOrderUpdates').checked = settings.orderNotifications;
  document.getElementById('notificationPromotions').checked = settings.promoNotifications;
  selectedTip = settings.defaultTip;
  avatarAccentIdx = settings.avatarAccent;
  selectDefaultTip(selectedTip, false);
  applyAvatarAccent(avatarAccentIdx);
  updateProfileDisplay(settings);
  updateSavedAddressDisplay(settings);
  updateZoneBadge();
}

function currentFormSettings() {
  return normalizeSettings({
    firstName: document.getElementById('firstName').value.trim(),
    lastName: document.getElementById('lastName').value.trim(),
    email: document.getElementById('emailInput').value.trim(),
    phone: document.getElementById('phoneInput').value.trim(),
    language: document.getElementById('langSelect').value,
    district: document.getElementById('districtSelect').value,
    street: document.getElementById('streetInput').value.trim(),
    deliveryNotes: document.getElementById('deliveryNotes').value.trim(),
    allowMultiKitchen: document.getElementById('toggleConsolidation').checked,
    defaultTip: selectedTip,
    outerZoneWarnings: document.getElementById('toggleZoneWarnings').checked,
    orderNotifications: document.getElementById('notificationOrderUpdates').checked,
    promoNotifications: document.getElementById('notificationPromotions').checked,
    avatarAccent: avatarAccentIdx
  });
}

function persistSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    savedSettings = settings;
  } catch (error) {
    console.error('Could not save settings:', error.message);
    showToast('Could not save settings on this device. Check browser storage and try again.');
    return false;
  }
  return true;
}

function persistPreference(key, value) {
  const updated = { ...savedSettings, [key]: value };
  if (!persistSettings(updated)) return false;
  return true;
}

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.classList.toggle('dark');
  const theme = isDark ? 'dark' : 'light';
  document.getElementById('sunIcon').classList.toggle('hidden', isDark);
  document.getElementById('moonIcon').classList.toggle('hidden', !isDark);
  document.getElementById('themeLabel').textContent = isDark ? 'Light Mode' : 'Dark Mode';
  const header = document.getElementById('topHeader');

  if (isDark) {
    header.classList.remove('border-gray-200', 'bg-white/90');
    header.classList.add('border-[#1E1E24]', 'bg-[#000000]/90');
  } else {
    header.classList.remove('border-[#1E1E24]', 'bg-[#000000]/90');
    header.classList.add('border-gray-200', 'bg-white/90');
  }

  try {
    localStorage.setItem('vellora-theme', theme);
  } catch (error) {
    console.error('Could not save the selected theme:', error.message);
    showToast('Theme changed for this visit, but could not be saved.');
  }
}

function switchSection(sectionKey, updateHash) {
  const section = document.getElementById(`section-${sectionKey}`);
  if (!section) {
    console.error(`Unknown settings section: ${sectionKey}`);
    return;
  }

  document.querySelectorAll('.settings-section').forEach((item) => {
    item.classList.toggle('hidden', item !== section);
  });
  document.querySelectorAll('.sidebar-btn').forEach((button) => {
    button.classList.toggle('active', button.dataset.nav === sectionKey);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (updateHash !== false && window.location.hash !== `#${sectionKey}`) {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${sectionKey}`);
  }
}

function restoreSectionFromHash() {
  const sectionKey = window.location.hash.slice(1);
  if (document.getElementById(`section-${sectionKey}`)) switchSection(sectionKey, false);
}

function cycleAvatarAccent() {
  avatarAccentIdx = (avatarAccentIdx + 1) % AVATAR_GRADIENTS.length;
  applyAvatarAccent(avatarAccentIdx);
  if (persistPreference('avatarAccent', avatarAccentIdx)) showToast('Avatar style saved.');
}

function updateZoneBadge() {
  const district = document.getElementById('districtSelect').value;
  const badge = document.getElementById('zoneFeeBadge');
  badge.hidden = !document.getElementById('toggleZoneWarnings').checked;
  if (badge.hidden) return;
  if (OUTER_JOS_ZONES.includes(district)) {
    badge.textContent = `Outer Jos area (${district}) · 2Go quote at checkout`;
    badge.className = 'rounded-full border border-amber-500/35 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400';
  } else {
    badge.textContent = 'Jos service area · 2Go quote at checkout';
    badge.className = 'rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400';
  }
}

function selectDefaultTip(amount, persist) {
  if (!TIP_OPTIONS.includes(Number(amount))) return;
  selectedTip = Number(amount);
  document.getElementById('selectedTipDisplay').textContent = `₦${selectedTip.toLocaleString('en-NG')}`;
  document.querySelectorAll('.tip-pill').forEach((button) => {
    const isSelected = Number(button.dataset.tip) === selectedTip;
    button.classList.toggle('border-2', isSelected);
    button.classList.toggle('border-[#FF5A1F]', isSelected);
    button.classList.toggle('bg-[#FF5A1F]/15', isSelected);
    button.classList.toggle('text-[#FF5A1F]', isSelected);
    button.classList.toggle('font-bold', isSelected);
    button.classList.toggle('border', !isSelected);
    button.classList.toggle('border-[#2C2C35]', !isSelected);
    button.classList.toggle('bg-[#141419]', !isSelected);
  });

  if (persist !== false && persistPreference('defaultTip', selectedTip)) {
    showToast('Default rider tip saved.');
  }
}

function saveSettings(event) {
  event.preventDefault();
  const settings = currentFormSettings();
  if (!settings.firstName || !settings.lastName || !settings.email || !settings.phone || !settings.street) {
    showToast('Complete the required profile and delivery fields before saving.');
    return;
  }
  if (!settings.email.includes('@')) {
    showToast('Enter a valid email address.');
    return;
  }
  if (!persistSettings(settings)) return;

  try {
    localStorage.setItem('vellora-user-email', settings.email);
  } catch (error) {
    console.error('Settings were saved, but the receipt email could not be updated:', error.message);
    updateProfileDisplay(settings);
    updateSavedAddressDisplay(settings);
    showToast('Settings saved, but the receipt email could not be updated on this device.');
    return;
  }
  updateProfileDisplay(settings);
  updateSavedAddressDisplay(settings);
  showToast(`Settings saved for ${settings.district}, Jos.`);
}

function resetFormChanges() {
  applySettings(savedSettings);
  showToast('Unsaved changes reverted.');
}

function editPrimaryAddress() {
  switchSection('profile');
  const streetInput = document.getElementById('streetInput');
  streetInput.focus();
}

function renderOrderHistory() {
  const container = document.getElementById('orderHistoryList');
  container.replaceChildren();

  let order;
  try {
    const raw = localStorage.getItem('vellora-last-paid-order');
    order = raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Could not load the saved verified order:', error.message);
    container.textContent = 'The saved order could not be loaded from this device.';
    return;
  }

  if (!order || !Array.isArray(order.items) || order.items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'text-sm text-zinc-400';
    empty.textContent = 'No verified orders are saved on this device yet.';
    container.append(empty);
    return;
  }

  const card = document.createElement('article');
  card.className = 'space-y-3';
  const reference = document.createElement('p');
  reference.className = 'font-mono text-sm font-bold text-[#FF5A1F]';
  reference.textContent = order.id || 'Verified order';
  const restaurants = document.createElement('p');
  restaurants.className = 'text-sm font-semibold';
  restaurants.textContent = order.restaurantName || 'Vellora Jos';
  const deliveryAddress = document.createElement('p');
  deliveryAddress.className = 'text-xs text-zinc-400';
  deliveryAddress.textContent = `Delivered to: ${order.deliveryAddress || 'Jos'}`;
  const items = document.createElement('p');
  items.className = 'text-xs text-zinc-400';
  items.textContent = `${order.items.length} item${order.items.length === 1 ? '' : 's'}`;
  const itemList = document.createElement('ul');
  itemList.className = 'space-y-1 text-xs text-zinc-400';
  order.items.forEach((item) => {
    const itemLine = document.createElement('li');
    const quantity = Number(item && (item.quantity || item.qty));
    itemLine.textContent = `${Number.isInteger(quantity) && quantity > 0 ? `${quantity}× ` : ''}${item && typeof item.name === 'string' ? item.name : 'Order item'}`;
    itemList.append(itemLine);
  });
  const total = document.createElement('p');
  total.className = 'text-sm font-bold';
  const totalPaid = Number(order.totalPaid);
  total.textContent = `Paid: ₦${(Number.isFinite(totalPaid) && totalPaid >= 0 ? totalPaid : 0).toLocaleString('en-NG')}`;
  const reorderButton = document.createElement('button');
  reorderButton.type = 'button';
  reorderButton.className = 'rounded-xl bg-[#FF5A1F] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#E64A12]';
  reorderButton.textContent = 'Reorder';
  reorderButton.addEventListener('click', () => reorderVerifiedOrder(order));
  card.append(reference, restaurants, deliveryAddress, items, itemList, total, reorderButton);
  container.append(card);
}

function reorderVerifiedOrder(order) {
  if (!Array.isArray(order.items) || order.items.length === 0 || order.items.some((item) => !item || typeof item !== 'object')) {
    showToast('This saved order cannot be reordered from the available details.');
    return;
  }
  const items = order.items.map((item) => ({
    restaurantId: item.restaurantId,
    restaurantName: item.restaurantName,
    restaurantAddress: item.restaurantAddress || `${item.restaurantName || 'Restaurant'}, Jos`,
    deliveryFee: 0,
    name: item.name,
    price: Number(item.price),
    quantity: Number(item.quantity || item.qty)
  }));
  const restaurantIds = new Set(items.map((item) => item.restaurantId));
  if (
    items.some((item) =>
      typeof item.restaurantId !== 'string' ||
      typeof item.restaurantName !== 'string' ||
      typeof item.name !== 'string' ||
      !Number.isFinite(item.price) ||
      item.price < 0 ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    ) ||
    restaurantIds.size > 3
  ) {
    showToast('This saved order cannot be reordered from the available details.');
    return;
  }

  try {
    sessionStorage.setItem('vellora-checkout', JSON.stringify({
      location: order.deliveryAddress || `${savedSettings.street}, ${savedSettings.district}, Jos`,
      items
    }));
    window.location.assign('payment.html');
  } catch (error) {
    console.error('Could not prepare the reorder:', error.message);
    showToast('Could not prepare checkout for this order. Please try again.');
  }
}

function saveNotificationPreference(key, checked) {
  if (persistPreference(key, checked)) showToast('Notification preference saved on this device.');
}

async function syncVerifiedIdentity() {
  try {
    const response = await fetch('/api/auth/session', { credentials: 'same-origin' });
    if (response.status === 401) {
      window.location.replace('/sign-in.html?next=%2Fsettings.html');
      return;
    }
    const payload = await response.json();
    if (!response.ok || !payload.user || typeof payload.user.email !== 'string') {
      throw new Error(payload.message || 'The verified account email could not be loaded.');
    }
    savedSettings = { ...savedSettings, email: payload.user.email };
    document.getElementById('emailInput').value = payload.user.email;
    updateProfileDisplay(savedSettings);
    try {
      localStorage.setItem('vellora-user-email', payload.user.email);
    } catch (error) {
      console.error('Could not cache the verified account email:', error.message);
    }
  } catch (error) {
    console.error('Could not load the authenticated account:', error.message);
    showToast('Could not confirm your account details. Reload this page and try again.');
  }
}

async function signOutFromSettings() {
  const button = document.getElementById('signOutButton');
  button.disabled = true;
  button.textContent = 'Signing out...';
  try {
    if (window.VelloraAuth) {
      await window.VelloraAuth.signOut();
    } else {
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) throw new Error('The app could not clear your sign-in session.');
    }
    window.location.replace('/sign-in.html');
  } catch (error) {
    console.error('Could not sign out:', error.message);
    button.disabled = false;
    button.textContent = 'Sign Out';
    showToast(error.message || 'Could not sign out. Please try again.');
  }
}

savedSettings = loadSavedSettings();
applySettings(savedSettings);
renderOrderHistory();
restoreSectionFromHash();
syncVerifiedIdentity();
window.addEventListener('hashchange', restoreSectionFromHash);
document.getElementById('notificationOrderUpdates').addEventListener('change', (event) => {
  saveNotificationPreference('orderNotifications', event.target.checked);
});
document.getElementById('notificationPromotions').addEventListener('change', (event) => {
  saveNotificationPreference('promoNotifications', event.target.checked);
});
document.getElementById('toggleZoneWarnings').addEventListener('change', updateZoneBadge);
