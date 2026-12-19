import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../services/authService";
import logo from "../assets/blanket-run-logo.svg";

const ROLE_OPTIONS = [
  {
    value: ROLES.DONOR,
    title: "Donor",
    description: "I have blankets or jackets to give.",
    orgLabel: "Organization (optional)",
  },
  {
    value: ROLES.SHELTER,
    title: "Shelter / NGO",
    description: "I need blankets or jackets for people in my care.",
    orgLabel: "Shelter or NGO name (optional)",
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form) {
  if (!form.role) return "Please choose whether you are a donor or a shelter.";
  if (!form.name.trim()) return "Please enter your name.";
  if (!EMAIL_PATTERN.test(form.email.trim())) return "Please enter a valid email address.";
  if (form.password.length < 8) return "Password must be at least 8 characters.";
  if (form.password !== form.confirm) return "The two passwords don't match.";
  return null;
}

export default function RegisterPage() {
  const { register, isAuthenticated, status } = useAuth();
  const [form, setForm] = useState({
    role: "",
    name: "",
    email: "",
    password: "",
    confirm: "",
    organization: "",
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Already signed in: nothing to do here.
  if (isAuthenticated) return <Navigate to="/" replace />;

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const selectedRole = ROLE_OPTIONS.find((r) => r.value === form.role);

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = validate(form);
    if (problem) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        organization: form.organization,
      });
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
      <div className="w-full max-w-lg">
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
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-muted">
            Join Blanket Run to give or request warm clothing.
          </p>

          <fieldset className="mt-5">
            <legend className="text-sm text-muted">I am a…</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {ROLE_OPTIONS.map((r) => (
                <label
                  key={r.value}
                  className={`cursor-pointer rounded-md border p-3 text-sm transition-colors ${
                    form.role === r.value
                      ? "border-action bg-action/10"
                      : "border-border hover:border-muted"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r.value}
                    checked={form.role === r.value}
                    onChange={set("role")}
                    className="sr-only"
                  />
                  <span className="block font-semibold">{r.title}</span>
                  <span className="mt-1 block text-muted">{r.description}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="mt-4 block text-sm">
            <span className="text-muted">Your name</span>
            <input
              value={form.name}
              onChange={set("name")}
              autoComplete="name"
              className={inputClass}
            />
          </label>

          <label className="mt-4 block text-sm">
            <span className="text-muted">{selectedRole?.orgLabel ?? "Organization (optional)"}</span>
            <input
              value={form.organization}
              onChange={set("organization")}
              autoComplete="organization"
              className={inputClass}
            />
          </label>

          <label className="mt-4 block text-sm">
            <span className="text-muted">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              autoComplete="email"
              className={inputClass}
            />
          </label>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-muted">Password</span>
              <input
                type="password"
                value={form.password}
                onChange={set("password")}
                autoComplete="new-password"
                className={inputClass}
              />
            </label>
            <label className="block text-sm">
              <span className="text-muted">Confirm password</span>
              <input
                type="password"
                value={form.confirm}
                onChange={set("confirm")}
                autoComplete="new-password"
                className={inputClass}
              />
            </label>
          </div>
          <p className="mt-1 text-xs text-muted">At least 8 characters.</p>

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
            {submitting ? "Creating account…" : "Create account"}
          </button>

          <p className="mt-4 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-action hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}