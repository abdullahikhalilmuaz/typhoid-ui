import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Percent,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import { formatPercent } from "../utils/format";

export default function PredictionResult() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const prediction = state?.prediction;

  if (!prediction) {
    return (
      <div className="result-empty">
        <div className="result-empty-icon">
          <Info />
        </div>
        <h1 className="result-empty-title">No result to display</h1>
        <p className="result-empty-text">
          Run a synthetic prediction first to see results here.
        </p>
        <button
          type="button"
          className="btn-primary"
          style={{ marginTop: 20 }}
          onClick={() => navigate("/predict")}
        >
          <Stethoscope />
          New prediction
        </button>
      </div>
    );
  }

  const cls = Number(prediction.prediction);
  const prob = Number(prediction.probability);
  const confidence = cls === 1 ? prob : 1 - prob;
  const positiveClass = cls === 1;

  return (
    <div className="page">
      <div className="result-back">
        <Link to="/predict" className="btn-ghost">
          <ArrowLeft /> Back to form
        </Link>
      </div>

      <div className="card">
        <div className="result-header">
          <div>
            <p className="result-eyebrow">Synthetic prediction result</p>
            <h1 className="result-title">
              <span
                className={`result-title-icon ${positiveClass ? "positive" : "negative"}`}
              >
                <ShieldAlert />
              </span>
              Class {cls}
            </h1>
            <p className="result-subtitle">
              {positiveClass
                ? "Model returned the positive synthetic class."
                : "Model returned the negative synthetic class."}
            </p>
          </div>

          <div className="result-metrics">
            <Metric
              icon={Percent}
              label="Class probability"
              value={formatPercent(prob)}
              hint="Positive class"
            />
            <Metric
              icon={CheckCircle2}
              label="Confidence"
              value={formatPercent(confidence)}
              hint="In predicted class"
            />
          </div>
        </div>

        <div className="result-footer">
          <p>
            Model: <strong>{prediction.model || "unknown"}</strong>
          </p>
          <p>{new Date(prediction.createdAt).toLocaleString()}</p>
        </div>
      </div>

      <div className="card">
        <h2 className="form-section-title">Input symptoms</h2>
        <div className="result-inputs">
          <Field label="Age" value={`${prediction.input.age} yrs`} />
          <Field
            label="Fever duration"
            value={`${prediction.input.fever_days} day(s)`}
          />
          <Field
            label="Temperature"
            value={`${prediction.input.temperature_c} °C`}
          />
          <Field
            label="Headache"
            value={prediction.input.headache ? "Yes" : "No"}
          />
          <Field
            label="Weakness"
            value={prediction.input.weakness ? "Yes" : "No"}
          />
          <Field
            label="Abdominal pain"
            value={prediction.input.abdominal_pain ? "Yes" : "No"}
          />
          <Field
            label="Diarrhea"
            value={prediction.input.diarrhea ? "Yes" : "No"}
          />
          <Field
            label="Constipation"
            value={prediction.input.constipation ? "Yes" : "No"}
          />
          <Field
            label="Vomiting"
            value={prediction.input.vomiting ? "Yes" : "No"}
          />
          <Field
            label="Appetite loss"
            value={prediction.input.appetite_loss ? "Yes" : "No"}
          />
          <Field
            label="Chills"
            value={prediction.input.chills ? "Yes" : "No"}
          />
        </div>
      </div>


      <div className="result-actions">
        <Link to="/predict" className="btn-primary">
          Run another prediction <ArrowRight />
        </Link>
        <Link to="/history" className="btn-secondary">
          View history
        </Link>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, hint }) {
  return (
    <div className="result-metric">
      <div className="result-metric-label">
        <Icon />
        {label}
      </div>
      <p className="result-metric-value">{value}</p>
      <p className="result-metric-hint">{hint}</p>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div className="result-input-field">
      <p className="result-input-label">{label}</p>
      <p className="result-input-value">{value}</p>
    </div>
  );
}
