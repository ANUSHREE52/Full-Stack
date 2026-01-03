import { useState } from "react";
import { supabase } from "../supabaseClient";

export default function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (isSignup) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      setLoading(false);

      if (error) {
        setError(error.message);
      } else {
        setMessage(
          "Signup successful! Please check your email to confirm your account."
        );
        setIsSignup(false);
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      setLoading(false);

      if (error) {
        setError(error.message);
      } else {
        setUser(data.user);
      }
    }
  }

  return (
    <div className="auth-container">
      {/* LEFT PANEL */}
      <div className="auth-left">
        <h1>Welcome to website</h1>
        <p>
          Manage your tasks efficiently using a simple Kanban board.
          Login or create an account to get started.
        </p>
      </div>

      {/* RIGHT PANEL */}
      <div className="auth-right">
        <h3>{isSignup ? "Create Account" : "User Login"}</h3>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="add-btn" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isSignup
              ? "SIGN UP"
              : "LOGIN"}
          </button>
        </form>

        <p className="toggle-text">
          {isSignup ? "Already have an account?" : "New user?"}
          <span onClick={() => setIsSignup(!isSignup)}>
            {isSignup ? " Login" : " Sign up"}
          </span>
        </p>
      </div>
    </div>
  );
}
