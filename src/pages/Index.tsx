import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, CheckCircle2, Plus, FileText, AlertTriangle } from "lucide-react";
import { useTimer } from "@/hooks/useTimer";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

// TODO: Define proper TypeScript interfaces for Task
// interface Task {
//   id: string;
//   title: string;
//   description?: string;
//   priority: 'high' | 'medium' | 'low';
//   completed: boolean;
//   dueDate?: Date;
//   createdAt: Date;
// }
import type { Task, TaskFormData } from "@/types/Task";
import { TaskForm } from "@/components/TaskForm";
import { TaskCard } from "@/components/TaskCard";

const STORAGE_KEY = "tasks:v1";

const Index = () => {
  // TODO: Implement state management for tasks
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [testStarted, setTestStarted] = useState(false);

  // Advanced: search + sort
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"none" | "priority" | "due">("none");

  const { timeRemaining, isTimeUp, formatTime, startTimer, resetTimer } = useTimer(3600); // 60 minutes

  // load from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTasks(JSON.parse(raw));
    } catch {
      /* ignore JSON issues */
    }
  }, []);

  // persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const handleStartTest = () => {
    setTestStarted(true);
    startTimer();
  };

  const handleResetTest = () => {
    setTestStarted(false);
    resetTimer();
    setTasks([]);
    setShowForm(false);
    setEditingId(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  // ---- CRUD ----
  const addTask = (data: TaskFormData) => {
    const t: Task = {
      id: crypto.randomUUID(),
      title: data.title,
      description: data.description,
      priority: data.priority,
      dueDate: data.dueDate,
      completed: false,
    };
    setTasks((prev) => [t, ...prev]);
    setShowForm(false);
  };

  const saveEdit = (data: TaskFormData) => {
    if (!editingId) return;
    setTasks((prev) => prev.map((t) => (t.id === editingId ? { ...t, ...data } : t)));
    setEditingId(null);
    setShowForm(false);
  };

  const toggleComplete = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const startEdit = (id: string) => {
    setEditingId(id);
    setShowForm(true);
  };

  const editingTask = useMemo(
    () => tasks.find((t) => t.id === editingId) ?? null,
    [editingId, tasks]
  );

  // --- Search (visibleTasks) ---
  const visibleTasks = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return tasks;
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.description ?? "").toLowerCase().includes(q)
    );
  }, [tasks, query]);

  // --- Sort (sorted) ---
  const order: Record<"high" | "medium" | "low", number> = { high: 0, medium: 1, low: 2 };
  const sorted = useMemo(() => {
    const arr = [...visibleTasks];
    if (sortBy === "priority") {
      arr.sort((a, b) => order[a.priority] - order[b.priority]);
    } else if (sortBy === "due") {
      arr.sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
    }
    return arr;
  }, [visibleTasks, sortBy]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-destructive bg-clip-text text-transparent">
                60-Minute Frontend Test
              </h1>
              <p className="text-muted-foreground mt-2">Build a Task Management Application</p>
            </div>
            <div className="flex items-center gap-4">
              {!testStarted ? (
                <Button onClick={handleStartTest} size="lg" className="bg-primary hover:bg-primary/90">
                  Start Test
                </Button>
              ) : (
                <>
                  <div
                    className={`flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full ${
                      timeRemaining <= 300
                        ? "bg-destructive/20 text-destructive"
                        : timeRemaining <= 900
                        ? "bg-warning/20 text-warning"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>Time Remaining: {formatTime(timeRemaining)}</span>
                  </div>
                  <Button onClick={handleResetTest} variant="outline" size="sm">
                    Reset Test
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Time Up Alert */}
        {isTimeUp && (
          <Alert className="mb-6 border-destructive bg-destructive/10">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-destructive font-medium">
              Time's up! The 60-minute test period has ended. Please stop coding and review your work.
            </AlertDescription>
          </Alert>
        )}

        {/* Test Not Started State */}
        {!testStarted && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <Card className="max-w-2xl">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Ready to Start Your 60-Minute Test?</CardTitle>
                <CardDescription className="text-lg">
                  Once you click "Start Test", the timer will begin and you'll have exactly 60 minutes to complete the task management application.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">What you'll be building:</h3>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• TaskCard component with proper TypeScript interfaces</li>
                    <li>• CRUD operations with localStorage persistence</li>
                    <li>• Validated task form with error handling</li>
                    <li>• Responsive design with smooth animations</li>
                    <li>• One advanced feature (search, sort, or drag & drop)</li>
                  </ul>
                </div>
                <div className="flex justify-center pt-4">
                  <Button onClick={handleStartTest} size="lg" className="bg-primary hover:bg-primary/90">
                    <Clock className="w-4 h-4 mr-2" />
                    Start 60-Minute Test
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Test Content - Only show when test is started */}
        {testStarted && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Requirements Panel */}
              <div className="lg:col-span-1">
                <Card className="sticky top-8">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Test Requirements
                    </CardTitle>
                    <CardDescription>Complete these features within 60 minutes</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">✅ Project Setup (5min)</h4>
                      <p className="text-xs text-muted-foreground">Understanding the codebase and technologies</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">🔲 TaskCard Component (15min)</h4>
                      <p className="text-xs text-muted-foreground">Create reusable task display component</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">🔲 State Management (10min)</h4>
                      <p className="text-xs text-muted-foreground">CRUD operations with localStorage</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">🔲 Task Form (15min)</h4>
                      <p className="text-xs text-muted-foreground">Form with validation and error handling</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">🔲 Styling & UX (10min)</h4>
                      <p className="text-xs text-muted-foreground">Animations, responsive design, accessibility</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">🔲 Advanced Feature (5min)</h4>
                      <p className="text-xs text-muted-foreground">Search, sort, or drag & drop</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Main Application Area */}
              <div className="lg:col-span-2">
                <div className="space-y-6">
                  {/* Action Bar */}
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold">My Tasks</h2>
                      <p className="text-muted-foreground">
                        {tasks.length === 0 ? "No tasks yet" : `${tasks.length} tasks`}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Search - Advanced Feature */}
                      <Input
                        placeholder="Search tasks…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="w-48 md:w-64"
                        disabled={isTimeUp}
                      />

                      {/* Sort - Advanced Feature (shadcn/ui) */}
                      <Select
                        value={sortBy}
                        onValueChange={(v) => setSortBy(v as "none" | "priority" | "due")}
                        disabled={isTimeUp}
                      >
                        <SelectTrigger className="w-40 md:w-44">
                          <SelectValue placeholder="No sort" />
                        </SelectTrigger>
                        <SelectContent align="end">
                          <SelectItem value="none">No sort</SelectItem>
                          <SelectItem value="priority">By priority</SelectItem>
                          <SelectItem value="due">By due date</SelectItem>
                        </SelectContent>
                      </Select>

                      <Button
                        onClick={() => {
                          setShowForm((p) => !p);
                          if (editingId) setEditingId(null);
                        }}
                        className="bg-primary hover:bg-primary/90"
                        disabled={isTimeUp}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {showForm ? "Close Form" : "Add Task"}
                      </Button>
                    </div>
                  </div>

                  {/* TODO: Add TaskForm component here when showForm is true */}
                  {showForm && (
                    <TaskForm
                      onSubmit={editingId ? saveEdit : addTask}
                      onCancel={() => {
                        setShowForm(false);
                        setEditingId(null);
                      }}
                  
                      initial={editingTask ?? undefined}
                    />
                  )}

                  {/* Task List Area */}
                  <div className="space-y-4">
                    {sorted.length === 0 ? (
                      <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-12">
                          <CheckCircle2 className="w-12 h-12 text-muted-foreground mb-4" />
                          <h3 className="text-lg font-medium mb-2">
                            {query ? "No tasks found" : "No tasks yet"}
                          </h3>
                          <p className="text-muted-foreground text-center max-w-sm">
                            {query
                              ? "No tasks match your search query."
                              : 'Get started by creating your first task. Click the "Add Task" button above.'}
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="grid gap-4">
                        {/* TODO: Map through tasks and render TaskCard components */}
                        {sorted.map((t) => (
                          <TaskCard
                            key={t.id}
                            task={t}
                            onToggle={toggleComplete}
                            onEdit={startEdit}
                            onDelete={removeTask}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Instructions Footer */}
            <div className="mt-12 pt-8 border-t border-border">
              <Card className="bg-muted/50">
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-3">Getting Started Instructions:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <h4 className="font-medium mb-2">1. Create TypeScript Interfaces</h4>
                      <p className="text-muted-foreground">Define the Task interface with proper types</p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">2. Build TaskCard Component</h4>
                      <p className="text-muted-foreground">Display task info with edit/delete actions</p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">3. Implement State Management</h4>
                      <p className="text-muted-foreground">CRUD operations with localStorage persistence</p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">4. Create Task Form</h4>
                      <p className="text-muted-foreground">Validated form with error handling</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Index;
