"use client";
import { useApp } from "@/lib/store";
import { verifyAdmin } from "@/app/verifyAdmin";
import {
  ShieldCheck,
  LayoutDashboard,
  School,
  Users,
  Tags,
  ClipboardList,
  ChartColumn,
  Lock,
  LogOut,
  X,
  LogIn,
} from "lucide-react";
import type { PageType } from "@/types";
import { useState } from "react";
import { useToast } from "./Toast";

interface SidebarProps {
  currentPage: PageType;
  onPageChange: (page: PageType) => void;
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS: {
  page: PageType;
  label: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}[] = [
  { page: "beranda", label: "Beranda", icon: LayoutDashboard },
  { page: "kelas", label: "Data Kelas", icon: School, adminOnly: true },
  { page: "siswa", label: "Data Siswa", icon: Users, adminOnly: true },
  { page: "jenis", label: "Jenis Pelanggaran", icon: Tags, adminOnly: true },
  { page: "pelanggaran", label: "Pelanggaran", icon: ClipboardList },
  { page: "laporan", label: "Laporan", icon: ChartColumn, adminOnly: true },
];

export default function Sidebar({
  currentPage,
  onPageChange,
  isOpen,
  onClose,
}: SidebarProps) {
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [password, setPassword] = useState("");

  const isAdmin = state.userRole === "Administrator";

  function handleNav(page: PageType, adminOnly?: boolean) {
    if (adminOnly && !isAdmin) {
      showToast("Anda tidak memiliki akses ke halaman ini", "error");
      return;
    }
    onPageChange(page);
    onClose();
  }

  const [checking, setChecking] = useState(false);

  async function handleLogin() {
    if (checking) return;
    if (!password) return showToast("Silakan masukkan password", "error");
    setChecking(true);
    try {
      const result = await verifyAdmin(password);
      if (result === "unconfigured") {
        showToast("Password admin belum dikonfigurasi", "error");
      } else if (result === "accepted") {
        dispatch({ type: "SET_ROLE", payload: "Administrator" });
        showToast("Login berhasil! Mode Administrator aktif");
        setShowLoginModal(false);
      } else {
        showToast("Password salah! Coba lagi", "error");
      }
    } catch {
      showToast("Gagal menghubungi server", "error");
    } finally {
      setPassword("");
      setChecking(false);
    }
  }

  function handleLogout() {
    dispatch({ type: "SET_ROLE", payload: "User" });
    showToast("Logout berhasil! Kembali ke mode Pengguna");
    onPageChange("beranda");
  }

  return (
    <>
      {isOpen && (
        <button
          aria-label="Tutup menu"
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside className={isOpen ? "open" : ""}>
        <div className="brand">
          <i>
            <ShieldCheck size={29} />
          </i>
          <div>
            SIPES<small>Sistem Pelanggaran Siswa</small>
          </div>
          <button
            className="lg:hidden ml-auto"
            aria-label="Tutup"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>
        <nav>
          {[
            ["Menu Utama", "beranda", "pelanggaran"],
            ...(isAdmin
              ? [
                  ["Data Master", "kelas", "siswa", "jenis"],
                  ["Rekapitulasi", "laporan"],
                ]
              : []),
          ].map(([label, ...pages]) => (
            <section key={label}>
              <h2>{label}</h2>
              {pages.map((key) => {
                const {
                  page,
                  icon: Icon,
                  label,
                  adminOnly,
                } = NAV_ITEMS.find((n) => n.page === key)!;
                const locked = adminOnly && !isAdmin;
                return (
                  <button
                    key={page}
                    aria-current={page === currentPage ? "page" : undefined}
                    onClick={() =>
                      locked ? setShowLoginModal(true) : handleNav(page)
                    }
                  >
                    <Icon size={19} />
                    {label}
                    {locked && (
                      <Lock size={13} className="ml-auto opacity-70" />
                    )}
                  </button>
                );
              })}
            </section>
          ))}
        </nav>
        <svg
          viewBox="0 0 260 132"
          className="campus"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        >
          <path d="M0 125h260M28 125V78h55v47m94 0V78h55v47M21 78l10-17h52m94 0h52l10 17h-62M76 70l54-37 54 37H76l54-30 45 30M83 70v55h94V70M130 33V3l22 6-22 7M114 125V97h32v28M130 97v28M109 97h42l-5-5h-32z" />
          <circle cx="130" cy="80" r="7" />
          <path d="M130 76v5h4M18 41h37m-30 0a6 6 0 0 1 7-7 9 9 0 0 1 17 7m138-12h39m-30 0a8 8 0 0 1 16-4 5 5 0 0 1 8 4" />
          {[36, 52, 68, 185, 201, 217].map((x) => (
            <path key={x} d={`M${x} 86h8v11h-8z m0 20h8v11h-8z`} />
          ))}
          {[92, 160].map((x) => (
            <path key={x} d={`M${x} 78h8v11h-8z m0 22h8v17h-8z`} />
          ))}
          {[13, 247].map((x) => (
            <path
              key={x}
              d={`M${x} 125v-24m0 12c-21 0 0-52 0-38 0-14 21 38 0 38Z`}
            />
          ))}
        </svg>
        <button
          className="login"
          onClick={() => (isAdmin ? handleLogout() : setShowLoginModal(true))}
        >
          {isAdmin ? (
            <>
              <LogOut size={18} />
              Keluar Admin
            </>
          ) : (
            <>
              <LogIn size={18} />
              Login Admin
            </>
          )}
        </button>
      </aside>
      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowLoginModal(false)}
          />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="font-bold text-lg text-slate-800 mb-2">
                Login Administrator
              </h3>
              <p className="text-sm text-slate-500">
                Masukkan password untuk mengakses fitur administrator
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  placeholder="Masukkan password"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500 text-sm"
                  autoFocus
                />
                <p className="text-xs text-slate-500 mt-2 text-center">
                  Hubungi administrator untuk password
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setPassword("");
                  }}
                  className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  disabled={checking}
                  onClick={handleLogin}
                  className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors"
                >
                  Login
                </button>
              </div>
              <button
                onClick={() => setShowLoginModal(false)}
                className="w-full px-4 py-2.5 border border-slate-300 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors text-sm"
              >
                Gunakan sebagai Pengguna Biasa
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
