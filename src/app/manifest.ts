import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JaMeja POS & QR Table Ordering",
    short_name: "JaMeja",
    description:
      "POS restoran dine-in, KDS/BDS & Waiter handheld dengan dukungan mode tahan koneksi.",
    start_url: "/pos",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#09090b",
    icons: [
      {
        src: "/images/auth/JamejaLogo.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/auth/JamejaLogo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
