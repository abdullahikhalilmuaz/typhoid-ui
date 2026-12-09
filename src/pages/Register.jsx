import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getApiError } from "../api/client";

export default function Register() {
  const { register, isAuthenticated, loading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && isAuthenticated) navigate("/dashboard", { replace: true });
  }, [loading, isAuthenticated, navigate]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      next.email = "Enter a valid email.";
    if (!form.password) next.password = "Password is required.";
    else if (form.password.length < 6)
      next.password = "Password must be at least 6 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await register(
        form.name.trim(),
        form.email.trim().toLowerCase(),
        form.password,
      );
      toast.success("Account created.");
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 500);
    } catch (err) {
      toast.error(getApiError(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-container">
        <div className="auth-brand">
          <div className="auth-brand-mark">
            <ShieldAlert />
          </div>
          <div>
            <p className="auth-brand-title">Typhoid Demo</p>
            <p className="auth-brand-subtitle">
              Synthetic prediction dashboard
            </p>
          </div>
        </div>

        <div className="auth-card">
          <h2 className="auth-title">Create account</h2>
          <p className="auth-subtitle">
            Register to run synthetic predictions and view your history.
          </p>

          <form onSubmit={onSubmit} className="auth-form" noValidate>
            <div>
              <label className="label" htmlFor="name">
                Name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                className={`input${errors.name ? " input-error" : ""}`}
                value={form.name}
                onChange={onChange("name")}
                placeholder="Jane Doe"
              />
              {errors.name && <p className="error-text">{errors.name}</p>}
            </div>

            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={`input${errors.email ? " input-error" : ""}`}
                value={form.email}
                onChange={onChange("email")}
                placeholder="you@example.com"
              />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                className={`input${errors.password ? " input-error" : ""}`}
                value={form.password}
                onChange={onChange("password")}
                placeholder="At least 6 characters"
              />
              {errors.password && (
                <p className="error-text">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary btn-block"
              disabled={submitting}
            >
              <UserPlus />
              {submitting ? "Creating…" : "Create account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
        <div className="auth-footer"></div>
      </div>
    </div>
  );
}
