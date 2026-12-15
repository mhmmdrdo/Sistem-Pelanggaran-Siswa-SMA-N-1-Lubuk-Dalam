import { CalendarDays, Menu, School, UserRound } from "lucide-react";
import { useApp } from "@/lib/store";
import { getLocaleDateString } from "@/lib/utils";
import { preview } from "@/lib/preview";
export default function Header({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { state } = useApp();
  return (
    <header className="topbar">
      <button
        className="lg:hidden"
        aria-label="Buka menu"
        onClick={onMenuToggle}
      >
        <Menu />
      </button>
      <School className="hidden lg:block text-teal-700" size={22} />
      <strong>SMAN 1 Lubuk Dalam</strong>
      {preview && <span title="Data contoh sementara">Demo</span>}
      <div className="grow" />
      <div className="today" suppressHydrationWarning>
        <CalendarDays size={17} />
        {getLocaleDateString()}
      </div>
      <div className="account">
        <i>
          <UserRound size={19} />
        </i>
        <b className="hidden sm:block">
          {state.userRole === "User" ? "Pengguna" : state.userRole}
        </b>
      </div>
    </header>
  );
}
