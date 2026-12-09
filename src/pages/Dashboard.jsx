import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Percent,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import api, { getApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import StatCard from "../components/StatCard";
import Skeleton from "../components/Skeleton";
import PredictionChart from "../components/PredictionChart";
import { formatPercent, formatShortDate } from "../utils/format";

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [statsRes, historyRes] = await Promise.all([
          api.get("/api/predictions/stats"),
          api.get("/api/predictions/history", { params: { limit: 5 } }),
        ]);
        if (cancelled) return;
        setStats(statsRes.data.stats);
        setRecent(historyRes.data.items || []);
      } catch (err) {
        if (cancelled) return;
        const message = getApiError(err);
        setError(message);
        toast.error(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = stats?.total ?? 0;
  const positives = stats?.positives ?? 0;
  const negatives = stats?.negatives ?? 0;
  const avgProb = Number(stats?.avgProbability ?? 0);

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">
          Welcome, {user?.name?.split(" ")[0] || "there"} 👋
        </h1>
        <p className="page-subtitle">
          Overview of your synthetic typhoid prediction demonstration.
        </p>
      </header>

      {loading ? (
        <div className="loading-row">
          {Array.from({ length: 4 }).map((_, i) => (
            <div className="card" key={i}>
              <Skeleton
                className="skeleton"
                style={{ width: 44, height: 44, borderRadius: 12 }}
              />
              <Skeleton
                className="skeleton"
                style={{ width: 96, height: 12, marginTop: 16 }}
              />
              <Skeleton
                className="skeleton"
                style={{ width: 64, height: 28, marginTop: 8 }}
              />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="error-card">
          <AlertTriangle />
          <p>{error}</p>
        </div>
      ) : (
        <div className="stats-grid">
          <StatCard
            label="Total predictions"
            value={total}
            hint="Synthetic runs"
            icon={Activity}
            tone="brand"
          />
          <StatCard
            label="Synthetic Class 0"
            value={negatives}
            hint="Not flagged (synthetic)"
            icon={ShieldCheck}
            tone="slate"
          />
          <StatCard
            label="Synthetic Class 1"
            value={positives}
            hint="Flagged (synthetic)"
            icon={Sparkles}
            tone="amber"
          />
          <StatCard
            label="Avg. model probability"
            value={total ? formatPercent(avgProb) : "—"}
            hint="Positive-class probability"
            icon={Percent}
            tone="emerald"
          />
        </div>
      )}

      <div className="dashboard-grid">
        <section className="card">
          <div className="dashboard-card-header">
            <div>
              <h2 className="dashboard-card-title">Prediction distribution</h2>
              <p className="dashboard-card-subtitle">
                Synthetic class counts across your runs
              </p>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            {loading ? (
              <Skeleton
                style={{ width: "100%", height: 280, borderRadius: 12 }}
              />
            ) : (
              <PredictionChart positives={positives} negatives={negatives} />
            )}
          </div>
        </section>

        <section className="card">
          <div className="dashboard-card-header">
            <div>
              <h2 className="dashboard-card-title">Recent predictions</h2>
              <p className="dashboard-card-subtitle">Last 5 synthetic runs</p>
            </div>
            <Link to="/history" className="btn-ghost">
              View all <ArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className="recent-list">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} style={{ padding: "12px 0" }}>
                  <Skeleton style={{ width: 160, height: 16 }} />
                  <Skeleton style={{ width: 96, height: 12, marginTop: 8 }} />
                </div>
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Activity />
              </div>
              <p className="empty-state-title">No predictions yet</p>
              <p className="empty-state-text">
                Run your first synthetic prediction to see it here.
              </p>
              <Link to="/predict" className="btn-primary empty-state-action">
                New prediction
              </Link>
            </div>
          ) : (
            <div className="recent-list">
              {recent.map((item) => (
                <div key={item._id} className="recent-row">
                  <div className="recent-row-main">
                    <div className="recent-row-badges">
                      <span
                        className={`badge ${item.prediction === 1 ? "badge-positive" : "badge-negative"}`}
                      >
                        Class {item.prediction}
                      </span>
                      <span className="recent-row-prob">
                        {formatPercent(item.probability)}
                      </span>
                    </div>
                    <p className="recent-row-meta">
                      {formatShortDate(item.createdAt)} ·{" "}
                      {item.modelName || "model"}
                    </p>
                  </div>
                  <p className="recent-row-summary">
                    age {item.input?.age} · {item.input?.temperature_c}°C
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
