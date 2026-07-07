"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { LayoutDashboard, User, DollarSign, Building, Calendar, Bell, Settings, FileText, Users, ChevronLeft, ChevronRight, Menu, ChevronDown, ChevronUp, ClipboardList, LogOut, Sun, Moon } from "lucide-react";
import clsx from "clsx";
import { signOut } from "next-auth/react";

type NavItem = {
  name: string;
  href?: string;
  icon: any;
  subItems?: { name: string; href: string }[];
};

const navItems: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Personal Info", href: "/personal-info", icon: User },
  { name: "Money Tracker", href: "/money", icon: DollarSign },
  { name: "Accounts", href: "/accounts", icon: Users },
  { name: "Bank Details", href: "/bank-details", icon: Building },
  { name: "Schedules", href: "/schedules", icon: Calendar },
  { name: "Reminders", href: "/reminders", icon: Bell },
  { name: "Dues", href: "/dues", icon: ClipboardList },
  { 
    name: "Notepad", 
    icon: FileText,
    subItems: [
      { name: "My Notes", href: "/notes" },
      { name: "Note Management", href: "/notes/management" },
    ]
  },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function AppSidebar({ isOpen = true, toggleSidebar }: { isOpen?: boolean; toggleSidebar?: () => void }) {
  const pathname = usePathname();
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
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

  const toggleDropdown = (name: string) => {
    setOpenDropdowns(prev => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div 
      className={clsx(
        "flex-shrink-0 border-r border-slate-200 bg-white h-screen flex flex-col transition-all duration-300 ease-in-out overflow-hidden z-20",
        isOpen ? "w-64 absolute md:relative" : "w-0 md:w-20 hidden md:flex"
      )}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200">
        <div className={clsx("flex items-center gap-2 text-indigo-900 font-bold tracking-tight transition-all", isOpen ? "w-full text-xl" : "justify-center w-full hidden")}>
          <div className="w-8 h-8 flex-shrink-0 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <span className="text-sm font-black">MS</span>
          </div>
          <span className="whitespace-nowrap">Mugme Sheet</span>
        </div>
        <button 
          onClick={toggleSidebar} 
          className={clsx("p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors flex-shrink-0", !isOpen && "mx-auto")}
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>
      
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          if (item.subItems) {
            const isDropdownOpen = openDropdowns[item.name];
            const hasActiveSub = item.subItems.some(sub => pathname === sub.href);
            return (
              <div key={item.name} className="flex flex-col space-y-1">
                <button
                  onClick={() => toggleDropdown(item.name)}
                  title={!isOpen ? item.name : undefined}
                  className={clsx(
                    "flex items-center justify-between rounded-lg text-sm font-medium transition-all duration-200",
                    isOpen ? "px-3 py-2.5" : "justify-center py-3 px-3",
                    hasActiveSub
                      ? "bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-100"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <div className={clsx("flex items-center", isOpen && "gap-3")}>
                    <item.icon className={clsx("w-5 h-5 flex-shrink-0", hasActiveSub ? "text-indigo-600" : "text-slate-400")} />
                    {isOpen && <span className="whitespace-nowrap">{item.name}</span>}
                  </div>
                  {isOpen && (
                    isDropdownOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>
                {isOpen && isDropdownOpen && (
                  <div className="flex flex-col space-y-1 pl-10 pr-2 pb-1">
                    {item.subItems.map((sub) => {
                      const isActive = pathname === sub.href;
                      return (
                        <Link
                          key={sub.name}
                          href={sub.href}
                          className={clsx(
                            "py-2 text-sm font-medium transition-colors",
                            isActive ? "text-indigo-600 font-bold" : "text-slate-500 hover:text-slate-800"
                          )}
                        >
                          {sub.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isActive = pathname === item.href || (item.href && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.name}
              href={item.href!}
              title={!isOpen ? item.name : undefined}
              className={clsx(
                "flex items-center rounded-lg text-sm font-medium transition-all duration-200",
                isOpen ? "gap-3 px-3 py-2.5" : "justify-center py-3",
                isActive
                  ? "bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-100"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <item.icon className={clsx("w-5 h-5 flex-shrink-0", isActive ? "text-indigo-600" : "text-slate-400")} />
              {isOpen && <span className="whitespace-nowrap">{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100 flex flex-col gap-1">
        {mounted && (
          <button
            onClick={toggleTheme}
            title={!isOpen ? "Toggle Theme" : undefined}
            className={clsx(
              "group flex items-center p-1.5 rounded-xl transition-all duration-300 border shadow-sm",
              isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200",
              isOpen ? "justify-between w-full" : "justify-center w-11 mx-auto"
            )}
          >
            {isOpen && (
              <span className={clsx("pl-2 text-xs font-bold tracking-wide transition-colors", isDark ? "text-slate-300" : "text-slate-600")}>
                {isDark ? "Dark Mode" : "Light Mode"}
              </span>
            )}
            
            <div className={clsx(
              "flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-300 group-active:scale-95",
              isDark ? "bg-slate-800 text-indigo-400 border border-slate-700" : "bg-slate-50 text-amber-500 border border-slate-100"
            )}>
              {isDark ? <Moon className="w-4 h-4 fill-current" /> : <Sun className="w-4 h-4 fill-current" />}
            </div>
          </button>
        )}
      </div>
      
      <div className="p-3 border-t border-slate-100">
        <div className="bg-slate-50 rounded-lg p-3 text-center border border-slate-100 flex flex-col items-center overflow-hidden">
          {isOpen ? (
            <>
              <p className="text-xs text-slate-500 mb-1 whitespace-nowrap">Your vault is secured with</p>
              <div className="text-xs font-semibold text-emerald-600 flex items-center justify-center gap-1 whitespace-nowrap">
                <div className="w-1.5 h-1.5 flex-shrink-0 rounded-full bg-emerald-500 animate-pulse" />
                AES-256 Encryption
              </div>
            </>
          ) : (
            <div className="w-2 h-2 flex-shrink-0 rounded-full bg-emerald-500 animate-pulse my-1" title="Secured with AES-256 Encryption" />
          )}
        </div>
      </div>
    </div>
  );
}
