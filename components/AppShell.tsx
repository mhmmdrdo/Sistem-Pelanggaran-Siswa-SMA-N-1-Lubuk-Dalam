"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import BerandaPage from "./pages/BerandaPage";
const KelasPage = dynamic(() => import("./pages/KelasPage"), {
  loading: () => <p role="status">Memuat halaman…</p>,
});
const SiswaPage = dynamic(() => import("./pages/SiswaPage"), {
  loading: () => <p role="status">Memuat halaman…</p>,
});
const JenisPage = dynamic(() => import("./pages/JenisPage"), {
  loading: () => <p role="status">Memuat halaman…</p>,
});
const PelanggaranPage = dynamic(() => import("./pages/PelanggaranPage"), {
  loading: () => <p role="status">Memuat halaman…</p>,
});
const LaporanPage = dynamic(() => import("./pages/LaporanPage"), {
  loading: () => <p role="status">Memuat halaman…</p>,
});
import { useApp } from "@/lib/store";
import { usePersistence } from "@/hooks/usePersistence";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import type { PageType } from "@/types";

export default function AppShell() {
  const { state } = useApp();
  const [currentPage, setCurrentPage] = useState<PageType>("beranda");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Persist only the selected role
  usePersistence();

  // Fetch data from Supabase
  const { error, refetch, isLoading } = useSupabaseData();
  const [adding, setAdding] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(console.error);
  }, []);

  const isAdmin = state.userRole === "Administrator";

  function handlePageChange(page: PageType) {
    const adminOnlyPages: PageType[] = ["kelas", "siswa", "jenis", "laporan"];
    if (adminOnlyPages.includes(page) && !isAdmin) return;
    setAdding(false);
    setCurrentPage(page);
  }

  return (
    <div className="h-full flex overflow-hidden">
      <Sidebar
        currentPage={currentPage}
        onPageChange={handlePageChange}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <Header onMenuToggle={() => setSidebarOpen((v) => !v)} />
        <div key={currentPage} className="workspace">
          <div className="wrap">
            {error && (
              <p role="alert" className="mb-4 text-rose-700">
                Data gagal dimuat.{" "}
                <button className="underline" onClick={refetch}>
                  Coba lagi
                </button>
              </p>
            )}
            {currentPage !== "beranda" && (
              <h1 className="mb-6">
                {
                  {
                    kelas: "Data Kelas",
                    siswa: "Data Siswa",
                    jenis: "Jenis Pelanggaran",
                    pelanggaran: "Pelanggaran",
                    laporan: "Laporan",
                  }[currentPage]
                }
              </h1>
            )}
            {currentPage === "beranda" && (
              <BerandaPage
                loading={isLoading}
                onView={(add) => {
                  setAdding(add);
                  setCurrentPage("pelanggaran");
                }}
              />
            )}
            {currentPage !== "beranda" && isLoading && (
              <p role="status">Memuat data…</p>
            )}
            {!isLoading && !error && (
              <>
                {currentPage === "kelas" && isAdmin && <KelasPage />}
                {currentPage === "siswa" && isAdmin && <SiswaPage />}
                {currentPage === "jenis" && isAdmin && <JenisPage />}
                {currentPage === "pelanggaran" && (
                  <PelanggaranPage adding={adding} />
                )}
                {currentPage === "laporan" && isAdmin && <LaporanPage />}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
