import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const COLORS = ["#cbd5e1", "#9333ea"];

export default function PredictionChart({ positives = 0, negatives = 0 }) {
  const data = [
    { name: "Synthetic Class 0", value: Number(negatives) || 0 },
    { name: "Synthetic Class 1", value: Number(positives) || 0 },
  ];
  const total = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    return (
      <div
        style={{
          height: 280,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--slate-500)",
          fontSize: 13,
          textAlign: "center",
          padding: "0 16px",
        }}
      >
        No predictions yet — run your first one to see the distribution.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
        >
          {data.map((entry) => (
            <Cell
              key={entry.name}
              fill={entry.name.includes("0") ? COLORS[0] : COLORS[1]}
            />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            borderRadius: 12,
            border: "1px solid #e2e8f0",
            fontSize: 12,
          }}
        />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          wrapperStyle={{ fontSize: 12 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
