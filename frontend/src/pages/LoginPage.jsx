import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/blanket-run-logo.svg";

// Only allow internal paths, never a full URL.
function safeRedirect(path) {
  return typeof path === "string" && path.startsWith("/") && !path.startsWith("//") ? path : "/";
}

export default function LoginPage() {
  const { login, isAuthenticated, status } = useAuth();
  const location = useLocation();
  const redirectTo = safeRedirect(location.state?.from);

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await login({ email: form.email, password: form.password });
      // Success: isAuthenticated flips to true and the redirect above takes over.
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-md border border-border bg-page px-3 py-2 text-text outline-none focus:border-action";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1726] p-4 text-[#E7EDF5]">
      <div className="w-full max-w-md">
        <img
          src={logo}
          alt="Blanket Run - Warmth Where It Matters"
          className="mx-auto mb-6 h-auto w-[220px] object-contain"
        />

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-lg border border-border bg-card p-6 shadow-xl"
        >
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">Sign in to your Blanket Run account.</p>

          <label className="mt-5 block text-sm">
            <span className="text-muted">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              autoComplete="email"
              autoFocus
              className={inputClass}
            />
          </label>

          <label className="mt-4 block text-sm">
            <span className="text-muted">Password</span>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={set("password")}
                autoComplete="current-password"
                className={`${inputClass} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 mt-1 px-3 text-xs font-medium text-muted hover:text-text"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {error && (
            <p role="alert" className="mt-4 rounded-md bg-danger/10 p-2 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || status === "loading"}
            className="mt-5 w-full rounded-md bg-action px-3 py-2 text-sm font-medium text-page hover:bg-action/90 disabled:opacity-50"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>

          <p className="mt-4 text-center text-sm text-muted">
            New here?{" "}
            <Link to="/register" className="font-medium text-action hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}