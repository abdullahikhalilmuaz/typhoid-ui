import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Mail, ShieldCheck, User as UserIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDate } from "../utils/format";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  const onLogout = async () => {
    setSubmitting(true);
    try {
      await logout();
      toast.success("Signed out.");
      navigate("/login", { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  const initials = (user?.name || "?")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">
          Account information for your demonstration workspace.
        </p>
      </header>

      <div className="card">
        <div className="profile-header">
          <div className="profile-avatar">{initials || <UserIcon />}</div>
          <div style={{ minWidth: 0 }}>
            <p className="profile-name">{user?.name || "—"}</p>
            <p className="profile-email">{user?.email || "—"}</p>
          </div>
        </div>

        <dl className="profile-rows">
          <Row icon={UserIcon} label="Name" value={user?.name || "—"} />
          <Row icon={Mail} label="Email" value={user?.email || "—"} />
          <Row
            icon={ShieldCheck}
            label="Member since"
            value={user?.createdAt ? formatDate(user.createdAt) : "—"}
          />
          <Row
            icon={ShieldCheck}
            label="Account ID"
            value={user?.id || user?._id || "—"}
          />
        </dl>
      </div>

      <div className="card">
        <div className="session-row">
          <div>
            <p className="session-title">Session</p>
            <p className="session-subtitle">
              Sign out to end your current session.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="btn-secondary"
            disabled={submitting}
          >
            <LogOut />
            {submitting ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="profile-row">
      <dt className="profile-row-label">
        <Icon />
        {label}
      </dt>
      <dd className="profile-row-value">{value}</dd>
    </div>
  );
}
