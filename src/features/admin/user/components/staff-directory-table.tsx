"use client";

import type { StaffItem } from "../types";

interface StaffDirectoryTableProps {
  staffList: StaffItem[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onEditStaff: (staff: StaffItem) => void;
}

export function StaffDirectoryTable({
  staffList,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  onEditStaff,
}: StaffDirectoryTableProps) {
  const startIdx = (currentPage - 1) * 10 + 1;
  const endIdx = Math.min(currentPage * 10, totalItems);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Table Content */}
      <div className="no-scrollbar flex-1 overflow-x-auto overflow-y-auto">
        <table className="w-full min-w-[700px] border-collapse text-left">
          {/* Table Header */}
          <thead>
            <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA]/70">
              <th className="px-5 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                STAFF
              </th>
              <th className="w-[200px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                PERAN
              </th>
              <th className="w-[120px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                PIN POS
              </th>
              <th className="w-[150px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                STATUS SHIFT
              </th>
              <th className="w-[90px] px-5 py-2.5 text-right text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                AKSI
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-[#F4F4F5]">
            {staffList.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-[13px] text-[#71717A]">
                  Tidak ada data staff yang cocok dengan filter atau pencarian.
                </td>
              </tr>
            ) : (
              staffList.map((staff) => (
                <tr key={staff.id} className="group transition-colors hover:bg-zinc-50/70">
                  {/* STAFF Column */}
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[12px] font-semibold text-[#52525B]">
                        {staff.initials}
                      </div>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-[13px] font-semibold text-[#09090B]">
                          {staff.name}
                        </span>
                        <span className="truncate text-[11.5px] font-normal text-[#71717A]">
                          {staff.email}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* PERAN Column */}
                  <td className="px-4 py-2.5 text-[13px] font-normal text-[#09090B]">
                    {staff.roleTitle}
                  </td>

                  {/* PIN POS Column */}
                  <td className="px-4 py-2.5 font-mono text-[13px] font-normal tracking-wider text-[#09090B]">
                    {staff.pinDisplay}
                  </td>

                  {/* STATUS SHIFT Column */}
                  <td className="px-4 py-2.5">
                    {staff.status === "Online Shift" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[11.5px] font-medium text-[#065F46]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                        Online Shift
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-2.5 py-1 text-[11.5px] font-medium text-[#52525B]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#71717A]" />
                        Off-Duty
                      </span>
                    )}
                  </td>

                  {/* AKSI Column */}
                  <td className="px-5 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onEditStaff(staff)}
                      className="inline-flex h-[30px] cursor-pointer items-center justify-center rounded-[8px] bg-white px-3.5 text-[12px] font-medium text-[#09090B] shadow-2xs transition-colors hover:bg-zinc-50"
                      style={{
                        border: "1px solid transparent",
                        backgroundImage:
                          "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                        backgroundOrigin: "border-box",
                        backgroundClip: "padding-box, border-box",
                      }}
                    >
                      Kelola
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer / Pager */}
      <div className="flex shrink-0 items-center justify-between border-t border-[#E4E4E7] bg-white px-5 py-3">
        <span className="text-[12px] font-normal text-[#71717A]">
          {totalItems > 0
            ? `Menampilkan ${startIdx}–${endIdx} dari ${totalItems} akun staff aktif`
            : "Menampilkan 0 dari 0 akun staff aktif"}
        </span>

        {/* Page Buttons */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalPages }).map((_, i) => {
            const pageNum = i + 1;
            const isActive = pageNum === currentPage;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[12px] font-medium transition-colors ${
                  isActive
                    ? "border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]"
                    : "text-[#52525B] hover:bg-zinc-100"
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
