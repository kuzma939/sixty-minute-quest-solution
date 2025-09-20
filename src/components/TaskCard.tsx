// TODO: Create the TaskCard component
// Requirements:
// - Display task title, description, priority, due date
// - Show completion status
// - Include edit and delete buttons
// - Use proper TypeScript types
// - Apply priority color coding
// - Make it responsive

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/Task";
import { Pencil, Trash2, CalendarDays, CheckCircle2 } from "lucide-react";

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_STYLES: Record<Task["priority"], string> = {
  high: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  low: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
};

export const TaskCard = ({ task, onToggle, onEdit, onDelete }: TaskCardProps) => {
  const duePretty = task.dueDate
    ? new Date(`${task.dueDate}T00:00:00`).toLocaleDateString()
    : "No due date";

  return (
    <Card className={cn("transition hover:shadow-md", task.completed && "opacity-80")}>
      <CardHeader className="flex flex-col gap-4 md:grid md:grid-cols-[1fr_auto] md:items-start">
        {/* Left: checkbox + title + meta */}
        <div className="flex items-start gap-3">
          <Checkbox
            checked={task.completed}
            onCheckedChange={() => onToggle(task.id)}
            aria-label="Mark task complete"
            className="mt-1"
          />
          <div>
            <CardTitle className={cn("text-base md:text-lg", task.completed && "line-through")}>
              {task.title}
            </CardTitle>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-4" />
                {duePretty}
              </span>
              {task.completed && (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="size-4" /> Completed
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex gap-2 self-start">
          <Button variant="secondary" size="sm" onClick={() => onEdit(task.id)} aria-label="Edit task">
            <Pencil className="mr-2 size-4" />
            Edit
          </Button>
          <Button variant="destructive" size="sm" onClick={() => onDelete(task.id)} aria-label="Delete task">
            <Trash2 className="mr-2 size-4" />
            Delete
          </Button>
        </div>
      </CardHeader>

      {task.description && (
        <CardContent className={cn("pt-0", task.completed && "line-through")}>
          <p className="text-sm text-muted-foreground">{task.description}</p>
        </CardContent>
      )}
    </Card>
  );
};
