'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DndContext, DragOverlay, DragStartEvent, DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import FocusMode from '@/components/FocusMode';
import { useBoardSocket } from '@/hooks/useBoardSocket';

// --- DnD Helpers ---
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function DroppableColumn({ column, children }: { column: any, children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  return (
    <div ref={setNodeRef} className={`p-3 flex-1 overflow-y-auto custom-scrollbar space-y-3 transition-colors ${isOver ? 'bg-zinc-200/50 rounded-xl' : ''}`}>
      {children}
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function DraggableTask({ task, children }: { task: any, children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id });

  return (
    <div ref={setNodeRef} {...listeners} {...attributes} className={`cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-30' : ''}`}>
      {children}
    </div>
  );
}
// -------------------

export default function KanbanBoard({ params }: { params: { id: string, boardId: string } }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [board, setBoard] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [assignSelectKey, setAssignSelectKey] = useState(0);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [workspaceMembers, setWorkspaceMembers] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [activeTask, setActiveTask] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [focusTask, setFocusTask] = useState<any>(null);

  // Modal States
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createTaskColId, setCreateTaskColId] = useState<string | null>(null);
  const [createColOpen, setCreateColOpen] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  const router = useRouter();

  const fetchBoard = async () => {
    try {
      const { data } = await api.get(`/boards/${params.boardId}`);
      setBoard(data);
    } catch (e) {
      console.error(e);
      router.push(`/workspaces/${params.id}`);
    }
  };

  const fetchWorkspaceMembers = async () => {
    try {
      const { data } = await api.get(`/workspaces/${params.id}`);
      setWorkspaceMembers(data.members || []);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch {}
  };

  useEffect(() => {
    fetchBoard();
    fetchWorkspaceMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.boardId]);

  // Real-time: re-fetch board when any team member mutates it
  useBoardSocket(params.boardId, fetchBoard);

  const openTask = async (taskId: string) => {
    try {
      const { data } = await api.get(`/tasks/${taskId}`);
      // Attach column info from board state since the API may not include it
      if (board) {
        for (const col of board.columns) {
          if (col.tasks?.some((t: { id: string }) => t.id === taskId)) {
            data.column = { id: col.id, name: col.name };
            break;
          }
        }
      }
      setSelectedTask(data);
      setIsTaskModalOpen(true);
    } catch {
      setErrorMsg('Failed to load task details');
    }
  };

  const updateDescription = async (desc: string) => {
    if (!selectedTask) return;
    try {
      await api.patch(`/tasks/${selectedTask.id}`, { description: desc });
      setSelectedTask({ ...selectedTask, description: desc });
      fetchBoard();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch {}
  };

  const handleAddComment = async () => {
    if (!commentText.trim() || !selectedTask) return;
    try {
      await api.post(`/tasks/${selectedTask.id}/comments`, { content: commentText });
      setCommentText('');
      openTask(selectedTask.id);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch {}
  };

  const handleAssignTask = async (userId: string | null) => {
    if (!userId || !selectedTask) return;
    try {
      await api.post(`/tasks/${selectedTask.id}/assign`, { userId });
      setAssignSelectKey(k => k + 1); // reset Select to show placeholder again
      openTask(selectedTask.id);
      fetchBoard();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to assign user');
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const taskId = active.id as string;
    for (const col of board.columns) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const task = col.tasks?.find((t: any) => t.id === taskId);
      if (task) { setActiveTask(task); break; }
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const targetColumnId = over.id as string;

    // Find current task
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let taskToMove: any = null;
    let sourceColId = '';
    for (const col of board.columns) {
      const task = col.tasks?.find((t: { id: string }) => t.id === taskId);
      if (task) { taskToMove = task; sourceColId = col.id; break; }
    }

    if (!taskToMove || sourceColId === targetColumnId) return; // Dropped in the same column

    // Optimistic UI update
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updatedColumns = board.columns.map((col: any) => {
      if (col.id === sourceColId) {
        return { ...col, tasks: col.tasks.filter((t: { id: string }) => t.id !== taskId) };
      }
      if (col.id === targetColumnId) {
        return { ...col, tasks: [...(col.tasks || []), { ...taskToMove, columnId: targetColumnId }] };
      }
      return col;
    });
    setBoard({ ...board, columns: updatedColumns });

    try {
      await api.patch(`/tasks/${taskId}/move`, { columnId: targetColumnId, position: 2000 });
      fetchBoard(); // refresh to get precise server state
    } catch {
      setErrorMsg('Failed to move task');
      fetchBoard(); // Revert
    }
  };

  const openCreateTaskModal = (columnId: string) => {
    setInputValue('');
    setCreateTaskColId(columnId);
  };

  const confirmCreateTask = async () => {
    if (!inputValue.trim() || !createTaskColId) return;
    try {
      await api.post('/tasks', { boardId: params.boardId, columnId: createTaskColId, title: inputValue });
      fetchBoard();
      setCreateTaskColId(null);
    } catch {
      setErrorMsg('Failed to create task');
      setCreateTaskColId(null);
    }
  };

  const openCreateColumnModal = () => {
    setInputValue('');
    setCreateColOpen(true);
  };

  const confirmCreateColumn = async () => {
    if (!inputValue.trim()) return;
    try {
      await api.post(`/boards/${params.boardId}/columns`, { name: inputValue });
      fetchBoard();
      setCreateColOpen(false);
    } catch {
      setErrorMsg('Failed to create column');
      setCreateColOpen(false);
    }
  };

  const moveTaskRight = async (taskId: string, currentColumnIndex: number) => {
    if (currentColumnIndex >= board.columns.length - 1) return;
    const nextColumnId = board.columns[currentColumnIndex + 1].id;
    try {
      await api.patch(`/tasks/${taskId}/move`, { columnId: nextColumnId, position: 2000 });
      fetchBoard();
    } catch {}
  };

  const moveTaskLeft = async (taskId: string, currentColumnIndex: number) => {
    if (currentColumnIndex <= 0) return;
    const prevColumnId = board.columns[currentColumnIndex - 1].id;
    try {
      await api.patch(`/tasks/${taskId}/move`, { columnId: prevColumnId, position: 2000 });
      fetchBoard();
    } catch {}
  };

  const openDeleteTaskModal = (taskId: string) => {
    setDeleteTaskId(taskId);
  };

  const confirmDeleteTask = async () => {
    if (!deleteTaskId) return;
    try {
      await api.delete(`/tasks/${deleteTaskId}`);
      fetchBoard();
      setDeleteTaskId(null);
      if (selectedTask?.id === deleteTaskId) setIsTaskModalOpen(false);
    } catch {
      setErrorMsg('Failed to delete task');
      setDeleteTaskId(null);
    }
  };

  if (!board) return <div className="p-8 text-muted-foreground flex h-full items-center justify-center">Loading board...</div>;

  return (
    <div className="h-full flex flex-col bg-background selection:bg-zinc-200 relative overflow-hidden">
      {focusTask && <FocusMode task={focusTask} onClose={() => setFocusTask(null)} />}
      {/* Board Header */}
      <div className="h-14 px-6 border-b border-border/60 bg-card/50 backdrop-blur-md flex items-center justify-between shrink-0 z-10 w-full relative">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push(`/workspaces/${params.id}`)} className="text-muted-foreground hover:text-zinc-900 hover:bg-zinc-200/50 h-8 w-8 rounded-full transition-colors">
            <ArrowLeft size={16} />
          </Button>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">{board.name}</h1>
        </div>
      </div>

      {/* Board Canvas */}
      <div className="flex-1 overflow-x-auto p-6 scrollbar-hide z-10 relative">
        <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex gap-6 h-full items-start">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {board.columns?.map((column: any, colIdx: number) => (
              <div key={column.id} className="w-80 shrink-0 bg-zinc-100/50 rounded-2xl border border-border/60 flex flex-col max-h-[calc(100vh-120px)] shadow-sm">
                <div className="p-4 border-b border-border/60 flex items-center justify-between font-semibold text-zinc-900">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${colIdx === 0 ? 'bg-primary' : colIdx === 1 ? 'bg-amber-500' : 'bg-green-500'}`}></span>
                    {column.name}
                    <span className="text-xs bg-zinc-200/60 text-zinc-600 px-2 py-0.5 rounded-full font-medium ml-1">{column.tasks?.length || 0}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-zinc-900 hover:bg-zinc-200/50 rounded-full" onClick={() => openCreateTaskModal(column.id)}>
                    <Plus size={16} />
                  </Button>
                </div>
                
                <DroppableColumn column={column}>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {column.tasks?.map((task: any) => (
                    <DraggableTask key={task.id} task={task}>
                      <Card className="bg-card border-border/80 hover:border-zinc-300 hover:shadow-md transition-all shadow-sm group rounded-xl">
                        <CardHeader className="p-3">
                          <div className="flex justify-between items-start gap-2">
                             <CardTitle className="text-sm font-medium leading-snug text-zinc-900" onPointerDown={() => openTask(task.id)}>{task.title}</CardTitle>
                             <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                               <button
                                 onClick={(e) => { e.stopPropagation(); setFocusTask(task); }}
                                 onPointerDown={(e) => e.stopPropagation()}
                                 title="Enter Focus Mode"
                                 className="text-xs text-violet-500 hover:text-violet-700 font-medium px-1.5 py-0.5 rounded bg-violet-50 hover:bg-violet-100 transition-colors"
                               >
                                 Focus
                               </button>
                               <button onClick={(e) => { e.stopPropagation(); openDeleteTaskModal(task.id); }} onPointerDown={(e) => e.stopPropagation()} className="text-xs text-zinc-400 hover:text-red-500 transition-opacity">✕</button>
                             </div>
                          </div>
                        </CardHeader>
                        {task.description && (
                          <CardContent className="px-3 pb-3 text-xs text-muted-foreground line-clamp-2">
                            {task.description}
                          </CardContent>
                        )}
                        <div className="px-3 pb-3 flex justify-between items-center text-zinc-400">
                          <div className="flex items-center gap-1">
                            <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); moveTaskLeft(task.id, colIdx); }} disabled={colIdx === 0} className={`text-xs p-1 rounded hover:bg-zinc-100 transition-colors ${colIdx === 0 ? 'opacity-30 cursor-not-allowed' : 'text-muted-foreground'}`}>{'<'}</button>
                            <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); moveTaskRight(task.id, colIdx); }} disabled={colIdx === board.columns.length - 1} className={`text-xs p-1 rounded hover:bg-zinc-100 transition-colors ${colIdx === board.columns.length - 1 ? 'opacity-30 cursor-not-allowed' : 'text-muted-foreground'}`}>{'>'}</button>
                          </div>
                          <div className="flex -space-x-1" onPointerDown={() => openTask(task.id)}>
                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {task.assignees?.map((a: any) => (
                              <Avatar key={a.id} className="h-5 w-5 border border-white shadow-sm ring-1 ring-zinc-100">
                                 <AvatarFallback className="bg-zinc-100 text-[8px] text-zinc-600 font-medium">{a.user.name.substring(0,2).toUpperCase()}</AvatarFallback>
                              </Avatar>
                            ))}
                          </div>
                        </div>
                      </Card>
                    </DraggableTask>
                  ))}

                  <button onClick={() => openCreateTaskModal(column.id)} className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-muted-foreground hover:text-zinc-900 hover:bg-zinc-200/50 rounded-xl transition-colors mt-2">
                    <Plus size={16} /> Add Task
                  </button>
                </DroppableColumn>
              </div>
            ))}

            {/* Add column placeholder */}
            <div onClick={openCreateColumnModal} className="w-80 shrink-0 bg-transparent rounded-2xl border border-dashed border-zinc-300 flex items-center justify-center h-16 hover:bg-zinc-100/50 hover:border-zinc-400 transition-colors cursor-pointer text-muted-foreground hover:text-zinc-900 font-medium">
              <Plus size={16} className="mr-2" /> Add Column
            </div>
          </div>
          
          <DragOverlay dropAnimation={null}>
            {activeTask ? (
              <div className="rotate-2 scale-105 transition-transform opacity-95 shadow-xl cursor-grabbing pointer-events-none ring-2 ring-zinc-900 rounded-xl">
                <Card className="bg-card border-border/80 rounded-xl">
                  <CardHeader className="p-3">
                    <CardTitle className="text-sm font-medium leading-snug text-zinc-900">{activeTask.title}</CardTitle>
                  </CardHeader>
                  {activeTask.description && (
                    <CardContent className="px-3 pb-3 text-xs text-muted-foreground line-clamp-2">
                      {activeTask.description}
                    </CardContent>
                  )}
                </Card>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
      {/* Task Detail Modal */}
      <Dialog open={isTaskModalOpen} onOpenChange={setIsTaskModalOpen}>
        <DialogContent className="sm:max-w-[700px] bg-card rounded-2xl border-border/60 p-0 shadow-xl">
          {selectedTask && (
            <div className="flex flex-col h-[75vh] max-h-[750px] p-6">
              <DialogHeader className="pb-4 border-b border-zinc-100 shrink-0">
                <DialogTitle className="text-2xl font-semibold text-foreground">{selectedTask.title}</DialogTitle>
                <DialogDescription className="text-muted-foreground mt-1">
                  in column <span className="font-medium text-zinc-700">{selectedTask.column?.name || 'Unknown'}</span>
                </DialogDescription>
              </DialogHeader>
              
              <div className="flex-1 overflow-y-auto py-6">
                <div className="flex flex-col md:flex-row gap-8">
                  {/* Left Column: Details & Comments */}
                  <div className="flex-1 space-y-8">
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">Description</h3>
                      <Textarea 
                        placeholder="Add a more detailed description..." 
                        defaultValue={selectedTask.description || ''}
                        onBlur={(e) => updateDescription(e.target.value)}
                        className="min-h-[120px] resize-none border-border/80 focus-visible:ring-zinc-900/50 bg-background text-sm"
                      />
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-zinc-900">Activity</h3>
                      <div className="flex gap-3">
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarFallback className="bg-zinc-100 text-zinc-600 text-xs font-semibold">Me</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                          <Textarea 
                            placeholder="Write a comment..." 
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            className="min-h-[80px] resize-none border-border/80 focus-visible:ring-zinc-900/50 text-sm"
                          />
                          <Button onClick={handleAddComment} size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg">Save Comment</Button>
                        </div>
                      </div>
                      
                      <div className="space-y-5 mt-8">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {selectedTask.comments?.map((comment: any) => (
                          <div key={comment.id} className="flex gap-3">
                            <Avatar className="h-8 w-8 shrink-0">
                              <AvatarFallback className="bg-zinc-100 border border-border text-zinc-600 text-[10px] font-semibold">{comment.user.name.substring(0,2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="space-y-1 w-full">
                              <div className="flex items-center gap-2 text-sm">
                                <span className="font-semibold text-foreground">{comment.user.name}</span>
                                <span className="text-xs text-zinc-400 font-medium">{new Date(comment.createdAt).toLocaleDateString()} {new Date(comment.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                              </div>
                              <p className="text-sm text-zinc-700 bg-background px-3 py-2.5 rounded-xl border border-zinc-100 leading-relaxed">{comment.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Right Column: Meta (Assignee) */}
                  <div className="md:w-56 shrink-0 space-y-6">
                    <div className="space-y-3 bg-background p-4 rounded-xl border border-zinc-100">
                      <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Assignees</h3>
                      <div className="flex flex-col gap-2 mb-3">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {selectedTask.assignees?.map((a: any) => (
                          <div key={a.id} className="flex items-center gap-2 bg-card border border-border/60 rounded-lg p-1.5 shadow-sm">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="bg-zinc-100 text-zinc-700 text-[10px] font-medium">{a.user.name.substring(0,2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium text-zinc-700 truncate">{a.user.name}</span>
                          </div>
                        ))}
                      </div>
                      
                      <Select key={assignSelectKey} onValueChange={handleAssignTask}>
                        <SelectTrigger className="h-9 w-full text-xs font-medium border-border bg-card">
                          <SelectValue placeholder="Add Assignee..." />
                        </SelectTrigger>
                        <SelectContent className="border-border">
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          {workspaceMembers.map((wm: any) => (
                             <SelectItem key={wm.user.id} value={wm.user.id} className="text-sm">{wm.user.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Error Modal */}
      <Dialog open={!!errorMsg} onOpenChange={() => setErrorMsg(null)}>
        <DialogContent className="sm:max-w-md bg-card rounded-2xl border-border/60 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-foreground">Error</DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2">{errorMsg}</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end mt-4">
            <Button onClick={() => setErrorMsg(null)} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg">Okay</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Task Modal */}
      <Dialog open={!!createTaskColId} onOpenChange={(open) => !open && setCreateTaskColId(null)}>
        <DialogContent className="sm:max-w-md bg-card rounded-2xl border-border/60 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-foreground">Create Task</DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2">What needs to be done?</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <input 
              autoFocus
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') confirmCreateTask(); }}
              placeholder="Task title..."
              className="flex h-10 w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950" 
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreateTaskColId(null)} className="text-zinc-600 rounded-lg">Cancel</Button>
            <Button onClick={confirmCreateTask} disabled={!inputValue.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg">Create</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Column Modal */}
      <Dialog open={createColOpen} onOpenChange={setCreateColOpen}>
        <DialogContent className="sm:max-w-md bg-card rounded-2xl border-border/60 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-foreground">Add Column</DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2">Create a new stage for your board.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <input 
              autoFocus
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') confirmCreateColumn(); }}
              placeholder="Column name (e.g. Backlog)"
              className="flex h-10 w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950" 
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreateColOpen(false)} className="text-zinc-600 rounded-lg">Cancel</Button>
            <Button onClick={confirmCreateColumn} disabled={!inputValue.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg">Add Column</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Task Confirmation */}
      <Dialog open={!!deleteTaskId} onOpenChange={(open) => !open && setDeleteTaskId(null)}>
        <DialogContent className="sm:max-w-md bg-card rounded-2xl border-red-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-red-600">Delete Task</DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2">Are you sure you want to delete this task? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="ghost" onClick={() => setDeleteTaskId(null)} className="text-zinc-600 rounded-lg">Cancel</Button>
            <Button onClick={confirmDeleteTask} className="bg-red-500 text-primary-foreground hover:bg-red-600 rounded-lg">Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
