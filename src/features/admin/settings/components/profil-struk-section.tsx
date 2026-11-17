"use client";

import type { OutletProfileSettings } from "../types";

interface ProfilStrukSectionProps {
  data: OutletProfileSettings;
  onChange: (field: keyof OutletProfileSettings, value: string) => void;
}

export function ProfilStrukSection({ data, onChange }: ProfilStrukSectionProps) {
  const fields: Array<{
    key: keyof OutletProfileSettings;
    label: string;
    description: string;
    value: string;
  }> = [
    {
      key: "namaRestoran",
      label: "Nama Restoran & Cabang",
      description: "Maksimal 35 karakter sesuai lebar struk 80mm",
      value: data.namaRestoran,
    },
    {
      key: "alamatOutlet",
      label: "Alamat Lengkap Outlet",
      description: "Dicetak tepat di bawah nama outlet pada struk",
      value: data.alamatOutlet,
    },
    {
      key: "kontakNIB",
      label: "Kontak Kasir & NIB",
      description: "Nomor layanan pelanggan dan nomor izin usaha",
      value: data.kontakNIB,
    },
    {
      key: "headerBannerWifi",
      label: "Header Banner & WiFi",
      description: "Pesan sambutan dan info WiFi di bagian atas struk",
      value: data.headerBannerWifi,
    },
    {
      key: "footerLinkReview",
      label: "Footer & Link QR Review",
      description: "Ucapan penutup serta tautan QR Google Review",
      value: data.footerLinkReview,
    },
  ];

  return (
    <div
      className="flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs"
      style={{
        border: "1px solid transparent",
        backgroundImage:
          "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
        backgroundOrigin: "border-box",
        backgroundClip: "padding-box, border-box",
      }}
    >
      {/* Section Header */}
      <div className="flex min-h-[71px] flex-col justify-center px-5 py-4">
        <h2 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
          Profil Outlet & Format Struk
        </h2>
        <p className="mt-0.5 text-[12.5px] font-normal text-[#71717A]">
          Identitas restoran yang dicetak pada bagian header dan footer struk kasir.
        </p>
      </div>

      <div className="h-[1px] w-full bg-[#E4E4E7]" />

      {/* Rows */}
      <div className="flex flex-col">
        {fields.map((f, idx) => (
          <div key={f.key} className="flex flex-col">
            <div className="flex min-h-[70px] flex-row items-center justify-between gap-4 px-5 py-3.5">
              {/* Left Column: Label + Description */}
              <div className="flex w-[340px] shrink-0 flex-col">
                <span className="text-[13.5px] font-medium text-[#09090B]">{f.label}</span>
                <span className="text-[12px] font-normal text-[#71717A]">{f.description}</span>
              </div>

              {/* Right Column: Input Box */}
              <div className="flex max-w-[596px] flex-1">
                <div
                  className="flex h-[38px] w-full items-center rounded-[8px] bg-[#F8F8FA] px-3.5 transition-all focus-within:ring-2 focus-within:ring-zinc-400"
                  style={{
                    border: "1px solid transparent",
                    backgroundImage:
                      "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                  }}
                >
                  <input
                    type="text"
                    value={f.value}
                    onChange={(e) => onChange(f.key, e.target.value)}
                    className="w-full bg-transparent text-[13px] font-normal text-[#09090B] outline-none placeholder:text-zinc-400"
                  />
                </div>
              </div>
            </div>

            {idx < fields.length - 1 && <div className="h-[1px] w-full bg-[#F4F4F5]" />}
          </div>
        ))}
      </div>
    </div>
  );
}
