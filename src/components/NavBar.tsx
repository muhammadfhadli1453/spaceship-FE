"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, LogOut, MessageSquareText, Package } from "lucide-react";
import { clearToken, getUserFromToken } from "@/lib/api";

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = getUserFromToken();

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
    { href: "/ask", label: "Ask AI", icon: MessageSquareText },
  ];

  function logout() {
    clearToken();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-teal-800 shadow-sm">
              <Package className="h-5 w-5 text-white" strokeWidth={2.25} />
            </div>
            <div className="hidden sm:block">
              <span className="text-base font-bold tracking-tight text-slate-900">Spaceship</span>
              <span className="ml-1.5 text-sm font-medium text-slate-500">Logistics</span>
            </div>
          </Link>
          <nav className="flex items-center gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-pill flex items-center gap-2 ${active ? "nav-pill-active" : "nav-pill-inactive"}`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {user?.email && (
            <span className="hidden max-w-[200px] truncate text-sm text-slate-500 md:inline">
              {user.email}
            </span>
          )}
          <button
            onClick={logout}
            className="btn-secondary !rounded-lg !px-3 !py-2"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
