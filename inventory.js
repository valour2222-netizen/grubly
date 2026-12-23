const menuDialog = document.getElementById("menuDialog");
const menuForm = document.getElementById("menuForm");
let selectedItemId = null;
let activeMode = "add";

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3200);
}

function formatNaira(amount) {
  return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
}

function addCell(row, value, className) {
  const cell = document.createElement("td");
  if (className) cell.className = className;
  cell.textContent = value;
  row.appendChild(cell);
  return cell;
}

function renderRestaurantOptions() {
  const restaurants = MenuStore.getRestaurants();
  const active = MenuStore.getActiveRestaurant();
  const select = document.getElementById("restaurantSelect");
  select.replaceChildren();
  restaurants.forEach(restaurant => {
    const option = document.createElement("option");
    option.value = restaurant.restaurantId;
    option.textContent = restaurant.name;
    option.selected = active && restaurant.restaurantId === active.restaurantId;
    select.appendChild(option);
  });
  if (active) document.getElementById("restaurantName").textContent = active.name;
}

function renderSectionOptions() {
  const sections = MenuStore.getActiveRestaurant().menu.map(section => section.section);
  const filter = document.getElementById("sectionFilter");
  const selectedFilter = filter.value;
  filter.replaceChildren(new Option("All sections", "All"));
  const dataList = document.getElementById("sectionOptions");
  dataList.replaceChildren();
  sections.forEach(section => {
    filter.add(new Option(section, section));
    const option = document.createElement("option");
    option.value = section;
    dataList.appendChild(option);
  });
  if (sections.includes(selectedFilter)) filter.value = selectedFilter;
}

function renderInventory() {
  const restaurant = MenuStore.getActiveRestaurant();
  if (!restaurant) return;
  const items = MenuStore.getItems();
  const query = document.getElementById("menuSearch").value.trim().toLowerCase();
  const sectionFilter = document.getElementById("sectionFilter").value;
  const availabilityFilter = document.getElementById("availabilityFilter").value;
  const filtered = items.filter(item => {
    const matchesText = [item.name, item.description, item.section].some(value => value.toLowerCase().includes(query));
    return matchesText &&
      (sectionFilter === "All" || item.section === sectionFilter) &&
      (availabilityFilter === "All" || (availabilityFilter === "available" ? item.available : !item.available));
  });

  const body = document.getElementById("menuTableBody");
  body.replaceChildren();
  filtered.forEach(item => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const nameButton = document.createElement("button");
    nameButton.type = "button";
    nameButton.className = "ingredient-name";
    nameButton.dataset.action = "details";
    nameButton.dataset.id = item.id;
    nameButton.textContent = item.name;
    nameCell.appendChild(nameButton);
    if (item.description) {
      const description = document.createElement("small");
      description.className = "ingredient-sku";
      description.textContent = item.description;
      nameCell.appendChild(description);
    }
    row.appendChild(nameCell);
    addCell(row, item.section);
    addCell(row, item.price === null ? item.priceLabel || "Price needed" : formatNaira(item.price), "stock-quantity");

    const statusCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `badge ${item.available ? "badge-green" : "badge-gray"}`;
    badge.textContent = item.available ? "Available" : "Unavailable";
    statusCell.appendChild(badge);
    row.appendChild(statusCell);

    const actionCell = document.createElement("td");
    actionCell.className = "row-action";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn-outline btn-sm";
    editButton.dataset.action = "edit";
    editButton.dataset.id = item.id;
    editButton.textContent = "Edit";
    actionCell.appendChild(editButton);
    row.appendChild(actionCell);
    body.appendChild(row);
  });
  document.getElementById("tableEmpty").hidden = filtered.length !== 0;
  document.getElementById("totalItemCount").textContent = items.length;
  document.getElementById("availableItemCount").textContent = items.filter(item => item.available).length;
  document.getElementById("unavailableItemCount").textContent = items.filter(item => !item.available).length;
  document.getElementById("menuSectionCount").textContent = restaurant.menu.length;
  renderSectionOptions();

  if (selectedItemId !== null) {
    const selected = items.find(item => item.id === selectedItemId);
    if (selected) renderDrawer(selected);
    else closeDrawer();
  }
}

function renderDrawer(item) {
  selectedItemId = item.id;
  document.getElementById("itemDrawer").hidden = false;
  document.getElementById("drawerName").textContent = item.name;
  document.getElementById("drawerSection").textContent = item.section;
  document.getElementById("drawerDescription").textContent = item.description || "No description added.";
  document.getElementById("drawerPrice").textContent = item.price === null ? item.priceLabel || "Price not set" : formatNaira(item.price);
  document.getElementById("availableToggle").checked = item.available;
}

function closeDrawer() {
  selectedItemId = null;
  document.getElementById("itemDrawer").hidden = true;
}

function openMenuDialog(mode, itemId) {
  activeMode = mode;
  selectedItemId = mode === "edit" ? itemId : null;
  const item = mode === "edit" ? MenuStore.getItem(itemId) : null;
  document.getElementById("dialogTitle").textContent = mode === "edit" ? "Edit menu item" : "Add menu item";
  document.getElementById("dialogEyebrow").textContent = mode === "edit" ? "UPDATE CUSTOMER MENU" : "NEW CUSTOMER MENU ITEM";
  document.getElementById("submitDialog").textContent = mode === "edit" ? "Save changes" : "Add to menu";
  document.getElementById("formError").hidden = true;
  menuForm.reset();
  menuForm.elements.name.value = item ? item.name : "";
  menuForm.elements.section.value = item ? item.section : "";
  menuForm.elements.description.value = item ? item.description : "";
  menuForm.elements.price.value = item && item.price !== null ? item.price : "";
  menuForm.elements.available.checked = item ? item.available : true;
  menuDialog.showModal();
  menuForm.elements.name.focus();
}

function showFormError(message) {
  const error = document.getElementById("formError");
  error.textContent = message;
  error.hidden = false;
}

function fillUserIdentity() {
  const user = MenuStore.getUser();
  document.getElementById("userIdentity").textContent = user.email;
  const initials = String(user.name || user.email).split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  document.getElementById("userAvatar").textContent = initials || "BS";
}

document.getElementById("menuSearch").addEventListener("input", renderInventory);
document.getElementById("sectionFilter").addEventListener("change", renderInventory);
document.getElementById("availabilityFilter").addEventListener("change", renderInventory);
document.getElementById("addItemButton").addEventListener("click", () => openMenuDialog("add"));
document.getElementById("closeDrawer").addEventListener("click", closeDrawer);
document.getElementById("editItemButton").addEventListener("click", () => {
  if (selectedItemId) openMenuDialog("edit", selectedItemId);
});
document.getElementById("deleteItemButton").addEventListener("click", async () => {
  if (!selectedItemId) return;
  const item = MenuStore.getItem(selectedItemId);
  if (!window.confirm(`Remove "${item.name}" from the customer menu?`)) return;
  try {
    await MenuStore.removeItem(selectedItemId);
    closeDrawer();
    renderInventory();
    showToast("Menu item removed.");
  } catch (error) {
    showToast(error.message || "Could not remove this menu item.");
  }
});
document.getElementById("availableToggle").addEventListener("change", async event => {
  if (!selectedItemId) return;
  try {
    await MenuStore.setAvailable(selectedItemId, event.target.checked);
    renderInventory();
    showToast(event.target.checked ? "Item is available in the customer app." : "Item is paused in the customer app.");
  } catch (error) {
    event.target.checked = !event.target.checked;
    showToast(error.message || "Could not update item availability.");
  }
});
document.getElementById("restaurantSelect").addEventListener("change", event => {
  MenuStore.setActiveRestaurant(event.target.value);
  closeDrawer();
  renderRestaurantOptions();
  renderInventory();
});
document.getElementById("cancelDialog").addEventListener("click", () => menuDialog.close());
document.getElementById("closeDialog").addEventListener("click", () => menuDialog.close());
menuDialog.addEventListener("click", event => {
  if (event.target === menuDialog) menuDialog.close();
});
menuDialog.addEventListener("close", () => {
  document.getElementById("formError").hidden = true;
});
document.getElementById("menuTableBody").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const item = MenuStore.getItem(button.dataset.id);
  if (button.dataset.action === "edit") openMenuDialog("edit", button.dataset.id);
  else renderDrawer(item);
});
menuForm.addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(menuForm);
  const details = {
    name: data.get("name"),
    section: data.get("section"),
    description: data.get("description"),
    price: data.get("price"),
    available: data.has("available")
  };
  try {
    if (activeMode === "edit") await MenuStore.updateItem(selectedItemId, details);
    else await MenuStore.addItem(details);
    menuDialog.close();
    renderRestaurantOptions();
    renderInventory();
    showToast(activeMode === "edit" ? "Menu item updated and published." : "Menu item added and published.");
  } catch (error) {
    showFormError(error.message || "Could not save this menu item.");
  }
});

async function initializeInventory() {
  await MenuStore.initialize();
  fillUserIdentity();
  if (!MenuStore.getRestaurants().length) {
    document.getElementById("claimPanel").hidden = false;
    return;
  }
  document.getElementById("menuContent").hidden = false;
  renderRestaurantOptions();
  const query = new URLSearchParams(window.location.search);
  if (query.get("filter") === "unavailable") document.getElementById("availabilityFilter").value = "unavailable";
  renderInventory();
  MenuStore.subscribe(() => {
    renderRestaurantOptions();
    renderInventory();
  });
  const requestedItem = query.get("item");
  if (requestedItem) {
    const item = MenuStore.getItems().find(entry => entry.id === requestedItem);
    if (item) renderDrawer(item);
  }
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

initializeInventory().catch(error => showToast(error.message || "Could not load your restaurant menu."));
