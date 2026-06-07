"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/products", label: "Produk", icon: "🧴" },
  { href: "/skincare-logs", label: "Pemakaian", icon: "📝" },
  { href: "/skin-conditions", label: "Kondisi", icon: "✨" },
  { href: "/treatment-history", label: "Riwayat", icon: "📊" },
];

interface TopNavbarProps {
  userName: string;
}

export default function TopNavbar({ userName }: TopNavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const currentPage = navItems.find((item) => pathname === item.href);

  return (
    <>
      <header className="lg:hidden bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="text-xl">✨</span>
          <span className="font-display font-bold text-primary-900">Beauty Journal</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-500">
            {currentPage?.icon} {currentPage?.label}
          </span>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span className={`h-0.5 bg-slate-700 rounded transition-all ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`} />
              <span className={`h-0.5 bg-slate-700 rounded transition-all ${menuOpen ? "opacity-0" : ""}`} />
              <span className={`h-0.5 bg-slate-700 rounded transition-all ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`} />
            </div>
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="absolute right-0 top-0 h-full w-72 bg-white shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-bold">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-slate-800">{userName}</p>
                <p className="text-xs text-slate-400">Beauty Journal</p>
              </div>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-link ${pathname === item.href ? "active" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="mt-4 w-full flex items-center gap-2 px-4 py-3 rounded-xl text-rose-500 hover:bg-rose-50 transition-colors text-sm font-medium"
            >
              <span>🚪</span>
              <span>Keluar</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
