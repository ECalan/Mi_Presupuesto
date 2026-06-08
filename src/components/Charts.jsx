import { useState, useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const fmt = (n) =>
  "Q " + Number(n).toLocaleString("es-GT", { minimumFractionDigits: 2 });
const MONTHS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];
const PIE_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#ec4899",
  "#14b8a6",
  "#06b6d4",
  "#84cc16",
  "#a855f7",
];

const Empty = () => (
  <div className="flex items-center justify-center h-full text-gray-400 dark:text-slate-500 text-sm">
    Sin datos suficientes
  </div>
);

// Tooltip personalizado para dark mode
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-700 border border-gray-100 dark:border-slate-600 rounded-xl shadow px-3 py-2 text-xs">
      {label && (
        <p className="text-gray-500 dark:text-slate-400 mb-1">{label}</p>
      )}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function Charts({ transactions, categories }) {
  const [tab, setTab] = useState("pie");

  const pieData = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        const name =
          categories.find((c) => c.id === t.categoryId)?.name || "Otro";
        map[name] = (map[name] || 0) + t.amount;
      });
    return Object.entries(map).map(([name, value], i) => ({
      name,
      value,
      fill: PIE_COLORS[i % PIE_COLORS.length],
    }));
  }, [transactions, categories]);

  const barData = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      const d = new Date(t.date + "T12:00:00");
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
      if (!map[key])
        map[key] = { name: MONTHS[d.getMonth()], income: 0, expense: 0 };
      if (t.type === "income") map[key].income += t.amount;
      else map[key].expense += t.amount;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([, v]) => v);
  }, [transactions]);

  const lineData = useMemo(() => {
    const sorted = [...transactions].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    let bal = 0;
    const byDate = {};
    sorted.forEach((t) => {
      bal += t.type === "income" ? t.amount : -t.amount;
      byDate[t.date] = parseFloat(bal.toFixed(2));
    });
    return Object.entries(byDate)
      .slice(-30)
      .map(([date, balance]) => ({ date: date.slice(5), balance }));
  }, [transactions]);

  const tabs = [
    { id: "pie", label: "Categorías" },
    { id: "bar", label: "Mensual" },
    { id: "line", label: "Tendencia" },
  ];

  const axisStyle = { fontSize: 11, fill: "#9ca3af" };
  const tickFormat = (v) => "Q" + (v >= 1000 ? (v / 1000).toFixed(1) + "k" : v);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-5">
      <div className="flex gap-2 mb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === t.id
                ? "bg-indigo-500 text-white"
                : "bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-600"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ height: 220 }}>
        {tab === "pie" &&
          (pieData.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                  fontSize={10}
                  fill="#6366f1"
                >
                  {pieData.map((e, i) => (
                    <Cell key={i} fill={e.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ))}
        {tab === "bar" &&
          (barData.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barSize={14}>
                <XAxis dataKey="name" tick={axisStyle} />
                <YAxis tick={axisStyle} tickFormatter={tickFormat} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar
                  dataKey="income"
                  name="Ingresos"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="expense"
                  name="Egresos"
                  fill="#f43f5e"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ))}
        {tab === "line" &&
          (lineData.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <XAxis dataKey="date" tick={axisStyle} />
                <YAxis tick={axisStyle} tickFormatter={tickFormat} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="balance"
                  name="Balance"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ))}
      </div>
    </div>
  );
}
