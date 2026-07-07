"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ShieldAlert, ArrowLeft, Lock, Trash2, UserPlus, Users, Link2, Copy, Edit2, Download, Search, Settings, FileText, CheckCircle2, Clock, Check, Bold, Italic, List, ListOrdered, Highlighter, Type, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import EmojiPicker from 'emoji-picker-react';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';

const ColorDropdown = ({ icon: Icon, title, color, onChange, onClear }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const presetColors = [
    { name: 'Red', value: '#ef4444' },
    { name: 'Green', value: '#22c55e' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Yellow', value: '#eab308' },
    { name: 'Purple', value: '#a855f7' },
    { name: 'Black', value: '#000000' },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 p-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm transition-all"
        title={title}
      >
        <Icon className="w-4 h-4" style={{ color: (color && color !== '#000000' && color !== '#ffffff') ? color : undefined }} />
        <ChevronDown className="w-3 h-3 opacity-50" />
      </button>
      
      <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
          className="absolute top-full left-0 mt-1 p-3 bg-white rounded-xl shadow-xl border border-slate-200 z-50 w-52"
        >
          <div className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">{title}</div>
          <div className="grid grid-cols-6 gap-1.5 mb-3">
            {presetColors.map(c => (
              <button
                key={c.value}
                onClick={() => { onChange(c.value); setIsOpen(false); }}
                className="w-6 h-6 rounded-full border border-slate-200 hover:scale-110 transition-transform shadow-sm"
                style={{ backgroundColor: c.value }}
                title={c.name}
              />
            ))}
          </div>
          <div className="border-t border-slate-100 my-2 pt-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Custom (RGB)</span>
            <input 
              type="color" 
              value={color || '#000000'}
              onChange={(e) => onChange(e.target.value)}
              className="w-7 h-7 p-0 border-0 rounded cursor-pointer shadow-sm"
            />
          </div>
          {onClear && (
             <button onClick={() => { onClear(); setIsOpen(false); }} className="w-full text-center text-xs font-medium text-red-500 hover:bg-red-50 p-2 rounded-lg mt-1 transition-colors">
               Clear Format
             </button>
          )}
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};

const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) return null;
  return (
    <div className="flex items-center gap-1 p-1.5 bg-slate-50/60 rounded-lg border border-slate-200/50 shadow-sm mx-8 mt-1 mb-3 backdrop-blur-md sticky top-0 z-10 w-fit transition-all hover:shadow-md">
      <button onClick={() => editor.chain().focus().toggleBold().run()} className={clsx("p-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm hover:text-slate-900 transition-all", editor.isActive('bold') ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-slate-200' : '')}>
        <Bold className="w-3.5 h-3.5" />
      </button>
      <button onClick={() => editor.chain().focus().toggleItalic().run()} className={clsx("p-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm hover:text-slate-900 transition-all", editor.isActive('italic') ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-slate-200' : '')}>
        <Italic className="w-3.5 h-3.5" />
      </button>
      <div className="w-px h-4 bg-slate-200 mx-1" />
      <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={clsx("p-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm hover:text-slate-900 transition-all", editor.isActive('bulletList') ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-slate-200' : '')}>
        <List className="w-3.5 h-3.5" />
      </button>
      <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className={clsx("p-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm hover:text-slate-900 transition-all", editor.isActive('orderedList') ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-slate-200' : '')}>
        <ListOrdered className="w-3.5 h-3.5" />
      </button>
      <div className="w-px h-4 bg-slate-200 mx-1" />
      <div className="w-px h-4 bg-slate-200 mx-1" />
      <ColorDropdown 
        icon={Type} 
        title="Text Color" 
        color={editor.getAttributes('textStyle').color || '#000000'}
        onChange={(val: string) => editor.chain().focus().setColor(val).run()}
        onClear={() => editor.chain().focus().unsetColor().run()}
      />
      <ColorDropdown 
        icon={Highlighter} 
        title="Background Color" 
        color={editor.isActive('highlight') ? editor.getAttributes('highlight').color || '#ffffff' : '#ffffff'}
        onChange={(val: string) => editor.chain().focus().toggleHighlight({ color: val }).run()}
        onClear={() => editor.chain().focus().unsetHighlight().run()}
      />
    </div>
  );
};

export default function SharedNotepadViewer() {
  const params = useParams();
  const router = useRouter();
  const [notes, setNotes] = useState<any[]>([]);
  const [ownerName, setOwnerName] = useState<string>("");
  const [permission, setPermission] = useState<'view' | 'edit'>('view');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [accessDeniedStatus, setAccessDeniedStatus] = useState<string | null>(null);
  const [pendingRequest, setPendingRequest] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [requestEmail, setRequestEmail] = useState("");
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [emailChecked, setEmailChecked] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [requesting, setRequesting] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const accessWatchRef = useRef<NodeJS.Timeout | null>(null); // watches access while notepad is open
  const activeGuestEmailRef = useRef<string | null>(null); // tracks which email is actively viewing
  
  // Drill-down state
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("📄");
  
  // Editor state
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Start writing your thoughts here...' }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
    ],
    content: '',
    editable: false,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      if (permission === 'edit') {
        const html = editor.getHTML();
        triggerAutoSave(title, html, icon);
      }
    },
    editorProps: {
      attributes: {
        class: 'prose-mirror-editor focus:outline-none min-h-[300px] px-8 py-4 pb-20 text-sm text-slate-700 leading-relaxed',
      },
    },
  });

  useEffect(() => {
    if (params.userId) {
      const savedGuestEmail = localStorage.getItem(`guestEmail_${params.userId}`);
      if (savedGuestEmail) setRequestEmail(savedGuestEmail);
      fetchSharedNotepad(params.userId as string, savedGuestEmail || undefined);
    }
    
    function handleClickOutside(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      if (accessWatchRef.current) clearInterval(accessWatchRef.current);
    };
  }, [params.userId]);
  
  useEffect(() => {
    if (editor) {
      editor.setEditable(permission === 'edit');
    }
  }, [permission, editor]);

  const fetchSharedNotepad = async (id: string, guestEmail?: string) => {
    try {
      let url = `/api/shared/notepad/${id}`;
      if (guestEmail) {
        url += `?guestEmail=${encodeURIComponent(guestEmail)}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      
      if (res.ok) {
        setNotes(data.notes || []);
        setOwnerName(data.ownerName);
        setPermission(data.permission || 'view');
        setError(null);
        setAccessDeniedStatus(null);
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
        // Save which email is actively viewing, then start the access watch
        activeGuestEmailRef.current = guestEmail || null;
        if (!accessWatchRef.current) {
          accessWatchRef.current = setInterval(async () => {
            const watchEmail = activeGuestEmailRef.current;
            const watchUrl = watchEmail
              ? `/api/shared/notepad/${id}?guestEmail=${encodeURIComponent(watchEmail)}`
              : `/api/shared/notepad/${id}`;
            try {
              const watchRes = await fetch(watchUrl);
              if (!watchRes.ok) {
                // Access revoked! Reset everything
                clearInterval(accessWatchRef.current!);
                accessWatchRef.current = null;
                if (watchEmail) {
                  localStorage.removeItem(`guestEmail_${id}`);
                  activeGuestEmailRef.current = null;
                }
                setNotes([]);
                setError("Access Denied. This notepad is restricted.");
                setAccessDeniedStatus('restricted');
                setPendingRequest(false);
                setRequestEmail("");
                setEmailChecked(false);
                setRequestSent(false);
              }
            } catch { /* ignore network errors */ }
          }, 10000); // check every 10 seconds
        }
      } else {
        if (res.status === 401) {
          router.push(`/login?callbackUrl=/shared/notepad/${id}`);
        } else {
          setError(data.error || "Failed to load shared notepad");
          if (data.status === 'restricted') {
            setAccessDeniedStatus('restricted');
            setPendingRequest(data.pendingRequest);
            setUserEmail(data.userEmail);

            // If we had a saved guest email but it no longer has access,
            // clear it from localStorage and reset to the email input screen
            if (guestEmail && !data.pendingRequest) {
              localStorage.removeItem(`guestEmail_${id}`);
              setRequestEmail("");
              setEmailChecked(false);
              setRequestSent(false);
              // Stop any polling — access was revoked
              if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
                pollIntervalRef.current = null;
              }
            }
            
            // Only poll if there's a pending request
            if (data.pendingRequest && !pollIntervalRef.current) {
              pollIntervalRef.current = setInterval(() => {
                fetchSharedNotepad(id, guestEmail);
              }, 5000);
            }
          }
        }
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  // Called when user types their email and clicks "Continue"
  const checkEmailAccess = async () => {
    const emailToCheck = userEmail || requestEmail.trim();
    if (!emailToCheck) return;
    setCheckingEmail(true);
    try {
      const url = `/api/shared/notepad/${params.userId}?guestEmail=${encodeURIComponent(emailToCheck)}`;
      const res = await fetch(url);
      const data = await res.json();
      
      if (res.ok) {
        // Has access — load notepad
        localStorage.setItem(`guestEmail_${params.userId}`, emailToCheck);
        setNotes(data.notes || []);
        setOwnerName(data.ownerName);
        setPermission(data.permission || 'view');
        setError(null);
        setAccessDeniedStatus(null);
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
      } else {
        // No access — show request form
        const isPending = data.pendingRequest;
        setEmailChecked(true);
        setRequestSent(isPending);
        if (isPending && !pollIntervalRef.current) {
          pollIntervalRef.current = setInterval(() => {
            fetchSharedNotepad(params.userId as string, emailToCheck);
          }, 5000);
        }
      }
    } finally {
      setCheckingEmail(false);
    }
  };

  const requestAccess = async () => {
    const finalEmail = userEmail || requestEmail.trim();
    if (!finalEmail) return;
    setRequesting(true);
    try {
      const res = await fetch(`/api/notepad/access-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerId: params.userId, message: requestMessage, email: finalEmail })
      });
      if (res.ok) {
        setRequestSent(true);
        localStorage.setItem(`guestEmail_${params.userId}`, finalEmail);
        // Start polling
        if (!pollIntervalRef.current) {
          pollIntervalRef.current = setInterval(() => {
            fetchSharedNotepad(params.userId as string, finalEmail);
          }, 5000);
        }
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to send request");
      }
    } finally {
      setRequesting(false);
    }
  };

  const saveSharedNote = async (noteId: string, newTitle: string, newContent: string, newIcon: string) => {
    if (permission !== 'edit') return;
    
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/shared/notes/${noteId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: newContent, icon: newIcon }),
      });
      if (res.ok) {
        setNotes(prev => prev.map(n => n._id === noteId ? { ...n, title: newTitle, content: newContent, icon: newIcon } : n));
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (permission !== 'edit') return;
    const val = e.target.value;
    setTitle(val);
    if (editor) {
      triggerAutoSave(val, editor.getHTML(), icon);
    }
  };

  const handleIconChange = (emojiObj: any) => {
    if (permission !== 'edit') return;
    const newIcon = emojiObj.emoji;
    setIcon(newIcon);
    setShowEmojiPicker(false);
    if (editor && activeNoteId) {
      triggerAutoSave(title, editor.getHTML(), newIcon);
    }
  };

  const triggerAutoSave = (t: string, c: string, i: string) => {
    if (!activeNoteId || permission !== 'edit') return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveSharedNote(activeNoteId, t, c, i);
    }, 1000);
  };

  const selectNote = (note: any) => {
    setActiveNoteId(note._id);
    setTitle(note.title);
    setIcon(note.icon || "📄");
    setTimeout(() => {
      editor?.commands.setContent(note.content || "");
    }, 0);
  };

  const closeEditor = () => {
    setActiveNoteId(null);
    setTitle("");
    setIcon("📄");
    editor?.commands.setContent("");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    if (accessDeniedStatus === 'restricted') {
      const emailToShow = userEmail || requestEmail;
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200/60 p-8 flex flex-col items-center">
            <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mb-6 shadow-sm border border-amber-100">
              <Lock className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Access Restricted</h1>
            <p className="text-slate-500 text-sm text-center mb-6">This notepad is private. Enter your email to check if you have access.</p>

            {requestSent ? (
              <div className="w-full text-center p-4 bg-emerald-50 rounded-xl border border-emerald-100 mb-6">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-500 mx-auto mb-2" />
                <p className="text-emerald-700 font-bold text-sm">Access Requested!</p>
                <p className="text-emerald-600/80 text-xs mt-1">Waiting for the owner to approve. This page will automatically unlock when approved.</p>
              </div>
            ) : (
              <div className="w-full flex flex-col gap-3">
                <input 
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={requestEmail}
                  onChange={(e) => { setRequestEmail(e.target.value); setEmailChecked(false); }}
                  placeholder="Enter your email address"
                  className="w-full p-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 bg-slate-50"
                />

                {!emailChecked ? (
                  <button
                    onClick={checkEmailAccess}
                    disabled={checkingEmail || !requestEmail}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {checkingEmail ? <Loader2 className="w-5 h-5 animate-spin" /> : "Continue →"}
                  </button>
                ) : (
                  <>
                    <p className="text-red-500 text-xs text-center">This email doesn't have access. You can request it below.</p>
                    <textarea
                      value={requestMessage}
                      onChange={(e) => setRequestMessage(e.target.value)}
                      placeholder="Message (optional)..."
                      className="w-full p-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-none h-20 bg-slate-50"
                    />
                    <button
                      onClick={requestAccess}
                      disabled={requesting}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {requesting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Request Access"}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6">
        <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="w-12 h-12" />
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Access Denied</h1>
        <p className="text-slate-500 max-w-md text-center mb-8">{error || "You do not have permission to view this notepad."}</p>
        <button 
          onClick={() => router.push("/dashboard")}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col">
        <AnimatePresence mode="wait">
          {!activeNoteId ? (
            // Grid View
            <motion.div 
              key="grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{ownerName}'s Notepad</h2>
                  <p className="text-slate-500 mt-1">Viewing {notes.length} securely shared notes.</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border bg-white shadow-sm text-slate-600">
                  Permission: <span className={clsx(permission === 'edit' ? "text-indigo-600" : "text-emerald-600")}>{permission}</span>
                </div>
              </div>

              {notes.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center h-[calc(100vh-250px)] text-slate-500">
                  <div className="w-20 h-20 bg-slate-50 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-4 text-4xl">
                    📄
                  </div>
                  <p className="text-lg font-medium text-slate-600">This notepad is empty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  <AnimatePresence>
                    {notes.map((note) => (
                      <motion.div
                        key={note._id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => selectNote(note)}
                        className="bg-slate-100 border border-slate-200 rounded-xl p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col h-56 relative overflow-hidden"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-2xl shadow-sm border border-slate-200">
                            {note.icon || "📄"}
                          </div>
                        </div>
                        
                        <h3 className="text-lg font-bold text-slate-800 mb-2 truncate">
                          {note.title || "Untitled Note"}
                        </h3>
                        
                        <div className="flex-1 overflow-hidden">
                          <p className="text-sm text-slate-500 line-clamp-4 leading-relaxed">
                            {note.content?.replace(/<[^>]*>?/gm, '') || "No content"}
                          </p>
                        </div>
                        
                        <div className="mt-4 pt-3 border-t border-slate-100/80">
                          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                            {new Date(note.updatedAt || note.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          ) : (
            // Editor View
            <motion.div 
              key="editor"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col h-[calc(100vh-100px)] w-full"
            >
              <div className="flex items-center gap-4 mb-4">
                <button 
                  onClick={closeEditor}
                  className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm font-medium"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Notes Grid
                </button>
              </div>
              
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex-1 flex flex-col overflow-hidden relative">
                <div className="px-8 pt-10 pb-6 flex items-center justify-between group border-b border-slate-100">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="relative" ref={pickerRef}>
                      <button 
                        onClick={() => permission === 'edit' && setShowEmojiPicker(!showEmojiPicker)}
                        className={clsx(
                          "text-3xl w-12 h-12 rounded-xl flex items-center justify-center border border-slate-100 shadow-sm bg-slate-50 transition-transform",
                          permission === 'edit' && "hover:scale-110 cursor-pointer"
                        )}
                        disabled={permission !== 'edit'}
                      >
                        {icon}
                      </button>
                      {showEmojiPicker && permission === 'edit' && (
                        <div className="absolute top-20 left-0 z-50 shadow-2xl rounded-2xl overflow-hidden border border-slate-200">
                          <EmojiPicker onEmojiClick={handleIconChange} />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <input 
                        type="text" 
                        value={title} 
                        onChange={handleTitleChange}
                        readOnly={permission !== 'edit'}
                        placeholder="Note Title"
                        className="w-full text-xl md:text-2xl font-bold text-slate-900 bg-transparent border-none outline-none placeholder-slate-300 transition-colors focus:placeholder-transparent"
                      />
                      <p className="text-sm font-medium text-slate-500 mt-1">
                        {permission === 'edit' ? "Collaborative Editing Mode" : "Read-only view"}
                      </p>
                    </div>
                  </div>

                  {permission === 'edit' && (
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest h-8 px-3 rounded-full bg-slate-50 text-slate-500">
                      {saving ? (
                        <span className="flex items-center gap-1.5 text-indigo-500"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving</span>
                      ) : saved ? (
                        <span className="flex items-center gap-1.5 text-emerald-500"><Check className="w-3.5 h-3.5" /> Saved</span>
                      ) : (
                        <span>Saved</span>
                      )}
                    </div>
                  )}
                </div>
                
                {permission === 'edit' && <MenuBar editor={editor} />}
                
                <div className="flex-1 overflow-y-auto cursor-text px-2">
                  <div className="w-full h-full">
                    <EditorContent editor={editor} className="h-full" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
