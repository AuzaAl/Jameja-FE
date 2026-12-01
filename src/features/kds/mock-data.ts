import type { KdsOrder } from "./types";

export const INITIAL_KDS_ORDERS: KdsOrder[] = [
  // --- ORDER BARU (Status: "new") ---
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
      { name: "Nasi Goreng JaMeja", qty: 2, modifier: "Tanpa bawang" },
      { name: "Ayam Bakar Madu", qty: 1, modifier: "Extra sambal" },
      { name: "Es Teh Manis Jumbo", qty: 1 },
    ],
  },
  {
    id: "8422",
    orderNumber: "Order #8422",
    type: "Online",
    source: "GoFood · Online",
    station: "Hot Line",
    status: "new",
    elapsedSeconds: 165, // 02:45
    createdAt: 2000,
    items: [
      { name: "Ayam Geprek Sambal Bawang", qty: 1, modifier: "Level 3" },
      { name: "Es Jeruk", qty: 1 },
    ],
  },
  {
    id: "8423",
    orderNumber: "Order #8423",
    type: "Dine-in",
    source: "Meja T-9 · Dine-in",
    station: "Grill",
    status: "new",
    elapsedSeconds: 118, // 01:58
    createdAt: 3000,
    items: [
      { name: "Sate Ayam", qty: 3, modifier: "10 tusuk · Tanpa lemak" },
      { name: "Nasi Putih", qty: 2 },
      { name: "Es Kopi Susu", qty: 1 },
    ],
  },
  {
    id: "8424",
    orderNumber: "Order #8424",
    type: "Takeaway",
    source: "Takeaway · Bungkus",
    station: "Hot Line",
    status: "new",
    elapsedSeconds: 37, // 00:37
    createdAt: 4000,
    items: [
      { name: "Mie Goreng Spesial", qty: 1 },
      { name: "Kwetiau Seafood", qty: 1 },
    ],
  },

  // --- PREPARING (Status: "preparing") ---
  {
    id: "8419",
    orderNumber: "Order #8419",
    type: "Dine-in",
    source: "Meja T-2 · Dine-in",
    station: "Grill",
    status: "preparing",
    elapsedSeconds: 866, // 14:26 LATE
    isLate: true,
    createdAt: 500,
    items: [
      { name: "Ikan Bakar Kecap", qty: 1, modifier: "Tanpa duri" },
      { name: "Ayam Bakar Madu", qty: 1, modifier: "Extra pedas" },
      { name: "Sayur Asem", qty: 2 },
    ],
  },
  {
    id: "8420",
    orderNumber: "Order #8420",
    type: "Online",
    source: "GoFood · Online",
    station: "Hot Line",
    status: "preparing",
    elapsedSeconds: 401, // 06:41
    createdAt: 600,
    items: [
      { name: "Paket Ayam Penyet", qty: 2, modifier: "Nasi 2 porsi" },
      { name: "Es Teh Manis", qty: 1 },
    ],
  },
  {
    id: "8421-prep",
    orderNumber: "Order #8421",
    type: "Dine-in",
    source: "Meja T-4 · Dine-in",
    station: "Hot Line",
    status: "preparing",
    elapsedSeconds: 185, // 03:05
    createdAt: 700,
    items: [
      { name: "Nasi Goreng JaMeja", qty: 2, modifier: "Tanpa bawang" },
      { name: "Ayam Bakar Madu", qty: 1 },
      { name: "Es Teh Manis Jumbo", qty: 1 },
    ],
  },
  {
    id: "8422-prep",
    orderNumber: "Order #8422",
    type: "Takeaway",
    source: "Takeaway · Bungkus",
    station: "Hot Line",
    status: "preparing",
    elapsedSeconds: 318, // 05:18
    createdAt: 800,
    items: [
      { name: "Ayam Kungpao", qty: 1 },
      { name: "Kwetiau Seafood", qty: 1 },
    ],
  },

  // --- READY / SIAP DIANTAR (Status: "ready") ---
  {
    id: "8418",
    orderNumber: "Order #8418",
    type: "Dine-in",
    source: "Meja T-7 · Dine-in",
    station: "Hot Line",
    status: "ready",
    elapsedSeconds: 372, // 06:12
    createdAt: 200,
    items: [
      { name: "Nasi Uduk Komplit", qty: 1, modifier: "Sudah dibungkus" },
      { name: "Ayam Goreng Lengkuas", qty: 1, modifier: "Tanpa tulang" },
      { name: "Es Milo Jumbo", qty: 1 },
    ],
  },
  {
    id: "8417",
    orderNumber: "Order #8417",
    type: "Online",
    source: "GoFood · Online",
    station: "Hot Line",
    status: "ready",
    elapsedSeconds: 288, // 04:48
    createdAt: 300,
    items: [
      { name: "Ayam Geprek Paket", qty: 1, modifier: "Pedas sedang" },
      { name: "Es Teh Tawar", qty: 2 },
    ],
  },
  {
    id: "8416",
    orderNumber: "Order #8416",
    type: "Dine-in",
    source: "Meja T-3 · Dine-in",
    station: "Grill",
    status: "ready",
    elapsedSeconds: 130, // 02:10
    createdAt: 400,
    items: [
      { name: "Nasi Goreng Spesial", qty: 2, modifier: "Tanpa acar" },
      { name: "Sate Kambing", qty: 2 },
      { name: "Wedang Uwuh", qty: 1 },
    ],
  },
  {
    id: "8415",
    orderNumber: "Order #8415",
    type: "Takeaway",
    source: "Takeaway · Bungkus",
    station: "Hot Line",
    status: "ready",
    elapsedSeconds: 52, // 00:52
    createdAt: 500,
    items: [
      { name: "Mie Ayam Pangsit", qty: 1 },
      { name: "Kwetiau Seafood", qty: 1 },
    ],
  },

  // --- RIWAYAT SELESAI (Status: "served") ---
  {
    id: "8414",
    orderNumber: "Order #8414",
    type: "Dine-in",
    source: "Meja T-1 · Dine-in",
    station: "Hot Line",
    status: "served",
    elapsedSeconds: 410, // 06:50
    createdAt: 150,
    items: [
      { name: "Soto Betawi Komplit", qty: 2, modifier: "Tanpa emping" },
      { name: "Nasi Putih", qty: 2 },
    ],
  },
  {
    id: "8413",
    orderNumber: "Order #8413",
    type: "Dine-in",
    source: "Meja T-6 · Dine-in",
    station: "Grill",
    status: "served",
    elapsedSeconds: 695, // 11:35
    isLate: true,
    createdAt: 120,
    items: [
      { name: "Gurame Bakar Kecap", qty: 1, modifier: "Sambal terpisah" },
      { name: "Cah Kangkung Terasi", qty: 1 },
    ],
  },
  {
    id: "8412",
    orderNumber: "Order #8412",
    type: "Takeaway",
    source: "Takeaway · Bungkus",
    station: "Cold Station",
    status: "served",
    elapsedSeconds: 245, // 04:05
    createdAt: 90,
    items: [{ name: "Gado-Gado Jakarta", qty: 2, modifier: "Bumbu pisah" }],
  },
];
