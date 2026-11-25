"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { UserTabSwitcher } from "./user-tab-switcher";
import { StaffFilterToolbar } from "./staff-filter-toolbar";
import { StaffDirectoryTable } from "./staff-directory-table";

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
import { INITIAL_STAFF_DATA, INITIAL_PERMISSIONS_DATA } from "../data";
import type { StaffItem, StaffFilterTab, PermissionRow, RoleType } from "../types";

export function AdminUserView() {
  const searchParams = useSearchParams();
  const tabQuery = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState<"daftar" | "peran">(
    tabQuery === "peran" ? "peran" : "daftar",
  );
  const [staffList, setStaffList] = useState<StaffItem[]>(INITIAL_STAFF_DATA);
  const [permissions, setPermissions] = useState<PermissionRow[]>(INITIAL_PERMISSIONS_DATA);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<StaffFilterTab>("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStaffForEdit, setSelectedStaffForEdit] = useState<StaffItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const showToast = (msg: string) => {
    toast.success(msg.replace(/^✓\s*/, ""));
  };

  // Dynamic counts for filter pills
  const counts = useMemo(() => {
    return {
      all: staffList.length,
      online: staffList.filter((s) => s.status === "Online Shift").length,
      manager: staffList.filter((s) => s.roleType === "Manager").length,
      kasir: staffList.filter((s) => s.roleType === "Kasir").length,
      waiter: staffList.filter((s) => s.roleType === "Waiter").length,
      kitchen: staffList.filter((s) => s.roleType === "Kitchen").length,
      bar: staffList.filter((s) => s.roleType === "Bar").length,
    };
  }, [staffList]);

  // Filtered staff list for Tab 1
  const filteredStaff = useMemo(() => {
    return staffList.filter((staff) => {
      // Role / Status filter
      if (selectedFilter === "Online" && staff.status !== "Online Shift") {
        return false;
      }
      if (
        selectedFilter !== "Semua" &&
        selectedFilter !== "Online" &&
        staff.roleType !== selectedFilter
      ) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = staff.name.toLowerCase().includes(q);
        const matchEmail = staff.email.toLowerCase().includes(q);
        const matchRole = staff.roleTitle.toLowerCase().includes(q);
        return matchName || matchEmail || matchRole;
      }

      return true;
    });
  }, [staffList, selectedFilter, searchQuery]);

  // Pagination (10 per page as in Figcraft: 10 on Page 1, 2 on Page 2)
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredStaff.length / pageSize));
  const paginatedStaff = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredStaff.slice(start, start + pageSize);
  }, [filteredStaff, currentPage]);

  // Handlers
  const handleEditStaff = (staff: StaffItem) => {
    setSelectedStaffForEdit(staff);
    setIsDrawerOpen(true);
  };

  const handleSaveStaff = (updatedStaff: StaffItem) => {
    setStaffList((prev) => prev.map((s) => (s.id === updatedStaff.id ? updatedStaff : s)));
    showToast(`Data staff "${updatedStaff.name}" berhasil diperbarui!`);
  };

  const handleDeactivateStaff = (staffId: string) => {
    setStaffList((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, isActive: false, status: "Off-Duty" } : s)),
    );
    showToast("Akun staff berhasil dinonaktifkan!");
  };

  const handleAddStaff = (newStaffData: Omit<StaffItem, "id">) => {
    const newId = `staff-${Date.now().toString().slice(-4)}`;
    const newStaff: StaffItem = {
      ...newStaffData,
      id: newId,
    };
    setStaffList((prev) => [...prev, newStaff]);
    showToast(`Staff baru "${newStaffData.name}" berhasil ditambahkan!`);
  };

  const handleTogglePermission = (permissionId: string, role: RoleType) => {
    const roleKey = role.toLowerCase() as "manager" | "kasir" | "waiter" | "kitchen" | "bar";
    setPermissions((prev) =>
      prev.map((perm) => {
        if (perm.id === permissionId) {
          return {
            ...perm,
            [roleKey]: !perm[roleKey],
          };
        }
        return perm;
      }),
    );
  };

  const handleResetDefaultPermissions = () => {
    setPermissions(INITIAL_PERMISSIONS_DATA);
    showToast("Matriks hak akses berhasil di-reset ke default!");
  };

  const handleSavePermissions = () => {
    showToast("✓ Perubahan matriks hak akses berhasil disimpan ke sistem!");
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pr-3.5 pb-3.5">
        {/* Topbar: Manajemen Pengguna & Matriks Hak Akses */}
        <AdminTopbar
          greeting="Manajemen Pengguna & Matriks Hak Akses"
          userName="Ana R."
          userRole="Shift · Counter"
        />

        {/* Dashboard Well (Figcraft: size 1026x919, bg #F5F6F8, rounded 16px, pad 16px 20px) */}
        <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-[16px] bg-[#F8F8FA] p-4 lg:p-5">
          {/* Top Tab & Action Row (Tab Switcher + Header Actions) */}
          <UserTabSwitcher
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
            staffCount={staffList.length}
            onAddStaff={() => setIsAddModalOpen(true)}
            onResetDefault={handleResetDefaultPermissions}
            onSaveChanges={handleSavePermissions}
          />

          {/* Content Area */}
          {activeTab === "daftar" ? (
            /* Tab 1: Staff Directory Card (Figcraft: size 986x764, bg #FFFFFF, rounded 16px) */
            <div className="border-specular-neutral flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
              {/* Filter Toolbar (Search input + 7 role filter pills) */}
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

              {/* Staff Table with Rows & Footer Pager */}
              <StaffDirectoryTable
                staffList={paginatedStaff}
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredStaff.length}
                onPageChange={setCurrentPage}
                onEditStaff={handleEditStaff}
              />
            </div>
          ) : (
            /* Tab 2: Permission Matrix Card (Figcraft: size 986x652, bg #FFFFFF, rounded 16px) */
            <PermissionMatrixCard
              permissions={permissions}
              onTogglePermission={handleTogglePermission}
            />
          )}
        </main>
      </div>

      {/* Kelola Staff Modal / Drawer */}
      {isDrawerOpen && (
        <KelolaStaffDrawer
          staff={selectedStaffForEdit}
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          onSave={handleSaveStaff}
          onDeactivate={handleDeactivateStaff}
        />
      )}

      {/* Tambah Staff Modal */}
      {isAddModalOpen && (
        <TambahStaffModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddStaff}
          staffCount={staffList.length}
        />
      )}
    </div>
  );
}
