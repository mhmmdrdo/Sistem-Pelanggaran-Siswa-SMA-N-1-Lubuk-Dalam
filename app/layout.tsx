import "@fontsource-variable/plus-jakarta-sans/index.css";
import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: "Sistem Pelanggaran Siswa - SMAN 1 Lubuk Dalam",
  description: "Sistem pencatatan dan manajemen pelanggaran siswa",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full">
      <body className="h-full bg-slate-50">
        <AppProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AppProvider>
      </body>
    </html>
  );
}
