"use client";

import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { UserCircle, Shield, Key } from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
          <p className="text-slate-500 mt-1">Manage your account settings and preferences.</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <UserCircle className="w-5 h-5 text-indigo-500" /> Profile Information
            </h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium">
                  {session?.user?.name || "Loading..."}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium">
                  {session?.user?.email || "Loading..."}
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-4">
              To change your email or name, please contact support.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" /> Security Status
            </h3>
          </div>
          <div className="p-6">
            <div className="flex items-center gap-4 bg-emerald-50 border border-emerald-100 rounded-xl p-4">
              <Key className="w-8 h-8 text-emerald-600" />
              <div>
                <h4 className="font-semibold text-emerald-800">AES-256 Encryption Active</h4>
                <p className="text-sm text-emerald-700 mt-1">
                  Your personal info and bank details are securely encrypted in the database. 
                  Only your account can decrypt this data.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
