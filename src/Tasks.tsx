import { Bell, Clock, Gamepad2, Zap, Check, Trash2, X } from "lucide-react";
import "./App.css";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ThemeToggle, { type Theme } from "./ThemeToggle";
import MicrosoftAuthButton from "./MicrosoftAuthButton";

interface Task {
  id: number;
  name: string;
  completed: boolean;
  due_date?: string | null;
  details?: string | null;
  priority?: number | null;
}

function formatTaskDate(value?: string | null) {
  if (!value) return "Not set";

  const datePart = value.slice(0, 10);
  const parsedDate = new Date(`${datePart}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return "Not set";

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
}

interface TasksProps {
  theme: Theme;
  onToggleTheme: () => void;
  microsoftAuthEnabled: boolean;
}

export default function Tasks({ theme, onToggleTheme, microsoftAuthEnabled }: TasksProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [deletingTasks, setDeletingTasks] = useState<Set<number>>(() => new Set());

  // FETCH TASKS
  const fetchTasks = async () => {
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/tasks/retrieve");

      if (!response.ok) {
        throw new Error("Failed to fetch tasks");
      }

      const data = await response.json();
      setTasks(data.tasks);
    } catch (err) {
      console.error(err);
      console.log("Unable to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  // complete task
  const completeTask = async (id: number) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/tasks/complete/${id}`,
        { method: "PATCH" }
      );

      if (!response.ok) {
        throw new Error("Failed to complete task");
      }

      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === id ? { ...task, completed: true } : task
        )
      );
    } catch (err) {
      console.error(err);
      console.log("Unable to complete task");
    }
  };

  // DELETE TASK
  const deleteTask = async (id: number) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/tasks/delete/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      setDeletingTasks((current) => new Set(current).add(id));
    } catch (err) {
      console.error(err);
      console.log("Unable to delete task");
    }
  };

  // FETCH TASKS WHEN PAGE LOADS
  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (!selectedTask) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedTask(null);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedTask]);

  return (
    <main className="app-container">
      <nav className="top-bar">
        <Link to="/" className="logo">
          <Gamepad2 size={24} />
          <span>ACTIVITY.EXE</span>
        </Link>

        <div className="bar-item">
          <span>MY KWESTS</span>
        </div>
        {microsoftAuthEnabled && <MicrosoftAuthButton />}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </nav>

      <section className="hero">
        <div className="hero-tag">
          <Zap size={14} fill="currentColor" />
          YOUR KWEST LOG
        </div>

        <h1>
          YOUR
          <span>KWESTS</span>
        </h1>

        
      </section>

      <section className="task-panel">
        <div className="panel-header">
          <div>
            <span className="panel-label">ACTIVE MISSIONS</span>
            <h2>Your task list</h2>
          </div>
        </div>

        <div className="task-list">
          {loading ? (
            <p>Loading kwests...</p>
          ) : tasks.length === 0 ? (
            <p>No kwests yet. Go create one!</p>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`task-item ${task.completed ? "completed" : ""} ${deletingTasks.has(task.id) ? "is-deleting" : ""}`}
                onAnimationEnd={(event) => {
                  if (event.target !== event.currentTarget || !event.animationName.startsWith("task-delete")) return;
                  setTasks((current) => current.filter((item) => item.id !== task.id));
                  setDeletingTasks((current) => {
                    const next = new Set(current);
                    next.delete(task.id);
                    return next;
                  });
                }}
              >
                <button
                  className="task-item-open"
                  type="button"
                  onClick={() => setSelectedTask(task)}
                  aria-label={`View details for ${task.name}`}
                >
                  {task.name}
                </button>

                <div className="task-actions">
                  {!task.completed && (
                    <button
                      onClick={() => completeTask(task.id)}
                      title="Complete task"
                    >
                      <Check size={18} />
                    </button>
                  )}

                  <button
                    onClick={() => deleteTask(task.id)}
                    disabled={deletingTasks.has(task.id)}
                    title="Delete task"
                    aria-label={`Delete ${task.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {selectedTask && (
        <div
          className="task-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedTask(null);
          }}
        >
          <section
            className="task-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
          >
            <button
              className="task-modal-close"
              type="button"
              onClick={() => setSelectedTask(null)}
              aria-label="Close task details"
            >
              <X size={20} />
            </button>

            <span className="panel-label">KWEST DETAILS</span>
            <h2 id="task-modal-title">{selectedTask.name}</h2>

            <div className="task-modal-field">
              <span className="task-modal-label">DETAILS</span>
              <p>{selectedTask.details?.trim() || "No details provided."}</p>
            </div>

            <div className="task-modal-field">
              <span className="task-modal-label">DUE DATE</span>
              <p>{formatTaskDate(selectedTask.due_date)}</p>
            </div>

            <div className="task-modal-field task-modal-priority">
              <span className="task-modal-label">PRIORITY</span>
              <span className="priority-badge">
                {selectedTask.priority ?? "Not set"}
              </span>
            </div>
          </section>
        </div>
      )}

      <section className="quick-info">
        <div className="info-card">
          <div className="info-icon yellow">
            <Clock size={20} />
          </div>

          <div>
            <span className="info-label">ACTIVE</span>
            <h3>{tasks.filter((task) => !task.completed).length} kwests</h3>
          </div>
        </div>

        <div className="info-card">
          <div className="info-icon red">
            <Bell size={20} />
          </div>

          <div>
            <span className="info-label">COMPLETED</span>
            <h3>{tasks.filter((task) => task.completed).length} kwests</h3>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>KWEST LOG // ACTIVE</span>
        <span className="footer-decor">◆ ◆ ◆</span>
      </footer>
    </main>
  );
}
