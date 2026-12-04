"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";
import {
  createStaffUser,
  deactivateStaffUser,
  fetchStaffUsers,
  mapUiRoleToBeRole,
  mapUserDtoToStaffItem,
  updateStaffUser,
  updateStaffUserRole,
} from "../api";
import { UserTabSwitcher } from "./user-tab-switcher";
import { StaffFilterToolbar } from "./staff-filter-toolbar";
import { StaffDirectoryTable } from "./staff-directory-table";
import { INITIAL_PERMISSIONS_DATA } from "../data";
import type { PermissionRow, RoleType, StaffFilterTab, StaffItem } from "../types";
import type { TambahStaffSubmitMeta } from "./tambah-staff-modal";

const PermissionMatrixCard = dynamic(
  () => import("./permission-matrix-card").then((m) => m.PermissionMatrixCard),
  { loading: () => <Skeleton className="h-[540px] w-full rounded-[16px] bg-white/80" /> },
);

const KelolaStaffDrawer = dynamic(
  () => import("./kelola-staff-drawer").then((m) => m.KelolaStaffDrawer),
  { ssr: false },
);

const TambahStaffModal = dynamic(
  () => import("./tambah-staff-modal").then((m) => m.TambahStaffModal),
  { ssr: false },
);

const USER_PERMISSIONS_STORAGE_KEY = "jameja_admin_user_permissions_v1";

function loadPersistedPermissions(): PermissionRow[] {
  if (typeof window === "undefined") return INITIAL_PERMISSIONS_DATA;
  try {
    const raw = window.localStorage.getItem(USER_PERMISSIONS_STORAGE_KEY);
    if (!raw) return INITIAL_PERMISSIONS_DATA;
    const parsed = JSON.parse(raw) as PermissionRow[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PERMISSIONS_DATA;
  } catch {
    return INITIAL_PERMISSIONS_DATA;
  }
}

export function AdminUserView() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<"daftar" | "peran">(() =>
    searchParams.get("tab") === "peran" ? "peran" : "daftar",
  );
  const [permissions, setPermissions] = useState<PermissionRow[]>(loadPersistedPermissions);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<StaffFilterTab>("Semua");
  const [currentPage, setCurrentPage] = useState(1);

  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const usersQuery = useQuery({
    queryKey: queryKeys.users.list(),
    queryFn: fetchStaffUsers,
  });

  const staffList: StaffItem[] = useMemo(
    () => (usersQuery.data ?? []).map(mapUserDtoToStaffItem),
    [usersQuery.data],
  );

  const selectedStaffForEdit = useMemo(
    () => staffList.find((s) => s.id === editingStaffId) ?? null,
    [staffList, editingStaffId],
  );

  const counts = useMemo(
    () => ({
      all: staffList.length,
      online: staffList.filter((s) => s.isActive).length,
      manager: staffList.filter((s) => s.roleType === "Manager").length,
      kasir: staffList.filter((s) => s.roleType === "Kasir").length,
      waiter: staffList.filter((s) => s.roleType === "Waiter").length,
      kitchen: staffList.filter((s) => s.roleType === "Kitchen").length,
      bar: staffList.filter((s) => s.roleType === "Bar").length,
    }),
    [staffList],
  );

  const filteredStaff = useMemo(() => {
    return staffList.filter((staff) => {
      if (selectedFilter === "Online" && !staff.isActive) return false;
      if (
        selectedFilter !== "Semua" &&
        selectedFilter !== "Online" &&
        staff.roleType !== selectedFilter
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = staff.name.toLowerCase().includes(q);
        const matchEmail = staff.email.toLowerCase().includes(q);
        const matchRole = staff.roleTitle.toLowerCase().includes(q);
        if (!matchName && !matchEmail && !matchRole) return false;
      }
      return true;
    });
  }, [staffList, selectedFilter, searchQuery]);

  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(filteredStaff.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStaff = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredStaff.slice(start, start + itemsPerPage);
  }, [filteredStaff, safePage]);

  const invalidateUsers = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
  };

  const addStaffMutation = useMutation({
    mutationFn: async ({
      newStaff,
      meta,
    }: {
      newStaff: Omit<StaffItem, "id">;
      meta: TambahStaffSubmitMeta;
    }) => {
      const created = await createStaffUser({
        name: newStaff.name,
        email: newStaff.email,
        password: meta.password,
        password_confirmation: meta.password,
        pin: newStaff.pinCode || null,
        role: mapUiRoleToBeRole(newStaff.roleType),
        must_change_password: true,
      });

      if (!newStaff.isActive) {
        await updateStaffUser(created.id, { is_active: false });
      }
      return created;
    },
    onSuccess: async (created) => {
      await invalidateUsers();
      toastAction("save", `Staff baru "${created.name}" berhasil ditambahkan`);
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const saveStaffMutation = useMutation({
    mutationFn: async (updatedStaff: StaffItem) => {
      const previous = staffList.find((s) => s.id === updatedStaff.id);
      const updated = await updateStaffUser(updatedStaff.id, {
        name: updatedStaff.name,
        email: updatedStaff.email,
        is_active: updatedStaff.isActive,
        ...(updatedStaff.pinCode ? { pin: updatedStaff.pinCode } : {}),
      });

      if (previous && previous.roleType !== updatedStaff.roleType) {
        await updateStaffUserRole(updatedStaff.id, mapUiRoleToBeRole(updatedStaff.roleType));
      }

      return updated;
    },
    onSuccess: async (updated) => {
      await invalidateUsers();
      toastAction("edit", `Akun staff "${updated.name}" berhasil diperbarui`);
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: async (staffId: string) => deactivateStaffUser(staffId),
    onSuccess: async () => {
      await invalidateUsers();
      toastAction("delete", "Akun staff berhasil dinonaktifkan");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const handleTogglePermission = (permissionId: string, role: RoleType) => {
    const roleKey = role.toLowerCase() as "manager" | "kasir" | "waiter" | "kitchen" | "bar";
    setPermissions((prev) =>
      prev.map((perm) =>
        perm.id === permissionId ? { ...perm, [roleKey]: !perm[roleKey] } : perm,
      ),
    );
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pr-3.5 pb-3.5">
        <AdminTopbar greeting="Manajemen Pengguna & Matriks Hak Akses" />

        <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-[16px] bg-[#F8F8FA] p-4 lg:p-5">
          <UserTabSwitcher
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
            staffCount={staffList.length}
            onAddStaff={() => setIsAddModalOpen(true)}
            onResetDefault={() => {
              setPermissions(INITIAL_PERMISSIONS_DATA);
              try {
                window.localStorage.removeItem(USER_PERMISSIONS_STORAGE_KEY);
              } catch {
                // Ignore storage restrictions.
              }
              toastAction("restore", "Matriks hak akses dikembalikan ke default");
            }}
            onSaveChanges={() => {
              try {
                window.localStorage.setItem(
                  USER_PERMISSIONS_STORAGE_KEY,
                  JSON.stringify(permissions),
                );
                toastAction("save", "Matriks hak akses tersimpan di kebijakan outlet");
              } catch {
                toast.error("Gagal menyimpan matriks hak akses");
              }
            }}
          />

          {activeTab === "daftar" ? (
            <div className="border-specular-neutral flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
              <StaffFilterToolbar
                searchQuery={searchQuery}
                onSearchChange={(q) => {
                  setSearchQuery(q);
                  setCurrentPage(1);
                }}
                selectedFilter={selectedFilter}
                onFilterChange={(f) => {
                  setSelectedFilter(f);
                  setCurrentPage(1);
                }}
                counts={counts}
              />

              {usersQuery.isError ? (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                  <p className="text-[14px] font-semibold text-zinc-900">
                    Gagal memuat daftar pengguna
                  </p>
                  <p className="mt-1 text-[12.5px] text-zinc-500">
                    {toApiError(usersQuery.error).message}
                  </p>
                </div>
              ) : (
                <StaffDirectoryTable
                  staffList={paginatedStaff}
                  currentPage={safePage}
                  totalPages={totalPages}
                  totalItems={filteredStaff.length}
                  onPageChange={setCurrentPage}
                  onEditStaff={(staff) => setEditingStaffId(staff.id)}
                />
              )}
            </div>
          ) : (
            <PermissionMatrixCard
              permissions={permissions}
              onTogglePermission={handleTogglePermission}
            />
          )}
        </main>
      </div>

      {editingStaffId && (
        <KelolaStaffDrawer
          staff={selectedStaffForEdit}
          isOpen={Boolean(selectedStaffForEdit)}
          onClose={() => setEditingStaffId(null)}
          onSave={async (updatedStaff) => {
            await saveStaffMutation.mutateAsync(updatedStaff);
          }}
          onDeactivate={async (staffId) => {
            await deactivateMutation.mutateAsync(staffId);
          }}
        />
      )}

      {isAddModalOpen && (
        <TambahStaffModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={async (newStaff, meta) => {
            await addStaffMutation.mutateAsync({ newStaff, meta });
          }}
          staffCount={staffList.length}
          isSubmitting={addStaffMutation.isPending}
        />
      )}
    </div>
  );
}
