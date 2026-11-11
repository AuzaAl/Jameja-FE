export type KitchenStation =
  | "Curry Station"
  | "Grill Station"
  | "Tandoor Station"
  | "Bar & Drinks"
  | "Fry Station"
  | "Dessert Station";

export type MenuCategory =
  | "Curries & Mains"
  | "Tandoor & Grill"
  | "Breads & Naan"
  | "Beverages"
  | "Appetizers & Snacks"
  | "Desserts";

export type MenuStockStatus = "available" | "sold_out";

export interface AdminMenuItem {
  id: string;
  sku: string;
  name: string;
  category: MenuCategory;
  costPrice: number; // HPP / Modal
  sellingPrice: number; // Harga Jual
  marginPercent: number; // e.g. 56.4
  station: KitchenStation;
  status: MenuStockStatus;
  image: string;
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
