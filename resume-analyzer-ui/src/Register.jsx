import { motion } from "framer-motion";
import { useState } from "react";

function Register({ onBackToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    await fetch("http://127.0.0.1:8000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    onBackToLogin();
  };

  return (
    <div className="auth-container">
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ width: "380px" }}
      >
        <h2>Create account</h2>
        <p>Start using the app</p>

        <form onSubmit={handleRegister}>
          <input
            className="input"
            placeholder="Full name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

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

          <button className="button-primary">Register</button>
        </form>

        <p style={{ marginTop: "14px" }}>
          Already have an account?{" "}
          <span className="link" onClick={onBackToLogin}>
            Login
          </span>
        </p>
      </motion.div>
    </div>
  );
}

export default Register;
