"use client";

import { signOut, useSession } from "next-auth/react";
import { LogOut, Menu, UserCircle, Moon, Sun } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function Topbar({ toggleSidebar }: { toggleSidebar: () => void }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Initialize theme based on localStorage or system preference
    const storedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (storedTheme === 'dark' || (!storedTheme && systemPrefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
      html.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      html.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };
  
  const titleMap: Record<string, string> = {
    "/dashboard": "Dashboard Overview",
    "/personal-info": "Personal Information",
    "/money": "Money Tracker",
    "/bank-details": "Bank Details",
    "/dues": "Dues",
    "/schedules": "Schedules",
    "/reminders": "Reminders",
    "/notes": "Notepad",
    "/settings": "Settings",
  };
  
  const pageTitle = titleMap[pathname] || "Mugme Sheet";

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 z-10 sticky top-0 transition-colors">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-semibold text-slate-800">{pageTitle}</h1>
      </div>
      
      <div className="flex items-center gap-2 sm:gap-4">
        {mounted && (
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
            title="Toggle theme"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        )}

        <div className="h-6 w-px bg-slate-200 hidden sm:block" />

        <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600">
          <UserCircle className="w-5 h-5 text-slate-400" />
          <span className="font-medium text-slate-700">{session?.user?.name || "User"}</span>
        </div>
        
        <div className="h-6 w-px bg-slate-200 hidden sm:block" />
        
        <button 
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-600 transition-colors p-2 sm:p-0"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
