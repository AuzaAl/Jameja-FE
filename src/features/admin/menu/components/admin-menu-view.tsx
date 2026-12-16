"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";
import {
  computeMenuKpiSummary,
  createMenu,
  createMenuCategory,
  deleteMenu,
  deleteMenuCategory,
  deleteMenuPhoto,
  fetchMenuCategories,
  fetchMenus,
  mapMenuDtoToAdminItem,
  updateMenu,
  updateMenuAvailability,
  uploadMenuPhoto,
  type BeStationCode,
} from "../api";
import { MenuKpiCards } from "./menu-kpi-cards";
import { MenuToolbar } from "./menu-toolbar";
import { MenuCatalogTable } from "./menu-catalog-table";
import { AddMenuModal, clearNewMenuDraft, type AddMenuSubmitMeta } from "./add-menu-modal";
import { KelolaKategoriDrawer } from "./kelola-kategori-drawer";
import type { AdminMenuItem } from "../types";

export function AdminMenuView() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useSession();
  // Supervisor only holds `menu.availability` permission, not `menu.manage`.
  const canManageCatalog = user?.role !== "supervisor";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua Kategori");
  const [selectedStation, setSelectedStation] = useState("Semua Station");
  const [kpiFilter, setKpiFilter] = useState<"all" | "active" | "sold_out">("all");

  const [isCategoryOpen, setIsCategoryOpen] = useState(() => searchParams.get("filter") === "open");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminMenuItem | null>(null);

  const menusQuery = useQuery({
    queryKey: queryKeys.menu.list(),
    queryFn: fetchMenus,
  });

  const categoriesQuery = useQuery({
    queryKey: queryKeys.menu.categories(),
    queryFn: fetchMenuCategories,
  });

  const categoryOptions = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);
  const categories = useMemo(() => categoryOptions.map((cat) => cat.name), [categoryOptions]);

  const items = useMemo(
    () => (menusQuery.data ?? []).map(mapMenuDtoToAdminItem),
    [menusQuery.data],
  );

  const stations = useMemo(() => {
    const set = new Set<string>(["Dapur", "Bar"]);
    for (const item of items) {
      if (item.station) set.add(item.station);
    }
    return Array.from(set);
  }, [items]);

  const itemCountsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of categories) map[cat] = 0;
    for (const item of items) {
      map[item.category] = (map[item.category] ?? 0) + 1;
    }
    return map;
  }, [items, categories]);

  const itemCountsByStation = useMemo(() => {
    const map: Record<string, number> = {};
    for (const st of stations) map[st] = 0;
    for (const item of items) {
      map[item.station] = (map[item.station] ?? 0) + 1;
    }
    return map;
  }, [items, stations]);

  const summary = useMemo(() => computeMenuKpiSummary(items), [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (kpiFilter === "active" && item.status !== "available") return false;
      if (kpiFilter === "sold_out" && item.status !== "sold_out") return false;
      if (selectedCategory !== "Semua Kategori" && item.category !== selectedCategory) {
        return false;
      }
      if (selectedStation !== "Semua Station" && item.station !== selectedStation) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesSku = item.sku.toLowerCase().includes(q);
        const matchesCat = item.category.toLowerCase().includes(q);
        if (!matchesName && !matchesSku && !matchesCat) return false;
      }
      return true;
    });
  }, [items, kpiFilter, selectedCategory, selectedStation, searchQuery]);

  const invalidateMenuQueries = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.menu.all });
  };

  const toggleStatusMutation = useMutation({
    mutationFn: async (item: AdminMenuItem) => {
      return updateMenuAvailability(item.id, item.status !== "available");
    },
    onSuccess: async (updated) => {
      await invalidateMenuQueries();
      toastAction(
        "edit",
        `${updated.name} ditandai ${updated.is_available ? "Tersedia" : "Habis"}`,
      );
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const saveMenuMutation = useMutation({
    mutationFn: async ({ item, meta }: { item: AdminMenuItem; meta?: AddMenuSubmitMeta }) => {
      const categoryId =
        meta?.categoryId ?? categoryOptions.find((cat) => cat.name === item.category)?.id;

      if (!categoryId) {
        throw new Error("Kategori menu wajib dipilih terlebih dahulu.");
      }

      const payload = {
        menu_category_id: categoryId,
        sku: item.sku?.trim() || null,
        name: item.name,
        description: item.description ?? null,
        price: item.sellingPrice,
        cost_price: Number(item.costPrice ?? 0),
        is_available: item.status === "available",
      };

      const saved = editingItem
        ? await updateMenu(editingItem.id, payload)
        : await createMenu(payload);

      if (meta?.photoFile) {
        try {
          await uploadMenuPhoto(saved.id, meta.photoFile);
        } catch (uploadErr) {
          // Promote newly created menu to edit mode so retrying photo upload updates instead of duplicating.
          await invalidateMenuQueries();
          clearNewMenuDraft();
          if (!editingItem) {
            setEditingItem(mapMenuDtoToAdminItem(saved));
          }
          const detail = toApiError(uploadErr).message;
          throw new Error(`Menu tersimpan, namun foto gagal diunggah: ${detail}`);
        }
      } else if (meta?.removePhoto && editingItem?.photoUrl) {
        await deleteMenuPhoto(saved.id);
      }

      return saved;
    },
    onSuccess: async (saved) => {
      await invalidateMenuQueries();
      toastAction(
        "save",
        editingItem ? `Perubahan "${saved.name}" disimpan` : `Menu "${saved.name}" ditambahkan`,
      );
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const deleteMenuMutation = useMutation({
    mutationFn: async (id: string) => deleteMenu(id),
    onSuccess: async () => {
      await invalidateMenuQueries();
      toastAction("delete", "Menu dihapus dari katalog");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const addCategoryMutation = useMutation({
    mutationFn: async ({ name, station = "kitchen" }: { name: string; station?: BeStationCode }) =>
      createMenuCategory({ name, station, is_active: true }),
    onSuccess: async (created) => {
      await invalidateMenuQueries();
      toastAction("save", `Kategori "${created.name}" ditambahkan`);
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (categoryId: number) => deleteMenuCategory(categoryId),
    onSuccess: async () => {
      await invalidateMenuQueries();
      toastAction("delete", "Kategori menu dihapus");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const handleToggleStatus = (id: string) => {
    const target = items.find((item) => item.id === id);
    if (!target) return;
    toggleStatusMutation.mutate(target);
  };

  const handleSaveItem = async (savedItem: AdminMenuItem, meta?: AddMenuSubmitMeta) => {
    await saveMenuMutation.mutateAsync({ item: savedItem, meta });
  };

  const handleDeleteItem = (id: string) => {
    deleteMenuMutation.mutate(id);
  };

  const handleAddCategory = async (categoryName: string, station?: BeStationCode) => {
    await addCategoryMutation.mutateAsync({ name: categoryName, station });
  };

  const handleDeleteCategory = async (categoryName: string) => {
    const target = categoryOptions.find((cat) => cat.name === categoryName);
    if (!target) return;
    if (selectedCategory === categoryName) {
      setSelectedCategory("Semua Kategori");
    }
    await deleteCategoryMutation.mutateAsync(target.id);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        <AdminTopbar greeting="Menu & Katalog Produk" />

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            <MenuKpiCards summary={summary} onFilterChange={setKpiFilter} />

            <MenuToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedStation={selectedStation}
              onStationChange={setSelectedStation}
              onAddMenuClick={() => {
                setEditingItem(null);
                setIsModalOpen(true);
              }}
              onManageCategoriesClick={() => setIsCategoryDrawerOpen(true)}
              categories={categories}
              stations={stations}
              itemCountsByCategory={itemCountsByCategory}
              itemCountsByStation={itemCountsByStation}
              totalMenuCount={items.length}
              isCategoryOpen={isCategoryOpen}
              onToggleCategoryOpen={() => setIsCategoryOpen((prev) => !prev)}
              canManageCatalog={canManageCatalog}
            />

            {menusQuery.isError ? (
              <div className="border-specular-neutral flex flex-1 flex-col items-center justify-center rounded-[16px] bg-white p-8 text-center">
                <p className="text-[14px] font-semibold text-zinc-900">Gagal memuat katalog menu</p>
                <p className="mt-1 text-[12.5px] text-zinc-500">
                  {toApiError(menusQuery.error).message}
                </p>
              </div>
            ) : (
              <MenuCatalogTable
                items={filteredItems}
                searchQuery={searchQuery}
                onToggleStatus={handleToggleStatus}
                onEditItem={(item) => {
                  setEditingItem(item);
                  setIsModalOpen(true);
                }}
                onDeleteItem={handleDeleteItem}
                selectedStation={selectedStation}
                onStationChange={setSelectedStation}
                stations={stations}
                canManageCatalog={canManageCatalog}
              />
            )}
          </main>
        </div>
      </div>

      {isModalOpen && (
        <AddMenuModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveItem}
          editItem={editingItem}
          categories={categories}
          categoryOptions={categoryOptions}
          isSubmitting={saveMenuMutation.isPending}
        />
      )}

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
