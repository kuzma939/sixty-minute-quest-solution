// TODO: Complete the Task interface
// Hint: What properties should a task have?
export type Priority = 'high' | 'medium' | 'low';

export interface Task {
  // Add your interface definition here
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  completed: boolean;
  dueDate?: string; 
}

export interface TaskFormData {
  // Add form data interface here
  title: string;
  description?: string;
  priority: Priority;
  dueDate?: string;
}
