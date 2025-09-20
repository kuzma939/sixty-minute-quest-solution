// TODO: Create the TaskForm component
// Requirements:
// - Form fields: title (required), description (optional), priority dropdown, due date
// - Form validation with error messages
// - Handle form submission
// - Clear form after successful submission
// - Use controlled components

import { useState, useEffect, FormEvent } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TaskFormData, Priority, Task } from "@/types/Task";

interface TaskFormProps {
  onSubmit: (data: TaskFormData) => void;
  onCancel?: () => void;
  /** optional initial values for edit mode */
  initial?: Partial<Task> | null;
}

export const TaskForm = ({ onSubmit, onCancel, initial }: TaskFormProps) => {
  // form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [errors, setErrors] = useState<{ title?: string }>({});

  // populate when editing
  useEffect(() => {
    if (!initial) return;
    setTitle(initial.title ?? "");
    setDescription(initial.description ?? "");
    setPriority((initial.priority as Priority) ?? "medium");
    setDueDate(initial.dueDate ?? "");
    setErrors({});
  }, [initial]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const newErrors: { title?: string } = {};
    if (!title.trim()) newErrors.title = "Title is required";
    else if (title.trim().length > 100) newErrors.title = "Max 100 characters";

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    const formData: TaskFormData = {
      title: title.trim(),
      description: description.trim() ? description.trim() : undefined,
      priority,
      dueDate: dueDate || undefined,
    };

    onSubmit(formData);

    // clear after successful submit 
    if (!initial?.id) {
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueDate("");
      setErrors({});
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initial?.id ? "Edit Task" : "Add New Task"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title..."
              required
              maxLength={100}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "title-error" : undefined}
              autoFocus
            />
            {errors.title && (
              <p id="title-error" className="text-sm text-red-500 mt-1">
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description..."
              maxLength={500}
            />
          </div>

          {/* Priority */}
          <div>
            <Label id="priority-label">Priority</Label>
            <Select
              value={priority}
              onValueChange={(val) => setPriority(val as Priority)}
            >
              <SelectTrigger
                id="priority"
                aria-labelledby="priority-label"
              >
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Due Date */}
          <div>
            <Label htmlFor="dueDate">Due Date</Label>
            <Input
              type="date"
              id="dueDate"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <Button type="submit">
              {initial?.id ? "Save" : "Add Task"}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
