import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Coffee,
  Eye,
  EyeOff,
  LockKeyhole,
  UserPlus,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./login.css";

type AuthMode = "login" | "register";

function LoginPage() {
  const {
    login,
    registerStaff,
    isAuthenticated,
    user,
    loading: authLoading,
  } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Wait for session validation before redirecting.
  useEffect(() => {
    if (authLoading) return;

    if (isAuthenticated && user) {
      navigate(
        user.role === "Administrator"
          ? "/admin/dashboard"
          : "/staff/dashboard",
        { replace: true }
      );
    }
  }, [authLoading, isAuthenticated, user, navigate]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (mode === "register") {
      if (fullName.trim().length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setSubmitting(true);

    try {
      const authenticatedUser =
        mode === "login"
          ? await login(email, password)
          : await registerStaff(fullName, email, password);

      navigate(
        authenticatedUser.role === "Administrator"
          ? "/admin/dashboard"
          : "/staff/dashboard",
        { replace: true }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === "login"
          ? "Unable to log in. Please try again."
          : "Unable to create staff account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <main className="login-page">
        <div className="login-container">
          <p>Verifying your session...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="login-page">
      <div className="login-background" />

      <div className="login-container">
        <div className="login-brand">
          <div className="login-brand-icon">
            <Coffee size={30} strokeWidth={1.5} />
          </div>

          <h1>
            BODR<span>ON</span>
          </h1>

          <p>SPECIALTY ROASTERY · OPERATIONS PORTAL</p>
        </div>

        <section className="login-card">
          {/* Mode Switcher: Sign In vs Create Staff Account */}
          <div
            role="tablist"
            aria-label="Portal authentication mode"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "6px",
              padding: "4px",
              marginBottom: "22px",
              borderRadius: "999px",
              background: "rgba(13, 9, 7, 0.72)",
              border: "1px solid rgba(201, 138, 75, 0.25)",
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => switchMode("login")}
              style={{
                padding: "9px 12px",
                borderRadius: "999px",
                border: "none",
                fontSize: "12px",
                fontWeight: 600,
                background:
                  mode === "login"
                    ? "linear-gradient(135deg, #c98a4b, #dda05e)"
                    : "transparent",
                color: mode === "login" ? "#0d0907" : "#b5a496",
                transition: "all 0.2s ease",
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => switchMode("register")}
              style={{
                padding: "9px 12px",
                borderRadius: "999px",
                border: "none",
                fontSize: "12px",
                fontWeight: 600,
                background:
                  mode === "register"
                    ? "linear-gradient(135deg, #c98a4b, #dda05e)"
                    : "transparent",
                color: mode === "register" ? "#0d0907" : "#b5a496",
                transition: "all 0.2s ease",
              }}
            >
              Create Staff Account
            </button>
          </div>

          <div className="login-card-heading">
            <span className="login-eyebrow">
              {mode === "login" ? (
                <LockKeyhole size={13} />
              ) : (
                <UserPlus size={13} />
              )}
              {mode === "login" ? "SECURE PORTAL ACCESS" : "NEW STAFF ONBOARDING"}
            </span>

            <h2>
              {mode === "login" ? "Welcome back." : "Create staff account."}
            </h2>

            <p>
              {mode === "login"
                ? "Sign in to access your Staff or Admin workspace."
                : "Register a Staff account to access the BODRON Staff workspace."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <div className="login-field">
                <label htmlFor="register-name">Full Name</label>

                <input
                  id="register-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            )}

            <div className="login-field">
              <label htmlFor="login-email">Email Address</label>

              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete={mode === "login" ? "username" : "email"}
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Password</label>

              <div className="login-password-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder={
                    mode === "login"
                      ? "Enter your password"
                      : "Minimum 6 characters"
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div className="login-field">
                <label htmlFor="register-confirm-password">
                  Confirm Password
                </label>

                <input
                  id="register-confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  required
                />
              </div>
            )}

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={submitting}
            >
              <span>
                {submitting
                  ? mode === "login"
                    ? "Signing in..."
                    : "Creating account..."
                  : mode === "login"
                  ? "Sign In"
                  : "Create Staff Account"}
              </span>

              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-security-note">
            <LockKeyhole size={14} />

            <span>
              {mode === "login"
                ? "Your account is protected with secure authentication."
                : "New accounts are provisioned with Staff workspace permissions."}
            </span>
          </div>

          <div style={{ marginTop: "16px", textAlign: "center" }}>
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "12px",
                color: "#b5a496",
              }}
            >
              <ArrowLeft size={14} />
              Back to BODRON Website
            </Link>
          </div>
        </section>

        <footer className="login-footer">
          © {new Date().getFullYear()} BODRON. ALL RIGHTS RESERVED.
        </footer>
      </div>
    </main>
  );
}

export default LoginPage;
