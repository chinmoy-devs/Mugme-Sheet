"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DollarSign, ArrowUpRight, ArrowDownRight, Calendar, Bell, Loader2 } from "lucide-react";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    recentTransactions: [],
    upcomingSchedules: [],
    pendingReminders: [],
  });

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [transactionsRes, schedulesRes, remindersRes] = await Promise.all([
          fetch("/api/transactions"),
          fetch("/api/schedules"),
          fetch("/api/reminders"),
        ]);

        const transactions = await transactionsRes.json();
        const schedules = await schedulesRes.json();
        const reminders = await remindersRes.json();

        let income = 0;
        let expense = 0;
        transactions.forEach((t: any) => {
          if (t.type === "income") income += t.amount;
          else expense += t.amount;
        });

        setData({
          totalIncome: income,
          totalExpense: expense,
          balance: income - expense,
          recentTransactions: transactions.slice(0, 5),
          upcomingSchedules: schedules.slice(0, 3),
          pendingReminders: reminders.filter((r: any) => r.status === "pending").slice(0, 3),
        });
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      </DashboardLayout>
    );
  }

  const formatMoney = (amount: number) => `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Total Balance</p>
                <h3 className="text-2xl font-bold text-slate-900">{formatMoney(data.balance)}</h3>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                <ArrowUpRight className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Total Income</p>
                <h3 className="text-2xl font-bold text-emerald-600">{formatMoney(data.totalIncome)}</h3>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center">
                <ArrowDownRight className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Total Expense</p>
                <h3 className="text-2xl font-bold text-red-600">{formatMoney(data.totalExpense)}</h3>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Transactions */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800">Recent Transactions</h3>
            </div>
            <div className="p-0 flex-1">
              {data.recentTransactions.length === 0 ? (
                <div className="p-8 text-center text-slate-500">No recent transactions</div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.recentTransactions.map((tx: any) => (
                    <li key={tx._id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-50">
                      <div>
                        <p className="font-medium text-slate-900">{tx.category}</p>
                        <p className="text-sm text-slate-500">{new Date(tx.date).toLocaleDateString()}</p>
                      </div>
                      <span className={`font-semibold ${tx.type === "income" ? "text-emerald-600" : "text-slate-900"}`}>
                        {tx.type === "income" ? "+" : "-"}{formatMoney(tx.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="space-y-6 flex flex-col">
            {/* Upcoming Schedules */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex-1">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-500" /> Upcoming Schedules
                </h3>
              </div>
              <div className="p-0">
                {data.upcomingSchedules.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 text-sm">No upcoming schedules</div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {data.upcomingSchedules.map((sch: any) => (
                      <li key={sch._id} className="p-4 px-6 hover:bg-slate-50">
                        <p className="font-medium text-slate-900">{sch.title}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {new Date(sch.date).toLocaleDateString()} &middot; {sch.startTime} - {sch.endTime}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Pending Reminders */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex-1">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-orange-500" /> Pending Reminders
                </h3>
              </div>
              <div className="p-0">
                {data.pendingReminders.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 text-sm">No pending reminders</div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {data.pendingReminders.map((rem: any) => (
                      <li key={rem._id} className="p-4 px-6 hover:bg-slate-50">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            rem.priority === 'high' ? 'bg-red-500' : rem.priority === 'medium' ? 'bg-orange-500' : 'bg-emerald-500'
                          }`} />
                          <p className="font-medium text-slate-900">{rem.title}</p>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 pl-4">
                          Due: {new Date(rem.dueDate).toLocaleDateString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
