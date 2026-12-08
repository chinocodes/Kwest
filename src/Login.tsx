import { Gamepad2, Zap, ArrowRight } from "lucide-react";
import { useState } from "react";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      console.log("Please fill in all fields");
      return;
    }

    console.log("Logging in...");
    // Connect your login API here
  };

  return (
    <main className="app-container login-page">
      <nav className="top-bar">
        <div className="logo">
          <Gamepad2 size={24} />
          <span>ACTIVITY.EXE</span>
        </div>

        <div className="bar-item">
          <span>PLAYER LOGIN</span>
        </div>
      </nav>

      <section className="login-hero">
        <div className="hero-tag">
          <Zap size={14} fill="currentColor" />
          PLAYER AUTHENTICATION
        </div>

        <h1>
          READY TO
          <span>CONTINUE?</span>
        </h1>

        <p className="hero-description">
          Your kwests are waiting.
          <br />
          Log in to continue your progress.
        </p>
      </section>

      <section className="task-panel login-panel">
        <div className="panel-header">
          <div>
            <span className="panel-label">PLAYER ACCESS</span>
            <h2>Enter the game.</h2>
          </div>

          <div className="kwest-icon">
            <Gamepad2 size={22} />
          </div>
        </div>

        <div className="login-form">
          <div className="login-field">
            <label htmlFor="email">EMAIL ADDRESS</label>
            <input
              id="email"
              type="email"
              placeholder="player@email.com"
              className="task-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">PASSWORD</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password..."
              className="task-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="input-bottom login-bottom">
            <span>ACCESS GRANTED?</span>

            <button
              className="start-button login-button"
              onClick={handleLogin}
            >
              LOGIN
              <ArrowRight size={18} strokeWidth={3} />
            </button>
          </div>
        </div>
      </section>

      <section className="login-extra">
        <div className="login-extra-item">
          <span>NEW PLAYER?</span>
          <a href="/register">CREATE ACCOUNT ↗</a>
        </div>

        <div className="login-extra-item">
          <span>FORGOT PASSWORD?</span>
          <a href="/forgot-password">RECOVER ACCESS ↗</a>
        </div>
      </section>

      <footer className="footer">
        <span>INSERT COIN TO CONTINUE</span>
        <span className="footer-decor">◆ ◆ ◆</span>
      </footer>
    </main>
  );
}
