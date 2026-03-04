import { useState, createContext, useContext } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  Link,
} from "react-router-dom";

/* ─────────────────────────────────────────
   DUMMY DATA  (inline from api.js)
───────────────────────────────────────── */
const DUMMY_USERS = [
  {
    email: "jane.doe@gmail.com",
    password: "user123",
    firstName: "Jane",
    lastName: "Doe",
    phone: "+1 234 567 8900",
  },
  {
    email: "mark.smith@gmail.com",
    password: "pass456",
    firstName: "Mark",
    lastName: "Smith",
    phone: "+1 987 654 3210",
  },
  {
    email: "sara.jones@gmail.com",
    password: "hello789",
    firstName: "Sara",
    lastName: "Jones",
    phone: "+44 7911 123456",
  },
];
const DUMMY_ADMINS = [
  {
    adminId: "ADMIN001",
    adminName: "Alice Reeves",
    email: "alice@nexauth.com",
    password: "admin123",
  },
  {
    adminId: "ADMIN002",
    adminName: "Bob Carter",
    email: "bob@nexauth.com",
    password: "admin456",
  },
];
const registeredUsers = [];
const delay = (ms = 800) => new Promise((res) => setTimeout(res, ms));

const api = {
  userRegister: async (formData) => {
    await delay();
    const exists =
      DUMMY_USERS.find((u) => u.email === formData.email) ||
      registeredUsers.find((u) => u.email === formData.email);
    if (exists)
      throw new Error(
        "An account with this email already exists. Try logging in.",
      );
    registeredUsers.push({
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName || "New",
      lastName: formData.lastName || "User",
      phone: formData.phone || "",
    });
    return {
      message: `🎉 Welcome, ${formData.firstName || "there"}! Your account has been created. You can now log in.`,
    };
  },

  userLogin: async (formData) => {
    await delay();
    const allUsers = [...DUMMY_USERS, ...registeredUsers];
    const user = allUsers.find((u) => u.email === formData.email);
    if (!user)
      throw new Error(
        "No account found with that email. Please register first.",
      );
    if (user.password !== formData.password)
      throw new Error("Incorrect password. Please try again.");
    return {
      token: `user-token-${Date.now()}`,
      dashboard: {
        greeting: `👋 Welcome back, ${user.firstName}!`,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        phone: user.phone || "Not provided",
        role: "Customer",
        lastLogin: new Date().toLocaleString(),
        message: `You're now signed into the NexAuth customer portal. Have a great session, ${user.firstName}!`,
      },
    };
  },

  adminLogin: async (formData) => {
    await delay();
    const admin = DUMMY_ADMINS.find((a) => a.adminId === formData.adminId);
    if (!admin)
      throw new Error("Admin ID not recognised. Check your credentials.");
    if (admin.email !== formData.email)
      throw new Error("Email does not match the Admin ID provided.");
    if (admin.password !== formData.password)
      throw new Error("Incorrect password. Access denied.");
    return {
      token: `admin-token-${Date.now()}`,
      dashboard: {
        greeting: `🛡️ Access granted, ${admin.adminName}!`,
        name: admin.adminName,
        email: admin.email,
        adminId: admin.adminId,
        role: "Administrator",
        lastLogin: new Date().toLocaleString(),
        message:
          "You have full admin privileges. Welcome to the NexAuth restricted dashboard.",
        stats: {
          totalUsers: DUMMY_USERS.length + registeredUsers.length,
          newToday: registeredUsers.length,
          activeAdmins: DUMMY_ADMINS.length,
        },
      },
    };
  },
};

/* ─────────────────────────────────────────
   AUTH CONTEXT
───────────────────────────────────────── */
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  const loginAdmin = (data) => {
    setAdminAuthed(true);
    setAdminUser(data);
  };
  const logoutAdmin = () => {
    setAdminAuthed(false);
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ adminAuthed, adminUser, loginAdmin, logoutAdmin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ─────────────────────────────────────────
   PROTECTED ROUTE
───────────────────────────────────────── */
function ProtectedRoute({ children }) {
  const { adminAuthed } = useAuth();
  return adminAuthed ? children : <Navigate to="/admin" replace />;
}

/* ─────────────────────────────────────────
   GLOBAL STYLES
───────────────────────────────────────── */
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'DM Sans', sans-serif;
    background: #05070f;
    color: #fff;
    min-height: 100vh;
  }

  .auth-root {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    padding: 32px 16px;
  }

  .auth-grid-bg {
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(0,210,255,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,210,255,0.04) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none;
    z-index: 0;
  }

  .auth-card {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 480px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px;
    padding: 44px 40px;
    backdrop-filter: blur(12px);
  }

  .auth-logo {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 11px;
    letter-spacing: 0.35em;
    color: rgba(0,210,255,0.6);
    margin-bottom: 24px;
  }

  .auth-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 42px;
    letter-spacing: 0.06em;
    line-height: 1;
    margin-bottom: 8px;
    background: linear-gradient(135deg, #fff 60%, rgba(255,255,255,0.4));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .auth-subtitle {
    font-size: 13px;
    color: rgba(255,255,255,0.4);
    font-weight: 300;
    margin-bottom: 28px;
    line-height: 1.6;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-family: 'Bebas Neue', sans-serif;
    letter-spacing: 0.15em;
    color: rgba(0,210,255,0.7);
    border: 1px solid rgba(0,210,255,0.2);
    border-radius: 30px;
    padding: 4px 12px;
    margin-bottom: 28px;
  }

  .role-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    margin-bottom: 8px;
  }

  .role-btn {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    padding: 20px 18px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 14px;
    cursor: pointer;
    transition: all 0.2s;
    text-align: left;
  }
  .role-btn:hover { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.15); transform: translateY(-2px); }
  .user-btn:hover  { border-color: rgba(0,210,255,0.35); }
  .admin-btn:hover { border-color: rgba(255,80,120,0.35); }

  .role-icon  { font-size: 26px; }
  .role-label { font-family: 'Bebas Neue', sans-serif; font-size: 17px; letter-spacing: 0.1em; color: #fff; }
  .role-desc  { font-size: 11px; color: rgba(255,255,255,0.35); font-weight: 300; line-height: 1.5; }

  .tab-row {
    display: flex;
    gap: 8px;
    margin-bottom: 24px;
    background: rgba(255,255,255,0.03);
    border-radius: 10px;
    padding: 4px;
    border: 1px solid rgba(255,255,255,0.06);
  }
  .tab-btn {
    flex: 1; padding: 9px; border: none; background: transparent;
    color: rgba(255,255,255,0.4); font-family: 'Bebas Neue', sans-serif;
    font-size: 13px; letter-spacing: 0.15em; border-radius: 7px; cursor: pointer; transition: all 0.2s;
  }
  .tab-btn.active { background: rgba(0,210,255,0.12); color: #00d2ff; border: 1px solid rgba(0,210,255,0.2); }

  .field-row   { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .field-group { margin-bottom: 14px; }
  .field-label {
    display: block; font-size: 11px; letter-spacing: 0.12em;
    color: rgba(255,255,255,0.35); text-transform: uppercase;
    margin-bottom: 7px; font-family: 'Bebas Neue', sans-serif;
  }
  .field-input {
    width: 100%; background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08); border-radius: 10px;
    padding: 11px 14px; color: #fff; font-size: 13px;
    font-family: 'DM Sans', sans-serif; font-weight: 300;
    transition: border-color 0.2s; outline: none;
  }
  .field-input:focus        { border-color: rgba(0,210,255,0.4); }
  .field-input::placeholder { color: rgba(255,255,255,0.2); }

  .submit-btn {
    width: 100%; margin-top: 8px; padding: 14px; border: none;
    border-radius: 12px; font-family: 'Bebas Neue', sans-serif;
    font-size: 15px; letter-spacing: 0.2em; cursor: pointer; transition: all 0.2s;
  }
  .user-submit  { background: linear-gradient(135deg, #00d2ff, #0094d4); color: #000; }
  .user-submit:hover  { opacity: 0.88; transform: translateY(-1px); }
  .admin-submit { background: linear-gradient(135deg, #ff5078, #c0003c); color: #fff; }
  .admin-submit:hover { opacity: 0.88; transform: translateY(-1px); }
  .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .error-msg {
    background: rgba(255,80,120,0.1); border: 1px solid rgba(255,80,120,0.25);
    border-radius: 10px; padding: 10px 14px; font-size: 12px;
    color: #ff5078; margin-bottom: 16px;
  }
  .success-msg {
    background: rgba(0,210,255,0.08); border: 1px solid rgba(0,210,255,0.2);
    border-radius: 10px; padding: 10px 14px; font-size: 12px;
    color: #00d2ff; margin-bottom: 16px;
  }

  .back-link {
    display: inline-block; margin-top: 20px; font-size: 12px;
    color: rgba(255,255,255,0.3); cursor: pointer; transition: color 0.2s;
    letter-spacing: 0.05em; text-decoration: none;
  }
  .back-link:hover { color: rgba(255,255,255,0.7); }

  .admin-mode .auth-card { border-color: rgba(255,80,120,0.15); }

  hr.divider { border: none; height: 1px; background: rgba(255,255,255,0.06); margin: 0 0 28px; }
  .section-label {
    font-family: 'Bebas Neue', sans-serif; font-size: 13px;
    letter-spacing: 0.3em; color: rgba(255,255,255,0.2);
    text-align: center; margin-bottom: 16px;
  }

  .hint-box {
    background: rgba(0,210,255,0.04);
    border: 1px solid rgba(0,210,255,0.1);
    border-radius: 10px;
    padding: 12px 16px;
    font-size: 11px;
    color: rgba(255,255,255,0.35);
    line-height: 1.8;
    margin-bottom: 20px;
    font-weight: 300;
  }
  .hint-box strong { color: rgba(0,210,255,0.7); font-weight: 500; }
`;

/* ─────────────────────────────────────────
   PAGE: Role Selector  →  /
───────────────────────────────────────── */
function RoleSelectorPage() {
  const navigate = useNavigate();
  const { adminAuthed } = useAuth();

  return (
    <div className="auth-root">
      <style>{globalStyles}</style>
      <div className="auth-grid-bg" />
      <div className="auth-card" style={{ maxWidth: 600 }}>
        <div className="auth-logo">⬡ NEXAUTH SYSTEM</div>
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Select your access level to continue</p>

        <div className="role-grid">
          <button
            className="role-btn user-btn"
            onClick={() => navigate("/user")}
          >
            <span className="role-icon">👤</span>
            <span className="role-label">User</span>
            <span className="role-desc">
              Standard access & personal dashboard
            </span>
          </button>
          <button
            className="role-btn admin-btn"
            onClick={() => navigate("/admin")}
          >
            <span className="role-icon">🛡️</span>
            <span className="role-label">Admin</span>
            <span className="role-desc">Elevated access & system controls</span>
          </button>
        </div>

        <div style={{ textAlign: "center" }}>
          {adminAuthed ? (
            <Link
              to="/about"
              className="back-link"
              style={{ marginTop: 28, display: "inline-block" }}
            >
              ℹ️ &nbsp;Learn more about NexAuth →
            </Link>
          ) : (
            <span
              className="back-link"
              style={{ marginTop: 28, display: "inline-block" }}
              onClick={() => navigate("/admin")}
            >
              🔒 &nbsp;About NexAuth (Admin login required) →
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   PAGE: User  →  /user
───────────────────────────────────────── */
function UserPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleTabSwitch = (newTab) => {
    setTab(newTab);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async () => {
    setError("");
    setSuccess("");
    if (!form.email || !form.password)
      return setError("Please fill all required fields.");
    if (tab === "register" && !form.firstName.trim())
      return setError("First name is required.");
    if (tab === "register" && form.password !== form.confirmPassword)
      return setError("Passwords do not match.");
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters.");

    setLoading(true);
    try {
      if (tab === "register") {
        const res = await api.userRegister(form);
        setSuccess(res.message);
        setTab("login");
        setForm((f) => ({ ...f, password: "", confirmPassword: "" }));
      } else {
        const res = await api.userLogin(form);
        const d = res.dashboard;
        setSuccess(`${d.greeting} — ${d.message}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root">
      <style>{globalStyles}</style>
      <div className="auth-grid-bg" />
      <div className="auth-card">
        <div className="auth-logo">⬡ NEXAUTH SYSTEM</div>
        <h1 className="auth-title">
          {tab === "login" ? "Sign In" : "Register"}
        </h1>
        <p className="auth-subtitle">Customer Portal</p>

        <div className="hint-box">
          <strong>Demo credentials —</strong> jane.doe@gmail.com / user123
          &nbsp;·&nbsp; mark.smith@gmail.com / pass456
        </div>

        <div className="tab-row">
          <button
            className={`tab-btn ${tab === "login" ? "active" : ""}`}
            onClick={() => handleTabSwitch("login")}
          >
            Login
          </button>
          <button
            className={`tab-btn ${tab === "register" ? "active" : ""}`}
            onClick={() => handleTabSwitch("register")}
          >
            Register
          </button>
        </div>

        {error && <div className="error-msg">⚠️ {error}</div>}
        {success && <div className="success-msg">✅ {success}</div>}

        {tab === "register" && (
          <div className="field-row">
            <div className="field-group">
              <label className="field-label">First Name *</label>
              <input
                className="field-input"
                placeholder="Jane"
                value={form.firstName}
                onChange={update("firstName")}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Last Name</label>
              <input
                className="field-input"
                placeholder="Doe"
                value={form.lastName}
                onChange={update("lastName")}
              />
            </div>
          </div>
        )}

        <div className="field-group">
          <label className="field-label">Email Address *</label>
          <input
            className="field-input"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={update("email")}
          />
        </div>

        {tab === "register" && (
          <div className="field-group">
            <label className="field-label">Phone Number</label>
            <input
              className="field-input"
              type="tel"
              placeholder="+1 234 567 8900"
              value={form.phone}
              onChange={update("phone")}
            />
          </div>
        )}

        <div className="field-group">
          <label className="field-label">Password *</label>
          <input
            className="field-input"
            type="password"
            placeholder="Min. 6 characters"
            value={form.password}
            onChange={update("password")}
          />
        </div>

        {tab === "register" && (
          <div className="field-group">
            <label className="field-label">Confirm Password *</label>
            <input
              className="field-input"
              type="password"
              placeholder="Repeat password"
              value={form.confirmPassword}
              onChange={update("confirmPassword")}
            />
          </div>
        )}

        <button
          className="submit-btn user-submit"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading
            ? "PROCESSING..."
            : tab === "login"
              ? "SIGN IN →"
              : "CREATE ACCOUNT →"}
        </button>

        <div>
          <span className="back-link" onClick={() => navigate("/")}>
            ← Change access level
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   PAGE: Admin  →  /admin
───────────────────────────────────────── */
function AdminPage() {
  const navigate = useNavigate();
  const { loginAdmin, adminAuthed } = useAuth();
  const [form, setForm] = useState({
    adminId: "",
    adminName: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Already logged in → skip straight to about
  if (adminAuthed) return <Navigate to="/about" replace />;

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async () => {
    setError("");
    if (!form.adminId || !form.adminName || !form.email || !form.password)
      return setError("All fields are required.");

    setLoading(true);
    try {
      const res = await api.adminLogin(form);
      loginAdmin(res.dashboard); // store full dashboard data in context
      navigate("/about");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root admin-mode">
      <style>{globalStyles}</style>
      <div className="auth-grid-bg" />
      <div className="auth-card">
        <div className="auth-logo">⬡ NEXAUTH SYSTEM</div>
        <h1 className="auth-title">ADMIN ACCESS</h1>
        <div className="badge">🔒 Restricted Portal</div>

        <div className="hint-box">
          <strong>Demo —</strong> ID: ADMIN001 · alice@nexauth.com / admin123
          <br />
          <strong>or</strong>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;ID: ADMIN002 ·
          bob@nexauth.com / admin456
        </div>

        {error && <div className="error-msg">⚠️ {error}</div>}

        <div className="field-group">
          <label className="field-label">Admin ID *</label>
          <input
            className="field-input"
            placeholder="e.g. ADMIN001"
            value={form.adminId}
            onChange={update("adminId")}
          />
        </div>
        <div className="field-group">
          <label className="field-label">Full Name *</label>
          <input
            className="field-input"
            placeholder="Your full name"
            value={form.adminName}
            onChange={update("adminName")}
          />
        </div>
        <div className="field-group">
          <label className="field-label">Email Address *</label>
          <input
            className="field-input"
            type="email"
            placeholder="admin@nexauth.com"
            value={form.email}
            onChange={update("email")}
          />
        </div>
        <div className="field-group">
          <label className="field-label">Password *</label>
          <input
            className="field-input"
            type="password"
            placeholder="Admin password"
            value={form.password}
            onChange={update("password")}
          />
        </div>

        <button
          className="submit-btn admin-submit"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "VERIFYING..." : "ENTER DASHBOARD →"}
        </button>

        <div>
          <span className="back-link" onClick={() => navigate("/")}>
            ← Change access level
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   PAGE: About  →  /about  🔒 protected
───────────────────────────────────────── */
const FEATURES = [
  {
    icon: "🔐",
    title: "Dual-Role Access",
    desc: "Separate authentication flows for standard users and privileged administrators.",
  },
  {
    icon: "⚡",
    title: "JWT Sessions",
    desc: "Stateless, lightning-fast token-based sessions with configurable expiry.",
  },
  {
    icon: "🛡️",
    title: "Role-Based Guards",
    desc: "Granular route protection based on user roles and permission scopes.",
  },
  {
    icon: "🔄",
    title: "Token Refresh",
    desc: "Silent refresh cycles keep sessions alive without interrupting the user.",
  },
  {
    icon: "🌐",
    title: "OAuth Ready",
    desc: "Plug-in third-party OAuth providers with minimal configuration overhead.",
  },
  {
    icon: "📋",
    title: "Audit Logs",
    desc: "Every login attempt and access event is timestamped and traceable.",
  },
];
const STATS = [
  { value: "99.9%", label: "Uptime SLA" },
  { value: "< 80ms", label: "Auth Latency" },
  { value: "2FA", label: "MFA Support" },
];

function AboutPage() {
  const navigate = useNavigate();
  const { adminUser, logoutAdmin } = useAuth();

  const handleLogout = () => {
    logoutAdmin();
    navigate("/");
  };

  return (
    <div className="auth-root">
      <style>{globalStyles}</style>
      <div className="auth-grid-bg" />
      <div
        className="auth-card"
        style={{ maxWidth: 780, padding: "52px 48px" }}
      >
        <p className="auth-logo">⬡ NEXAUTH · IDENTITY INFRASTRUCTURE</p>
        <h1 className="auth-title">About NexAuth</h1>
        <p className="auth-subtitle">
          Next-generation authentication engineered for scale, speed, and
          security.
        </p>
        <div className="badge">
          <span>●</span> Version 3.2.0 · Stable
        </div>

        {/* Admin session banner */}
        {adminUser && (
          <div
            style={{
              background: "rgba(255,80,120,0.07)",
              border: "1px solid rgba(255,80,120,0.2)",
              borderRadius: 12,
              padding: "12px 18px",
              marginBottom: 24,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <span style={{ fontSize: 12, color: "rgba(255,80,120,0.9)" }}>
              🛡️ Viewing as <strong>{adminUser.name}</strong> (
              {adminUser.adminId})
              {adminUser.stats && (
                <span style={{ marginLeft: 12, opacity: 0.7 }}>
                  · {adminUser.stats.totalUsers} total users ·{" "}
                  {adminUser.stats.activeAdmins} admins online
                </span>
              )}
            </span>
            <button
              onClick={handleLogout}
              style={{
                background: "rgba(255,80,120,0.15)",
                border: "1px solid rgba(255,80,120,0.3)",
                borderRadius: 8,
                color: "#ff5078",
                fontSize: 11,
                fontFamily: "'Bebas Neue', sans-serif",
                letterSpacing: "0.1em",
                padding: "5px 12px",
                cursor: "pointer",
              }}
            >
              LOGOUT
            </button>
          </div>
        )}

        {/* Mission */}
        <div
          style={{
            background: "rgba(0,210,255,0.04)",
            border: "1px solid rgba(0,210,255,0.1)",
            borderRadius: 14,
            padding: "24px 28px",
            marginBottom: 28,
          }}
        >
          <p
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 11,
              letterSpacing: "0.3em",
              color: "#00d2ff",
              marginBottom: 10,
            }}
          >
            OUR MISSION
          </p>
          <p
            style={{
              fontSize: 14,
              color: "rgba(255,255,255,0.6)",
              lineHeight: 1.75,
              fontWeight: 300,
            }}
          >
            NexAuth was built on one belief — authentication should never be an
            afterthought. We provide a battle-tested identity layer that
            empowers teams to ship secure products without wrestling with
            infrastructure. From solo developers to enterprise teams, NexAuth
            handles identity so you don't have to.
          </p>
        </div>

        {/* Stats */}
        <p className="section-label">SYSTEM METRICS</p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 14,
            marginBottom: 28,
          }}
        >
          {STATS.map((s) => (
            <div
              key={s.label}
              style={{
                textAlign: "center",
                padding: "18px 12px",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(255,255,255,0.02)",
              }}
            >
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 32,
                  letterSpacing: "0.05em",
                  background: "linear-gradient(135deg, #00d2ff, #ff5078)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                {s.value}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,0.3)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginTop: 4,
                  fontWeight: 300,
                }}
              >
                {s.label}
              </div>
            </div>
          ))}
        </div>

        <hr className="divider" />

        {/* Features */}
        <p className="section-label">CORE CAPABILITIES</p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 14,
            marginBottom: 28,
          }}
        >
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="role-btn"
              style={{ textAlign: "left", padding: "18px 20px" }}
            >
              <span style={{ fontSize: 24, display: "block", marginBottom: 8 }}>
                {f.icon}
              </span>
              <span
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 15,
                  letterSpacing: "0.08em",
                  color: "#fff",
                  display: "block",
                  marginBottom: 5,
                }}
              >
                {f.title}
              </span>
              <span
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,0.4)",
                  fontWeight: 300,
                  lineHeight: 1.6,
                  display: "block",
                }}
              >
                {f.desc}
              </span>
            </div>
          ))}
        </div>

        <hr className="divider" />

        {/* Access Roles */}
        <p className="section-label">ACCESS ROLES</p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginBottom: 28,
          }}
        >
          {[
            {
              dot: "#00d2ff",
              shadow: "rgba(0,210,255,0.6)",
              role: "User",
              detail: "Standard access · Personal dashboard · Read scopes",
            },
            {
              dot: "#ff5078",
              shadow: "rgba(255,80,120,0.6)",
              role: "Admin",
              detail: "Elevated access · System controls · Write scopes",
            },
          ].map((item) => (
            <div
              key={item.role}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 16px",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(255,255,255,0.02)",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: item.dot,
                  boxShadow: `0 0 8px ${item.shadow}`,
                  flexShrink: 0,
                  display: "inline-block",
                }}
              />
              <div>
                <div
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 14,
                    letterSpacing: "0.1em",
                    color: "#fff",
                  }}
                >
                  {item.role}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "rgba(255,255,255,0.35)",
                    fontWeight: 300,
                  }}
                >
                  {item.detail}
                </div>
              </div>
            </div>
          ))}
        </div>

        <span className="back-link" onClick={() => navigate("/")}>
          ← Back to Home
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   APP ROUTER
───────────────────────────────────────── */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RoleSelectorPage />} />
          <Route path="/user" element={<UserPage />} />
          <Route path="/admin" element={<AdminPage />} />

          {/* 🔒 Protected — admin auth required */}
          <Route
            path="/about"
            element={
              <ProtectedRoute>
                <AboutPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
