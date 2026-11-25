"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { MenuKpiCards } from "./menu-kpi-cards";
import { MenuToolbar } from "./menu-toolbar";
import { MenuCatalogTable } from "./menu-catalog-table";

const AddMenuModal = dynamic(() => import("./add-menu-modal").then((m) => m.AddMenuModal), {
  ssr: false,
});

const KelolaKategoriDrawer = dynamic(
  () => import("./kelola-kategori-drawer").then((m) => m.KelolaKategoriDrawer),
  { ssr: false },
);
import { INITIAL_MENU_ITEMS, INITIAL_MENU_KPIS } from "../data";
import type { AdminMenuItem, MenuKpiSummary } from "../types";

export function AdminMenuView() {
  const searchParams = useSearchParams();
  const initialQ = searchParams?.get("q") ?? "";
  const initialFilterOpen = searchParams?.get("filter") === "open";

  const [items, setItems] = useState<AdminMenuItem[]>(INITIAL_MENU_ITEMS);
  const [categories, setCategories] = useState<string[]>([
    "Curries & Mains",
    "Tandoor & Grill",
    "Breads & Naan",
    "Beverages",
    "Appetizers & Snacks",
    "Desserts",
  ]);
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [selectedCategory, setSelectedCategory] = useState("Semua Kategori");
  const [selectedStation, setSelectedStation] = useState("Semua Station");
  const [kpiFilter, setKpiFilter] = useState<"all" | "active" | "sold_out">("all");
  const [isCategoryOpen, setIsCategoryOpen] = useState(initialFilterOpen);

  // Drawer State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminMenuItem | null>(null);

  // Dynamic KPI Summary calculated from current items
  const summary: MenuKpiSummary = useMemo(() => {
    const total = items.length;
    const active = items.filter((i) => i.status === "available").length;
    const soldOut = items.filter((i) => i.status === "sold_out").length;
    const avgMargin =
      total > 0
        ? Number((items.reduce((acc, curr) => acc + curr.marginPercent, 0) / total).toFixed(1))
        : 0;

    return {
      totalMenu: total,
      totalChangePercent: INITIAL_MENU_KPIS.totalChangePercent,
      activeMenu: active,
      activeChangePercent: INITIAL_MENU_KPIS.activeChangePercent,
      soldOutMenu: soldOut,
      soldOutChangePercent: INITIAL_MENU_KPIS.soldOutChangePercent,
      averageMarginPercent: avgMargin,
      marginChangePercent: INITIAL_MENU_KPIS.marginChangePercent,
    };
  }, [items]);

  const itemCountsByCategory = useMemo(() => {
    return categories.reduce<Record<string, number>>((acc, cat) => {
      acc[cat] = items.filter((item) => item.category === cat).length;
      return acc;
    }, {});
  }, [categories, items]);

  const handleAddCategory = (categoryName: string) => {
    setCategories((prev) => [...prev, categoryName]);
  };

  const handleDeleteCategory = (categoryName: string) => {
    setCategories((prev) => prev.filter((c) => c !== categoryName));
    if (selectedCategory === categoryName) {
      setSelectedCategory("Semua Kategori");
    }
  };

  // Filtered Items for Catalog Table
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // KPI quick filter
      if (kpiFilter === "active" && item.status !== "available") return false;
      if (kpiFilter === "sold_out" && item.status !== "sold_out") return false;

      // Category filter
      if (selectedCategory !== "Semua Kategori" && item.category !== selectedCategory) {
        return false;
      }

      // Station filter
      if (selectedStation !== "Semua Station" && item.station !== selectedStation) {
        return false;
      }

      // Search query filter (matches name, SKU, or category)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesSku = item.sku.toLowerCase().includes(q);
        const matchesCategory = item.category.toLowerCase().includes(q);
        if (!matchesName && !matchesSku && !matchesCategory) return false;
      }

      return true;
    });
  }, [items, kpiFilter, selectedCategory, selectedStation, searchQuery]);

  // Handlers
  const handleToggleStatus = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextStatus = item.status === "available" ? "sold_out" : "available";
          return { ...item, status: nextStatus };
        }
        return item;
      }),
    );
  };

  const handleSaveItem = (savedItem: AdminMenuItem) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === savedItem.id);
      if (exists) {
        return prev.map((i) => (i.id === savedItem.id ? savedItem : i));
      }
      return [savedItem, ...prev];
    });
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleEditItem = (item: AdminMenuItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Main Content Column */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        {/* Topbar Header (68px) */}
        <AdminTopbar greeting="Menu & Katalog Produk" />

        {/* Dashboard Well / Content Container */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Row 1 · KPI Metrics */}
            <MenuKpiCards summary={summary} onFilterChange={(f) => setKpiFilter(f)} />

            {/* Row 2 · Action & Filter Toolbar */}
            <MenuToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedStation={selectedStation}
              onStationChange={setSelectedStation}
              onAddMenuClick={handleOpenAddModal}
              onManageCategoriesClick={() => setIsCategoryDrawerOpen(true)}
              categories={categories}
              itemCountsByCategory={itemCountsByCategory}
              totalMenuCount={items.length}
              isCategoryOpen={isCategoryOpen}
              onToggleCategoryOpen={() => setIsCategoryOpen((prev) => !prev)}
            />

            {/* Row 3 · Card · Katalog Menu & Kategori */}
            <MenuCatalogTable
              items={filteredItems}
              searchQuery={searchQuery}
              onToggleStatus={handleToggleStatus}
              onEditItem={handleEditItem}
              onDeleteItem={handleDeleteItem}
              selectedStation={selectedStation}
              onStationChange={setSelectedStation}
            />
          </main>
        </div>
      </div>

      {/* Add / Edit Menu Right Drawer */}
      {isModalOpen && (
        <AddMenuModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveItem}
          editItem={editingItem}
          categories={categories}
        />
      )}

      {/* Kelola Kategori Right Drawer */}
      {isCategoryDrawerOpen && (
        <KelolaKategoriDrawer
          isOpen={isCategoryDrawerOpen}
          onClose={() => setIsCategoryDrawerOpen(false)}
          categories={categories}
          items={items}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
          onSelectCategoryFilter={setSelectedCategory}
        />
      )}
    </div>
  );
}
