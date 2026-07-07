"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Plus, Trash2, Calendar as CalendarIcon, MapPin, Loader2 } from "lucide-react";

export default function SchedulesPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  const [formData, setFormData] = useState({ title: "", date: new Date().toISOString().split("T")[0], startTime: "09:00", endTime: "10:00", location: "", note: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await fetch("/api/schedules");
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
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setFormData({ title: "", date: new Date().toISOString().split("T")[0], startTime: "09:00", endTime: "10:00", location: "", note: "" });
        setIsAdding(false);
        fetchRecords();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      await fetch(`/api/schedules/${id}`, { method: "DELETE" });
      fetchRecords();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Schedules</h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Event
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6 animate-in fade-in">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input required type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                <input required type="date" className="w-full px-3 py-2 border border-slate-300 rounded-lg" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                <input required type="time" className="w-full px-3 py-2 border border-slate-300 rounded-lg" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                <input required type="time" className="w-full px-3 py-2 border border-slate-300 rounded-lg" value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                <input type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-slate-700 mb-1">Note (Optional)</label>
                <input type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg" value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})} />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-600">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg">Save</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>
      ) : records.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 border-dashed">
          <p className="text-slate-500">No schedules found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {records.map(record => (
            <div key={record._id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-start gap-4">
              <div className="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-indigo-50 border border-indigo-100 flex-shrink-0">
                <span className="text-xs font-bold text-indigo-400 uppercase">{new Date(record.date).toLocaleDateString('en-US', { month: 'short' })}</span>
                <span className="text-lg font-bold text-indigo-700 leading-none">{new Date(record.date).getDate()}</span>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-slate-900">{record.title}</h3>
                  <button onClick={() => handleDelete(record._id)} className="text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  {record.startTime} - {record.endTime}
                </div>
                {record.location && (
                  <div className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" />
                    {record.location}
                  </div>
                )}
                {record.note && <p className="text-sm text-slate-600 mt-3 p-3 bg-slate-50 rounded-lg">{record.note}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
