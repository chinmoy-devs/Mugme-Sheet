"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Plus, Trash2, CheckCircle, Circle, Loader2, CalendarClock, Calendar, Clock, Edit, DollarSign, Euro, FileText, Eye, X, Filter, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DuesPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [filterType, setFilterType] = useState<"all" | "payable" | "receivable">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewModal, setViewModal] = useState({ isOpen: false, record: null as any });
  
  const [formData, setFormData] = useState({ 
    title: "", 
    amount: "",
    currency: "BDT",
    description: "", 
    dueDate: new Date().toISOString().split("T")[0],
    possibleCompleteDate: new Date().toISOString().split("T")[0],
    type: "payable"
  });
  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{isOpen: boolean, id: string | null}>({ isOpen: false, id: null });

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await fetch("/api/dues");
      const data = await res.json();
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/dues/${editingId}` : "/api/dues";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setFormData({ 
          title: "", 
          amount: "",
          currency: "BDT",
          description: "", 
          dueDate: new Date().toISOString().split("T")[0],
          possibleCompleteDate: new Date().toISOString().split("T")[0],
          type: "payable"
        });
        setIsAdding(false);
        setEditingId(null);
        fetchRecords();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (record: any) => {
    setFormData({
      title: record.title,
      amount: record.amount || "",
      currency: record.currency || "BDT",
      type: record.type,
      dueDate: new Date(record.dueDate).toISOString().split("T")[0],
      possibleCompleteDate: new Date(record.possibleCompleteDate).toISOString().split("T")[0],
      description: record.description || ""
    });
    setEditingId(record._id);
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmDelete = async () => {
    if (!deleteModal.id) return;
    try {
      await fetch(`/api/dues/${deleteModal.id}`, { method: "DELETE" });
      fetchRecords();
      setDeleteModal({ isOpen: false, id: null });
    } catch (err) {
      console.error(err);
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "pending" ? "completed" : "pending";
    try {
      await fetch(`/api/dues/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchRecords();
    } catch (err) {
      console.error(err);
    }
  };

  const getDaysRemaining = (dateString: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const targetDate = new Date(dateString);
    targetDate.setHours(0, 0, 0, 0);
    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { text: `${Math.abs(diffDays)}d overdue`, color: "bg-red-50 text-red-600 border-red-100" };
    if (diffDays === 0) return { text: `Today`, color: "bg-amber-50 text-amber-600 border-amber-200" };
    if (diffDays === 1) return { text: `1d left`, color: "bg-indigo-50 text-indigo-600 border-indigo-100" };
    return { text: `${diffDays}d left`, color: "bg-indigo-50 text-indigo-600 border-indigo-100" };
  };

  const getCurrencySymbol = (currency: string) => {
    switch (currency) {
      case 'BDT': return '৳';
      case 'EUR': return '€';
      case 'USD':
      default: return '$';
    }
  };

  const getCurrencyIcon = (currency: string) => {
    switch (currency) {
      case 'EUR': return <Euro className="w-4 h-4" />;
      case 'USD': return <DollarSign className="w-4 h-4" />;
      case 'BDT': 
      default: return <span className="w-4 h-4 flex items-center justify-center font-extrabold text-[14px] leading-none mb-[1px]">৳</span>;
    }
  };

  const totalToPay = records.filter(r => r.type === 'payable' && r.status !== 'completed').reduce((acc, r) => {
    acc[r.currency || 'BDT'] = (acc[r.currency || 'BDT'] || 0) + Number(r.amount);
    return acc;
  }, {} as Record<string, number>);

  const totalToReceive = records.filter(r => r.type === 'receivable' && r.status !== 'completed').reduce((acc, r) => {
    acc[r.currency || 'BDT'] = (acc[r.currency || 'BDT'] || 0) + Number(r.amount);
    return acc;
  }, {} as Record<string, number>);

  const formatTotals = (totals: Record<string, number>) => {
    const keys = Object.keys(totals);
    if (keys.length === 0) return <span className="text-slate-400">0</span>;
    return keys.map(k => (
      <span key={k} className="inline-block mr-2 last:mr-0">
        <span className="opacity-70 text-sm mr-0.5">{getCurrencySymbol(k)}</span>
        {totals[k].toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
      </span>
    ));
  };

  const filteredRecords = records.filter(r => filterType === 'all' || r.type === filterType);

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Dues</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-9 pr-8 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer hover:bg-slate-50 shadow-sm"
            >
              <option value="all">All Dues</option>
              <option value="payable">To Pay</option>
              <option value="receivable">To Receive</option>
            </select>
            <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none flex flex-col gap-0.5">
              <div className="w-2 h-0.5 bg-slate-400 rounded-full" />
              <div className="w-1.5 h-0.5 bg-slate-400 rounded-full ml-0.5" />
              <div className="w-1 h-0.5 bg-slate-400 rounded-full ml-1" />
            </div>
          </div>
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm shadow-indigo-200 active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" /> Add Due
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
          <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center shrink-0 relative z-10">
            <ArrowUpRight className="w-6 h-6" />
          </div>
          <div className="relative z-10">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total To Pay</p>
            <div className="text-2xl font-black text-slate-800 tracking-tight flex items-baseline flex-wrap gap-1">
              {formatTotals(totalToPay)}
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0 relative z-10">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
          <div className="relative z-10">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total To Receive</p>
            <div className="text-2xl font-black text-slate-800 tracking-tight flex items-baseline flex-wrap gap-1">
              {formatTotals(totalToReceive)}
            </div>
          </div>
        </div>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6 animate-in fade-in">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Title</label>
                <input required type="text" className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder-slate-400" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g., Rent" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Amount & Currency</label>
                <div className="flex gap-2">
                  <select required className="w-[88px] px-2 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800" value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value})}>
                    <option value="BDT">৳ BDT</option>
                    <option value="USD">$ USD</option>
                    <option value="EUR">€ EUR</option>
                  </select>
                  <input required type="number" min="0" step="0.01" className="flex-1 w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder-slate-400" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} placeholder="0.00" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Type</label>
                <select className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option value="payable">To Pay</option>
                  <option value="receivable">To Receive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Due Date</label>
                <input required type="date" className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Est. Complete Date</label>
                <input required type="date" className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800" value={formData.possibleCompleteDate} onChange={e => setFormData({...formData, possibleCompleteDate: e.target.value})} />
              </div>
              <div className="lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Description (Optional)</label>
                <input type="text" className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder-slate-400" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Additional details..." />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors flex items-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                {editingId ? "Update Due" : "Save Due"}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 border-dashed">
          <CalendarClock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No dues found.</p>
          <p className="text-slate-400 text-sm mt-1">Create your first due to start tracking.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredRecords.map(record => (
            <div key={record._id} className={`bg-slate-50 rounded-xl p-4 border-2 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 relative group overflow-hidden ${
              record.type === 'payable' ? 'border-red-400/80 bg-red-50/10' : 'border-emerald-400/80 bg-emerald-50/10'
            } ${record.status === 'completed' ? 'opacity-60 grayscale-[0.5]' : ''}`}>
              <div className="absolute top-2 right-2 flex gap-1.5 z-20">
                <button onClick={() => setViewModal({ isOpen: true, record })} className="p-1.5 text-blue-500 bg-blue-50/80 hover:bg-blue-100 hover:text-blue-600 rounded-lg transition-colors border border-blue-100/50 shadow-sm" title="View Details">
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleEdit(record)} className="p-1.5 text-amber-500 bg-amber-50/80 hover:bg-amber-100 hover:text-amber-600 rounded-lg transition-colors border border-amber-100/50 shadow-sm" title="Edit">
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setDeleteModal({ isOpen: true, id: record._id })} className="p-1.5 text-red-500 bg-red-50/80 hover:bg-red-100 hover:text-red-600 rounded-lg transition-colors border border-red-100/50 shadow-sm" title="Delete">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-start gap-2.5">
                <button 
                  onClick={() => toggleStatus(record._id, record.status)}
                  className={`mt-0.5 flex-shrink-0 transition-colors z-10 ${record.status === 'completed' ? 'text-emerald-500 hover:text-slate-400' : 'text-slate-300 hover:text-emerald-500'}`}
                  title={record.status === 'completed' ? "Mark as pending" : "Mark as completed"}
                >
                  {record.status === 'completed' ? <CheckCircle className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                </button>
                
                <div className="flex-1 min-w-0 z-10">
                  <h3 className={`font-bold text-base mb-1.5 truncate pr-14 ${record.status === 'completed' ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                    {record.title}
                  </h3>
                  
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                      record.type === 'receivable' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-red-50 text-red-600 border-red-200'
                    }`}>
                      {record.type === 'receivable' ? 'TO RECEIVE' : 'TO PAY'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 mb-3.5 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm w-fit">
                    <div className="bg-emerald-50 p-1.5 rounded-md text-emerald-600 flex items-center justify-center">
                      {getCurrencyIcon(record.currency || 'BDT')}
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5 leading-none">Amount</p>
                      <p className="text-lg font-extrabold text-slate-900 leading-none">
                        {getCurrencySymbol(record.currency)}{Number(record.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200/60">
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Due Date
                      </p>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {new Date(record.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        {record.status !== 'completed' && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border w-fit ${getDaysRemaining(record.dueDate).color}`}>
                            {getDaysRemaining(record.dueDate).text}
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                        <CalendarClock className="w-3 h-3" /> Est. Complete
                      </p>
                      <span className="text-xs font-semibold text-slate-700">
                        {new Date(record.possibleCompleteDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  
                  {record.description && (
                    <p className="text-xs text-slate-500 mt-2.5 pt-2.5 border-t border-slate-200/60 leading-relaxed">
                      <FileText className="w-3 h-3 inline mr-1 opacity-50 relative -top-0.5" /> 
                      {record.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {deleteModal.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
            >
              <div className="p-6">
                <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4 text-red-600">
                  <Trash2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Due</h3>
                <p className="text-slate-500 text-sm">Are you sure you want to delete this due? This action cannot be undone.</p>
              </div>
              <div className="bg-slate-50 p-4 flex gap-3 justify-end border-t border-slate-100">
                <button 
                  onClick={() => setDeleteModal({ isOpen: false, id: null })}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors shadow-sm shadow-red-200/50"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
        </AnimatePresence>

        <AnimatePresence>
          {viewModal.isOpen && viewModal.record && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setViewModal({ isOpen: false, record: null })}
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-white rounded-3xl w-full max-w-lg shadow-2xl relative overflow-hidden"
                onClick={e => e.stopPropagation()}
              >
                <div className="h-2 bg-indigo-500 absolute top-0 left-0 right-0" />
                <button onClick={() => setViewModal({ isOpen: false, record: null })} className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
                
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border inline-block ${
                      viewModal.record.type === 'receivable' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-red-50 text-red-600 border-red-200'
                    }`}>
                      {viewModal.record.type === 'receivable' ? 'TO RECEIVE' : 'TO PAY'}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border inline-block ${
                      viewModal.record.status === 'completed' ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-indigo-50 text-indigo-600 border-indigo-200'
                    }`}>
                      {viewModal.record.status === 'completed' ? 'COMPLETED' : 'PENDING'}
                    </span>
                  </div>

                  <h2 className="text-xl font-black text-slate-800 mb-4">{viewModal.record.title}</h2>
                  
                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-4 flex items-center gap-3">
                    <div className="bg-white p-2.5 rounded-xl shadow-sm text-indigo-500 border border-slate-100 flex items-center justify-center">
                      <div className="scale-125">{getCurrencyIcon(viewModal.record.currency || 'BDT')}</div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Amount</p>
                      <p className="text-2xl font-black text-slate-900 tracking-tight">
                        {getCurrencySymbol(viewModal.record.currency)}{Number(viewModal.record.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Due Date</p>
                      <p className="text-sm font-semibold text-slate-700">{new Date(viewModal.record.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      {viewModal.record.status !== 'completed' && (
                        <p className={`text-[10px] font-bold mt-1 ${getDaysRemaining(viewModal.record.dueDate).color.replace('border', '').replace('bg-', 'text-').replace('-50', '-500')}`}>
                          {getDaysRemaining(viewModal.record.dueDate).text}
                        </p>
                      )}
                    </div>
                    <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><CalendarClock className="w-3 h-3" /> Est. Complete</p>
                      <p className="text-sm font-semibold text-slate-700">{new Date(viewModal.record.possibleCompleteDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                  </div>

                  {viewModal.record.description && (
                    <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><FileText className="w-3 h-3" /> Description</p>
                      <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">{viewModal.record.description}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
    </DashboardLayout>
  );
}
