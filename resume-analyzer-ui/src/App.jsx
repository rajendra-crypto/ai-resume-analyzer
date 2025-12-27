import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Login from "./Login";
import Register from "./Register";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

function App() {
  /* ================= AUTH ================= */
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [profile, setProfile] = useState(null);
  const [showRegister, setShowRegister] = useState(false);

  /* ================= UI ================= */
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );
  const [showProfile, setShowProfile] = useState(false);

  /* ================= DATA ================= */
  const [file, setFile] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [loading, setLoading] = useState(false);

  /* ================= EFFECTS ================= */
  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (token) fetchProfile();
  }, [token]);

  useEffect(() => {
    if (result) {
      let i = 0;
      const t = setInterval(() => {
        i++;
        setAnimatedScore(i);
        if (i >= result.ATS_score) clearInterval(t);
      }, 15);
    }
  }, [result]);

  /* ================= API ================= */
  const fetchProfile = async () => {
    const res = await fetch("http://127.0.0.1:8000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setProfile(data);
  };

  const analyzeResume = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setAnimatedScore(0);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("job_description", jobDesc);

    const res = await fetch(
      "http://127.0.0.1:8000/api/resume/upload-and-match",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      }
    );

    const data = await res.json();
    setResult(data);
    setLoading(false);
  };

  const fetchHistory = async () => {
    const res = await fetch("http://127.0.0.1:8000/api/resume/history", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setHistory(data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setProfile(null);
    setShowProfile(false);
  };

  /* ================= HELPERS ================= */
  const scoreColor = (s) =>
    s >= 70 ? "#22c55e" : s >= 40 ? "#f59e0b" : "#ef4444";

  const atsChartData = history.map((h, i) => ({
    attempt: i + 1,
    score: h.ats_score,
  }));

  const skillCount = {};
  history.forEach((h) =>
    h.skills.split(",").forEach((s) => {
      const k = s.trim();
      skillCount[k] = (skillCount[k] || 0) + 1;
    })
  );

  const skillChartData = Object.keys(skillCount).map((k) => ({
    skill: k,
    count: skillCount[k],
  }));

  /* ================= AUTH SCREENS ================= */
  if (!token) {
    return showRegister ? (
      <Register onBackToLogin={() => setShowRegister(false)} />
    ) : (
      <Login
        onLogin={() => setToken(localStorage.getItem("token"))}
        onShowRegister={() => setShowRegister(true)}
      />
    );
  }

  /* ================= DASHBOARD ================= */
  return (
    <div style={darkMode ? dark.bg : light.bg}>
      {/* TOP BAR */}
      <div style={topBar}>
        <h2>✨ AI Resume Analyzer</h2>


        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button style={toggleBtn} onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "☀ Light" : "🌙 Dark"}
          </button>

          <button
            style={profileBtn}
            onClick={() => setShowProfile(!showProfile)}
          >
            👤 Profile
          </button>

          <button style={logoutBtn} onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {/* PROFILE DROPDOWN */}
      {showProfile && profile && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={profileCard(darkMode)}
        >
          <p><b>Name:</b> {profile.name}</p>
          <p><b>Email:</b> {profile.email}</p>
        </motion.div>
      )}

      {/* UPLOAD */}
      <motion.div style={card(darkMode)}>
        <form onSubmit={analyzeResume}>
          <input type="file" required onChange={(e) => setFile(e.target.files[0])} />
          <textarea
            style={textarea}
            rows="4"
            placeholder="Paste job description"
            required
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
          />
          <button style={primaryBtn} disabled={loading}>
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </form>
      </motion.div>

      {/* RESULT */}
      {result && (
        <motion.div style={card(darkMode)}>
          <h2 style={{ color: scoreColor(animatedScore) }}>
            ATS Score: {animatedScore}%
          </h2>
          <pre style={preview(darkMode)}>{result.resume_preview}</pre>
        </motion.div>
      )}

      {/* HISTORY */}
      <motion.div style={card(darkMode)}>
        <button style={secondaryBtn} onClick={fetchHistory}>
          Load History
        </button>
        {history.map((h) => (
          <div key={h.id} style={historyCard(darkMode)}>
            <b style={{ color: scoreColor(h.ats_score) }}>
              ATS: {h.ats_score}%
            </b>
            <p>{h.skills}</p>
          </div>
        ))}
      </motion.div>

      {/* GRAPHS */}
      {history.length > 0 && (
        <motion.div style={card(darkMode)}>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={atsChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="attempt" />
              <YAxis />
              <Tooltip />
              <Line dataKey="score" stroke="#6366f1" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={skillChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="skill" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */
const light = {
  bg: { background: "#f4f6f8", minHeight: "100vh", padding: "20px" },
};

const dark = {
  bg: { background: "#0f172a", minHeight: "100vh", padding: "20px", color: "#e5e7eb" },
};

const topBar = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "20px",
};

const toggleBtn = { padding: "8px", borderRadius: "8px" };

const profileBtn = {
  padding: "8px 12px",
  borderRadius: "8px",
  border: "1px solid #6366f1",
  background: "transparent",
  cursor: "pointer",
};

const logoutBtn = {
  padding: "8px 12px",
  background: "#ef4444",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
};

const profileCard = (darkMode) => ({
  position: "absolute",
  right: "20px",
  top: "70px",
  background: darkMode ? "#020617" : "#fff",
  padding: "14px 18px",
  borderRadius: "12px",
  boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
  zIndex: 100,
});

const card = (d) => ({
  background: d ? "#020617" : "#fff",
  padding: "18px",
  borderRadius: "14px",
  marginBottom: "20px",
});

const textarea = { width: "100%", marginTop: "10px", padding: "10px" };

const primaryBtn = {
  marginTop: "10px",
  padding: "10px",
  background: "#6366f1",
  color: "#fff",
  border: "none",
};

const secondaryBtn = { padding: "8px", marginBottom: "10px" };

const preview = (d) => ({
  background: d ? "#020617" : "#f1f5f9",
  padding: "10px",
  maxHeight: "150px",
  overflow: "auto",
});

const historyCard = (d) => ({
  background: d ? "#020617" : "#f9fafb",
  padding: "10px",
  marginTop: "10px",
  borderRadius: "10px",
});

export default App;
