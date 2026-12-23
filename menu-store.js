(function () {
  const state = { restaurants: [], activeRestaurantId: null, user: null };
  const subscribers = new Set();
  const CATALOG = window.CRAVE_FETCH_RESTAURANTS || [];

  function normalizeMenu(menu, restaurantId) {
    if (!Array.isArray(menu)) throw new Error("The restaurant menu is invalid.");
    return menu.map((section, sectionIndex) => ({
      section: section.section,
      items: section.items.map((item, itemIndex) => ({
        id: typeof item.id === "string" && item.id ? item.id : `${restaurantId}-${sectionIndex}-${itemIndex}`,
        name: item.name,
        description: typeof item.description === "string" ? item.description : "",
        price: Number.isSafeInteger(item.price) && item.price >= 0 ? item.price : null,
        priceLabel: typeof item.priceLabel === "string" ? item.priceLabel : "",
        available: typeof item.available === "boolean"
          ? item.available
          : Number.isSafeInteger(item.price) && item.price >= 0
      }))
    }));
  }

  function getActiveRestaurant() {
    return state.restaurants.find(restaurant => restaurant.restaurantId === state.activeRestaurantId) || null;
  }

  function findItem(itemId) {
    const restaurant = getActiveRestaurant();
    if (!restaurant) throw new Error("Select a restaurant first.");
    for (const section of restaurant.menu) {
      const item = section.items.find(entry => entry.id === itemId);
      if (item) return { restaurant, section, item };
    }
    throw new Error("That menu item could not be found.");
  }

  async function request(url, options) {
    const response = await fetch(url, Object.assign({ credentials: "same-origin", cache: "no-store" }, options || {}));
    let payload = {};
    try {
      payload = await response.json();
    } catch (error) {
      if (response.ok) throw new Error("The server returned an unreadable menu response.");
    }
    if (response.status === 401) {
      const next = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      window.location.assign(`/sign-in.html?next=${encodeURIComponent(next)}`);
      throw new Error("Sign in is required to manage a restaurant.");
    }
    if (!response.ok) {
      const error = new Error(typeof payload.message === "string" ? payload.message : "The restaurant menu request failed.");
      error.status = response.status;
      throw error;
    }
    return payload;
  }

  async function saveMenu(menu, change) {
    const restaurant = getActiveRestaurant();
    if (!restaurant) throw new Error("Select a restaurant first.");
    const payload = await request("/api/merchant/menu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ restaurantId: restaurant.restaurantId, menu, change })
    });
    restaurant.menu = normalizeMenu(payload.menu, restaurant.restaurantId);
    restaurant.activity = Array.isArray(payload.activity) ? payload.activity : [];
    notify();
  }

  function notify() {
    subscribers.forEach(subscriber => subscriber());
  }

  window.MenuStore = {
    initialize: async function () {
      if (window.location.protocol === "file:") {
        throw new Error("Open BistroSync through the Crave Fetch server, not as a local file. Start the server and visit /bistrosync-admin-dashboard-v2/dashboard.html.");
      }
      const session = await request("/api/auth/session");
      if (!session.user || typeof session.user.userId !== "string") {
        throw new Error("Your signed-in account could not be verified.");
      }
      state.user = session.user;
      const payload = await request("/api/merchant/restaurants");
      if (!Array.isArray(payload.restaurants)) throw new Error("The server returned an invalid restaurant list.");
      state.restaurants = payload.restaurants.map(record => {
        const catalogRestaurant = CATALOG.find(restaurant => restaurant.id === record.restaurantId);
        const baseMenu = catalogRestaurant ? catalogRestaurant.menu : [];
        return {
          restaurantId: record.restaurantId,
          name: catalogRestaurant ? catalogRestaurant.name : record.restaurantId,
          menu: normalizeMenu(record.menu || baseMenu, record.restaurantId),
          activity: Array.isArray(record.activity) ? record.activity : []
        };
      });
      let savedSelection = null;
      try {
        savedSelection = sessionStorage.getItem("crave-fetch-managed-restaurant");
      } catch (error) {
        savedSelection = null;
      }
      state.activeRestaurantId = state.restaurants.some(item => item.restaurantId === savedSelection)
        ? savedSelection
        : state.restaurants.length ? state.restaurants[0].restaurantId : null;
      return state.restaurants;
    },

    claimRestaurant: async function (code) {
      await request("/api/merchant/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: String(code || "").trim() })
      });
    },

    getUser: () => state.user,
    getRestaurants: () => state.restaurants,
    getActiveRestaurant: getActiveRestaurant,
    getItems: function () {
      const restaurant = getActiveRestaurant();
      return restaurant ? restaurant.menu.flatMap(section => section.items.map(item => Object.assign({}, item, { section: section.section }))) : [];
    },
    getItem: function (id) {
      const found = findItem(id);
      return Object.assign({}, found.item, { section: found.section.section });
    },
    setActiveRestaurant: function (restaurantId) {
      if (!state.restaurants.some(restaurant => restaurant.restaurantId === restaurantId)) {
        throw new Error("You do not have access to that restaurant.");
      }
      state.activeRestaurantId = restaurantId;
      try {
        sessionStorage.setItem("crave-fetch-managed-restaurant", restaurantId);
      } catch (error) {
        console.error("Could not save the selected restaurant for this tab:", error.message);
      }
      notify();
    },
    subscribe: function (subscriber) {
      subscribers.add(subscriber);
      return () => subscribers.delete(subscriber);
    },

    addItem: async function (details) {
      const restaurant = getActiveRestaurant();
      if (!restaurant) throw new Error("Select a restaurant first.");
      const sectionName = details.section.trim();
      const price = Number(details.price);
      if (!details.name.trim() || !sectionName || !Number.isSafeInteger(price) || price < 0) {
        throw new Error("Enter a dish name, menu section, and whole-number price in Naira.");
      }
      const menu = normalizeMenu(restaurant.menu, restaurant.restaurantId);
      let section = menu.find(entry => entry.section.toLowerCase() === sectionName.toLowerCase());
      if (!section) {
        section = { section: sectionName, items: [] };
        menu.push(section);
      }
      const item = {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        name: details.name.trim(),
        description: String(details.description || "").trim(),
        price,
        available: Boolean(details.available)
      };
      section.items.push(item);
      await saveMenu(menu, { name: "Menu item added", detail: item.name });
      return item;
    },

    updateItem: async function (itemId, details) {
      const found = findItem(itemId);
      const sectionName = details.section.trim();
      const price = Number(details.price);
      if (!details.name.trim() || !sectionName || !Number.isSafeInteger(price) || price < 0) {
        throw new Error("Enter a dish name, menu section, and whole-number price in Naira.");
      }
      const menu = normalizeMenu(found.restaurant.menu, found.restaurant.restaurantId);
      const oldSection = menu.find(section => section.section === found.section.section);
      const itemIndex = oldSection.items.findIndex(item => item.id === itemId);
      const [item] = oldSection.items.splice(itemIndex, 1);
      if (!oldSection.items.length) menu.splice(menu.indexOf(oldSection), 1);
      let nextSection = menu.find(section => section.section.toLowerCase() === sectionName.toLowerCase());
      if (!nextSection) {
        nextSection = { section: sectionName, items: [] };
        menu.push(nextSection);
      }
      Object.assign(item, {
        name: details.name.trim(),
        description: String(details.description || "").trim(),
        price,
        available: Boolean(details.available)
      });
      nextSection.items.push(item);
      await saveMenu(menu, { name: "Menu item updated", detail: item.name });
      return item;
    },

    removeItem: async function (itemId) {
      const found = findItem(itemId);
      const menu = normalizeMenu(found.restaurant.menu, found.restaurant.restaurantId);
      const section = menu.find(entry => entry.section === found.section.section);
      section.items = section.items.filter(item => item.id !== itemId);
      if (!section.items.length) menu.splice(menu.indexOf(section), 1);
      await saveMenu(menu, { name: "Menu item removed", detail: found.item.name });
    },

    setAvailable: async function (itemId, available) {
      const found = findItem(itemId);
      const menu = normalizeMenu(found.restaurant.menu, found.restaurant.restaurantId);
      for (const section of menu) {
        const item = section.items.find(entry => entry.id === itemId);
        if (item) item.available = Boolean(available);
      }
      await saveMenu(menu, {
        name: available ? "Menu item available" : "Menu item paused",
        detail: found.item.name
      });
    }
  };
})();
