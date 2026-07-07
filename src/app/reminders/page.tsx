"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Plus, Trash2, CheckCircle, Circle, Loader2, Calendar, Clock, Edit, Flame, Folder, FolderPlus, FolderMinus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function RemindersPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [folders, setFolders] = useState<any[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "", dueDate: new Date().toISOString().split("T")[0], priority: "medium", folderId: null as string | null });
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [deleteModal, setDeleteModal] = useState<{isOpen: boolean, id: string | null}>({ isOpen: false, id: null });
  const [folderPopover, setFolderPopover] = useState<{isOpen: boolean, recordId: string | null}>({ isOpen: false, recordId: null });
  const [removeFolderModal, setRemoveFolderModal] = useState<{isOpen: boolean, recordId: string | null}>({ isOpen: false, recordId: null });

  useEffect(() => {
    fetchRecords();
    fetchFolders();
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await fetch("/api/reminders");
      const data = await res.json();
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFolders = async () => {
    try {
      const res = await fetch("/api/reminders/folders");
      const data = await res.json();
      setFolders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    try {
      const res = await fetch("/api/reminders/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newFolderName }),
      });
      if (res.ok) {
        setNewFolderName("");
        fetchFolders();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/reminders/${editingId}` : "/api/reminders";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, folderId: formData.folderId || selectedFolderId }),
      });
      if (res.ok) {
        setFormData({ title: "", description: "", dueDate: new Date().toISOString().split("T")[0], priority: "medium", folderId: null });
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
      description: record.description || "",
      dueDate: new Date(record.dueDate).toISOString().split("T")[0],
      priority: record.priority || "medium",
      folderId: record.folderId || null,
    });
    setEditingId(record._id);
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = async () => {
    if (!deleteModal.id) return;
    try {
      await fetch(`/api/reminders/${deleteModal.id}`, { method: "DELETE" });
      fetchRecords();
      setDeleteModal({ isOpen: false, id: null });
    } catch (err) {
      console.error(err);
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "pending" ? "completed" : "pending";
    try {
      await fetch(`/api/reminders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchRecords();
    } catch (err) {
      console.error(err);
    }
  };

  const setReminderFolder = async (folderId: string | null) => {
    const recordId = folderPopover.recordId || removeFolderModal.recordId;
    if (!recordId) return;
    
    try {
      await fetch(`/api/reminders/${recordId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderId }),
      });
      fetchRecords();
      setFolderPopover({ isOpen: false, recordId: null });
      setRemoveFolderModal({ isOpen: false, recordId: null });
    } catch (err) {
      console.error(err);
    }
  };

  const getDaysRemaining = (dueDateString: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dueDateString);
    dueDate.setHours(0, 0, 0, 0);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { text: `${Math.abs(diffDays)}d overdue`, color: "bg-red-50 text-red-600 border-red-100" };
    if (diffDays === 0) return { text: `Due today`, color: "bg-amber-50 text-amber-600 border-amber-200" };
    if (diffDays === 1) return { text: `1d left`, color: "bg-indigo-50 text-indigo-600 border-indigo-100" };
    return { text: `${diffDays}d left`, color: "bg-indigo-50 text-indigo-600 border-indigo-100" };
  };

  const filteredRecords = records.filter(record => selectedFolderId ? record.folderId === selectedFolderId : true);

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Reminders</h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" /> Add Reminder
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Left Sidebar for Folders */}
        <div className="w-full md:w-64 flex-shrink-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Folders</h3>
            <form onSubmit={handleCreateFolder} className="flex items-center gap-2">
              <input type="text" value={newFolderName} onChange={e => setNewFolderName(e.target.value)} placeholder="New folder..." className="flex-1 text-sm px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400 font-medium text-slate-700" />
              <button type="submit" disabled={!newFolderName.trim()} className="p-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg disabled:opacity-50 transition-colors shadow-sm"><Plus className="w-4 h-4"/></button>
            </form>
          </div>
          <div className="p-2 flex flex-col gap-1 max-h-[60vh] overflow-y-auto">
            <button onClick={() => setSelectedFolderId(null)} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${selectedFolderId === null ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Folder className="w-4 h-4" /> All Reminders
            </button>
            {folders.map(f => (
              <button key={f._id} onClick={() => setSelectedFolderId(f._id)} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all truncate ${selectedFolderId === f._id ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
                <Folder className="w-4 h-4 shrink-0" /> <span className="truncate">{f.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Main Content */}
        <div className="flex-1 w-full min-w-0 space-y-6">
          {isAdding && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in zoom-in-95 duration-200">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Title</label>
                    <input required type="text" className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder-slate-400" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g., Pay electricity bill" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Completion Date</label>
                    <input required type="date" className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Description (Optional)</label>
                    <input type="text" className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-800 placeholder-slate-400" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Additional details..." />
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); setFormData({ title: "", description: "", dueDate: new Date().toISOString().split("T")[0], priority: "medium", folderId: null }); }} className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                  {editingId && (
                    <button type="button" onClick={() => setFormData({ ...formData, priority: formData.priority === "high" ? "medium" : "high" })} className={`px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors flex items-center gap-2 ${formData.priority === "high" ? "bg-red-100 text-red-700" : "bg-red-50 text-red-600 hover:bg-red-100"}`}>
                      <Flame className="w-4 h-4" />
                      {formData.priority === "high" ? "Marked Problem" : "Mark Problem"}
                    </button>
                  )}
                  <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    {editingId ? "Update Reminder" : "Save Reminder"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>
          ) : filteredRecords.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 border-dashed">
              <p className="text-slate-500 font-medium">No reminders found in this folder.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-4">
              {filteredRecords.map(record => (
                <div key={record._id} className={`bg-slate-100 rounded-xl p-5 border-2 shadow-sm flex flex-col gap-3 transition-all duration-300 relative group overflow-visible ${folderPopover.isOpen && folderPopover.recordId === record._id ? 'z-[60]' : 'z-10'} ${record.status === 'completed' ? 'opacity-70 grayscale-[0.3]' : 'hover:-translate-y-0.5 hover:shadow-md'} ${record.priority === 'high' ? 'border-red-400 bg-red-50/30' : 'border-slate-200'}`}>
                  {record.priority === 'high' && (
                    <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-bl-full pointer-events-none -mr-8 -mt-8 overflow-hidden" />
                  )}
                  <div className="absolute top-3 right-3 z-20 flex gap-1">
                    {record.folderId ? (
                      <button 
                        onClick={() => setRemoveFolderModal({ isOpen: true, recordId: record._id })}
                        className="p-1.5 text-orange-600 hover:bg-orange-200 rounded-xl transition-colors bg-orange-100 shadow-sm border border-orange-200/50"
                        title="Remove from Folder"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="relative">
                        <button 
                          onClick={() => setFolderPopover({ isOpen: folderPopover.recordId !== record._id, recordId: folderPopover.recordId !== record._id ? record._id : null })}
                          className="p-1.5 text-blue-600 hover:bg-blue-200 rounded-xl transition-colors bg-blue-100 shadow-sm border border-blue-200/50"
                          title="Add to Folder"
                        >
                          <FolderPlus className="w-4 h-4" />
                        </button>
                        <AnimatePresence>
                          {folderPopover.isOpen && folderPopover.recordId === record._id && (
                            <motion.div initial={{ opacity: 0, y: 5, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 5, scale: 0.95 }} className="absolute right-0 top-9 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden origin-top-right">
                              <div className="p-2.5 border-b border-slate-100 bg-slate-50/80">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Move to folder</span>
                              </div>
                              <div className="max-h-56 overflow-y-auto p-1.5 flex flex-col gap-1">
                                {folders.length === 0 ? (
                                  <p className="text-xs text-slate-500 p-3 text-center italic">No folders available</p>
                                ) : folders.map(f => (
                                  <button key={f._id} onClick={() => setReminderFolder(f._id)} className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg transition-colors truncate flex items-center gap-2">
                                    <Folder className="w-3.5 h-3.5 text-indigo-400" /> {f.name}
                                  </button>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                    <button 
                      onClick={() => handleEdit(record)}
                      className="p-1.5 text-emerald-600 hover:bg-emerald-200 rounded-xl transition-colors bg-emerald-100 shadow-sm border border-emerald-200/50"
                      title="Edit Reminder"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setDeleteModal({ isOpen: true, id: record._id })}
                      className="p-1.5 text-rose-600 hover:bg-rose-200 rounded-xl transition-colors bg-rose-100 shadow-sm border border-rose-200/50"
                      title="Delete Reminder"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-start gap-3 mt-2 relative z-10">
                    <button 
                      onClick={() => toggleStatus(record._id, record.status)}
                      className={`mt-0.5 flex-shrink-0 transition-colors z-10 ${record.status === 'completed' ? 'text-emerald-500 hover:text-slate-400' : 'text-slate-300 hover:text-emerald-500'}`}
                      title={record.status === 'completed' ? "Mark as pending" : "Mark as completed"}
                    >
                      {record.status === 'completed' ? <CheckCircle className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                    </button>
                    
                    <div className="flex-1 min-w-0 pr-24">
                      <h3 className={`font-bold text-lg mb-1 truncate ${record.status === 'completed' ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                        {record.title}
                      </h3>
                      
                      <div className="flex flex-wrap items-center gap-2 mt-2 pt-1">
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                          <Calendar className="w-3 h-3 text-indigo-500" />
                          <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mt-0.5">
                            {new Date(record.dueDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                        {record.status !== 'completed' && (
                          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border shadow-sm ${getDaysRemaining(record.dueDate).color}`}>
                            <Clock className="w-3 h-3 opacity-70" />
                            <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
                              {getDaysRemaining(record.dueDate).text}
                            </span>
                          </div>
                        )}
                        {record.folderId && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-slate-200/50 text-slate-600 border border-slate-200 rounded-lg shadow-sm">
                            <Folder className="w-3 h-3" />
                            <span className="text-[9px] font-bold uppercase tracking-wider truncate max-w-[80px]">
                              {folders.find(f => f._id === record.folderId)?.name || 'Folder'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {record.description && (
                    <p className="text-sm text-slate-600 font-medium mt-1 leading-relaxed pl-8 line-clamp-3 relative z-10">{record.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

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
                <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Reminder</h3>
                <p className="text-slate-500 text-sm font-medium">Are you sure you want to delete this reminder? This action cannot be undone.</p>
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
        {removeFolderModal.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
            >
              <div className="p-6">
                <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mb-4 text-amber-600">
                  <FolderMinus className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Remove from Folder?</h3>
                <p className="text-slate-500 text-sm font-medium">This reminder will be removed from its current folder and return to All Reminders.</p>
              </div>
              <div className="bg-slate-50 p-4 flex gap-3 justify-end border-t border-slate-100">
                <button 
                  onClick={() => setRemoveFolderModal({ isOpen: false, recordId: null })}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => setReminderFolder(null)}
                  className="px-4 py-2 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors shadow-sm shadow-amber-200/50"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
