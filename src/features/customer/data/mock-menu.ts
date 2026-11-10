import type { CustomerMenuItem, CustomerNotification } from "../types";

export const CUSTOMER_CATEGORIES = ["Minuman", "Makanan", "Camilan", "Roti", "Lainnya"] as const;

export const MOCK_CUSTOMER_MENU: CustomerMenuItem[] = [
  // --- MENU POPULER ---
  {
    id: "item-butter-chicken",
    slug: "butter-chicken",
    name: "Butter Chicken Masala",
    category: "Makanan",
    price: 48000,
    rating: 4.8,
    ratingText: "★ 4.8 · Rekomendasi",
    description:
      "Ayam tandoori panggang dalam kuah kari mentega gurih manis legit berempah khas JaMeja.",
    detailedStory:
      "Ayam panggang tandoori lembut dalam kuah kari tomat mentega gurih legit berempah khas JaMeja. Dimasak lambat dengan campuran kapulaga, fenugreek liar, dan krim kelapa kental segar yang menghasilkan rasa gurih legit yang kaya dan menghangatkan lidah.",
    image:
      "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&auto=format&fit=crop&q=80",
    isPopular: true,
    tag: "Rekomendasi",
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
    recommendedDrinkSlugs: ["mango-lassi", "es-teh-manis"],
  },
  {
    id: "item-garlic-naan",
    slug: "garlic-naan",
    name: "Garlic Butter Naan",
    category: "Roti",
    price: 18000,
    rating: 4.8,
    ratingText: "★ 4.8 · Rekomendasi",
    description: "Roti pipih berongga renyah oles mentega bawang putih bakar tandoor hangat.",
    detailedStory:
      "Roti pipih khas India utara dipanggang di dinding tungku tandoor membara. Lembut di dalam dan renyah berongga di luar dengan olesan mentega bawang putih harum dan taburan daun ketumbar cincang.",
    image:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80",
    isPopular: true,
    tag: "Rekomendasi",
    portionOptions: [
      { id: "p-reg-naan", name: "1 Porsi (2 Potong)", priceDelta: 0, isDefault: true },
      { id: "p-double-naan", name: "Double (4 Potong)", priceDelta: 14000 },
    ],
  },

  // --- MAKANAN UTAMA ---
  {
    id: "item-chicken-kadai",
    slug: "chicken-kadai",
    name: "Chicken Kadai",
    category: "Makanan",
    price: 46000,
    rating: 4.8,
    ratingText: "★ 4.8 · 850+ Terjual",
    description:
      "Potongan ayam segar ditumis rempah kadai, paprika merah-hijau, dan bawang bombay manis.",
    detailedStory:
      "Ayam potongan dimasak cepat dalam wajan besi tradisional 'kadai' dengan minyak samin, rempah kasar tumbuk, cabai merah, dan paprika segar untuk menghasilkan cita rasa smoky berani.",
    image:
      "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80",
    portionOptions: [
      { id: "p-kadai-reg", name: "Porsi Standar", priceDelta: 0, isDefault: true },
      { id: "p-kadai-jumbo", name: "Porsi Jumbo", priceDelta: 18000 },
    ],
  },
  {
    id: "item-ayam-bakar",
    slug: "ayam-bakar-madu",
    name: "Ayam Bakar Madu JaMeja",
    category: "Makanan",
    price: 38000,
    rating: 4.9,
    ratingText: "★ 4.9 · 1.5k+ Terjual",
    description:
      "Ayam ungkep bumbu rempah bakar arang kayu glazuur madu hutan manis karamel gurih.",
    detailedStory:
      "Ayam pilihan dimarinasi bumbu ungkep 12 jam, dibakar perlahan di atas arang batok kelapa dengan olesan madu hutan alami dan kecap rempah khas nusantara.",
    image:
      "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600&auto=format&fit=crop&q=80",
    tag: "Favorit",
    portionOptions: [
      { id: "p-ab-paha", name: "Paha Madu", priceDelta: 0, isDefault: true },
      { id: "p-ab-dada", name: "Dada Madu", priceDelta: 0 },
      { id: "p-ab-setengah", name: "1/2 Ekor Ayam", priceDelta: 28000 },
    ],
  },
  {
    id: "item-nasgor-wagyu",
    slug: "nasi-goreng-wagyu",
    name: "Nasi Goreng Wagyu",
    category: "Makanan",
    price: 52000,
    rating: 4.9,
    ratingText: "★ 4.9 · 2.1k+ Terjual",
    description:
      "Nasi goreng aroma wok smoky berpadu dengan dadu daging wagyu lembut dan telur mata sapi.",
    detailedStory:
      "Nasi bulir pera digoreng dalam wok panas berkobar bersama potongan daging wagyu meltique berlemak gurih, daun bawang, dan racikan kecap manis spesial JaMeja.",
    image:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&auto=format&fit=crop&q=80",
    tag: "Chef Special",
    portionOptions: [
      { id: "p-ng-reg", name: "Reguler", priceDelta: 0, isDefault: true },
      { id: "p-ng-extra", name: "Ekstra Wagyu (Dobel)", priceDelta: 22000 },
    ],
  },
  {
    id: "item-sop-buntut",
    slug: "sop-buntut",
    name: "Sop Buntut Kuah Rempah",
    category: "Makanan",
    price: 68000,
    rating: 4.9,
    ratingText: "★ 4.9 · 920+ Terjual",
    description:
      "Buntut sapi impor empuk kuah kaldu bening kaya pala, kapulaga, cengkeh, dan wortel manis.",
    detailedStory:
      "Potongan buntut sapi pilihan direbus perlahan selama 6 jam sampai daging terlepas dari tulang. Disajikan dengan kuah kaldu bening beraroma kayu manis, pala, emping melinjo, dan sambal hijau.",
    image:
      "https://images.unsplash.com/photo-1547928576-a4a33237cbc3?w=600&auto=format&fit=crop&q=80",
    portionOptions: [
      { id: "p-sb-kuah", name: "Sop Buntut Kuah", priceDelta: 0, isDefault: true },
      { id: "p-sb-bakar", name: "Sop Buntut Bakar", priceDelta: 6000 },
    ],
  },

  // --- CAMILAN & SIDES ---
  {
    id: "item-pakoras",
    slug: "vegetable-pakoras",
    name: "Vegetable Pakoras",
    category: "Camilan",
    price: 24000,
    rating: 4.7,
    ratingText: "★ 4.7 · 640+ Terjual",
    description:
      "Fritter sayuran renyah tepung kacang chickpea rempah gurih cocolan chutney mint segar.",
    detailedStory:
      "Kombinasi bayam, bawang bombay, dan kentang yang dibalut adonan rempah tepung besan lalu digoreng garing keemasan. Cocok dinikmati dengan saus mint dingin.",
    image:
      "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: "item-tahu-crispy",
    slug: "tahu-crispy",
    name: "Tahu Crispy Cabai Garam",
    category: "Camilan",
    price: 22000,
    rating: 4.8,
    ratingText: "★ 4.8 · 1.1k+ Terjual",
    description:
      "Tahu sutra kotak garing berbalut taburan bawang putih cincang renyah dan irisan cabai rawit.",
    detailedStory:
      "Tahu sutra lembut dibalut tepung berbumbu lalu digoreng sangat renyah. Ditumis bersama bawang putih cincang gurih, irisan cabai rawit pedas, dan daun bawang segar.",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: "item-gulab-jamun",
    slug: "gulab-jamun",
    name: "Gulab Jamun",
    category: "Camilan",
    price: 20000,
    rating: 4.9,
    ratingText: "★ 4.9 · 780+ Terjual",
    description: "Bola susu manis lembut rendaman sirup mawar harum kapulaga disajikan hangat.",
    detailedStory:
      "Hidangan penutup klasik dari adonan padatan susu khoya murni yang digoreng perlahan lalu direndam dalam sirup gula wangi air mawar dan serpihan kapulaga.",
    image:
      "https://images.unsplash.com/photo-1605197148560-6bdfd807656d?w=600&auto=format&fit=crop&q=80",
  },

  // --- MINUMAN DINGIN ---
  {
    id: "item-mango-lassi",
    slug: "mango-lassi",
    name: "Mango Lassi",
    category: "Minuman",
    price: 26000,
    rating: 4.9,
    ratingText: "★ 4.9 · 1.8k+ Terjual",
    description: "Yogurt segar kocok mangga arumanis legit kental dingin aroma kapulaga.",
    detailedStory:
      "Minuman yogurt probiotik dingin berpadu dengan mangga arumanis masak pohon. Rasanya manis segar dengan sedikit sentuhan rempah kapulaga hijau yang menetralkan rasa pedas makanan utama.",
    image:
      "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600&auto=format&fit=crop&q=80",
    tag: "Best Seller",
  },
  {
    id: "item-kopi-susu",
    slug: "es-kopi-susu",
    name: "Es Kopi Susu Gula Aren",
    category: "Minuman",
    price: 22000,
    rating: 4.8,
    ratingText: "★ 4.8 · 3.2k+ Terjual",
    description:
      "Espresso house blend robusta-arabika susu segar dingin manis legit gula aren organik.",
    detailedStory:
      "Racikan espresso pekat dengan susu cair dingin creamy dan sirup gula aren murni khas pedalaman Jawa Barat yang manis legit lembut di tenggorokan.",
    image:
      "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: "item-teh-manis",
    slug: "es-teh-manis",
    name: "Es Teh Manis Jasmine",
    category: "Minuman",
    price: 8000,
    rating: 4.8,
    ratingText: "★ 4.8 · 4.5k+ Terjual",
    description: "Seduhan daun teh melati wangi segar dingin manis pas pelepas dahaga.",
    detailedStory:
      "Daun teh hijau melati pilihan diseduh air mendidih lalu disajikan dingin dengan es batu kristal dan gula cair tebu asli.",
    image:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: "item-lemon-tea",
    slug: "lemon-tea-mint",
    name: "Lemon Tea Ice with Mint",
    category: "Minuman",
    price: 16000,
    rating: 4.7,
    ratingText: "★ 4.7 · 1.4k+ Terjual",
    description: "Teh hitam dingin perasan lemon segar alami dan remasan daun mint harum.",
    detailedStory:
      "Perasan lemon segar asli dipadukan dengan teh hitam aromatik dan es batu kristal dengan aroma mint dingin menyegarkan.",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80",
  },
];

export const MOCK_CUSTOMER_NOTIFICATIONS: CustomerNotification[] = [
  {
    id: "notif-1",
    category: "Pesanan",
    type: "kitchen",
    title: "Pesanan Sedang Dimasak di Dapur",
    message: "Chef sedang menyiapkan Butter Chicken Masala & Garlic Naan.",
    timestamp: "14:30",
    isUnread: true,
    actionUrl: "/qr/T-4/status",
  },
  {
    id: "notif-2",
    category: "Pesanan",
    type: "order",
    title: "Pesanan #JM-2026-0428 Dikonfirmasi",
    message: "Pesanan Meja T-04 telah dicatat kasir & diteruskan ke dapur.",
    timestamp: "14:24",
    isUnread: true,
    actionUrl: "/qr/T-4/status",
  },
  {
    id: "notif-3",
    category: "Layanan Meja",
    type: "service",
    title: "Panggilan Pelayan Direspon",
    message: "Staff pelayan sedang menuju Meja T-04 (Bantuan Sendok & Air).",
    timestamp: "14:15",
    isUnread: true,
    actionUrl: "/qr/T-4/panggil/feedback",
  },
  {
    id: "notif-4",
    category: "Promo Resto",
    type: "promo",
    title: "Diskon 20% Happy Hour Dine-in",
    message: "Potongan otomatis untuk menu Signature JaMeja pkl 14:00 - 17:00.",
    timestamp: "13:45",
    isUnread: false,
  },
  {
    id: "notif-5",
    category: "Tagihan",
    type: "bill",
    title: "Tagihan Meja T-04 Siap Dibayar",
    message: "Total Rp 183.000. Bayar mandiri lewat QRIS di HP atau di kasir.",
    timestamp: "13:10",
    isUnread: false,
    actionUrl: "/qr/T-4/bill",
  },
  {
    id: "notif-6",
    category: "Pesanan",
    type: "order",
    title: "Pesanan Batch 1 Selesai Disajikan",
    message: "Semua hidangan pembuka telah diantar ke Meja T-04.",
    timestamp: "12:50",
    isUnread: false,
    actionUrl: "/qr/T-4/status",
  },
];
