'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Plus, Hash, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function WorkspacesPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [creating, setCreating]     = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [showInput, setShowInput]   = useState(false);
  const router = useRouter();

  const fetchWorkspaces = async () => {
    try { const { data } = await api.get('/workspaces'); setWorkspaces(data); }
    catch { /* */ } finally { setLoading(false); }
  };

  useEffect(() => { fetchWorkspaces(); }, []);

  const create = async () => {
    if (!inputValue.trim()) return;
    setCreating(true);
    try {
      await api.post('/workspaces', { name: inputValue.trim(), description: '' });
      setInputValue(''); setShowInput(false); fetchWorkspaces();
    } catch { /* */ } finally { setCreating(false); }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Top bar */}
      <div className="h-14 px-6 border-b border-zinc-100 flex items-center justify-between bg-white shrink-0">
        <h1 className="text-sm font-semibold text-zinc-900">Workspaces</h1>
        <button
          onClick={() => { setShowInput(true); setInputValue(''); }}
          className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 px-2.5 py-1.5 rounded-md transition-colors"
        >
          <Plus size={14} /> New
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {/* Inline create form */}
        {showInput && (
          <div className="mb-4 animate-scale-in">
            <div className="flex items-center gap-2 p-4 rounded-xl border border-zinc-200 bg-white">
              <input
                autoFocus
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') create(); if (e.key === 'Escape') setShowInput(false); }}
                placeholder="Workspace name…"
                className="flex-1 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none bg-transparent"
              />
              <button onClick={create} disabled={!inputValue.trim() || creating}
                className="text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-700 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
              >
                {creating ? '…' : 'Create'}
              </button>
              <button onClick={() => setShowInput(false)} className="text-xs text-zinc-400 hover:text-zinc-700 px-2 py-1.5 rounded-md transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-2">
            {[1,2,3].map(i => <div key={i} className="h-[72px] rounded-xl bg-zinc-100 animate-pulse" />)}
          </div>
        ) : workspaces.length === 0 && !showInput ? (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center">
              <Hash size={20} className="text-zinc-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-700">No workspaces yet</p>
              <p className="text-xs text-zinc-400 mt-1">Create one to start organising your work.</p>
            </div>
            <button
              onClick={() => { setShowInput(true); setInputValue(''); }}
              className="text-xs font-medium text-zinc-900 border border-zinc-200 hover:bg-zinc-100 px-4 py-2 rounded-lg transition-colors"
            >
              Create workspace
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {workspaces.map((ws, i) => (
              <button
                key={ws.id}
                onClick={() => router.push(`/workspaces/${ws.id}`)}
                className="w-full flex items-center gap-4 px-4 py-4 rounded-xl border border-zinc-100 bg-white hover:border-zinc-200 hover:shadow-sm transition-all group text-left animate-fade-up"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center text-xs font-semibold shrink-0">
                  {ws.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-900 truncate">{ws.name}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{ws.members?.length || 1} member{ws.members?.length !== 1 ? 's' : ''}</p>
                </div>
                <ArrowRight size={14} className="text-zinc-300 group-hover:text-zinc-600 transition-colors shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
