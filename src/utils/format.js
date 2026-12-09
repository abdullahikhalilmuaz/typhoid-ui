export const formatPercent = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  return `${(n * 100).toFixed(1)}%`;
};

export const formatDate = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

export const formatShortDate = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

export const SYMPTOM_KEYS = [
  "headache",
  "weakness",
  "abdominal_pain",
  "diarrhea",
  "constipation",
  "vomiting",
  "appetite_loss",
  "chills",
];

export const SYMPTOM_LABELS = {
  headache: "Headache",
  weakness: "Weakness",
  abdominal_pain: "Abdominal pain",
  diarrhea: "Diarrhea",
  constipation: "Constipation",
  vomiting: "Vomiting",
  appetite_loss: "Appetite loss",
  chills: "Chills",
};

export const activeSymptoms = (input) =>
  SYMPTOM_KEYS.filter((k) => Number(input?.[k]) === 1).map(
    (k) => SYMPTOM_LABELS[k],
  );
