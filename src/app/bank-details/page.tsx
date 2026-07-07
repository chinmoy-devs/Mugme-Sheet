"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Plus, Trash2, Building, ShieldAlert, Loader2, Edit, Copy, Eye, X, FileText } from "lucide-react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function BankDetailsPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  const [formData, setFormData] = useState({ bankName: "", accountName: "", accountNumber: "", routingNumber: "", branch: "", accountType: "Savings", note: "" });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{isOpen: boolean, id: string | null}>({ isOpen: false, id: null });
  const [viewModal, setViewModal] = useState({ isOpen: false, record: null as any });

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await fetch("/api/bank-details");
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
      const url = editingId ? `/api/bank-details/${editingId}` : "/api/bank-details";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setFormData({ bankName: "", accountName: "", accountNumber: "", routingNumber: "", branch: "", accountType: "Savings", note: "" });
        setIsAdding(false);
        setEditingId(null);
        setErrorMsg("");
        fetchRecords();
      } else {
        const errorData = await res.json();
        setErrorMsg(errorData.error || "Failed to save bank details.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteModal.id) return;
    try {
      await fetch(`/api/bank-details/${deleteModal.id}`, { method: "DELETE" });
      fetchRecords();
      setDeleteModal({ isOpen: false, id: null });
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (record: any) => {
    setFormData({
      bankName: record.bankName,
      accountName: record.accountName,
      accountNumber: record.accountNumber,
      routingNumber: record.routingNumber || "",
      branch: record.branch || "",
      accountType: record.accountType || "",
      note: record.note || ""
    });
    setEditingId(record._id);
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopy = (record: any) => {
    const text = `Account Number : ${record.accountNumber}\nAccount Name : ${record.accountName}\nBank Name : ${record.bankName}\nAccount Type : ${record.accountType}${record.routingNumber ? `\nRouting Number : ${record.routingNumber}` : ""}${record.branch ? `\nBranch : ${record.branch}` : ""}`;
    
    const fallbackCopy = () => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
        toast.success("Copied to clipboard!");
      } catch (err) {
        toast.error("Failed to copy. Please try again.");
      }
      document.body.removeChild(textArea);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text)
        .then(() => toast.success("Copied to clipboard!"))
        .catch(() => fallbackCopy());
    } else {
      fallbackCopy();
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-bold text-slate-800">Bank Details</h2>
        <button 
          onClick={() => {
            if (isAdding) {
              setIsAdding(false);
              setEditingId(null);
              setFormData({ bankName: "", accountName: "", accountNumber: "", routingNumber: "", branch: "", accountType: "Savings", note: "" });
            } else {
              setIsAdding(true);
            }
          }}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 text-sm font-medium"
        >
          <Plus className={`w-4 h-4 transition-transform duration-300 ${isAdding ? 'rotate-45' : ''}`} /> {isAdding ? "Cancel" : "Add Bank"}
        </button>
      </div>

      <div className="mb-6 bg-amber-50/80 backdrop-blur-sm border border-amber-200/60 p-4 rounded-xl flex items-start gap-3 shadow-sm">
        <div className="bg-amber-100 p-1.5 rounded-full">
          <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
        </div>
        <div>
          <h4 className="font-bold text-amber-900 text-xs">Security Notice</h4>
          <p className="text-amber-700/90 text-xs mt-0.5 leading-relaxed">Do not store PINs, OTPs, CVV codes, or online banking passwords here. Your account numbers are safely encrypted at rest.</p>
        </div>
      </div>

      {isAdding && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg border border-red-100 text-xs font-medium flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5" /> {errorMsg}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 ml-1">Bank Name</label>
                <input required type="text" className="w-full px-3 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-lg outline-none transition-all duration-200 text-slate-700 font-medium" value={formData.bankName} onChange={e => setFormData({...formData, bankName: e.target.value})} placeholder="e.g. Chase Bank" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 ml-1">Account Name</label>
                <input required type="text" className="w-full px-3 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-lg outline-none transition-all duration-200 text-slate-700 font-medium" value={formData.accountName} onChange={e => setFormData({...formData, accountName: e.target.value})} placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 ml-1">Account Type</label>
                <input required type="text" className="w-full px-3 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-lg outline-none transition-all duration-200 text-slate-700 font-medium" value={formData.accountType} onChange={e => setFormData({...formData, accountType: e.target.value})} placeholder="Checking, Savings, etc." />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 ml-1">Account Number</label>
                <input required type="text" className="w-full px-3 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-lg outline-none transition-all duration-200 text-slate-800 font-mono tracking-wider placeholder:text-slate-300" value={formData.accountNumber} onChange={e => setFormData({...formData, accountNumber: e.target.value})} placeholder="0000000000" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 ml-1">Routing Number <span className="text-slate-400 font-normal lowercase tracking-normal">(optional)</span></label>
                <input type="text" className="w-full px-3 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-lg outline-none transition-all duration-200 text-slate-800 font-mono tracking-wider placeholder:text-slate-300" value={formData.routingNumber} onChange={e => setFormData({...formData, routingNumber: e.target.value})} placeholder="123456789" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 ml-1">Branch <span className="text-slate-400 font-normal lowercase tracking-normal">(optional)</span></label>
                <input type="text" className="w-full px-3 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-lg outline-none transition-all duration-200 text-slate-700 font-medium" value={formData.branch} onChange={e => setFormData({...formData, branch: e.target.value})} placeholder="Main Branch" />
              </div>
              <div className="md:col-span-3">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 ml-1">Note <span className="text-slate-400 font-normal lowercase tracking-normal">(optional)</span></label>
                <input type="text" className="w-full px-3 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-lg outline-none transition-all duration-200 text-slate-700 font-medium" value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})} placeholder="Any additional details..." />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); setFormData({ bankName: "", accountName: "", accountNumber: "", routingNumber: "", branch: "", accountType: "Savings", note: "" }); }} className="px-4 py-1.5 text-slate-500 text-sm font-semibold hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-1.5 text-sm bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0">{editingId ? "Update Details" : "Save Details"}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>
      ) : records.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 border-dashed">
          <p className="text-slate-500">No bank details saved yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {records.map(record => (
            <div key={record._id} className="bg-slate-100 rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 relative group overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-40 pointer-events-none">
                <Building className="w-20 h-20 text-white" />
              </div>
              <div className="absolute top-2 right-2 flex gap-1.5 z-20">
                <button onClick={() => setViewModal({ isOpen: true, record })} className="p-1.5 text-blue-500 bg-blue-50/80 hover:bg-blue-100 hover:text-blue-600 rounded-lg transition-colors border border-blue-100/50 shadow-sm" title="View Details">
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleCopy(record)} className="p-1.5 text-emerald-500 bg-emerald-50/80 hover:bg-emerald-100 hover:text-emerald-600 rounded-lg transition-colors border border-emerald-100/50 shadow-sm" title="Copy Details">
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleEdit(record)} className="p-1.5 text-amber-500 bg-amber-50/80 hover:bg-amber-100 hover:text-amber-600 rounded-lg transition-colors border border-amber-100/50 shadow-sm" title="Edit">
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setDeleteModal({ isOpen: true, id: record._id })} className="p-1.5 text-red-500 bg-red-50/80 hover:bg-red-100 hover:text-red-600 rounded-lg transition-colors border border-red-100/50 shadow-sm" title="Delete">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              
              <div className="relative z-10">
                <h3 className="font-bold text-slate-800 text-base mb-0.5 pr-20 truncate">{record.bankName}</h3>
                <p className="text-slate-500 text-[11px] mb-3 truncate font-medium">{record.accountType} &middot; {record.branch || 'Main Branch'}</p>
                
                <div className="mb-3">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Account Number</p>
                  <p className="font-mono text-sm tracking-widest text-slate-800 font-semibold">{record.accountNumber}</p>
                </div>
                
                <div className="flex justify-between items-end pt-2.5 border-t border-slate-100">
                  <div>
                    {record.routingNumber && (
                      <>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Routing</p>
                        <p className="font-mono text-xs text-slate-700 font-semibold">{record.routingNumber}</p>
                      </>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Account Name</p>
                    <p className="font-medium text-xs text-slate-700">{record.accountName}</p>
                  </div>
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
                <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Bank Detail</h3>
                <p className="text-slate-500 text-sm">Are you sure you want to delete this bank detail? This action cannot be undone.</p>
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
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setViewModal({ isOpen: false, record: null })} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="bg-white rounded-2xl shadow-xl w-full max-w-md relative z-10 overflow-hidden">
              <button onClick={() => setViewModal({ isOpen: false, record: null })} className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors z-10">
                <X className="w-4 h-4" />
              </button>
              
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-md border inline-block bg-indigo-50 text-indigo-600 border-indigo-200 uppercase">
                    {viewModal.record.accountType}
                  </span>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-md border inline-block bg-slate-100 text-slate-500 border-slate-200">
                    {viewModal.record.branch || 'Main Branch'}
                  </span>
                </div>

                <h2 className="text-xl font-black text-slate-800 mb-4">{viewModal.record.bankName}</h2>
                
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-4 flex items-center gap-3">
                  <div className="bg-white p-2.5 rounded-xl shadow-sm text-indigo-500 border border-slate-100 flex items-center justify-center shrink-0">
                    <Building className="w-5 h-5" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Account Number</p>
                    <p className="text-xl font-black text-slate-900 tracking-tight font-mono truncate">{viewModal.record.accountNumber}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Account Name</p>
                    <p className="text-sm font-semibold text-slate-700 truncate">{viewModal.record.accountName}</p>
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Routing Number</p>
                    <p className="text-sm font-semibold text-slate-700 font-mono">{viewModal.record.routingNumber || 'N/A'}</p>
                  </div>
                </div>

                {viewModal.record.note && (
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><FileText className="w-3 h-3" /> Note</p>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">{viewModal.record.note}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
