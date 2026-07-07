"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Loader2, Share2, Copy, Check, Trash2, Mail, ExternalLink, Globe, Lock } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

export default function NoteManagementPage() {
  const [sharedWith, setSharedWith] = useState<{ email: string; permission: string }[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<any[]>([]);
  
  const [notepadSharingMode, setNotepadSharingMode] = useState("restricted");
  const [notepadDefaultPermission, setNotepadDefaultPermission] = useState("view");
  const [accessRequests, setAccessRequests] = useState<any[]>([]);
  
  const [copiedMaster, setCopiedMaster] = useState(false);
  const [copiedNote, setCopiedNote] = useState<string | null>(null);
  
  const [shareEmail, setShareEmail] = useState("");
  const [sharePermission, setSharePermission] = useState("view");
  const [sharing, setSharing] = useState(false);
  
  const [revokeModal, setRevokeModal] = useState<{isOpen: boolean, email: string | null}>({ isOpen: false, email: null });

  useEffect(() => {
    Promise.all([fetchSharedData(), fetchNotes()]).finally(() => setLoading(false));
  }, []);

  const fetchSharedData = async () => {
    try {
      const res = await fetch("/api/notepad/share");
      const data = await res.json();
      if (res.ok) {
        setSharedWith(data.sharedNotepadWith || []);
        setUserId(data.userId);
        setNotepadSharingMode(data.notepadSharingMode || 'restricted');
        setNotepadDefaultPermission(data.notepadDefaultPermission || 'view');
        setAccessRequests(data.notepadAccessRequests || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNotes = async () => {
    try {
      const res = await fetch("/api/notes");
      const data = await res.json();
      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const togglePublic = async (noteId: string, currentStatus: boolean) => {
    try {
      setNotes(prev => prev.map(n => n._id === noteId ? { ...n, isPublic: !currentStatus } : n));
      await fetch(`/api/notes/${noteId}/public`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !currentStatus })
      });
    } catch (err) {
      console.error(err);
      setNotes(prev => prev.map(n => n._id === noteId ? { ...n, isPublic: currentStatus } : n));
    }
  };

  const handleSettingsChange = async (mode: string, defaultPerm: string) => {
    setNotepadSharingMode(mode);
    setNotepadDefaultPermission(defaultPerm);
    try {
      await fetch(`/api/notepad/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateSettings", sharingMode: mode, defaultPermission: defaultPerm }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestResponse = async (email: string, status: string, permission: string = 'view') => {
    try {
      const res = await fetch(`/api/notepad/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "respondRequest", email, status, permission }),
      });
      const data = await res.json();
      if (res.ok) {
        setSharedWith(data.sharedNotepadWith);
        setAccessRequests(data.notepadAccessRequests);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyMasterLink = () => {
    if (!userId) return;
    const url = `${window.location.origin}/shared/notepad/${userId}`;
    navigator.clipboard.writeText(url);
    setCopiedMaster(true);
    setTimeout(() => setCopiedMaster(false), 2000);
  };

  const copyNoteLink = (id: string) => {
    const url = `${window.location.origin}/shared/notes/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedNote(id);
    setTimeout(() => setCopiedNote(null), 2000);
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareEmail) return;

    setSharing(true);
    try {
      const res = await fetch(`/api/notepad/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: shareEmail, permission: sharePermission, action: "add" }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setSharedWith(data.sharedNotepadWith);
        setShareEmail("");
        setSharePermission("view");
      } else {
        toast.error(data.error || "Failed to share");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSharing(false);
    }
  };

  const confirmRevoke = async () => {
    if (!revokeModal.email) return;
    
    try {
      const res = await fetch(`/api/notepad/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: revokeModal.email, action: "remove" }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setSharedWith(data.sharedNotepadWith);
      }
      setRevokeModal({ isOpen: false, email: null });
    } catch (err) {
      console.error(err);
    }
  };

  const pendingRequests = accessRequests.filter(r => r.status === 'pending');

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Note Management</h2>
          <p className="text-sm text-slate-500 mt-1">Manage sharing permissions and public links for your notes.</p>
        </div>
      </div>

      <div className="w-full grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Section 1: Master Sharing */}
        <div className="xl:col-span-1 flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Master Sharing</h3>
                <p className="text-xs text-slate-500">Share your entire notepad</p>
              </div>
            </div>
            
            <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <p className="text-xs font-semibold text-slate-600 uppercase">Master Link</p>
                {userId && (
                  <Link href={`/shared/notepad/${userId}`} target="_blank" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                    Preview <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={userId ? `${window.location.origin}/shared/notepad/${userId}` : ''}
                  className="flex-1 text-xs bg-white border border-slate-200 rounded-lg px-2 py-2 text-slate-500 font-mono outline-none"
                />
                <button 
                  onClick={copyMasterLink}
                  className="flex-shrink-0 p-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg transition-colors"
                  title="Copy Link"
                >
                  {copiedMaster ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="mb-6 border-t border-slate-100 pt-6">
              <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                General Access
              </h4>
              <div className="flex flex-col gap-3">
                <select
                  value={notepadSharingMode}
                  onChange={(e) => handleSettingsChange(e.target.value, notepadDefaultPermission)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-white text-slate-700 font-medium"
                >
                  <option value="restricted">Restricted - Only people added can access</option>
                  <option value="anyone_with_link">Anyone with the link</option>
                </select>
                
                {notepadSharingMode === 'anyone_with_link' && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-slate-500 font-medium">Default Role:</span>
                    <select
                      value={notepadDefaultPermission}
                      onChange={(e) => handleSettingsChange(notepadSharingMode, e.target.value)}
                      className="px-2 py-1 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 bg-white text-slate-700 font-medium"
                    >
                      <option value="view">Viewer</option>
                      <option value="edit">Editor</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                <UsersIcon className="w-4 h-4 text-slate-400" /> Authorized Emails
              </h4>
              
              <form onSubmit={handleShare} className="flex items-center gap-2 mb-6">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={shareEmail}
                    onChange={(e) => setShareEmail(e.target.value)}
                    placeholder="Email address..."
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 shadow-sm"
                    required
                  />
                </div>
                <select
                  value={sharePermission}
                  onChange={(e) => setSharePermission(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 shadow-sm bg-white text-slate-700 font-medium cursor-pointer"
                >
                  <option value="view">Can View</option>
                  <option value="edit">Can Edit</option>
                </select>
                <button 
                  type="submit" 
                  disabled={sharing}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg disabled:opacity-50 transition-all shadow-md shadow-indigo-200 flex items-center gap-2"
                >
                  {sharing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Grant"}
                </button>
              </form>

              {sharedWith.length === 0 ? (
                <p className="text-sm text-slate-400 italic text-center py-4 bg-slate-50 rounded-lg border border-dashed border-slate-200">Not shared with anyone.</p>
              ) : (
                <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {sharedWith.map((user: { email: string, permission: string }) => (
                    <li key={user.email} className="flex items-center justify-between bg-white px-3 py-2.5 rounded-lg border border-slate-100 shadow-sm">
                      <div className="flex items-center flex-1 min-w-0 mr-2">
                        <span className="text-xs font-medium text-slate-600 truncate">{user.email}</span>
                        <span className={clsx(
                          "ml-2 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md",
                          user.permission === 'edit' ? "bg-amber-50 text-amber-600 border border-amber-100" : "bg-slate-50 text-slate-500 border border-slate-100"
                        )}>
                          {user.permission}
                        </span>
                      </div>
                      <button 
                        onClick={() => setRevokeModal({ isOpen: true, email: user.email })}
                        className="text-slate-400 hover:text-red-500 p-1 rounded transition-colors flex-shrink-0"
                        title="Revoke access"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          
          {/* Pending Requests */}
          {pendingRequests.length > 0 && (
            <div className="bg-white rounded-2xl border border-amber-200 shadow-sm p-6 flex flex-col h-fit">
              <h4 className="text-sm font-bold text-amber-700 mb-4 flex items-center gap-2">
                Access Requests ({pendingRequests.length})
              </h4>
              <ul className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {pendingRequests.map((req: any, i: number) => (
                  <li key={i} className="bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                    <p className="text-sm font-bold text-slate-800 mb-1">{req.email}</p>
                    {req.message && <p className="text-xs text-slate-600 italic mb-3 bg-white p-2 rounded border border-slate-100">"{req.message}"</p>}
                    <div className="flex items-center gap-2 mt-2">
                      <button 
                        onClick={() => handleRequestResponse(req.email, 'approved', 'view')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors"
                      >
                        Approve (View)
                      </button>
                      <button 
                        onClick={() => handleRequestResponse(req.email, 'approved', 'edit')}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors"
                      >
                        Approve (Edit)
                      </button>
                      <button 
                        onClick={() => handleRequestResponse(req.email, 'rejected')}
                        className="px-3 py-1.5 bg-white text-slate-600 hover:bg-red-50 hover:text-red-600 border border-slate-200 text-xs font-bold rounded-lg transition-colors ml-auto"
                      >
                        Reject
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Section 2: Individual Public Links */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col h-[calc(100vh-140px)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">Public Note Links</h3>
              <p className="text-xs text-slate-500">Toggle "Anyone with the link" access for specific notes</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
              </div>
            ) : notes.length === 0 ? (
              <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
                <p className="text-sm">You don't have any notes.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {notes.map((note) => (
                  <div key={note._id} className={clsx(
                    "border rounded-xl p-4 transition-all flex flex-col",
                    note.isPublic ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200 bg-white"
                  )}>
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-slate-800 text-sm truncate pr-4">{note.title || "Untitled Note"}</h4>
                      
                      <button 
                        onClick={() => togglePublic(note._id, note.isPublic)}
                        className={clsx(
                          "relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                          note.isPublic ? "bg-emerald-500" : "bg-slate-300"
                        )}
                        role="switch"
                        aria-checked={note.isPublic}
                      >
                        <span className={clsx(
                          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                          note.isPublic ? "translate-x-4" : "translate-x-0"
                        )} />
                      </button>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1">
                      {note.content?.replace(/<[^>]*>?/gm, '') || "No content"}
                    </p>

                    <div className="mt-auto h-10 flex items-end">
                      {note.isPublic ? (
                        <div className="w-full flex items-center justify-between bg-white rounded-lg border border-emerald-100 p-1.5 shadow-sm">
                          <div className="flex items-center gap-1.5 px-2 text-emerald-600">
                            <Globe className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Public</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Link href={`/shared/notes/${note._id}`} target="_blank" className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-md transition-colors" title="Preview">
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            <button 
                              onClick={() => copyNoteLink(note._id)}
                              className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-50 rounded-md transition-colors"
                              title="Copy Link"
                            >
                              {copiedNote === note._id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full flex items-center gap-1.5 px-3 py-1.5 bg-slate-100/50 rounded-lg border border-slate-100 text-slate-400">
                          <Lock className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Private</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {revokeModal.isOpen && (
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
                <h3 className="text-lg font-bold text-slate-900 mb-2">Revoke Access</h3>
                <p className="text-slate-500 text-sm">Are you sure you want to revoke access for <span className="font-bold">{revokeModal.email}</span>? They will lose access to your master notepad immediately.</p>
              </div>
              <div className="bg-slate-50 p-4 flex gap-3 justify-end border-t border-slate-100">
                <button 
                  onClick={() => setRevokeModal({ isOpen: false, email: null })}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmRevoke}
                  className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors shadow-sm shadow-red-200/50"
                >
                  Revoke
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}

function UsersIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}
