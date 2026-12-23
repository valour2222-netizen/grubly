function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3200);
}

function renderDashboard() {
  const restaurant = MenuStore.getActiveRestaurant();
  if (!restaurant) return;
  const items = MenuStore.getItems();
  const unavailable = items.filter(item => !item.available);

  document.getElementById("restaurantName").textContent = restaurant.name;
  document.getElementById("greeting").textContent = `Welcome to ${restaurant.name}`;
  document.getElementById("menuItemCount").textContent = items.length;
  document.getElementById("availableCount").textContent = items.filter(item => item.available).length;
  document.getElementById("unavailableCount").textContent = unavailable.length;
  document.getElementById("sectionCount").textContent = restaurant.menu.length;
  document.getElementById("todayDate").textContent = new Intl.DateTimeFormat("en", {
    weekday: "long", month: "short", day: "numeric"
  }).format(new Date()).toUpperCase();

  const unavailableList = document.getElementById("unavailableList");
  unavailableList.replaceChildren();
  if (!unavailable.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "All menu items are currently available to order.";
    unavailableList.appendChild(empty);
  } else {
    unavailable.forEach(item => {
      const row = document.createElement("a");
      row.className = "attention-row";
      row.href = `inventory.html?item=${encodeURIComponent(item.id)}`;
      const icon = document.createElement("span");
      icon.className = "attention-indicator is-out";
      icon.textContent = "×";
      const info = document.createElement("span");
      info.className = "attention-info";
      const name = document.createElement("strong");
      name.textContent = item.name;
      const section = document.createElement("small");
      section.textContent = item.section;
      info.append(name, section);
      const badge = document.createElement("span");
      badge.className = "badge badge-red";
      badge.textContent = "Unavailable";
      row.append(icon, info, badge);
      unavailableList.appendChild(row);
    });
  }

  const activityList = document.getElementById("activityList");
  activityList.replaceChildren();
  const activity = restaurant.activity || [];
  if (!activity.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Menu edits and availability changes will be recorded here.";
    activityList.appendChild(empty);
    return;
  }
  activity.slice(0, 8).forEach(entry => {
    const row = document.createElement("div");
    row.className = "activity-row";
    const marker = document.createElement("span");
    marker.className = "activity-marker";
    marker.textContent = "•";
    const details = document.createElement("span");
    details.className = "activity-details";
    const title = document.createElement("strong");
    title.textContent = entry.action;
    const detail = document.createElement("small");
    detail.textContent = entry.detail;
    details.append(title, detail);
    const time = document.createElement("time");
    const date = new Date(entry.at);
    time.dateTime = entry.at;
    time.textContent = Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en", {
      month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
    }).format(date);
    row.append(marker, details, time);
    activityList.appendChild(row);
  });
}

function renderRestaurantOptions(restaurants, selectedId) {
  const select = document.getElementById("restaurantSelect");
  select.replaceChildren();
  restaurants.forEach(restaurant => {
    const option = document.createElement("option");
    option.value = restaurant.restaurantId;
    option.textContent = restaurant.name;
    option.selected = restaurant.restaurantId === selectedId;
    select.appendChild(option);
  });
}

async function initializeDashboard() {
  await MenuStore.initialize();
  const restaurants = MenuStore.getRestaurants();
  const user = MenuStore.getUser();
  document.getElementById("userIdentity").textContent = user.email;
  const initials = String(user.name || user.email || "").split(/\s+/).slice(0, 2).map(name => name[0]).join("").toUpperCase();
  document.getElementById("userAvatar").textContent = initials || "BS";

  if (!restaurants.length) {
    document.getElementById("claimPanel").hidden = false;
    return;
  }
  document.getElementById("dashboardContent").hidden = false;
  renderRestaurantOptions(restaurants, MenuStore.getActiveRestaurant().restaurantId);
  document.getElementById("restaurantSelect").addEventListener("change", event => {
    MenuStore.setActiveRestaurant(event.target.value);
    renderDashboard();
  });
  renderDashboard();
  MenuStore.subscribe(renderDashboard);
}

document.getElementById("claimForm").addEventListener("submit", async event => {
  event.preventDefault();
  const error = document.getElementById("claimError");
  error.hidden = true;
  try {
    await MenuStore.claimRestaurant(new FormData(event.currentTarget).get("code"));
    window.location.reload();
  } catch (requestError) {
    error.textContent = requestError.message || "Could not claim this restaurant.";
    error.hidden = false;
  }
});

initializeDashboard().catch(error => showToast(error.message || "Could not load your restaurant menu."));
