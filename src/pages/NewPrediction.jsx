import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Stethoscope } from "lucide-react";
import api, { getApiError } from "../api/client";
import { useToast } from "../context/ToastContext";
import { SYMPTOM_KEYS, SYMPTOM_LABELS } from "../utils/format";

const INITIAL = {
  age: "",
  fever_days: "",
  temperature_c: "",
  headache: 0,
  weakness: 0,
  abdominal_pain: 0,
  diarrhea: 0,
  constipation: 0,
  vomiting: 0,
  appetite_loss: 0,
  chills: 0,
};

const validate = (data) => {
  const e = {};
  const num = (v) => (v === "" || v == null ? NaN : Number(v));

  if (Number.isNaN(num(data.age))) e.age = "Age is required.";
  else if (!Number.isInteger(num(data.age))) e.age = "Must be a whole number.";
  else if (num(data.age) < 5 || num(data.age) > 80)
    e.age = "Must be between 5 and 80.";

  if (Number.isNaN(num(data.fever_days))) e.fever_days = "Fever days required.";
  else if (!Number.isInteger(num(data.fever_days)))
    e.fever_days = "Must be a whole number.";
  else if (num(data.fever_days) < 0 || num(data.fever_days) > 14)
    e.fever_days = "Must be between 0 and 14.";

  if (Number.isNaN(num(data.temperature_c)))
    e.temperature_c = "Temperature is required.";
  else if (num(data.temperature_c) < 35.5 || num(data.temperature_c) > 41.5)
    e.temperature_c = "Must be between 35.5 and 41.5 °C.";

  return e;
};

export default function NewPrediction() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false); // NEW STATE

  const navigate = useNavigate();
  const toast = useToast();

  const onChangeNumeric = (field) => (e) => {
    setForm((p) => ({ ...p, [field]: e.target.value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const onToggle = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      toast.error("Please correct the highlighted fields.");
      return;
    }

    const payload = {
      age: Number(form.age),
      fever_days: Number(form.fever_days),
      temperature_c: Number(form.temperature_c),
      headache: Number(form.headache),
      weakness: Number(form.weakness),
      abdominal_pain: Number(form.abdominal_pain),
      diarrhea: Number(form.diarrhea),
      constipation: Number(form.constipation),
      vomiting: Number(form.vomiting),
      appetite_loss: Number(form.appetite_loss),
      chills: Number(form.chills),
    };

    setSubmitting(true);
    setIsWakingUp(false);

    // If the request takes more than 7 seconds, show the "waking up" message
    const wakeUpTimer = setTimeout(() => {
      setIsWakingUp(true);
    }, 7000);

    try {
      const { data } = await api.post("/api/predictions", payload);
      toast.success("Synthetic prediction complete.");
      navigate("/result", {
        state: { prediction: data.prediction, disclaimer: data.disclaimer },
      });
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      clearTimeout(wakeUpTimer); // Stop the timer
      setIsWakingUp(false);
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">New synthetic prediction</h1>
        <p className="page-subtitle">
          Fill in the symptom values and submit. Predictions are produced by a
          model trained on synthetic data.
        </p>
      </header>

      <form onSubmit={onSubmit} className="form-card" noValidate>
        <section>
          <h2 className="form-section-title">Measurements</h2>
          <div className="form-grid">
            <div>
              <label className="label" htmlFor="age">
                Age (years)
              </label>
              <input
                id="age"
                type="number"
                min={5}
                max={80}
                step={1}
                className={`input${errors.age ? " input-error" : ""}`}
                value={form.age}
                onChange={onChangeNumeric("age")}
                placeholder="5 – 80"
                disabled={submitting}
              />
              {errors.age && <p className="error-text">{errors.age}</p>}
            </div>

            <div>
              <label className="label" htmlFor="fever_days">
                Fever days
              </label>
              <input
                id="fever_days"
                type="number"
                min={0}
                max={14}
                step={1}
                className={`input${errors.fever_days ? " input-error" : ""}`}
                value={form.fever_days}
                onChange={onChangeNumeric("fever_days")}
                placeholder="0 – 14"
                disabled={submitting}
              />
              {errors.fever_days && (
                <p className="error-text">{errors.fever_days}</p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="temperature_c">
                Temperature (°C)
              </label>
              <input
                id="temperature_c"
                type="number"
                min={35.5}
                max={41.5}
                step={0.1}
                className={`input${errors.temperature_c ? " input-error" : ""}`}
                value={form.temperature_c}
                onChange={onChangeNumeric("temperature_c")}
                placeholder="35.5 – 41.5"
                disabled={submitting}
              />
              {errors.temperature_c && (
                <p className="error-text">{errors.temperature_c}</p>
              )}
            </div>
          </div>
        </section>

        <section>
          <h2 className="form-section-title">Symptoms</h2>
          <div className="form-grid-symptoms">
            {SYMPTOM_KEYS.map((key) => (
              <YesNoRow
                key={key}
                label={SYMPTOM_LABELS[key]}
                value={form[key]}
                onChange={(v) => onToggle(key, v)}
                disabled={submitting}
              />
            ))}
          </div>
        </section>

        <div className="form-footer">
          <p className="form-footer-hint">
            {isWakingUp
              ? "Waking up the AI server from sleep. This can take up to 60 seconds on the first request..."
              : "All fields required. Yes = 1, No = 0."}
          </p>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="animate-spin" />
                {isWakingUp ? "Waking up AI server..." : "Predicting…"}
              </>
            ) : (
              <>
                <Stethoscope />
                Run synthetic prediction
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function YesNoRow({ label, value, onChange, disabled }) {
  const v = Number(value);
  return (
    <div className="yn-row">
      <span className="yn-label">{label}</span>
      <div className="yn-switch">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(0)}
          className={`yn-btn${v === 0 ? " active-no" : ""}`}
        >
          No
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(1)}
          className={`yn-btn${v === 1 ? " active-yes" : ""}`}
        >
          Yes
        </button>
      </div>
    </div>
  );
}
