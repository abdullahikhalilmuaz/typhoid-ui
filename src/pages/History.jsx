import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History as HistoryIcon, RefreshCw } from "lucide-react";
import api, { getApiError } from "../api/client";
import { useToast } from "../context/ToastContext";
import Skeleton from "../components/Skeleton";
import { activeSymptoms, formatDate, formatPercent } from "../utils/format";

export default function History() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const toast = useToast();

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/api/predictions/history", {
        params: { limit: 100 },
      });
      setItems(data.items || []);
    } catch (err) {
      const message = getApiError(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <header className="page-header-row">
        <div>
          <h1 className="page-title">Prediction history</h1>
          <p className="page-subtitle">
            All synthetic runs stored in your account.
          </p>
        </div>
        <div className="history-actions">
          <button
            type="button"
            onClick={fetchHistory}
            className="btn-secondary"
            disabled={loading}
          >
            <RefreshCw
              style={
                loading ? { animation: "spin 1s linear infinite" } : undefined
              }
            />
            Refresh
          </button>
          <Link to="/predict" className="btn-primary">
            New prediction
          </Link>
        </div>
      </header>

      {loading ? (
        <div className="history-loading">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="history-item">
              <Skeleton style={{ width: 128, height: 16 }} />
              <Skeleton style={{ width: 240, height: 12, marginTop: 8 }} />
              <Skeleton
                style={{
                  width: "100%",
                  height: 32,
                  marginTop: 16,
                  borderRadius: 12,
                }}
              />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="error-card">
          <p>{error}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state" style={{ padding: "48px 16px" }}>
          <div className="empty-state-icon">
            <HistoryIcon />
          </div>
          <p className="empty-state-title">No predictions yet</p>
          <p className="empty-state-text">
            Your synthetic prediction history will appear here.
          </p>
          <Link to="/predict" className="btn-primary empty-state-action">
            Run first prediction
          </Link>
        </div>
      ) : (
        <ul
          className="history-list"
          style={{ padding: 0, margin: 0, listStyle: "none" }}
        >
          {items.map((item) => {
            const symptoms = activeSymptoms(item.input);
            const positive = item.prediction === 1;
            return (
              <li key={item._id} className="history-item">
                <div className="history-item-top">
                  <div>
                    <div className="history-item-badges">
                      <span
                        className={`badge ${positive ? "badge-positive" : "badge-negative"}`}
                      >
                        Synthetic Class {item.prediction}
                      </span>
                      <span className="history-item-prob">
                        {formatPercent(item.probability)} positive-class
                      </span>
                    </div>
                    <p className="history-item-meta">
                      {formatDate(item.createdAt)} · model:{" "}
                      <strong>{item.modelName || "unknown"}</strong>
                    </p>
                  </div>
                  <div className="history-item-stats">
                    <MiniStat label="Age" value={item.input?.age ?? "—"} />
                    <MiniStat
                      label="Fever (d)"
                      value={item.input?.fever_days ?? "—"}
                    />
                    <MiniStat
                      label="Temp"
                      value={`${item.input?.temperature_c ?? "—"}°`}
                    />
                  </div>
                </div>

                {symptoms.length > 0 && (
                  <div className="history-symptoms">
                    {symptoms.map((s) => (
                      <span key={s} className="history-symptom-chip">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div>
      <p className="history-mini-label">{label}</p>
      <p className="history-mini-value">{value}</p>
    </div>
  );
}
