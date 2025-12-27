import { motion } from "framer-motion";
import { useState } from "react";

function Login({ onLogin, onShowRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      localStorage.setItem("token", data.access_token);
      onLogin();
    } catch {
      setError("Invalid email or password");
    }
  };

  return (
    <div className="auth-container">
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ width: "360px" }}
      >
        <h2>Welcome back</h2>
        <p>Login to continue</p>

        <form onSubmit={handleLogin}>
          <input
            className="input"
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="input"
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="button-primary">Login</button>
        </form>

        {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

        <p style={{ marginTop: "14px" }}>
          Don’t have an account?{" "}
          <span className="link" onClick={onShowRegister}>
            Register
          </span>
        </p>
      </motion.div>
    </div>
  );
}

export default Login;
