import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SIPES – Sistem Pelanggaran Siswa",
    short_name: "SIPES",
    lang: "id",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f7fb",
    theme_color: "#122239",
    icons: [192, 512].map((size) => ({
      src: "/icon-" + size + ".png",
      sizes: size + "x" + size,
      type: "image/png",
    })),
  };
}
