"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import { Loader2, ShieldAlert, Globe, Lock } from "lucide-react";
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';

export default function SinglePublicNoteViewer() {
  const params = useParams();
  const [note, setNote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const watchIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
    ],
    content: '',
    editable: false,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'prose-mirror-editor focus:outline-none min-h-[300px] text-sm text-slate-700 leading-relaxed p-8',
      },
    },
  });

  const fetchPublicNote = useCallback(async (id: string, isWatch = false) => {
    try {
      const res = await fetch(`/api/shared/notes/${id}`);
      const data = await res.json();
      
      if (res.ok) {
        setNote(data.note);
        setAccessDenied(false);
        setErrorMessage(null);
        if (!isWatch) {
          // First load: set editor content and start the access watcher
          setTimeout(() => {
            editor?.commands.setContent(data.note.content || "");
          }, 0);
          if (!watchIntervalRef.current) {
            watchIntervalRef.current = setInterval(async () => {
              const watchRes = await fetch(`/api/shared/notes/${id}`);
              if (!watchRes.ok) {
                // Access revoked — kick to denied screen immediately
                clearInterval(watchIntervalRef.current!);
                watchIntervalRef.current = null;
                setNote(null);
                setAccessDenied(true);
                setErrorMessage("This note has been made private by the owner.");
              }
            }, 10000); // check every 10 seconds
          }
        }
      } else {
        setAccessDenied(true);
        setErrorMessage(data.error || "This note is private or does not exist.");
        // Stop watching if we got kicked
        if (watchIntervalRef.current) {
          clearInterval(watchIntervalRef.current);
          watchIntervalRef.current = null;
        }
      }
    } catch (err) {
      console.error(err);
      if (!isWatch) {
        setErrorMessage("An unexpected error occurred.");
        setAccessDenied(true);
      }
    } finally {
      if (!isWatch) setLoading(false);
    }
  }, [editor]);

  useEffect(() => {
    if (params.id) {
      fetchPublicNote(params.id as string);
    }
    return () => {
      if (watchIntervalRef.current) clearInterval(watchIntervalRef.current);
    };
  }, [params.id, fetchPublicNote]);

  // --- Loading state ---
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  // --- Access denied state ---
  if (accessDenied || !note) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-200/60 p-10 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-red-50 text-red-400 rounded-full flex items-center justify-center mb-6 border border-red-100">
            <Lock className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Note is Private</h1>
          <p className="text-slate-500 text-sm max-w-xs">
            {errorMessage || "This note is private or does not exist. The owner may have changed its visibility."}
          </p>
        </div>
      </div>
    );
  }

  // --- Note viewer ---
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2 font-bold text-slate-800 text-lg">
          <span className="text-xl">{note.icon || "📄"}</span>
          {note.title || "Shared Note"}
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 uppercase tracking-wider">
          <Globe className="w-3.5 h-3.5" /> Public
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col">
        <div className="bg-white rounded-[2rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 flex-1 flex flex-col overflow-hidden">
          <div className="px-8 pt-10 pb-6 border-b border-slate-100 flex justify-between items-end">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 border border-slate-100 shadow-sm rounded-xl flex items-center justify-center text-2xl">
                {note.icon || "📄"}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 mb-1">{note.title || "Untitled Note"}</h1>
                <p className="text-sm font-medium text-slate-500">Read-only public view</p>
              </div>
            </div>
            <div className="text-right text-xs text-slate-400 font-medium">
              <p>Author: <span className="text-slate-600">{note.userId?.name || "Anonymous"}</span></p>
              <p>Updated: {new Date(note.updatedAt).toLocaleDateString()}</p>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto cursor-text">
            <div className="w-full h-full">
              <EditorContent editor={editor} className="h-full" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
