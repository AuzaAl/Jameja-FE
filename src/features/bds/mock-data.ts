import type { BdsOrder } from "./types";

export const INITIAL_BDS_ORDERS: BdsOrder[] = [
  // --- ORDER BARU MINUMAN (Status: "new") ---
  {
    id: "8421",
    orderNumber: "Order #8421",
    type: "Dine-in",
    source: "Meja T-4 · Dine-in",
    station: "Hot Line",
    status: "new",
    elapsedSeconds: 252, // 04:12
    createdAt: 1000,
    items: [
      { name: "Iced Caramel Macchiato", qty: 2, modifier: "Less sugar · Oat milk" },
      { name: "Matcha Green Tea Latte", qty: 1, modifier: "Hot · No sugar" },
      { name: "Sparkling Berry Mocktail", qty: 1 },
    ],
  },
  {
    id: "8422",
    orderNumber: "Order #8422",
    type: "Online",
    source: "GoFood · Online",
    station: "Cold Station",
    status: "new",
    elapsedSeconds: 165, // 02:45
    createdAt: 2000,
    items: [
      { name: "Signature Cold Brew", qty: 1, modifier: "Ice on side" },
      { name: "Fresh Orange Juice", qty: 1 },
    ],
  },
  {
    id: "8423",
    orderNumber: "Order #8423",
    type: "Dine-in",
    source: "Meja T-9 · Dine-in",
    station: "Bar",
    status: "new",
    elapsedSeconds: 118, // 01:58
    createdAt: 3000,
    items: [
      { name: "Brown Sugar Boba Milk", qty: 2, modifier: "Less ice · 50% sugar" },
      { name: "Americano Hot (Double Shot)", qty: 1 },
      { name: "Butter Croissant", qty: 1 },
    ],
  },
  {
    id: "8424",
    orderNumber: "Order #8424",
    type: "Takeaway",
    source: "Takeaway · Bungkus",
    station: "Cold Station",
    status: "new",
    elapsedSeconds: 37, // 00:37
    createdAt: 4000,
    items: [
      { name: "Peach Mint Sparkling Tea", qty: 2 },
      { name: "Affogato Vanilla Espresso", qty: 1 },
    ],
  },

  // --- SEDANG DIRACIK (Status: "preparing") ---
  {
    id: "8419",
    orderNumber: "Order #8419",
    type: "Dine-in",
    source: "Meja T-2 · Dine-in",
    station: "Hot Line",
    status: "preparing",
    elapsedSeconds: 866, // 14:26 LATE
    isLate: true,
    createdAt: 500,
    items: [
      { name: "Pour Over V60 Aceh Gayo", qty: 2, modifier: "Light roast · Hot" },
      { name: "Earl Grey Cream Tea", qty: 1, modifier: "Warm · Less sweet" },
      { name: "Infused Sparkling Water", qty: 1 },
    ],
  },
  {
    id: "8420",
    orderNumber: "Order #8420",
    type: "Online",
    source: "GoFood · Online",
    station: "Cold Station",
    status: "preparing",
    elapsedSeconds: 401, // 06:41
    createdAt: 600,
    items: [
      { name: "Dirty Matcha Espresso", qty: 2, modifier: "Iced · Oat milk" },
      { name: "Chamomile Honey Tea", qty: 1 },
    ],
  },
  {
    id: "8421-prep",
    orderNumber: "Order #8421",
    type: "Dine-in",
    source: "Meja T-4 · Dine-in",
    station: "Cold Station",
    status: "preparing",
    elapsedSeconds: 185, // 03:05
    createdAt: 700,
    items: [
      { name: "Lychee Yakult Breeze", qty: 2, modifier: "Extra nata de coco" },
      { name: "Cold Brew Tangerine", qty: 1 },
      { name: "Pain Au Chocolat", qty: 1 },
    ],
  },
  {
    id: "8422-prep",
    orderNumber: "Order #8422",
    type: "Takeaway",
    source: "Takeaway · Bungkus",
    station: "Bar",
    status: "preparing",
    elapsedSeconds: 318, // 05:18
    createdAt: 800,
    items: [
      { name: "Avocado Coffee Float", qty: 1 },
      { name: "Hot Flat White (Latte Art)", qty: 1 },
    ],
  },

  // --- MINUMAN SIAP (Status: "ready") ---
  {
    id: "8418",
    orderNumber: "Order #8418",
    type: "Dine-in",
    source: "Meja T-7 · Dine-in",
    station: "Hot Line",
    status: "ready",
    elapsedSeconds: 372, // 06:12
    createdAt: 300,
    items: [
      { name: "Iced Palm Sugar Latte", qty: 1, modifier: "Takeaway cup" },
      { name: "Lemongrass Lime Iced Tea", qty: 1, modifier: "Less sugar" },
      { name: "Chocolate Danish", qty: 1 },
    ],
  },
  {
    id: "8417",
    orderNumber: "Order #8417",
    type: "Online",
    source: "GoFood · Online",
    station: "Cold Station",
    status: "ready",
    elapsedSeconds: 288, // 04:48
    createdAt: 350,
    items: [
      { name: "Strawberry Virgin Mojito", qty: 1, modifier: "Fresh crushed mint" },
      { name: "Iced Jasmine Green Tea", qty: 2 },
    ],
  },
  {
    id: "8416",
    orderNumber: "Order #8416",
    type: "Dine-in",
    source: "Meja T-3 · Dine-in",
    station: "Cold Station",
    status: "ready",
    elapsedSeconds: 130, // 02:10
    createdAt: 400,
    items: [
      { name: "Es Kopi Susu JaMeja", qty: 2, modifier: "Normal ice & gula aren" },
      { name: "Sea Salt Caramel Latte", qty: 2 },
      { name: "Kouign-Amann", qty: 1 },
    ],
  },
  {
    id: "8415",
    orderNumber: "Order #8415",
    type: "Takeaway",
    source: "Takeaway · Bungkus",
    station: "Bar",
    status: "ready",
    elapsedSeconds: 52, // 00:52
    createdAt: 450,
    items: [
      { name: "Tropical Mango Frappe", qty: 1 },
      { name: "Hot Ginger Honey Lemon", qty: 1 },
    ],
  },

  // --- RIWAYAT SELESAI (Status: "served") ---
  {
    id: "8414",
    orderNumber: "Order #8414",
    type: "Dine-in",
    source: "Meja T-1 · Dine-in",
    station: "Bar",
    status: "served",
    elapsedSeconds: 185, // 03:05
    createdAt: 150,
    items: [
      { name: "Es Kopi Susu JaMeja", qty: 2, modifier: "Less ice" },
      { name: "Lychee Iced Tea", qty: 1 },
    ],
  },
  {
    id: "8413",
    orderNumber: "Order #8413",
    type: "Online",
    source: "GoFood · Online",
    station: "Cold Station",
    status: "served",
    elapsedSeconds: 340, // 05:40
    isLate: true,
    createdAt: 120,
    items: [
      { name: "Matcha Espresso Fusion", qty: 2, modifier: "Oat milk" },
      { name: "Fresh Watermelon Juice", qty: 1 },
    ],
  },
  {
    id: "8412",
    orderNumber: "Order #8412",
    type: "Dine-in",
    source: "Meja T-6 · Dine-in",
    station: "Hot Line",
    status: "served",
    elapsedSeconds: 215, // 03:35
    createdAt: 90,
    items: [{ name: "Flat White", qty: 2, modifier: "Double shot" }],
  },
];
