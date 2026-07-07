"use client";

import { useEffect, useState, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Plus, Trash2, FileText, Loader2, Check, Bold, Italic, List, ListOrdered, ArrowLeft, Highlighter, Type, ChevronDown } from "lucide-react";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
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

export default function NotesPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{isOpen: boolean, id: string | null}>({ isOpen: false, id: null });
  
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("📄");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Start writing your thoughts here...',
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
    ],
    content: '',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      triggerAutoSave(title, html, icon);
    },
    editorProps: {
      attributes: {
        class: 'prose-mirror-editor focus:outline-none min-h-[300px] px-8 py-4 pb-20 text-sm text-slate-700 leading-relaxed',
      },
    },
  });

  useEffect(() => {
    fetchNotes();
    
    function handleClickOutside(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await fetch("/api/notes");
      const data = await res.json();
      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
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

  const createNewNote = async () => {
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "", content: "", icon: "📄" }),
      });
      if (res.ok) {
        const { record } = await res.json();
        setNotes(prev => [record, ...prev]);
        selectNote(record);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveNote = async (noteId: string, newTitle: string, newContent: string, newIcon: string) => {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/notes/${noteId}`, {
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
    const val = e.target.value;
    setTitle(val);
    if (editor) {
      triggerAutoSave(val, editor.getHTML(), icon);
    }
  };

  const handleIconChange = (emojiObj: any) => {
    const newIcon = emojiObj.emoji;
    setIcon(newIcon);
    setShowEmojiPicker(false);
    if (editor && activeNoteId) {
      triggerAutoSave(title, editor.getHTML(), newIcon);
    }
  };

  const triggerAutoSave = (t: string, c: string, i: string) => {
    if (!activeNoteId) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveNote(activeNoteId, t, c, i);
    }, 1000);
  };

  const confirmDelete = async () => {
    if (!deleteModal.id) return;
    try {
      await fetch(`/api/notes/${deleteModal.id}`, { method: "DELETE" });
      const updated = notes.filter(n => n._id !== deleteModal.id);
      setNotes(updated);
      if (activeNoteId === deleteModal.id) {
        closeEditor();
      }
      setDeleteModal({ isOpen: false, id: null });
    } catch (err) {
      console.error(err);
    }
  };


  return (
    <DashboardLayout>
      <AnimatePresence mode="wait">
        {!activeNoteId ? (
          // Grid View
          <motion.div 
            key="grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Notepad</h2>
                {!loading && (
                  <p className="text-slate-500 mt-1">Total Notes: {notes.length}</p>
                )}
              </div>
              <button
                onClick={createNewNote}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" /> New Note
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-64 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
              </div>
            ) : notes.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center h-[calc(100vh-250px)] text-slate-500">
                <div className="w-20 h-20 bg-slate-50 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-4 text-4xl">
                  📄
                </div>
                <p className="text-lg font-medium text-slate-600">No notes found</p>
                <p className="text-sm mt-1">Click the "New Note" button above to get started.</p>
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
                      <button 
                        onClick={(e) => { e.stopPropagation(); setDeleteModal({ isOpen: true, id: note._id }); }}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors absolute top-3 right-3 z-20"
                        title="Delete Note"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
            className="flex flex-col h-[calc(100vh-100px)]"
          >
            <div className="flex items-center gap-4 mb-4">
              <button 
                onClick={closeEditor}
                className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Notes
              </button>
            </div>
            
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex-1 flex flex-col overflow-hidden relative">
              <div className="px-8 pt-6 pb-4 flex items-center justify-between group border-b border-slate-100">
                <div className="flex items-center gap-4 flex-1">
                  <div className="relative" ref={pickerRef}>
                    <button 
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="text-3xl hover:scale-110 transition-transform bg-slate-50 w-12 h-12 rounded-xl flex items-center justify-center border border-slate-100 shadow-sm"
                    >
                      {icon}
                    </button>
                    {showEmojiPicker && (
                      <div className="absolute top-16 left-0 z-50 shadow-2xl rounded-2xl overflow-hidden border border-slate-200">
                        <EmojiPicker onEmojiClick={handleIconChange} />
                      </div>
                    )}
                  </div>
                  
                  <input 
                    type="text" 
                    value={title} 
                    onChange={handleTitleChange}
                    placeholder="Note Title"
                    className="text-xl md:text-2xl font-bold text-slate-900 bg-transparent border-none outline-none flex-1 placeholder-slate-300 transition-colors focus:placeholder-transparent"
                  />
                </div>
                
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest h-8 px-3 rounded-full bg-slate-50 text-slate-500">
                  {saving ? (
                    <span className="flex items-center gap-1.5 text-indigo-500"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving</span>
                  ) : saved ? (
                    <span className="flex items-center gap-1.5 text-emerald-500"><Check className="w-3.5 h-3.5" /> Saved</span>
                  ) : (
                    <span>Saved</span>
                  )}
                </div>
              </div>
              
              <MenuBar editor={editor} />
              
              <div className="flex-1 overflow-y-auto cursor-text px-2">
                <div className="w-full h-full">
                  <EditorContent editor={editor} className="h-full" />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
                <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Note</h3>
                <p className="text-slate-500 text-sm">Are you sure you want to delete this note? This action cannot be undone.</p>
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
    </DashboardLayout>
  );
}
