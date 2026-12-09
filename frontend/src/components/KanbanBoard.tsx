'use client';

import { useState, DragEvent } from 'react';
import {
  Calendar,
  Pencil,
  Trash2,
  AlertTriangle,
  GripVertical,
  Plus,
  Circle,
  Clock,
  CheckCircle2,
  ArrowDown,
} from 'lucide-react';
import { Task, TaskStatus } from '@/store/slices/taskSlice';

interface KanbanBoardProps {
  tasks: Task[];
  onMoveTask: (taskId: string, newStatus: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onAddTask: (defaultStatus: TaskStatus) => void;
}

interface ColumnConfig {
  id: TaskStatus;
  title: string;
  accentBg: string;
  accentText: string;
  borderHighlight: string;
  dropBg: string;
  icon: React.ReactNode;
}

const COLUMNS: ColumnConfig[] = [
  {
    id: 'todo',
    title: 'To Do',
    accentBg: 'bg-slate-200/80',
    accentText: 'text-slate-700',
    borderHighlight: 'border-slate-400',
    dropBg: 'bg-slate-100/90',
    icon: <Circle className="h-4 w-4 text-slate-500" />,
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    accentBg: 'bg-amber-100',
    accentText: 'text-amber-800',
    borderHighlight: 'border-amber-400',
    dropBg: 'bg-amber-50/70',
    icon: <Clock className="h-4 w-4 text-amber-600" />,
  },
  {
    id: 'done',
    title: 'Done',
    accentBg: 'bg-emerald-100',
    accentText: 'text-emerald-800',
    borderHighlight: 'border-emerald-400',
    dropBg: 'bg-emerald-50/70',
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
  },
];

export default function KanbanBoard({
  tasks,
  onMoveTask,
  onEditTask,
  onDeleteTask,
  onAddTask,
}: KanbanBoardProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const draggedTask = tasks.find((t) => t._id === draggedTaskId) || null;

  const isOverdue = (task: Task): boolean => {
    if (!task.dueDate || task.status === 'done') return false;
    return new Date(task.dueDate) < new Date();
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, columnId: TaskStatus) => {
    e.preventDefault(); // Required to allow dropping
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== columnId) {
      setDragOverColumn(columnId);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    // Prevent flicker when dragging over child elements inside the column
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverColumn(null);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDraggedTaskId(null);
    setDragOverColumn(null);

    if (!taskId) return;

    const taskToMove = tasks.find((t) => t._id === taskId);
    if (!taskToMove || taskToMove.status === targetStatus) return;

    onMoveTask(taskId, targetStatus);
  };

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.id);
        // Active whenever a task from another column enters this column's box model
        const isActiveDropZone =
          dragOverColumn === column.id && draggedTask?.status !== column.id;

        return (
          <div
            key={column.id}
            onDragOver={(e) => handleDragOver(e, column.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id)}
            className={`flex min-h-[460px] flex-col rounded-2xl border-2 p-3.5 transition-all duration-150 ${
              isActiveDropZone
                ? `${column.borderHighlight} ${column.dropBg} border-dashed`
                : 'border-slate-200/80 bg-slate-100/60'
            }`}
          >
            {/* Column Header */}
            <div className="mb-3.5 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                {column.icon}
                <h2 className="text-sm font-bold text-slate-800">{column.title}</h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${column.accentBg} ${column.accentText}`}
                >
                  {columnTasks.length}
                </span>
              </div>

              <button
                onClick={() => onAddTask(column.id)}
                title={`Add task to ${column.title}`}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Cards Stack */}
            <div className="flex flex-1 flex-col gap-3">
              {/* Drop Indicator for Non-Empty Columns */}
              {isActiveDropZone && columnTasks.length > 0 && (
                <div className="pointer-events-none flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50/80 px-4 py-4 text-xs font-semibold text-blue-600 shadow-xs transition-all">
                  <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
                  <span>Drop task here</span>
                </div>
              )}

              {columnTasks.length === 0 ? (
                <div
                  className={`pointer-events-none flex flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                    isActiveDropZone
                      ? 'border-blue-400 bg-blue-50/80 text-blue-600'
                      : 'border-slate-300/80 bg-white/40 text-slate-400'
                  }`}
                >
                  {isActiveDropZone && (
                    <ArrowDown className="h-4 w-4 animate-bounce" />
                  )}
                  <p className="text-xs font-semibold">
                    {isActiveDropZone ? 'Drop task here' : 'No tasks yet'}
                  </p>
                </div>
              ) : (
                columnTasks.map((task) => {
                  const overdue = isOverdue(task);
                  const isDragging = draggedTaskId === task._id;

                  return (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task._id)}
                      onDragEnd={handleDragEnd}
                      className={`group cursor-grab rounded-xl border p-4 shadow-sm transition-all active:cursor-grabbing ${
                        isDragging
                          ? 'scale-[0.98] opacity-40 ring-2 ring-blue-500'
                          : overdue
                          ? 'border-red-300 bg-red-50/80 hover:border-red-400 hover:shadow-md'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
                      }`}
                    >
                      {/* Card Top Row: Drag Handle + Title + Actions */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 group-hover:text-slate-500" />
                          <h3
                            className={`text-sm font-semibold leading-snug ${
                              task.status === 'done'
                                ? 'text-slate-400 line-through'
                                : overdue
                                ? 'text-red-900'
                                : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </h3>
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5 opacity-80 group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            title="Edit Task"
                            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task)}
                            title="Delete Task"
                            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-red-100 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Description */}
                      {task.description && (
                        <p className="mt-2 pl-6 text-xs text-slate-600 line-clamp-3">
                          {task.description}
                        </p>
                      )}

                      {/* Footer: Due Date & Overdue Pill */}
                      {(task.dueDate || overdue) && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 pl-6">
                          {task.dueDate && (
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                                overdue ? 'text-red-600 font-semibold' : 'text-slate-500'
                              }`}
                            >
                              <Calendar className="h-3 w-3" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}

                          {overdue && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700 border border-red-200">
                              <AlertTriangle className="h-2.5 w-2.5" />
                              Overdue
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Add Button at Bottom of Column */}
            <button
              type="button"
              onClick={() => onAddTask(column.id)}
              className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-transparent py-2 text-xs font-semibold text-slate-500 hover:border-slate-200 hover:bg-white hover:text-slate-800 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}