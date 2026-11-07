import type { CustomerMenuItem, CustomerNotification } from "../types";

export const CUSTOMER_CATEGORIES = [
  "Semua",
  "Makanan",
  "Minuman",
  "Roti",
  "Camilan",
  "Lainnya",
] as const;

export const MOCK_CUSTOMER_MENU: CustomerMenuItem[] = [
  {
    id: "item-butter-chicken",
    slug: "butter-chicken",
    name: "Butter Chicken Masala",
    category: "Makanan",
    price: 48000,
    description: "Ayam tandoori kuah kari mentega gurih legit rempah khas JaMeja.",
    detailedStory:
      "Ayam panggang tandoori lembut dalam kuah kari tomat mentega gurih legit berempah khas JaMeja. Dimasak lambat dengan campuran kapulaga, fenugreek liar, dan krim kelapa kental segar yang menghasilkan rasa gurih legit yang kaya dan menghangatkan lidah.",
    image: "/images/food/butter-chicken.jpg",
    isPopular: true,
    tag: "Favorit",
    portionOptions: [
      { id: "p-reg", name: "Reguler (1-2 Org)", priceDelta: 0, isDefault: true },
      { id: "p-jumbo", name: "Jumbo (2-3 Org)", priceDelta: 16000 },
    ],
    spicyLevels: [
      { level: 0, label: "Level 0 · Tidak Pedas" },
      { level: 1, label: "Level 1 · Pedas Sedang" },
      { level: 2, label: "Level 2 · Pedas Nikmat" },
      { level: 3, label: "Level 3 · Ekstra Pedas" },
    ],
    modifierGroups: [
      {
        id: "mg-toppings",
        title: "Pilihan Topping & Ekstra",
        type: "checkbox",
        options: [
          { id: "top-1", name: "Mentega Kari Gurih", priceDelta: 5000 },
          { id: "top-2", name: "Keju Melt Panas", priceDelta: 8000 },
          { id: "top-3", name: "Ekstra Daging Tandoori 3pcs", priceDelta: 16000 },
          { id: "top-4", name: "Krim Kental Asli", priceDelta: 4000 },
          { id: "top-5", name: "Roti Canai Garing (1 Lembar)", priceDelta: 10000 },
        ],
      },
    ],
    recommendedDrinkSlugs: ["mango-lassi", "masala-chai"],
  },
  {
    id: "item-garlic-naan",
    slug: "garlic-naan",
    name: "Garlic Butter Naan",
    category: "Roti",
    price: 22000,
    description: "Roti pipih berongga renyah oles mentega bawang putih tandoor.",
    detailedStory:
      "Roti pipih khas India utara dipanggang di dinding tungku tandoor membara. Lembut di dalam dan renyah berongga di luar dengan olesan mentega bawang putih harum dan taburan daun ketumbar cincang.",
    image: "/images/food/garlic-naan.jpg",
    isPopular: true,
    tag: "Best Pairing",
    portionOptions: [
      { id: "p-reg-naan", name: "1 Porsi (2 Potong)", priceDelta: 0, isDefault: true },
      { id: "p-double-naan", name: "Double (4 Potong)", priceDelta: 18000 },
    ],
  },
  {
    id: "item-mango-lassi",
    slug: "mango-lassi",
    name: "Mango Lassi Dingin",
    category: "Minuman",
    price: 26000,
    description: "Yogurt asam segar kocok mangga arumanis legit aroma kapulaga.",
    detailedStory:
      "Minuman yogurt probiotik dingin berpadu dengan mangga arumanis masak pohon. Rasanya manis segar dengan sedikit sentuhan rempah kapulaga hijau yang menetralkan rasa pedas makanan utama.",
    image: "/images/food/mango-lassi.jpg",
    isPopular: true,
    tag: "Segar",
    portionOptions: [
      { id: "p-glass", name: "Gelas Regular", priceDelta: 0, isDefault: true },
      { id: "p-pitcher", name: "Pitcher Sharing", priceDelta: 24000 },
    ],
  },
  {
    id: "item-masala-chai",
    slug: "masala-chai",
    name: "Masala Chai Hangat",
    category: "Minuman",
    price: 20000,
    description: "Teh susu rempah autentik jahe, kapulaga, cengkeh, kayu manis.",
    detailedStory:
      "Seduhan daun teh hitam assam kental dimasak dengan susu murni, serai, jahe bakar geprek, kapulaga, dan kayu manis manis harum yang menghangatkan tubuh.",
    image: "/images/food/masala-chai.jpg",
    portionOptions: [{ id: "p-cup", name: "Cangkir Keramik", priceDelta: 0, isDefault: true }],
  },
  {
    id: "item-cheese-naan",
    slug: "cheese-naan",
    name: "Cheese Mozzarella Naan",
    category: "Roti",
    price: 28000,
    description: "Roti panggang tandoor dengan isian lelehan keju mozzarella gurih melimpah.",
    detailedStory:
      "Roti panggang tandoor hangat dengan isian limpahan keju mozzarella yang meleleh lembut saat ditarik. Disajikan dengan olesan mentega tawar leleh.",
    image: "/images/food/cheese-naan.jpg",
    tag: "Favorit",
    portionOptions: [
      { id: "p-reg-cheese", name: "1 Porsi (2 Potong)", priceDelta: 0, isDefault: true },
    ],
  },
  {
    id: "item-tandoori-wings",
    slug: "tandoori-wings",
    name: "Tandoori Chicken Wings",
    category: "Camilan",
    price: 38000,
    description: "Sayap ayam panggang rempah merah khas tandoor disajikan dengan mint chutney.",
    detailedStory:
      "Sayap ayam segar dimarinasi semalaman dengan yogurt kental, cabai kashmiri, jahe, bawang putih, dan garam masala. Dipanggang hingga sedikit berkaramel renyah.",
    image: "/images/food/tandoori-wings.jpg",
    portionOptions: [
      { id: "p-wings-6", name: "6 Potong", priceDelta: 0, isDefault: true },
      { id: "p-wings-12", name: "12 Potong (Party)", priceDelta: 32000 },
    ],
  },
];

export const MOCK_CUSTOMER_NOTIFICATIONS: CustomerNotification[] = [
  {
    id: "notif-1",
    type: "kitchen",
    title: "Pesanan Masuk Dapur",
    message: "Koki telah menerima pesanan #042 Anda dan mulai meracik bahan di kompor.",
    timestamp: "2 mnt lalu",
    isUnread: true,
  },
  {
    id: "notif-2",
    type: "service",
    title: "Pelayan Menuju Meja T-4",
    message: "Mas Budi sedang membawakan perlengkapan alat makan & refill air ke meja Anda.",
    timestamp: "5 mnt lalu",
    isUnread: false,
  },
  {
    id: "notif-3",
    type: "promo",
    title: "Diskon Happy Hour 15% Aktif",
    message: "Voucher diskon otomatis diterapkan pada pesanan minuman meja Anda sebelum pkl 17:00.",
    timestamp: "12 mnt lalu",
    isUnread: false,
  },
  {
    id: "notif-4",
    type: "bill",
    title: "Tagihan Meja Telah Dicetak",
    message: "Rincian tagihan sementara Meja T-4 sudah tersedia untuk ditinjau.",
    timestamp: "20 mnt lalu",
    isUnread: false,
  },
];
