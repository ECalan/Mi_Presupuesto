const fmt = (n) =>
  "Q " + Number(n).toLocaleString("es-GT", { minimumFractionDigits: 2 });

export default function Dashboard({ transactions }) {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  return (
    <div className="grid grid-cols-3 xl:grid-cols-3 gap-4">
      {[
        {
          label: "Balance",
          value: fmt(balance),
          color:
            balance >= 0
              ? "text-indigo-600 dark:text-indigo-400"
              : "text-rose-500",
        },
        { label: "Ingresos", value: fmt(income), color: "text-emerald-500" },
        { label: "Egresos", value: fmt(expense), color: "text-rose-500" },
      ].map(({ label, value, color }) => (
        <div
          key={label}
          className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-4 text-center"
        >
          <p className="text-xs text-gray-400 dark:text-slate-500 mb-1">
            {label}
          </p>
          <p className={`font-bold text-base ${color}`}>{value}</p>
        </div>
      ))}
    </div>
  );
}
