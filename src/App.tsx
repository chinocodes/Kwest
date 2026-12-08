import { Bell, Check, Clock, Gamepad2, Plus, Zap } from "lucide-react";
import "./App.css";
import { useEffect, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Tasks from "./Tasks";
import ThemeToggle, { type Theme } from "./ThemeToggle";
import MicrosoftAuthButton from "./MicrosoftAuthButton";

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

interface MyButtonProps {
  title: string;
  disabled: boolean;
  isLoading: boolean;
  onClick: () => void;
}

interface EnterTaskProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}
interface EnterDeadlineProps {
  value: string;
  onChange: (value: string) => void;
}

interface HomeProps extends ThemeToggleProps {
  microsoftAuthEnabled: boolean;
}

function EnterTask({ placeholder, value, onChange }: EnterTaskProps) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      className="task-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
function EnterDeadline({ value, onChange }: EnterDeadlineProps) {
  return (
    <input
      type="date"
      aria-label="Due date"
      className="task-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function MyButton({ title, disabled, isLoading, onClick }: MyButtonProps) {
  return (
    <button className="start-button" disabled={disabled} onClick={onClick}>
      {isLoading ? <span className="loading-spinner" aria-hidden="true" /> : <Plus size={18} strokeWidth={3} />}
      {title}
    </button>
  );
}

// HOMEPAGE
function Home({ theme, onToggle, microsoftAuthEnabled }: HomeProps) {
  const [task, setTask] = useState("");
  const [taskDate, setTaskDate] = useState("")
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const createTask = async () => {
    if (!task.trim()) {
      console.log("Please enter a task");
      return;
    }

    setLoading(true);
    setSuccessMessage("");
    const taskName = task.trim();

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/tasks/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json; charset=utf-8",
          },
          body: JSON.stringify({
            name: taskName,
            due_date: taskDate,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage(taskName);
        setTask("");
      } else {
        console.log(data.detail);
      }
    } catch (err) {
      console.error(err);
      console.log("Error, unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-container">
      <nav className="top-bar">
        <div className="logo">
          <Gamepad2 size={24} />
          <span>ACTIVITY.EXE</span>
        </div>

        <Link to="/tasks" className="bar-item">
          <span>MY KWESTS</span>
        </Link>
        {microsoftAuthEnabled && <MicrosoftAuthButton />}
        <ThemeToggle theme={theme} onToggle={onToggle} />
      </nav>

      <section className="hero">
       

        <h1>
          AUTO
          <span>PRIORITIZATION.</span>
        </h1>

        <p className="hero-description">
          AI Powered Prioritzation to make sequential task completion easier.
          <br />
          Complete your kwests and keep moving.
        </p>
      </section>

      <section className="task-panel">
        <div className="panel-header">
          <div>
            <span className="panel-label">NEW KWEST</span>
            <h2>What are we doing?</h2>
          </div>

          <div className="kwest-icon">
            <Plus size={22} strokeWidth={3} />
          </div>
        </div>

        <EnterTask
          placeholder="Type your next kwest here..."
          value={task}
          onChange={setTask}
        />
        <EnterDeadline
          value={taskDate}
          onChange={setTaskDate}
        />

        <div className="input-bottom">
          <span>MAKE IT COUNT.</span>

          <MyButton
            title={loading ? "ADDING..." : "ADD KWEST"}
            disabled={loading}
            isLoading={loading}
            onClick={createTask}
          />
        </div>
      </section>

      {successMessage && (
        <div className="task-success" role="status" aria-live="polite">
          <span className="task-success-icon"><Check size={20} strokeWidth={3} /></span>
          <div>
            <span className="task-success-label">KWEST ADDED</span>
            <p>“{successMessage}” is ready in your kwest log.</p>
          </div>
        </div>
      )}

      <section className="quick-info">
        <div className="info-card">
          <div className="info-icon yellow">
            <Clock size={20} />
          </div>

          <div>
            <span className="info-label">TODAY</span>
            <h3>Make it count</h3>
          </div>
        </div>

        <div className="info-card">
          <div className="info-icon red">
            <Bell size={20} />
          </div>

          <div>
            <span className="info-label">REMINDERS</span>
            <h3>Stay on track</h3>
          </div>
        </div>
      </section>

      <footer className="footer">
        
      </footer>
    </main>
  );
}

// ROUTING
interface MyAppProps {
  microsoftAuthEnabled: boolean;
}

export default function MyApp({ microsoftAuthEnabled }: MyAppProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = window.localStorage.getItem("activity-theme");
    return savedTheme === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("activity-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark");
  };

  return (
    <Routes>
      <Route path="/" element={<Home theme={theme} onToggle={toggleTheme} microsoftAuthEnabled={microsoftAuthEnabled} />} />
      <Route path="/tasks" element={<Tasks theme={theme} onToggleTheme={toggleTheme} microsoftAuthEnabled={microsoftAuthEnabled} />} />
    </Routes>
  );
}
