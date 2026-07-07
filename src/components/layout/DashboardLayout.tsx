"use client";

import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppSidebar } from "./AppSidebar";
import { Topbar } from "./Topbar";
import { Loader2, Menu } from "lucide-react";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <AppSidebar isOpen={isSidebarOpen} toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {pathname === "/dashboard" ? (
          <Topbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        ) : (
          !isSidebarOpen && (
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden absolute top-4 left-4 z-30 p-2 bg-white rounded-lg shadow-md border border-slate-200 text-slate-600"
            >
              <Menu className="w-5 h-5" />
            </button>
          )
        )}
        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 ${pathname === '/dashboard' ? '' : 'pt-16 md:pt-6'}`}>
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
