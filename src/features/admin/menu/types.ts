export type KitchenStation =
  | "Dapur"
  | "Bar"
  | "Curry Station"
  | "Grill Station"
  | "Tandoor Station"
  | "Bar & Drinks"
  | "Fry Station"
  | "Dessert Station"
  | (string & {});

export type MenuCategory =
  | "Curries & Mains"
  | "Tandoor & Grill"
  | "Breads & Naan"
  | "Beverages"
  | "Appetizers & Snacks"
  | "Desserts"
  | (string & {});

export type MenuStockStatus = "available" | "sold_out";

export interface AdminMenuItem {
  id: string;
  categoryId?: number;
  sku: string;
  name: string;
  category: MenuCategory;
  costPrice: number; // HPP / Modal
  sellingPrice: number; // Harga Jual
  marginPercent: number; // e.g. 56.4
  station: KitchenStation;
  status: MenuStockStatus;
  image: string;
  photoUrl?: string | null;
  description?: string;
  stockQty?: number;
}

export interface MenuKpiSummary {
  totalMenu: number;
  totalChangePercent: number;
  activeMenu: number;
  activeChangePercent: number;
  soldOutMenu: number;
  soldOutChangePercent: number;
  averageMarginPercent: number;
  marginChangePercent: number;
}
