const CATEGORIES = [
  { id: "all", label: "All", emoji: "🍽️" },
  { id: "Burgers", label: "Burgers", emoji: "🍔" },
  { id: "Chicken & Grills", label: "Chicken & Grills", emoji: "🍗" },
  { id: "Pizza & Italian", label: "Pizza & Italian", emoji: "🍕" },
  { id: "Nigerian & Rice", label: "Nigerian & Rice", emoji: "🍲" },
  { id: "Shawarma & Wraps", label: "Shawarma & Wraps", emoji: "🌯" },
  { id: "Ice Cream & Bakery", label: "Ice Cream & Bakery", emoji: "🍨" },
  { id: "Café & Lounge", label: "Café & Lounge", emoji: "☕" }
];

const RESTAURANTS = [
  {
    id: "kilimanjaro",
    name: "Kilimanjaro Restaurant Jos",
    bannerClass: "banner-kilimanjaro",
    image: "images/images.png",
    categories: ["Nigerian & Rice", "Chicken & Grills", "Burgers", "Shawarma & Wraps"],
    cuisinesLabel: "Nigerian, Rice & Grills",
    rating: 4.8,
    reviews: "1.4k+ reviews",
    deliveryMin: 22,
    deliveryLabel: "20-30 min",
    freeDelivery: true,
    specialDeal: true,
    open24: false,
    deliveryFee: 0,
    deliveryFeeLabel: "Free Delivery",
    priceTier: "$$",
    promo: { text: "Kiligrill Combo", tone: "promo-amber" },
    verification: "partial",
    verificationLabel: "Official Site",
    address: "Old Airport Rd, Jos",
    phone: "0700 5454 3663",
    whatsapp: "0810 039 3579",
    website: "kilimanjaro-restaurants.com",
    websiteUrl: "https://kilimanjaro-restaurants.com",
    menuSource: {
      label: "Kilimanjaro official site",
      url: "https://kilimanjaro-restaurants.com",
      checkedAt: "2026-12-17"
    },
    notes: "The official site confirms Nigerian meals, rice, grills, shawarma, swallows, soups, pastries, and featured dishes. Prices below are from the supplied menu data; the public site does not show Jos prices.",
    menu: [
      {
        section: "Rice & Meals",
        items: [
          { name: "K-Jollof Rice", price: 2400 },
          { name: "Fried Rice", price: 2500 },
          { name: "Chinese Fried Rice", price: 2900 },
          { name: "Coconut Rice", price: 2600 },
          { name: "Beefy Rice", price: 2800 },
          { name: "White Rice & Stew", price: 2300 },
          { name: "White Rice + White Beans + Stew", price: 2600 },
          { name: "Adalu (Jollof Rice & Beans)", price: 2500 },
          { name: "Village Rice", price: 2700 },
          { name: "Yam Pottage", price: 2400 },
          { name: "Unripe Plantain Pottage", price: 2600 },
          { name: "Yam Fritters", price: 2200 },
          { name: "Pasta (Spaghetti)", price: 2200 },
          { name: "Egg Sauce", price: 1800 },
          { name: "Moi Moi (Leaf)", price: 1200 },
          { name: "Beans", price: 1800 },
          { name: "Fried Plantain (Dodo)", price: 1300 },
          { name: "Salad", price: 1400 }
        ]
      },
      {
        section: "Proteins",
        items: [
          { name: "Rotisserie Chicken (1/4)", price: 3200 },
          { name: "Breaded Chicken", price: 2600 },
          { name: "Fried Turkey", price: 4200 },
          { name: "Beef", price: 2200 },
          { name: "Beef Kebab", price: 2000 },
          { name: "Cow Head", price: 2700 },
          { name: "Hake Fish", price: 2900 },
          { name: "Rock Fish", price: 3400 },
          { name: "Gizdodo", price: 2800 }
        ]
      },
      {
        section: "Kiligrill & Quick Bites",
        items: [
          { name: "Chicken Shawarma", price: 3500 },
          { name: "Beef Shawarma", price: 3400 },
          { name: "Mixed-Grilled Shawarma", price: 4200 },
          { name: "Beef Burger", price: 3200 },
          { name: "Chicken Burger", price: 3100 },
          { name: "Toasties (Bread & Egg)", price: 1800 },
          { name: "Noodles & Egg", price: 2100 }
        ]
      },
      {
        section: "Swallows, Soups, Pastries & Combos",
        items: [
          { name: "Semovita", price: 1100 },
          { name: "Afang Soup", price: 2600 },
          { name: "Edikaikong Soup", price: 2700 },
          { name: "Meat Pie", price: 1100 },
          { name: "Chicken Pie", price: 1200 },
          { name: "Sausage Roll", price: 950 },
          { name: "Doughnut", price: 800 },
          { name: "Tea Buns", price: 750 },
          { name: "Family Loaf", price: 2200 },
          { name: "K-Jollof & Breaded Chicken", price: 4600 },
          { name: "Beans & Rock Fish", price: 4800 },
          { name: "Beans & Diced Plantain", price: 2900 },
          { name: "Beef Burger & Pet Drink", price: 3900 },
          { name: "Chicken Burger & Pet Drink", price: 3800 }
        ]
      }
    ]
  },
  {
    id: "chicken-republic",
    name: "Chicken Republic",
    bannerClass: "banner-republic",
    image: "images/images (1).png",
    categories: ["Chicken & Grills", "Burgers", "Shawarma & Wraps", "Nigerian & Rice"],
    cuisinesLabel: "Fried Chicken, Burgers & Meals",
    rating: 4.7,
    reviews: "1.9k+ reviews",
    deliveryMin: 20,
    deliveryLabel: "15-25 min",
    freeDelivery: true,
    specialDeal: true,
    open24: false,
    deliveryFee: 0,
    deliveryFeeLabel: "Free Delivery",
    priceTier: "$$",
    promo: { text: "Refuel Deal", tone: "promo-red" },
    verification: "partial",
    verificationLabel: "Branch Prices Vary",
    address: "Yakubu Gowon Way, Jos",
    phone: "Not listed in PDF",
    whatsapp: "—",
    website: "RepublicDash ordering",
    websiteUrl: "https://republicdash.app",
    menuSource: {
      label: "RepublicDash ordering site",
      url: "https://republicdash.app",
      checkedAt: "2026-12-17"
    },
    notes: "Online listings show that menu prices vary by branch and ordering channel. Prices below come from the supplied menu data and are not confirmed for the Jos branch.",
    menu: [
      {
        section: "Value Meals & Family / Pot Meals",
        items: [
          { name: "Refuel Meal (Chicken + Jollof/Fried/White Rice, Rice & Beans, or Spaghetti)", price: 2900 },
          { name: "Refuel Max", price: 3800 },
          { name: "Refuel Dodo Meal", price: 3200 },
          { name: "Refuel Spaghetti Meal", price: 2900 },
          { name: "Refuel Full Option (+ Coleslaw & Drink)", price: 4200 },
          { name: "Spicy Yam Meal", price: 3100 },
          { name: "Express Combo (Chicken + Chips + Drink)", price: 4400 },
          { name: "Citizens Meal", price: 3500 },
          { name: "Pot Lovers Meal", price: 7800 },
          { name: "Maxi Pot Lovers Meal", price: 11500 },
          { name: "Mega Pot Lovers Meal (10pcs Chicken + Sides)", price: 18500 },
          { name: "New Big Crew Meal", price: 14200 }
        ]
      },
      {
        section: "Chicken",
        items: [
          { name: "Soulfully Spiced Fried Chicken (1pc)", price: 1800 },
          { name: "Soulfully Spiced Fried Chicken (2pcs)", price: 3500 },
          { name: "Soulfully Spiced Fried Chicken (4pcs)", price: 6800 },
          { name: "Soulfully Spiced Fried Chicken (8pc Bucket)", price: 13200 },
          { name: "Quarter Rotisserie Chicken", price: 3400 },
          { name: "Quarter Rotisserie Meal", price: 4500 },
          { name: "Half Rotisserie Chicken (+ Chips/Meal)", price: 6900 },
          { name: "Full Rotisserie Chicken", price: 12500 },
          { name: "Chicken Salad", price: 3600 }
        ]
      },
      {
        section: "Burgers, Wraps & Sandwiches",
        items: [
          { name: "Single ChickWhizz", price: 2800 },
          { name: "Double ChickWhizz", price: 4100 },
          { name: "Original ChickWhizz Meal", price: 4200 },
          { name: "Chief Burger", price: 3100 },
          { name: "Double Chief Burger", price: 4400 },
          { name: "Chief Burger Meal", price: 4500 },
          { name: "WrapStar", price: 3300 },
          { name: "Chicken Shawarma (Original / Combo)", price: 3600 },
          { name: "Big Boyz Combo", price: 5400 },
          { name: "Big Whizz Meal", price: 5200 }
        ]
      },
      {
        section: "Sides, Pies & Desserts",
        items: [
          { name: "Smoky Jollof", price: 1800 },
          { name: "Fried Rice", price: 1900 },
          { name: "Caribbean Rice", price: 2100 },
          { name: "Stir-Fried Rice", price: 2100 },
          { name: "Spaghetti", price: 1700 },
          { name: "Regular/Large Chips", price: 1600 },
          { name: "Moin-Moin", price: 1100 },
          { name: "Coleslaw", price: 1000 },
          { name: "Pasta Salad", price: 1500 },
          { name: "Meat Pie", price: 1100 },
          { name: "Chicken Pie", price: 1200 },
          { name: "Pepper Sauce", price: 700 },
          { name: "Amma Jamma (Rodo / Shitor Sauce)", price: 850 },
          { name: "Republic Loaf", price: 1900 },
          { name: "Vanilla Ice Cream (Regular/Large)", price: 1500 },
          { name: "Soft Drinks", price: 800 }
        ]
      }
    ]
  },
  {
    id: "dominos-pizza",
    name: "Domino's Pizza - Jos",
    bannerClass: "banner-dominos",
    image: "images/images (2).png",
    categories: ["Pizza & Italian", "Chicken & Grills", "Ice Cream & Bakery"],
    cuisinesLabel: "Pizza, Breads & Wings",
    rating: 4.8,
    reviews: "1.1k+ reviews",
    deliveryMin: 25,
    deliveryLabel: "25-35 min",
    freeDelivery: false,
    specialDeal: true,
    open24: false,
    deliveryFee: 1200,
    deliveryFeeLabel: "₦1,200 Deliv.",
    priceTier: "$$$",
    promo: { text: "2 for 1 Tuesday", tone: "promo-red" },
    verification: "partial",
    verificationLabel: "Official Site",
    address: "British America Junction (Buruku Bye Pass), Jos",
    phone: "0908 888 9999",
    whatsapp: "—",
    website: "dominos.ng",
    websiteUrl: "https://www.dominos.ng/pages/order/menu#!/menu/category/viewall/",
    menuSource: {
      label: "Domino's Nigeria online menu",
      url: "https://www.dominos.ng/pages/order/menu#!/menu/category/viewall/",
      checkedAt: "2026-12-17"
    },
    notes: "The official Nigeria site publishes a national menu; it says current prices, offers, and availability are shown after selecting an ordering location. Prices below are from the supplied menu data and are not confirmed as current Jos prices.",
    menu: [
      {
        section: "Pizzas (Smallie, Medium, Large, Chairman)",
        items: [
          { name: "Margherita", price: 5200 },
          { name: "Veggie Supreme", price: 6100 },
          { name: "Pepperoni", price: 6500 },
          { name: "BBQ Beef", price: 6400 },
          { name: "BBQ Meatball", price: 6600 },
          { name: "MeatZZa", price: 7400 },
          { name: "BBQ Chicken", price: 6500 },
          { name: "Chicken Supreme", price: 6900 },
          { name: "Chicken Suya", price: 6700 },
          { name: "Southern Style BBQ Chicken", price: 6600 },
          { name: "Chicken Tikka", price: 6800 },
          { name: "Naija Fiesta", price: 6600 },
          { name: "Shawarma Pizza", price: 6900 },
          { name: "ExtrAvaganZZa", price: 7600 },
          { name: "BBQ Suya Mix Grill", price: 7200 },
          { name: "BBQ Mega Meat", price: 7800 },
          { name: "Half & Half", price: 7100 }
        ]
      },
      {
        section: "Breads, Sides, Chicken & Desserts",
        items: [
          { name: "Plain Breadsticks", price: 2400 },
          { name: "Cheesy Breadsticks", price: 3200 },
          { name: "Cheesy Chicken Suya Bread", price: 3800 },
          { name: "Cheesy Grilled Chicken Bread", price: 3800 },
          { name: "Cheesy Sausage Bread", price: 3600 },
          { name: "Calzone (BBQ, Pizza, or Suya sauce)", price: 4500 },
          { name: "Potato Wedges", price: 2900 },
          { name: "Plain Sausage Roll", price: 1400 },
          { name: "250g Rice with Wings or Roast Chicken", price: 5500 },
          { name: "Chicken Wings (4pcs / 6pcs)", price: 4400 },
          { name: "Chicken Kickers", price: 4200 },
          { name: "Roasted Chicken", price: 5800 },
          { name: "Dipping Sauces (BBQ, Marinara, Pepper, Shawarma, Hot Sweet Chilli, Choco Fudge, Sweet Icing)", price: 900 },
          { name: "Choco Lava Cake", price: 2800 },
          { name: "Brownie", price: 2600 },
          { name: "Melted Choco Pocket", price: 2700 },
          { name: "CinnaStix", price: 2900 },
          { name: "16oz Cold Stone Ice Cream tubs", price: 5600 }
        ]
      }
    ]
  },
  {
    id: "cold-stone-creamery",
    name: "Cold Stone Creamery - Jos",
    bannerClass: "banner-coldstone",
    image: "images/images (7).jpg",
    categories: ["Ice Cream & Bakery"],
    cuisinesLabel: "Ice Cream, Cakes & Shakes",
    rating: 4.9,
    reviews: "980+ reviews",
    deliveryMin: 20,
    deliveryLabel: "15-25 min",
    freeDelivery: true,
    specialDeal: false,
    open24: false,
    deliveryFee: 0,
    deliveryFeeLabel: "Free Delivery",
    priceTier: "$$$",
    promo: { text: "Love It Upgrade", tone: "promo-amber" },
    verification: "partial",
    verificationLabel: "Online Catalog",
    address: "British America Road, Jos",
    phone: "0908 888 9999",
    whatsapp: "—",
    website: "coldstonecreamery.ng",
    websiteUrl: "https://coldstonecreamery.ng",
    menuSource: {
      label: "Cold Stone Creamery Nigeria online ordering",
      url: "https://coldstonecreamery.ng",
      checkedAt: "2026-12-17"
    },
    notes: "The official Nigeria site supports online ordering and lists branch-specific availability. Prices below are from the supplied menu data and are not confirmed as current Jos prices.",
    menu: [
      {
        section: "Plain Ice Cream & Ready to Love Flavors",
        items: [
          { name: "French Vanilla", price: 2800 },
          { name: "Sweet Cream", price: 2800 },
          { name: "Cake Batter", price: 2900 },
          { name: "Coffee", price: 2900 },
          { name: "Mint", price: 2900 },
          { name: "Strawberry", price: 2900 },
          { name: "Chocolate", price: 2900 },
          { name: "Cookies n Creamery", price: 3400 },
          { name: "Sweet Cream Baileys", price: 3800 }
        ]
      },
      {
        section: "Signature Creations",
        items: [
          { name: "Founder's Favorite", price: 4200 },
          { name: "Cheesecake Fantasy", price: 4300 },
          { name: "Cookie Doughn't You Want Some", price: 4400 },
          { name: "Oreo Overload", price: 4300 },
          { name: "Birthday Cake Remix", price: 4300 },
          { name: "Dark Chocolate Devotion", price: 4400 },
          { name: "Cookie Mintster", price: 4300 },
          { name: "Mint Mint Chocolate Chocolate Chip", price: 4400 },
          { name: "All Lovin' No Oven", price: 4200 },
          { name: "That's How I Roll", price: 4300 }
        ]
      },
      {
        section: "Cakes, Cupcakes, Waffles & Shakes",
        items: [
          { name: "Birthday Cake (8 inch)", price: 24500 },
          { name: "Midnight Delight Cake", price: 25000 },
          { name: "Pinacolada Cake", price: 24500 },
          { name: "Strawberry Passion Cake", price: 24500 },
          { name: "Cupcakes (Cake Batter Deluxe, Double Chocolate Devotion, Sweet Cream)", price: 3200 },
          { name: "Plain Waffle", price: 2200 },
          { name: "Dipped Waffle", price: 2900 },
          { name: "Coated Waffle", price: 3200 },
          { name: "Hotdog", price: 2600 },
          { name: "Oh Fudge Shake", price: 4100 },
          { name: "Milk & Oreo Cookies Shake", price: 4200 },
          { name: "Savory Strawberry Shake", price: 4100 },
          { name: "Create Your Own Shake", price: 4300 },
          { name: "Water & Sodas", price: 900 }
        ]
      }
    ]
  },
  {
    id: "southern-fried-chicken",
    name: "Southern Fried Chicken",
    bannerClass: "banner-sfc",
    image: "images/images (6).jpg",
    categories: ["Chicken & Grills", "Burgers", "Shawarma & Wraps", "Ice Cream & Bakery"],
    cuisinesLabel: "Chicken, Burgers & Wraps",
    rating: 4.5,
    reviews: "620+ reviews",
    deliveryMin: 24,
    deliveryLabel: "20-30 min",
    freeDelivery: false,
    specialDeal: true,
    open24: false,
    deliveryFee: 1000,
    deliveryFeeLabel: "₦1,000 Deliv.",
    priceTier: "$$",
    promo: { text: "One Piece = Peace", tone: "promo-red" },
    verification: "verified",
    verificationLabel: "Verified Menu",
    address: "16 Ahmadu Bello Way, Jos",
    phone: "0909 292 4444",
    whatsapp: "—",
    website: "—",
    notes: "This brand menu comes from the supplied data; verify the items and prices with the Jos branch before ordering.",
    menu: [
      {
        section: "Burgers & Wraps",
        items: [
          { name: "After Burger (Piri Piri)", price: 3600 },
          { name: "Chicken Fillet in a Bun", price: 3200 },
          { name: "Cheesy Fillet Burger", price: 3500 },
          { name: "1/4 Pound Beef Burger", price: 3400 },
          { name: "1/2 Pound Beef Burger", price: 4600 },
          { name: "Spicy BBQ Chicken Shawarma", price: 3500 },
          { name: "SFC Wrap (Chicken + Cheese)", price: 3400 },
          { name: "Mega Wrap", price: 4300 }
        ]
      },
      {
        section: "Chicken, Combos, Kids, Salads & Desserts",
        items: [
          { name: "Southern Fried Chicken Pieces", price: 2100 },
          { name: "Chicken Nuggets", price: 2900 },
          { name: "French Fries / Chips", price: 1700 },
          { name: "Shawarma + Fries + Drink Combo", price: 5200 },
          { name: "Kids Meals (Drumstick / Nuggets / Cheeseburger + Fries + Drink)", price: 3900 },
          { name: "Grilled Chicken Caesar Salad", price: 3500 },
          { name: "Low Cal Honey Mustard Grilled Chicken Salad", price: 3500 },
          { name: "Ice Cream", price: 1600 }
        ]
      }
    ]
  },
  {
    id: "simmer-restaurant",
    name: "Simmer Restaurant",
    bannerClass: "banner-simmer",
    image: "images/images (2).jpg",
    categories: ["Nigerian & Rice", "Pizza & Italian", "Burgers", "Café & Lounge", "Ice Cream & Bakery"],
    cuisinesLabel: "Bistro, Grills & Cocktails",
    rating: 4.7,
    reviews: "540+ reviews",
    deliveryMin: 28,
    deliveryLabel: "25-35 min",
    freeDelivery: false,
    specialDeal: true,
    open24: false,
    deliveryFee: 1200,
    deliveryFeeLabel: "₦1,200 Deliv.",
    priceTier: "$$$",
    promo: { text: "Sweet November Bistro", tone: "promo-amber" },
    verification: "partial",
    verificationLabel: "Partial Menu",
    address: "Gold and Base (beside Eliel Event Centre), Jos",
    phone: "0916 389 1140",
    whatsapp: "0916 389 1140",
    website: "mysimmer.com",
    websiteUrl: "https://mysimmer.com/menu/",
    menuSource: {
      label: "Simmer official menu page",
      url: "https://mysimmer.com/menu/",
      checkedAt: "2026-12-17"
    },
    notes: "The official menu page is online but blocked from inspection during research. The listed dishes and prices remain the partial menu from the supplied data; confirm current availability and prices with the restaurant.",
    menu: [
      {
        section: "Confirmed Signature Items (PDF)",
        items: [
          { name: "Egusi Soup (with swallow)", price: 4800 },
          { name: "Jollof Rice & Chicken Sauce", price: 4500 },
          { name: "Full English Breakfast", price: 6800 },
          { name: "Classic Beef Burger", price: 4900 },
          { name: "Lamb Chops", price: 8900 },
          { name: "Margherita Pizza", price: 6400 },
          { name: "Sandwiches", price: 3600 },
          { name: "Pastries", price: 1800 },
          { name: "Sizzling Brownies & Cream", price: 3900 },
          { name: "Brewed Coffees", price: 2400 },
          { name: "Cocktails & Wine", price: 5500 }
        ]
      }
    ]
  },
  {
    id: "kwilas-cuisine",
    name: "Kwila's Cuisine",
    bannerClass: "banner-kwila",
    image: "images/images (1).jpg",
    categories: ["Nigerian & Rice", "Chicken & Grills"],
    cuisinesLabel: "Noodles, Platters & Grills",
    rating: 4.6,
    reviews: "410+ reviews",
    deliveryMin: 26,
    deliveryLabel: "25-35 min",
    freeDelivery: true,
    specialDeal: false,
    open24: false,
    deliveryFee: 0,
    deliveryFeeLabel: "Free Delivery",
    priceTier: "$$",
    promo: { text: "Dine-In & Delivery", tone: "promo-green" },
    verification: "partial",
    verificationLabel: "Partial Menu",
    address: "Yakubu Gowon Way (opp. Tilley Gyado House), Jos",
    phone: "0707 290 7802",
    whatsapp: "wa.me/message/DXSRNKOMDPX7K1",
    website: "—",
    notes: "Confirmed items from WhatsApp catalog in PDF (Mon-Sat 8:30am-8:30pm, Sun 3pm-9pm).",
    menu: [
      {
        section: "Confirmed Items (WhatsApp Catalog)",
        items: [
          { name: "Singaporean Noodles", price: 4200 },
          { name: "Stir-Fried Spaghetti", price: 3600 },
          { name: "Mongolian Beef", price: 5400 },
          { name: "Grilled/Prepared Catfish", price: 7500 },
          { name: "Assorted Rice & Protein Platter", price: 6200 }
        ]
      }
    ]
  },
  {
    id: "barcardi-restaurant",
    name: "Barcardi Restaurant and Café",
    bannerClass: "banner-barcardi",
    image: "images/images.jpg",
    categories: ["Pizza & Italian", "Nigerian & Rice", "Café & Lounge"],
    cuisinesLabel: "Pasta, Steaks & Café",
    rating: 4.6,
    reviews: "330+ reviews",
    deliveryMin: 30,
    deliveryLabel: "25-35 min",
    freeDelivery: false,
    specialDeal: false,
    open24: false,
    deliveryFee: 1300,
    deliveryFeeLabel: "₦1,300 Deliv.",
    priceTier: "$$$",
    promo: { text: "Café & Lounge", tone: "promo-amber" },
    verification: "partial",
    verificationLabel: "Partial Menu",
    address: "11 Dan Daura Rd, Jos",
    phone: "0808 098 7830",
    whatsapp: "—",
    website: "—",
    notes: "Confirmed items from review notes in PDF; no public digital menu.",
    menu: [
      {
        section: "Confirmed Items (Review Notes)",
        items: [
          { name: "Pasta Bolognese", price: 4900 },
          { name: "Fried Prawns", price: 6800 },
          { name: "Seafood Soup", price: 6200 },
          { name: "Steaks", price: 8500 },
          { name: "Beef Dishes", price: 5200 },
          { name: "Chinese Rice", price: 4400 },
          { name: "Fried Rice", price: 3800 },
          { name: "Mashed Potatoes", price: 2400 },
          { name: "French Fries", price: 2000 },
          { name: "Pancakes", price: 2900 },
          { name: "Specialty Coffees", price: 2500 }
        ]
      }
    ]
  },
  {
    id: "karisa-ristorante",
    name: "KARISA RISTORANTE",
    bannerClass: "banner-karisa",
    categories: ["Pizza & Italian", "Ice Cream & Bakery"],
    cuisinesLabel: "Italian Pasta & Artisanal Pizza",
    rating: 4.7,
    reviews: "290+ reviews",
    deliveryMin: 27,
    deliveryLabel: "25-35 min",
    freeDelivery: false,
    specialDeal: true,
    open24: false,
    deliveryFee: 1200,
    deliveryFeeLabel: "₦1,200 Deliv.",
    priceTier: "$$$",
    promo: { text: "Italian Kitchen", tone: "promo-red" },
    verification: "partial",
    verificationLabel: "Partial Menu",
    address: "#5 Yakubu Gowon Way (Korinjoh House), Jos",
    phone: "0806 607 0828",
    whatsapp: "—",
    website: "—",
    notes: "Confirmed items from review notes in PDF; no public digital menu.",
    menu: [
      {
        section: "Confirmed Items (Review Notes)",
        items: [
          { name: "Signature Italian Pasta Dish", price: 5400 },
          { name: "Artisanal Pizza", price: 6900 },
          { name: "Tiramisu", price: 3600 },
          { name: "Italian Dessert", price: 3200 }
        ]
      }
    ]
  },
  {
    id: "jws-cuisines",
    name: "JW's Cuisines",
    bannerClass: "banner-jws",
    image: "images/images (5).jpg",
    categories: ["Nigerian & Rice", "Chicken & Grills", "Burgers"],
    cuisinesLabel: "Rice, Grills & Fusion",
    rating: 4.5,
    reviews: "275+ reviews",
    deliveryMin: 30,
    deliveryLabel: "25-40 min",
    freeDelivery: false,
    specialDeal: false,
    open24: false,
    deliveryFee: 1400,
    deliveryFeeLabel: "₦1,400 Deliv.",
    priceTier: "$$",
    promo: { text: "Rayfield Grill", tone: "promo-amber" },
    verification: "partial",
    verificationLabel: "Menu (Feb 2026)",
    address: "Rayfield, Jos",
    phone: "0802 095 2104",
    whatsapp: "—",
    website: "jwscuisines.com",
    websiteUrl: "https://jwscuisines.com/menu",
    menuSource: {
      label: "JW's Cuisines official menu flyer",
      url: "https://jwscuisines.com/menu",
      checkedAt: "2026-12-17"
    },
    notes: "Transcribed from the two-page menu flyer on the official website. The prices are from the published flyer and may have changed; confirm with the restaurant before ordering.",
    menu: [
      {
        section: "African Dishes",
        items: [
          { name: "Jollof Rice (Big)", price: 2500 },
          { name: "Moi Moi", price: 1200 },
          { name: "Geeze Dodo", price: 3800 },
          { name: "Beans and Dodo", price: 3500 },
          { name: "Paloma (Yam Porridge with Dried Fish & Shrimps)", price: 4500 },
          { name: "Weng Rice (JW's Signature Creation)", price: 4300 },
          { name: "White Rice, Veg & Stew", price: 4000 },
          { name: "White Rice, Beans & Stew", price: 3000 },
          { name: "Asun", price: 3800 },
          { name: "Noodles & Egg", price: 3000 },
          { name: "Chips & Egg", price: 4000 },
          { name: "Chips", price: 3500 },
          { name: "Fried Yam & Egg", price: 3000 },
          { name: "Potatoes Casserole", price: 3500 },
          { name: "Boiled Plantain & Sauce", price: 4000 },
          { name: "Boiled Yam & Sauce", price: 3300 },
          { name: "Boiled Yam & Egg Sauce", price: 3800 },
          { name: "Beans Porridge", price: 2400 },
          { name: "White Rice & Stew", price: 3000 },
          { name: "Fried Yam", price: 3000 }
        ]
      },
      {
        section: "Continental",
        items: [
          { name: "Oriental Fried Rice with Seafood", price: 3700 },
          { name: "Fried Rice (Big)", price: 2500 },
          { name: "Oriental Fried Rice (Big)", price: 3200 },
          { name: "Chinese Fried Rice", price: 4300 },
          { name: "Chinese Fried Rice Without Seafood", price: 5200 },
          { name: "Beef Fried Rice", price: 3700 },
          { name: "Coconut Fried Rice", price: 4200 },
          { name: "Special Spaghetti (Sausage and Beef Mix)", price: 4700 },
          { name: "Spaghetti in Tomato Sauce with Meatballs", price: 4200 },
          { name: "Spaghetti Bolognese", price: 4200 },
          { name: "Chicken Galash", price: 4800 },
          { name: "Baked Potatoes & Fish (Croaker/Catfish)", price: 8000 },
          { name: "Baked Potatoes with Veggies", price: 6000 },
          { name: "White Spaghetti and Stew", price: 3000 }
        ]
      },
      {
        section: "Grills",
        items: [
          { name: "Grilled Croaker", price: 13000 },
          { name: "Grilled Tilapia with Chips & Cole Slaw", price: 16000 },
          { name: "Grilled Catfish", price: 13000 }
        ]
      },
      {
        section: "Proteins",
        items: [
          { name: "Croaker Fish", priceLabel: "₦4,000–₦5,000" },
          { name: "Chicken (1/8)", price: 3000 },
          { name: "Chicken (1/6)", price: 3600 },
          { name: "Chicken (1/4)", priceLabel: "₦4,000–₦4,500" },
          { name: "Goat Meat", price: 1500 },
          { name: "Beef", price: 1000 },
          { name: "Catfish", priceLabel: "₦4,000–₦5,000" }
        ]
      },
      {
        section: "Soups",
        items: [
          { name: "Egusi Soup", price: 3000 },
          { name: "Vegetable Soup", price: 3000 },
          { name: "Bitter Leaf Soup", price: 3000 },
          { name: "Ogbono Soup", price: 3000 },
          { name: "Ewedu & Palm Oil Stew", price: 2000 },
          { name: "Soup Without Swallow (1 litre)", price: 4000 },
          { name: "Soup Without Swallow (half litre)", price: 2000 }
        ]
      },
      {
        section: "Pepper Soups",
        items: [
          { name: "Cowtail/Cow Leg Mix Pepper Soup", price: 4500 },
          { name: "Offal Pepper Soup", price: 4500 },
          { name: "Goat Meat Pepper Soup", price: 4000 },
          { name: "Chicken Pepper Soup", price: 5000 },
          { name: "Fresh Catfish Pepper Soup", price: 5000 }
        ]
      },
      {
        section: "Swallows",
        items: [
          { name: "Pounded Yam/Poundo", price: 1200 },
          { name: "Semovita", price: 1200 },
          { name: "Wheat Meal", price: 1200 },
          { name: "Eba", price: 1200 },
          { name: "Acha", price: 1200 },
          { name: "Amala", price: 1200 }
        ]
      },
      {
        section: "Snacks",
        items: [
          { name: "Chicken Burger", price: 4500 },
          { name: "Beef Burger", price: 4000 },
          { name: "Chicken Shawarma", price: 5000 },
          { name: "Beef Shawarma", price: 4000 },
          { name: "Club Sandwich", price: 2500 },
          { name: "Samosa", price: 800 },
          { name: "Spring Roll", price: 800 },
          { name: "Meat Pie", price: 1500 },
          { name: "Doughnut", price: 800 },
          { name: "Banana Bread", price: 4000 },
          { name: "Chicken Kabab", price: 2500 },
          { name: "Pizza", price: 15000 },
          { name: "Fish Roll", price: 1000 },
          { name: "Sausage Roll", price: 1000 },
          { name: "Beef Kabab", price: 2500 },
          { name: "Chocolate Banana Bread", price: 4500 },
          { name: "Double Chocolate Banana Bread", price: 5000 },
          { name: "Slice Cake", priceLabel: "₦2,500–₦3,000" }
        ]
      },
      {
        section: "Breakfast Package",
        items: [
          { name: "Coffee (Normal & Decaf)", price: 1000 },
          { name: "Ginger Tea & Lemon Tea with Honey", price: 2500 },
          { name: "Lipton/Top Tea with Cream", price: 1000 },
          { name: "Plain Lipton/Top Tea", price: 1000 },
          { name: "Green Tea", price: 1000 },
          { name: "Plain Coffee", price: 1000 },
          { name: "Coffee with Cream", price: 1500 }
        ]
      },
      {
        section: "Salads",
        items: [
          { name: "Stir-Fried Veggies", price: 2500 },
          { name: "Chicken Salad", price: 4500 },
          { name: "Green Salad", price: 2300 },
          { name: "Cole Slaw", price: 1500 },
          { name: "Garden Salad", price: 4000 }
        ]
      },
      {
        section: "Sauces",
        items: [
          { name: "Shredded Chicken Sauce", price: 3500 },
          { name: "Shredded Beef Sauce", price: 3500 }
        ]
      },
      {
        section: "Extra Toppings",
        items: [
          { name: "Lime Lemon", price: 500 },
          { name: "Extra Cream", price: 500 },
          { name: "Ketchup", price: 500 },
          { name: "Pepper Sauce", price: 800 },
          { name: "Extra Sausage", price: 500 },
          { name: "Cheese", price: 1500 },
          { name: "Seafood", price: 2000 },
          { name: "Meatballs", price: 1500 }
        ]
      },
      {
        section: "Fresh Juice",
        items: [
          { name: "Orange Juice", price: 1500 },
          { name: "Watermelon Juice", price: 1500 },
          { name: "Pineapple Juice", price: 4500 },
          { name: "Watermelon with Pineapple Mix", price: 2000 }
        ]
      },
      {
        section: "Ice Cream",
        items: [
          { name: "Ice Cream (450 ml)", price: 2500 },
          { name: "Ice Cream (900 ml)", price: 4500 }
        ]
      },
      {
        section: "Cool Slow",
        items: [
          { name: "Cool Slow (320 ml)", price: 4500 },
          { name: "Cool Slow (460 ml)", price: 6000 }
        ]
      },
      {
        section: "Drinks",
        items: [
          { name: "Veletta (Big)", price: 7000 },
          { name: "Veletta (Small)", price: 3500 },
          { name: "Hollandia", price: 2000 },
          { name: "Peak Yoghurt (Big)", price: 2000 },
          { name: "Chamdor", price: 7000 },
          { name: "Pure Heaven", price: 6000 },
          { name: "Pulpy (Big)", price: 1700 },
          { name: "Pulpy (Small)", price: 850 },
          { name: "Schweppes Can", price: 700 },
          { name: "Fayrouz Can", price: 700 },
          { name: "Amstel Malt", price: 700 },
          { name: "Chi Active", price: 2000 },
          { name: "Chi Exotic", price: 2000 },
          { name: "Sosa (Big)", price: 1500 },
          { name: "Sosa (Small)", price: 750 },
          { name: "Chapman", price: 2500 },
          { name: "Team Bitter Lemon", price: 500 },
          { name: "Pepsi", price: 500 },
          { name: "Mirinda", price: 500 },
          { name: "Matina", price: 800 },
          { name: "Fearless", price: 700 }
        ]
      },
      {
        section: "Packs",
        items: [
          { name: "Normal Pack", price: 150 },
          { name: "Classic Pack", price: 300 }
        ]
      },
    ]
  },
  {
    id: "baba-put",
    name: "Baba Put Restaurant and Grills",
    bannerClass: "banner-babaput",
    image: "images/images (3).jpg",
    categories: ["Nigerian & Rice", "Chicken & Grills"],
    cuisinesLabel: "Swallows, Soups & Evening Grills",
    rating: 4.4,
    reviews: "215+ reviews",
    deliveryMin: 32,
    deliveryLabel: "30-40 min",
    freeDelivery: false,
    specialDeal: false,
    open24: false,
    deliveryFee: 1100,
    deliveryFeeLabel: "₦1,100 Deliv.",
    priceTier: "$",
    promo: { text: "Ring Road Grills", tone: "promo-amber" },
    verification: "uncertain",
    verificationLabel: "Category Estimate",
    address: "Tudun Wada, Ring Road, Jos (Next Level Hangout, Opp. Jofemba Fueling Station)",
    phone: "0902 397 0141 / 0813 328 8681",
    whatsapp: "—",
    website: "—",
    notes: "No online menu in PDF; general category estimates only.",
    menu: [
      {
        section: "General Category Estimates (Uncertain Menu)",
        items: [
          { name: "Nigerian Swallow & Local Soup", price: 2400 },
          { name: "Rice & Stew Plate", price: 2200 },
          { name: "Evening Grilled Meat / Fish", price: 4500 }
        ]
      }
    ]
  },
  {
    id: "treasure-lounge",
    name: "Treasure Lounge and Grills",
    bannerClass: "banner-treasure",
    categories: ["Chicken & Grills", "Café & Lounge"],
    cuisinesLabel: "Grilled Fish, Suya & Lounge",
    rating: 4.3,
    reviews: "185+ reviews",
    deliveryMin: 35,
    deliveryLabel: "30-45 min",
    freeDelivery: false,
    specialDeal: true,
    open24: true,
    deliveryFee: 1300,
    deliveryFeeLabel: "₦1,300 Deliv.",
    priceTier: "$$",
    promo: { text: "Open 24 Hrs", tone: "promo-green" },
    verification: "uncertain",
    verificationLabel: "Category Estimate",
    address: "Plot 9259 Yingi Road, Jos (24 hrs)",
    phone: "0816 741 6791",
    whatsapp: "—",
    website: "—",
    notes: "No online menu in PDF; unverified directory listing & category estimate.",
    menu: [
      {
        section: "General Category Estimates (Uncertain Menu)",
        items: [
          { name: "Grilled Fish", price: 6500 },
          { name: "Suya / Barbecue Meats", price: 3500 },
          { name: "Peppered Proteins", price: 4200 },
          { name: "Small Chops Platter", price: 4800 },
          { name: "Lounge Drinks", price: 1800 }
        ]
      }
    ]
  },
  {
    id: "retin-kitchen",
    name: "Retin Kitchen",
    bannerClass: "banner-retin",
    image: "images/images (4).jpg",
    categories: ["Nigerian & Rice", "Chicken & Grills"],
    cuisinesLabel: "Home-Style Nigerian Meals",
    rating: 4.4,
    reviews: "160+ reviews",
    deliveryMin: 28,
    deliveryLabel: "25-35 min",
    freeDelivery: true,
    specialDeal: false,
    open24: false,
    deliveryFee: 0,
    deliveryFeeLabel: "Free Delivery",
    priceTier: "$",
    promo: { text: "Homemade Dishes", tone: "promo-green" },
    verification: "uncertain",
    verificationLabel: "Category Estimate",
    address: "Rayfield, Jos",
    phone: "0904 374 4366",
    whatsapp: "—",
    website: "—",
    notes: "No online menu in PDF; daytime home-style category estimate.",
    menu: [
      {
        section: "General Category Estimates (Uncertain Menu)",
        items: [
          { name: "Daytime Rice Dish & Protein", price: 2500 },
          { name: "Homemade Nigerian Soup & Swallow", price: 2600 },
          { name: "Assorted Protein Portion", price: 2200 }
        ]
      }
    ]
  },
  {
    id: "shawarma-and-grills",
    name: "Shawarma & Grills",
    bannerClass: "banner-shawarma",
    image: "images/images (8).jpg",
    categories: ["Shawarma & Wraps", "Chicken & Grills"],
    cuisinesLabel: "Shawarma & Barbecue Fish",
    rating: 4.5,
    reviews: "240+ reviews",
    deliveryMin: 21,
    deliveryLabel: "15-25 min",
    freeDelivery: false,
    specialDeal: false,
    open24: false,
    deliveryFee: 900,
    deliveryFeeLabel: "₦900 Deliv.",
    priceTier: "$$",
    promo: { text: "Fresh Wraps", tone: "promo-amber" },
    verification: "uncertain",
    verificationLabel: "Category Estimate",
    address: "193 Murtala Mohammed Way, Jos",
    phone: "0803 703 3688",
    whatsapp: "—",
    website: "—",
    notes: "No online menu in PDF; general category estimate only.",
    menu: [
      {
        section: "General Category Estimates (Uncertain Menu)",
        items: [
          { name: "Chicken / Beef / Mixed Shawarma", price: 3200 },
          { name: "Grilled Chicken", price: 3800 },
          { name: "Barbecue Fish", price: 6200 }
        ]
      }
    ]
  },
  {
    id: "mchez-eatery",
    name: "McHez Eatery",
    bannerClass: "banner-mchez",
    image: "images/images (3).png",
    categories: ["Nigerian & Rice", "Ice Cream & Bakery"],
    cuisinesLabel: "Rice Combos, Snacks & Pastries",
    rating: 4.3,
    reviews: "195+ reviews",
    deliveryMin: 24,
    deliveryLabel: "20-30 min",
    freeDelivery: true,
    specialDeal: false,
    open24: false,
    deliveryFee: 0,
    deliveryFeeLabel: "Free Delivery",
    priceTier: "$",
    promo: { text: "Quick Bites", tone: "promo-red" },
    verification: "uncertain",
    verificationLabel: "Category Estimate",
    address: "Shaka Rd, Jos South",
    phone: "0806 881 4485",
    whatsapp: "—",
    website: "—",
    notes: "No online menu in PDF; fast-casual category estimate only.",
    menu: [
      {
        section: "General Category Estimates (Uncertain Menu)",
        items: [
          { name: "Fast-Casual Nigerian Rice Combo", price: 2300 },
          { name: "Snacks & Pastries", price: 1100 },
          { name: "Quick Bite Pack", price: 1900 }
        ]
      }
    ]
  }
];

function readVelloraSettingsForBrowse() {
  try {
    const raw = localStorage.getItem("vellora-settings");
    if (!raw) return {};
    const settings = JSON.parse(raw);
    if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
      throw new Error("Saved account settings are invalid.");
    }
    return settings;
  } catch (error) {
    console.error("Could not load account settings for the menu:", error.message);
    return {};
  }
}

const savedVelloraSettings = readVelloraSettingsForBrowse();

const state = {
  category: "all",
  search: "",
  location: typeof savedVelloraSettings.street === "string" && savedVelloraSettings.street.trim()
    ? savedVelloraSettings.street.trim()
    : "Yakubu Gowon Way, Jos",
  cart: []
};

const el = {
  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  categoryBar: document.getElementById("categoryBar"),
  restaurantsGrid: document.getElementById("restaurantsGrid"),
  resultsHeading: document.getElementById("resultsHeading"),
  resultsMeta: document.getElementById("resultsMeta"),
  emptyState: document.getElementById("emptyState"),
  searchInput: document.getElementById("searchInput"),
  clearSearch: document.getElementById("clearSearch"),
  emptyResetBtn: document.getElementById("emptyResetBtn"),
  resetHome: document.getElementById("resetHome"),
  locationBtn: document.getElementById("locationBtn"),
  locationDropdown: document.getElementById("locationDropdown"),
  selectedLocation: document.getElementById("selectedLocation"),
  menuModalBackdrop: document.getElementById("menuModalBackdrop"),
  menuModalContent: document.getElementById("menuModalContent"),
  closeMenuModal: document.getElementById("closeMenuModal"),
  openCartBtn: document.getElementById("openCartBtn"),
  cartSummaryText: document.getElementById("cartSummaryText"),
  cartDrawerBackdrop: document.getElementById("cartDrawerBackdrop"),
  closeCartDrawer: document.getElementById("closeCartDrawer"),
  cartItemsContainer: document.getElementById("cartItemsContainer"),
  cartDeliveryArea: document.getElementById("cartDeliveryArea"),
  cartSubtotal: document.getElementById("cartSubtotal"),
  cartDeliveryFee: document.getElementById("cartDeliveryFee"),
  cartTotal: document.getElementById("cartTotal"),
  checkoutBtn: document.getElementById("checkoutBtn"),
  toastBanner: document.getElementById("toastBanner")
};

if (typeof savedVelloraSettings.firstName === "string" && typeof savedVelloraSettings.lastName === "string") {
  const profileName = document.querySelector(".profile-name");
  const avatar = document.querySelector(".avatar-circle");
  const firstInitial = savedVelloraSettings.firstName.trim()[0] || "";
  const lastInitial = savedVelloraSettings.lastName.trim()[0] || "";
  if (profileName) {
    profileName.textContent = `${savedVelloraSettings.lastName} ${firstInitial}.`;
  }
  if (avatar) avatar.textContent = `${firstInitial}${lastInitial}`.toUpperCase() || "V";
}

function formatNaira(amount) {
  return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function showToast(message) {
  el.toastBanner.textContent = message;
  el.toastBanner.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.toastBanner.classList.remove("show");
  }, 2400);
}

function renderBannerInner(r) {
  if (r.image) {
    return `<img class="restaurant-banner-image" src="${r.image}" alt="${r.name}">`;
  }

  switch (r.id) {
    case "kilimanjaro":
      return `
        <div class="logo-kdc">
          <div class="kdc-top">
            <span class="kdc-word">kilimanjar</span>
            <svg class="kdc-rays" viewBox="0 0 36 28" fill="none">
              <circle cx="9" cy="18" r="7" stroke="#111" stroke-width="3" />
              <line x1="15" y1="11" x2="22" y2="4" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round" />
              <line x1="18" y1="14" x2="28" y2="9" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round" />
              <line x1="19" y1="18" x2="32" y2="16" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round" />
              <line x1="18" y1="22" x2="29" y2="25" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round" />
            </svg>
          </div>
          <div class="kdc-sub">JOS • OLD AIRPORT RD</div>
        </div>`;
    case "chicken-republic":
      return `
        <div class="logo-republic">
          <svg class="rep-comb" viewBox="0 0 90 48" fill="none">
            <path d="M16 42C8 42 7 26 19 25C16 14 29 8 36 18C38 5 54 5 55 18C62 8 75 14 71 25C83 26 82 42 74 42" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" />
          </svg>
          <div class="rep-head">
            <div class="rep-beak"></div>
            <div class="rep-main">chicken</div>
            <div class="rep-sub">republic</div>
          </div>
        </div>`;
    case "dominos-pizza":
      return `
        <div class="logo-dominos">
          <div class="domino-stack">
            <span class="santa-hat" aria-hidden="true">🎅</span>
            <div class="domino-tile domino-red">
              <span class="domino-dot"></span>
            </div>
            <div class="domino-tile domino-blue">
              <span class="domino-dot"></span>
              <span class="domino-dot"></span>
            </div>
          </div>
          <div class="domino-word">Domino's</div>
        </div>`;
    case "cold-stone-creamery":
      return `
        <div class="logo-coldstone">
          <div class="cs-circle">
            <div class="cs-cone">
              <div class="cs-scoop"></div>
            </div>
          </div>
          <div class="cs-brand">COLD STONE</div>
          <div class="cs-sub">CREAMERY</div>
        </div>`;
    case "southern-fried-chicken":
      return `
        <div class="logo-sfc">
          <div class="sfc-boat">🚢</div>
          <div class="sfc-top">SOUTHERN FRIED</div>
          <div class="sfc-main">Chicken</div>
          <div class="sfc-tag">One Piece = PEACE</div>
        </div>`;
    case "shawarma-and-grills":
      return `
        <div class="logo-shawarma">
          <div class="sg-bg-letters">
            <span>S</span>
            <span>G</span>
          </div>
          <div class="sg-badge">
            <div class="sg-wrap-icon">🌯</div>
            <div class="sg-text">SHAWARMA &amp; GRILLS</div>
          </div>
        </div>`;
    case "mchez-eatery":
      return `
        <div class="logo-mchez">
          <div class="mchez-hat">👨‍🍳</div>
          <div class="mchez-dome"></div>
          <div class="mchez-box">McHez</div>
          <div class="mchez-sub">E A T E R Y</div>
        </div>`;
    case "jws-cuisines":
      return `
        <div class="logo-jws">
          <div class="jws-spoon">🥄</div>
          <div class="jws-main">JW's</div>
          <div class="jws-sub">CUISINES</div>
        </div>`;
    case "retin-kitchen":
      return `
        <div class="logo-retin">
          <div class="retin-title">RETIN'S</div>
          <div class="retin-sub">African Kitchen • Rayfield</div>
        </div>`;
    case "kwilas-cuisine":
      return `
        <div class="logo-kwila">
          <div class="kwila-top">
            <span class="kwila-now">now<br/>open</span>
            <div>
              <div class="kwila-word">Kwila's ♥</div>
              <div class="kwila-cuisine">CUISINE</div>
            </div>
            <div class="kwila-modes">★ DINE-IN<br/>★ TAKEOUT DELIVERY</div>
          </div>
          <div class="kwila-bottom">
            <div class="kwila-hours">MON-SAT<br/>8:30AM-8:30PM</div>
            <div class="kwila-bowl">🍲</div>
            <div class="kwila-hours">0707 290 7802</div>
          </div>
        </div>`;
    case "simmer-restaurant":
      return `
        <div class="logo-simmer">
          <div class="simmer-flame">🔥</div>
          <div class="simmer-word">Simmer</div>
          <div class="simmer-sub">BY SWEET NOVEMBER BISTRO</div>
        </div>`;
    case "baba-put":
      return `
        <div class="logo-babaput">
          <div class="babaput-top-hat">👨‍🍳</div>
          <div class="babaput-word">Baba Put</div>
          <div class="babaput-sub">RESTAURANT &amp; GRILLS</div>
          <div class="babaput-loc">Tudun Wada, Ring Road, Jos</div>
        </div>`;
    case "barcardi-restaurant":
      return `
        <div class="logo-barcardi">
          <div class="barcardi-word">barcardi</div>
          <div class="barcardi-mask" aria-hidden="true"></div>
        </div>`;
    case "karisa-ristorante":
      return `
        <div class="logo-karisa">
          <div class="karisa-word">KARISA</div>
          <div class="karisa-sub">RISTORANTE</div>
        </div>`;
    default:
      return `
        <div class="logo-treasure">
          <div class="treasure-word">Treasure Lounge</div>
          <div class="treasure-sub">GRILLS &amp; DRINKS • 24 HRS</div>
        </div>`;
  }
}

function renderCategories() {
  el.categoryBar.innerHTML = CATEGORIES.map((cat) => {
    const active = state.category === cat.id ? "active" : "";
    return `
      <button type="button" class="cat-pill ${active}" data-cat="${cat.id}">
        <span class="cat-emoji" aria-hidden="true">${cat.emoji}</span>
        <span>${cat.label}</span>
      </button>`;
  }).join("");

  el.categoryBar.querySelectorAll(".cat-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.cat;
      renderCategories();
      renderRestaurants();
    });
  });
}

async function loadRestaurantMenuOverrides() {
  const response = await fetch("/api/restaurant-menus", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load current restaurant menus.");
  const payload = await response.json();
  if (!payload || !payload.menus || typeof payload.menus !== "object" || Array.isArray(payload.menus)) {
    throw new Error("The current restaurant menu response is invalid.");
  }
  RESTAURANTS.forEach((restaurant) => {
    if (Object.prototype.hasOwnProperty.call(payload.menus, restaurant.id)) {
      restaurant.menu = payload.menus[restaurant.id];
    }
  });
}

function getVisibleRestaurants() {
  const q = state.search.trim().toLowerCase();

  return RESTAURANTS.filter((r) => {
    if (state.category !== "all" && !r.categories.includes(state.category)) {
      return false;
    }
    if (q) {
      const inName = r.name.toLowerCase().includes(q);
      const inCuisine = r.cuisinesLabel.toLowerCase().includes(q);
      const inAddress = r.address.toLowerCase().includes(q);
      const inMenu = r.menu.some((sec) =>
        sec.items.some((item) => item.name.toLowerCase().includes(q))
      );
      if (!inName && !inCuisine && !inAddress && !inMenu) return false;
    }
    return true;
  });
}

function renderRestaurants() {
  const restaurants = getVisibleRestaurants();
  const areaShort = state.location.split(",")[0];

  el.resultsHeading.textContent = `Restaurants near you in ${areaShort} (${restaurants.length} open now)`;

  const resultLabels = [];
  if (state.category !== "all") resultLabels.push(`Category: ${state.category}`);
  if (state.search.trim()) resultLabels.push(`Search: "${state.search.trim()}"`);

  el.resultsMeta.textContent = resultLabels.length
    ? resultLabels.join(" • ")
    : "15 Jos spots • Online sources & supplied data";

  if (!restaurants.length) {
    el.restaurantsGrid.innerHTML = "";
    el.emptyState.hidden = false;
    return;
  }

  el.emptyState.hidden = true;
  el.restaurantsGrid.innerHTML = restaurants
    .map((r) => {
      const badgeClass =
        r.verification === "verified"
          ? "status-verified"
          : r.verification === "partial"
          ? "status-partial"
          : "status-uncertain";

      return `
        <article class="rest-card" data-id="${r.id}" tabindex="0" role="button" aria-label="View ${r.name} menu">
          <div class="rest-banner ${r.bannerClass}">
            <span class="status-badge ${badgeClass}">${r.verificationLabel}</span>
            ${renderBannerInner(r)}
          </div>
          <div class="card-body">
            <div class="card-title-row">
              <h3 class="rest-name">${r.name}</h3>
              <span class="promo-pill ${r.promo.tone}">${r.promo.text}</span>
            </div>
            <div class="rest-meta-line">
              <span>${r.cuisinesLabel}</span>
              <span class="dot-sep">•</span>
              <span class="rating-bold">${r.rating.toFixed(1)}</span>
              <span class="star-gold">★</span>
              <span class="review-count">(${r.reviews})</span>
            </div>
            <div class="rest-footer-line">
              <span>◔ ${r.deliveryLabel}</span>
              <span class="dot-sep">•</span>
              <span>${r.deliveryFeeLabel}</span>
              <span class="dot-sep">•</span>
              <span>${r.priceTier}</span>
            </div>
          </div>
        </article>`;
    })
    .join("");

  el.restaurantsGrid.querySelectorAll(".rest-card").forEach((card) => {
    const openHandler = () => openMenuModal(card.dataset.id);
    card.addEventListener("click", openHandler);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openHandler();
      }
    });
  });
}

function openMenuModal(restaurantId) {
  const r = RESTAURANTS.find((item) => item.id === restaurantId);
  if (!r) return;
  const websiteMarkup = r.websiteUrl
    ? `<a href="${r.websiteUrl}" target="_blank" rel="noopener noreferrer">${r.website}</a>`
    : r.website;
  const menuSourceMarkup = r.menuSource
    ? `<div><strong>Menu source:</strong> <a href="${r.menuSource.url}" target="_blank" rel="noopener noreferrer">${r.menuSource.label}</a> (checked ${r.menuSource.checkedAt})</div>`
    : "";

  el.menuModalContent.innerHTML = `
    <div class="modal-rest-header">
      <div class="modal-mini-banner ${r.bannerClass}">
        ${renderBannerInner(r)}
      </div>
      <div>
        <h2 class="modal-title" id="modalTitle">${r.name}</h2>
        <div class="rest-meta-line">
          <span>${r.cuisinesLabel}</span>
          <span class="dot-sep">•</span>
          <span class="rating-bold">${r.rating.toFixed(1)} ★</span>
          <span>(${r.reviews})</span>
          <span class="dot-sep">•</span>
          <span>${r.priceTier}</span>
        </div>
        <div class="rest-footer-line">
          <span>◔ ${r.deliveryLabel}</span>
          <span class="dot-sep">•</span>
          <span>${r.deliveryFeeLabel}</span>
          <span class="dot-sep">•</span>
          <span>${r.verificationLabel}</span>
        </div>
      </div>
    </div>

    <div class="modal-contact-box">
      <div><strong>Location:</strong> ${r.address}</div>
      <div><strong>Phone:</strong> ${r.phone} &nbsp;|&nbsp; <strong>WhatsApp:</strong> ${r.whatsapp} &nbsp;|&nbsp; <strong>Web:</strong> ${websiteMarkup}</div>
      ${menuSourceMarkup}
      <div><strong>Catalog Note:</strong> ${r.notes}</div>
    </div>

    ${r.menu
      .map(
        (sec) => `
      <div class="menu-section">
        <h3 class="menu-section-title">${escapeHtml(sec.section)}</h3>
        ${sec.items
          .map(
            (item, idx) => `
          <div class="menu-item-row">
            <div>
              <div class="menu-item-name">${escapeHtml(item.name)}</div>
              ${item.description ? `<div class="menu-item-description">${escapeHtml(item.description)}</div>` : ""}
              <div class="menu-item-price">${escapeHtml(item.priceLabel || formatNaira(item.price))}</div>
            </div>
            <button
              type="button"
              class="add-item-btn"
              data-rest-id="${escapeHtml(r.id)}"
              data-sec-title="${escapeHtml(encodeURIComponent(sec.section))}"
              data-item-idx="${idx}"
              ${Number.isFinite(item.price) && item.available !== false ? "" : "disabled"}
            >${item.available === false ? "Unavailable" : "+ Add"}</button>
          </div>`
          )
          .join("")}
      </div>`
      )
      .join("")}
  `;

  el.menuModalContent.querySelectorAll(".add-item-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rest = RESTAURANTS.find((item) => item.id === btn.dataset.restId);
      const secTitle = decodeURIComponent(btn.dataset.secTitle);
      const sectionObj = rest.menu.find((s) => s.section === secTitle);
      const dish = sectionObj.items[Number(btn.dataset.itemIdx)];
      addToCart(rest, dish);
    });
  });

  el.menuModalBackdrop.hidden = false;
}

function closeMenuModal() {
  el.menuModalBackdrop.hidden = true;
}

function addToCart(restaurant, dish) {
  if (dish.available === false) {
    showToast(`${dish.name} is currently unavailable.`);
    return;
  }
  const existing = state.cart.find(
    (c) => c.restaurantId === restaurant.id && c.name === dish.name
  );
  const restaurantIds = new Set(state.cart.map((item) => item.restaurantId));
  if (!restaurantIds.has(restaurant.id) && restaurantIds.size >= 3) {
    showToast("A multi-kitchen cart can include up to 3 restaurants.");
    return;
  }
  if (
    savedVelloraSettings.allowMultiKitchen === false &&
    restaurantIds.size > 0 &&
    !restaurantIds.has(restaurant.id)
  ) {
    showToast("Multi-kitchen carts are turned off in your account settings.");
    return;
  }
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: `${restaurant.id}-${dish.name}`,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantAddress: restaurant.address,
      deliveryFee: restaurant.deliveryFee,
      name: dish.name,
      price: dish.price,
      qty: 1
    });
  }
  updateCartUI();
  showToast(`Added ${dish.name} (${restaurant.name})`);
}

function changeCartQty(itemId, delta) {
  const idx = state.cart.findIndex((c) => c.id === itemId);
  if (idx === -1) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }
  updateCartUI();
}

function updateCartUI() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const uniqueRestaurants = [...new Set(state.cart.map((c) => c.restaurantId))];
  const deliveryFee = uniqueRestaurants.reduce((sum, rId) => {
    const found = RESTAURANTS.find((r) => r.id === rId);
    return sum + (found ? found.deliveryFee : 0);
  }, 0);
  const grandTotal = subtotal + deliveryFee;

  el.cartSummaryText.textContent = `${totalQty} ${totalQty === 1 ? "item" : "items"} (${formatNaira(grandTotal)})`;
  el.cartDeliveryArea.textContent = `Delivering to ${state.location}`;
  el.cartSubtotal.textContent = formatNaira(subtotal);
  el.cartDeliveryFee.textContent = formatNaira(deliveryFee);
  el.cartTotal.textContent = formatNaira(grandTotal);

  if (!state.cart.length) {
    el.cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        Your BiteDash Jos cart is empty.<br/>Tap any restaurant card to browse dishes and add items.
      </div>`;
    return;
  }

  el.cartItemsContainer.innerHTML = state.cart
    .map(
      (item) => `
      <div class="cart-item-card">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-sub">${item.restaurantName} • ${formatNaira(item.price * item.qty)}</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-id="${item.id}" data-delta="-1">−</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
        </div>
      </div>`
    )
    .join("");

  el.cartItemsContainer.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      changeCartQty(btn.dataset.id, Number(btn.dataset.delta));
    });
  });
}

function resetBrowseState() {
  state.category = "all";
  state.search = "";

  el.searchInput.value = "";
  el.clearSearch.classList.remove("visible");

  renderCategories();
  renderRestaurants();
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  el.themeIcon.textContent = isDark ? "☀" : "☾";
  el.themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  el.themeToggle.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
  localStorage.setItem("vellora-theme", theme);
}

function bindEvents() {
  el.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  el.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    el.clearSearch.classList.toggle("visible", state.search.length > 0);
    renderRestaurants();
  });

  el.clearSearch.addEventListener("click", () => {
    state.search = "";
    el.searchInput.value = "";
    el.clearSearch.classList.remove("visible");
    renderRestaurants();
  });

  el.emptyResetBtn.addEventListener("click", resetBrowseState);
  el.resetHome.addEventListener("click", (e) => {
    e.preventDefault();
    resetBrowseState();
  });

  el.locationBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = el.locationDropdown.classList.toggle("open");
    el.locationBtn.setAttribute("aria-expanded", String(open));
  });

  el.locationDropdown.querySelectorAll(".location-option").forEach((opt) => {
    opt.addEventListener("click", () => {
      state.location = opt.dataset.loc;
      el.selectedLocation.textContent = state.location;
      el.locationDropdown.querySelectorAll(".location-option").forEach((o) => {
        o.classList.toggle("active", o === opt);
      });
      el.locationDropdown.classList.remove("open");
      el.locationBtn.setAttribute("aria-expanded", "false");
      updateCartUI();
      renderRestaurants();
    });
  });

  document.addEventListener("click", () => {
    el.locationDropdown.classList.remove("open");
    el.locationBtn.setAttribute("aria-expanded", "false");
  });

  el.closeMenuModal.addEventListener("click", closeMenuModal);
  el.menuModalBackdrop.addEventListener("click", (e) => {
    if (e.target === el.menuModalBackdrop) closeMenuModal();
  });

  el.openCartBtn.addEventListener("click", () => {
    el.cartDrawerBackdrop.hidden = false;
  });

  el.closeCartDrawer.addEventListener("click", () => {
    el.cartDrawerBackdrop.hidden = true;
  });

  el.cartDrawerBackdrop.addEventListener("click", (e) => {
    if (e.target === el.cartDrawerBackdrop) {
      el.cartDrawerBackdrop.hidden = true;
    }
  });

  el.checkoutBtn.addEventListener("click", async () => {
    if (!state.cart.length) {
      showToast("Add items to your cart first.");
      return;
    }

    try {
      await loadRestaurantMenuOverrides();
      const staleCartItems = [];
      let pricesChanged = false;
      state.cart.forEach((cartItem) => {
        const restaurant = RESTAURANTS.find((item) => item.id === cartItem.restaurantId);
        const currentDish = restaurant && restaurant.menu
          .flatMap((section) => section.items)
          .find((item) => item.name === cartItem.name);
        if (!currentDish || currentDish.available === false) {
          staleCartItems.push(cartItem.name);
        } else if (currentDish.price !== cartItem.price) {
          cartItem.price = currentDish.price;
          pricesChanged = true;
        }
      });
      if (staleCartItems.length) {
        updateCartUI();
        showToast(`${staleCartItems.join(", ")} is no longer available. Remove it from your cart to continue.`);
        return;
      }
      if (pricesChanged) {
        updateCartUI();
        showToast("Menu prices changed. Review your updated total before placing the order.");
        return;
      }
      sessionStorage.setItem("vellora-checkout", JSON.stringify({
        location: state.location,
        items: state.cart.map((item) => ({
          restaurantId: item.restaurantId,
          restaurantName: item.restaurantName,
          restaurantAddress: item.restaurantAddress,
          deliveryFee: item.deliveryFee,
          name: item.name,
          price: item.price,
          quantity: item.qty
        }))
      }));
      window.location.assign("/payment.html");
    } catch (error) {
      console.error("Could not verify the current restaurant menu for checkout:", error.message);
      showToast("Could not verify current menu availability. Please try again.");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMenuModal();
      el.cartDrawerBackdrop.hidden = true;
      el.locationDropdown.classList.remove("open");
    }
  });
}

window.CRAVE_FETCH_RESTAURANTS = RESTAURANTS;

if (el.restaurantsGrid) {
  renderCategories();
  renderRestaurants();
  updateCartUI();
  applyTheme(document.documentElement.getAttribute("data-theme") || "light");
  bindEvents();

  loadRestaurantMenuOverrides()
    .then(() => {
      renderRestaurants();
      updateCartUI();
    })
    .catch((error) => {
      console.error("Could not load current restaurant menus:", error.message);
      showToast("Live menu updates are unavailable. Showing the saved menu.");
    });

  const refreshMenus = () => {
    if (!el.menuModalBackdrop.hidden) return;
    loadRestaurantMenuOverrides()
      .then(renderRestaurants)
      .catch((error) => console.error("Could not refresh restaurant menus:", error.message));
  };
  window.addEventListener("focus", refreshMenus);
  window.setInterval(refreshMenus, 60000);
}
