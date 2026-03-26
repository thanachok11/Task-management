'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Plus, ArrowLeft, Users, Kanban } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function WorkspaceDetailPage({ params }: { params: { id: string } }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [workspace, setWorkspace] = useState<any>(null);
  const [loading, setLoading]     = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting]       = useState(false);
  const [inviteOpen, setInviteOpen]   = useState(false);
  const [inviteMsg, setInviteMsg]     = useState('');
  const [creatOpen, setCreatOpen]     = useState(false);
  const [boardName, setBoardName]     = useState('');
  const router = useRouter();

  const fetchWs = async () => {
    try { const { data } = await api.get(`/workspaces/${params.id}`); setWorkspace(data); }
    catch { router.push('/workspaces'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchWs(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [params.id]);

  const createBoard = async () => {
    if (!boardName.trim()) return;
    try { await api.post('/boards', { workspaceId: params.id, name: boardName.trim(), description: '' }); setCreatOpen(false); setBoardName(''); fetchWs(); }
    catch { /* */ }
  };

  const invite = async (e: React.FormEvent) => {
    e.preventDefault(); setInviting(true); setInviteMsg('');
    try {
      await api.post(`/workspaces/${params.id}/members`, { email: inviteEmail, role: 'Member' });
      setInviteMsg('Invited!'); setInviteEmail(''); fetchWs();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { setInviteMsg(err.response?.data?.error || 'Failed'); }
    finally { setInviting(false); }
  };

  if (loading) return (
    <div className="flex h-full items-center justify-center">
      <div className="flex gap-1.5">{[0,1,2].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}</div>
    </div>
  );

  if (!workspace) return null;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="h-14 px-6 border-b border-zinc-100 bg-white flex items-center gap-4 shrink-0">
        <button onClick={() => router.push('/workspaces')} className="text-zinc-400 hover:text-zinc-700 transition-colors p-1">
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          <span className="text-sm font-semibold text-zinc-900">{workspace.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setInviteOpen(o => !o)}
            className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 px-2.5 py-1.5 rounded-md transition-colors"
          >
            <Users size={13} /> Invite
          </button>
          <button
            onClick={() => { setCreatOpen(true); setBoardName(''); }}
            className="flex items-center gap-1.5 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-700 px-2.5 py-1.5 rounded-md transition-colors"
          >
            <Plus size={13} /> New board
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6 space-y-4">

        {/* Inline create board */}
        {creatOpen && (
          <div className="flex items-center gap-2 p-4 rounded-xl border border-zinc-200 bg-white animate-scale-in">
            <input
              autoFocus value={boardName}
              onChange={e => setBoardName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') createBoard(); if (e.key === 'Escape') setCreatOpen(false); }}
              placeholder="Board name…"
              className="flex-1 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none"
            />
            <button onClick={createBoard} disabled={!boardName.trim()} className="text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-700 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50">Create</button>
            <button onClick={() => setCreatOpen(false)} className="text-xs text-zinc-400 hover:text-zinc-700 px-2 py-1.5 rounded-md">Cancel</button>
          </div>
        )}

        {/* Inline invite */}
        {inviteOpen && (
          <form onSubmit={invite} className="flex items-center gap-2 p-4 rounded-xl border border-zinc-200 bg-white animate-scale-in">
            <input
              autoFocus type="email" required value={inviteEmail}
              onChange={e => { setInviteEmail(e.target.value); setInviteMsg(''); }}
              placeholder="colleague@example.com"
              className="flex-1 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none"
            />
            {inviteMsg && <span className="text-xs text-zinc-500">{inviteMsg}</span>}
            <button type="submit" disabled={inviting} className="text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-700 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50">Invite</button>
            <button type="button" onClick={() => setInviteOpen(false)} className="text-xs text-zinc-400 hover:text-zinc-700 px-2 py-1.5 rounded-md">Cancel</button>
          </form>
        )}

        {/* Boards */}
        {workspace.boards?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center"><Kanban size={20} className="text-zinc-400" /></div>
            <p className="text-sm font-medium text-zinc-700">No boards yet</p>
            <p className="text-xs text-zinc-400">Create your first board to start adding tasks.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {workspace.boards?.map((board: any, i: number) => (
              <button
                key={board.id}
                onClick={() => router.push(`/workspaces/${workspace.id}/boards/${board.id}`)}
                className="w-full flex items-center gap-4 px-4 py-4 rounded-xl border border-zinc-100 bg-white hover:border-zinc-200 hover:shadow-sm transition-all group text-left animate-fade-up"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0">
                  <Kanban size={14} className="text-zinc-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-900 truncate">{board.name}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{board.columns?.length || 0} columns</p>
                </div>
                <ArrowLeft size={14} className="text-zinc-300 group-hover:text-zinc-600 rotate-180 transition-colors shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
